import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

interface RegisterUserData {
    firstName: string;
    lastName: string;
    username: string;
    phoneNumber?: string;
    securityQuestion: string;
    securityAnswer: string;
}

interface EmotionAnalysisData {
    emotion: string;
    confidence: number;
    analysisType: 'facial' | 'text' | 'voice';
    timestamp: string;
    modelUsed?: string;
}

interface UserProfile {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    dateOfBirth: string;
    address: string;
    phoneNumber: string;
    createdAt: string;
    analysisHistory?: number;
    preferredMethod?: string;
    securityQuestion?: string;
    securityAnswer?: string;
    nickname?: string;
}

interface AuthContextType {
    currentUser: User | null;
    userProfile: UserProfile | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, userData: RegisterUserData) => Promise<void>;
    logout: () => Promise<void>;
    updateProfile: (profileData: Partial<UserProfile>) => Promise<void>;
    incrementAnalysisCount: () => Promise<void>;
    saveEmotionAnalysis: (analysisData: EmotionAnalysisData) => Promise<void>;
    requiresSecurityQuestion: boolean;
    setRequiresSecurityQuestion: (requires: boolean) => void;
    pendingUserProfile: UserProfile | null;
    verifySecurityAnswer: (answer: string) => boolean;
    loading: boolean;
    loginAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [requiresSecurityQuestion, setRequiresSecurityQuestion] = useState(false);
    const [pendingUserProfile, setPendingUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    
    const loadUserProfile = async (user: User) => {
        try {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
                const profileData = userDoc.data() as UserProfile;
                setUserProfile(profileData);
            } else {
                
                const newProfile: UserProfile = {
                    firstName: user.email?.split('@')[0] || 'User',
                    lastName: '',
                    username: user.email?.split('@')[0] || 'user',
                    email: user.email || '',
                    dateOfBirth: '',
                    address: '',
                    phoneNumber: '',
                    createdAt: new Date().toISOString(),
                    analysisHistory: 0,
                    preferredMethod: 'Text Analysis'
                };

                await setDoc(doc(db, 'users', user.uid), newProfile);
                setUserProfile(newProfile);
            }
        } catch (error) {
            console.error('Error loading user profile:', error);
        }
    };

    
    const register = async (email: string, password: string, userData: RegisterUserData) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            
            const userProfile: UserProfile = {
                firstName: userData.firstName,
                lastName: userData.lastName,
                username: userData.username,
                email: email,
                dateOfBirth: '',
                address: '',
                phoneNumber: userData.phoneNumber || '',
                createdAt: new Date().toISOString(),
                analysisHistory: 0,
                preferredMethod: 'Text Analysis',
                securityQuestion: userData.securityQuestion,
                securityAnswer: userData.securityAnswer
            };

            await setDoc(doc(db, 'users', user.uid), userProfile);
            setUserProfile(userProfile);
        } catch (error: unknown) {
            const firebaseError = error as { code?: string; message?: string };
            console.error('Registration error:', error);
            if (firebaseError.code === 'auth/email-already-in-use') {
                throw new Error('This email is already registered. Please try logging in instead.');
            } else if (firebaseError.code === 'auth/weak-password') {
                throw new Error('Password is too weak. Please choose a stronger password.');
            } else if (firebaseError.code === 'auth/invalid-email') {
                throw new Error('Invalid email address format.');
            } else {
                throw new Error('Registration failed. Please try again.');
            }
        }
    };

    
    const login = async (email: string, password: string) => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists()) {
                const profileData = userDoc.data() as UserProfile;
                
                if (profileData.securityQuestion && profileData.securityAnswer) {
                    
                    setCurrentUser(user);
                    setPendingUserProfile(profileData);
                    setRequiresSecurityQuestion(true);
                } else {
                    
                    setCurrentUser(user);
                    setUserProfile(profileData);
                }
            } else {
                
                const newProfile: UserProfile = {
                    firstName: user.email?.split('@')[0] || 'User',
                    lastName: '',
                    username: user.email?.split('@')[0] || 'user',
                    email: user.email || '',
                    dateOfBirth: '',
                    address: '',
                    phoneNumber: '',
                    createdAt: new Date().toISOString(),
                    analysisHistory: 0,
                    preferredMethod: 'Text Analysis'
                };

                await setDoc(doc(db, 'users', user.uid), newProfile);
                setCurrentUser(user);
                setUserProfile(newProfile);
            }

        } catch (error: unknown) {
            const firebaseError = error as { code?: string; message?: string };
            console.error('Login error:', error);
            if (firebaseError.code === 'auth/user-not-found') {
                throw new Error('Please sign up, this email is not registered');
            } else if (firebaseError.code === 'auth/wrong-password') {
                throw new Error('Incorrect password');
            } else if (firebaseError.code === 'auth/invalid-email') {
                throw new Error('Invalid email address format');
            } else if (firebaseError.code === 'auth/too-many-requests') {
                throw new Error('Too many failed attempts. Please try again later.');
            } else if (firebaseError.code === 'auth/invalid-credential') {
                throw new Error('Invalid email or password. Please check your credentials.');
            } else {
                throw new Error('Login failed. Please check your credentials.');
            }
        }
    };

    
    const verifySecurityAnswer = (answer: string): boolean => {
        if (!pendingUserProfile || !pendingUserProfile.securityAnswer) {
            return false;
        }

        const isCorrect = answer.toLowerCase().trim() === pendingUserProfile.securityAnswer.toLowerCase().trim();

        if (isCorrect) {
            setUserProfile(pendingUserProfile);
            setPendingUserProfile(null);
            setRequiresSecurityQuestion(false);
        }

        return isCorrect;
    };

    
    const loginAsGuest = () => {
        const guestProfile: UserProfile = {
            firstName: 'Guest',
            lastName: 'User',
            username: 'guest',
            email: 'guest@moodmate.demo',
            phoneNumber: '',
            dateOfBirth: '',
            address: '',
            createdAt: new Date().toISOString(),
            analysisHistory: 0,
            preferredMethod: 'Text Analysis',
            securityQuestion: '',
            securityAnswer: ''
        };

        setUserProfile(guestProfile);
        setCurrentUser({ uid: 'guest_user', email: 'guest@moodmate.demo' } as User);
    };

    
    const updateProfile = async (profileData: Partial<UserProfile>) => {
        if (currentUser && userProfile && currentUser.uid !== 'guest_user') {
            try {
                const updatedProfile = { ...userProfile, ...profileData };
                await updateDoc(doc(db, 'users', currentUser.uid), profileData);
                setUserProfile(updatedProfile);
            } catch (error) {
                console.error('Error updating profile:', error);
                throw error;
            }
        } else if (userProfile) {
            
            setUserProfile({ ...userProfile, ...profileData });
        }
    };

    
    const incrementAnalysisCount = async () => {
        if (currentUser && userProfile && currentUser.uid !== 'guest_user') {
            try {
                const newCount = (userProfile.analysisHistory || 0) + 1;
                await updateDoc(doc(db, 'users', currentUser.uid), {
                    analysisHistory: newCount
                });
                setUserProfile(prev => prev ? { ...prev, analysisHistory: newCount } : null);
            } catch (error) {
                console.error('Error incrementing analysis count:', error);
            }
        } else if (userProfile) {
            
            setUserProfile(prev => prev ? { ...prev, analysisHistory: (prev.analysisHistory || 0) + 1 } : null);
        }
    };

    
    const saveEmotionAnalysis = async (analysisData: EmotionAnalysisData) => {
        if (currentUser && currentUser.uid !== 'guest_user') {
            try {
                const analysisDoc = {
                    ...analysisData,
                    userId: currentUser.uid,
                    id: Date.now(),
                    date: new Date().toLocaleDateString(),
                    time: new Date().toLocaleTimeString()
                };

                await setDoc(doc(db, 'emotionAnalysis', `${currentUser.uid}_${Date.now()}`), analysisDoc);
            } catch (error) {
                console.error('Error saving emotion analysis:', error);
            }
        }
    };

    
    const logout = async () => {
        try {
            if (currentUser && currentUser.uid !== 'guest_user') {
                await signOut(auth);
            }
            setCurrentUser(null);
            setUserProfile(null);
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setCurrentUser(user);
                await loadUserProfile(user);
            } else {
                setCurrentUser(null);
                setUserProfile(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        userProfile,
        login,
        loginAsGuest,
        register,
        logout,
        updateProfile,
        incrementAnalysisCount,
        saveEmotionAnalysis,
        requiresSecurityQuestion,
        setRequiresSecurityQuestion,
        pendingUserProfile,
        verifySecurityAnswer,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};