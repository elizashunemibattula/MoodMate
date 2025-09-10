import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import IntroPage from './components/IntroPage';
import ModernIntroPage from './components/ModernIntroPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import Dashboard from './components/Dashboard';
import FacialRecognitionPage from './components/FacialRecognitionPage';
import TextRecognitionPage from './components/TextRecognitionPage';
import SuggestionsPage from './components/SuggestionsPage';
import AccountDetailsPage from './components/AccountDetailsPage';
import ChangePasswordPage from './components/ChangePasswordPage';
import HistoryPage from './components/HistoryPage';
import EditProfilePage from './components/EditProfilePage';
import DeleteAccountPage from './components/DeleteAccountPage';
import VoiceRecognitionPage from './components/VoiceRecognitionPage';
import SavedPlacesPage from './components/SavedPlacesPage';
import SecurityQuestionPage from './components/SecurityQuestionPage';
import FinishEmailSignIn from './components/FinishEmailSignIn';

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<ModernIntroPage />} />
                    <Route path="/old" element={<IntroPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/facial-recognition" element={<FacialRecognitionPage />} />
                    <Route path="/text-recognition" element={<TextRecognitionPage />} />
                    <Route path="/voice-recognition" element={<VoiceRecognitionPage />} />
                    <Route path="/account-details" element={<AccountDetailsPage />} />
                    <Route path="/change-password" element={<ChangePasswordPage />} />
                    <Route path="/history" element={<HistoryPage />} />
                    <Route path="/edit-profile" element={<EditProfilePage />} />
                    <Route path="/delete-account" element={<DeleteAccountPage />} />
                    <Route path="/saved-places" element={<SavedPlacesPage />} />
                    <Route path="/security-question" element={<SecurityQuestionPage />} />
                    <Route path="/suggestions" element={<SuggestionsPage />} />
                    <Route path="/finish-sign-in" element={<FinishEmailSignIn />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;