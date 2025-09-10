import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle, Shield } from 'lucide-react';
import { validateEmail } from '../utils/validation';
import { doc, getDoc } from 'firebase/firestore';
import { sendSignInLinkToEmail } from 'firebase/auth';
import { db, auth } from '../config/firebase';
import { sha256Hex, pbkdf2Hex } from '../lib/security';

const ForgotPasswordPage: React.FC = () => {
    const [step, setStep] = useState<'email' | 'question' | 'success'>('email');
    const [email, setEmail] = useState('');
    const [securityQuestion, setSecurityQuestion] = useState('');
    const [answerSalt, setAnswerSalt] = useState('');
    const [answerHash, setAnswerHash] = useState('');
    const [securityAnswer, setSecurityAnswer] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const eLower = email.trim().toLowerCase();
        if (!validateEmail(eLower)) {
            setError('Please enter a valid email address');
            setLoading(false);
            return;
        }

        try {
            
            const emailHash = await sha256Hex(eLower);
            console.log('Looking up email hash:', emailHash);
            console.log('For email:', eLower);

            const snap = await getDoc(doc(db, 'public_sq', emailHash));

            if (!snap.exists()) {
                console.log('Document does not exist for hash:', emailHash);
                setError('No account found with this email address. Please check your email or sign up.');
                setLoading(false);
                return;
            }

            const data = snap.data();
            console.log('Found document data:', data);

            if (!data.question || !data.answerSalt || !data.answerHash) {
                setError('No security question set for this account.');
                setLoading(false);
                return;
            }

            setSecurityQuestion(data.question);
            setAnswerSalt(data.answerSalt);
            setAnswerHash(data.answerHash);
            setStep('question');
        } catch (err) {
            console.error('Error finding user:', err);
            setError('Error searching for account. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const trimmed = securityAnswer.trim(); 
        if (!trimmed) {
            setError('Please provide an answer');
            setLoading(false);
            return;
        }

        try {
            console.log('=== SECURITY ANSWER VERIFICATION DEBUG ===');
            console.log('User entered answer:', trimmed);
            console.log('User entered answer (quoted):', `"${trimmed}"`);
            console.log('Stored answer salt:', answerSalt);
            console.log('Stored answer hash:', answerHash);
            console.log('Answer length:', trimmed.length);

            console.log('User entered answer:', trimmed);
            console.log('Answer salt:', answerSalt);
            console.log('Stored hash:', answerHash);

            const computed = await pbkdf2Hex(trimmed, answerSalt);
            console.log('Computed hash:', computed);
            console.log('Hashes match:', computed === answerHash);
            console.log('=== END DEBUG ===');

            console.log('Computed hash:', computed);
            console.log('Hashes match:', computed === answerHash);

            let foundMatch = false;

            if (computed !== answerHash) {
                
                console.log('=== TRYING VARIATIONS ===');
                const variations = [
                    trimmed.toLowerCase(),
                    trimmed.toUpperCase(),
                    trimmed.toLowerCase().trim(),
                    trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase()
                ];

                for (const variation of variations) {
                    const varHash = await pbkdf2Hex(variation, answerSalt);
                    console.log(`Trying "${variation}": ${varHash === answerHash ? 'MATCH!' : 'no match'}`);
                    if (varHash === answerHash) {
                        console.log('Found matching variation:', variation);
                        foundMatch = true;
                        break;
                    }
                }
                console.log('=== END VARIATIONS ===');

                if (!foundMatch) {
                    setError('Incorrect answer. Please try again.');
                    return;
                }
            }

            
            if (computed === answerHash || foundMatch) {

                const actionCodeSettings = {
                    url: `${window.location.origin}/finish-sign-in`,
                    handleCodeInApp: true,
                };

                await sendSignInLinkToEmail(auth, email.trim().toLowerCase(), actionCodeSettings);
                localStorage.setItem('emailForSignIn', email.trim().toLowerCase());
                setStep('success'); 
            }

        } catch (err) {
            console.error('Error verifying answer:', err);
            setError('Could not verify answer. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    
    if (step === 'email') {
        return (
            <div className="min-h-screen relative">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-green-900/90 via-green-800/80 to-green-700/90"></div>
                </div>

                <div className="fixed inset-0 overflow-hidden pointer-events-none z-10">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-200/20 to-green-300/20 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-green-300/20 to-green-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
                </div>

                <div className="relative z-20 min-h-screen flex items-center justify-center px-4">
                    <div className="w-full max-w-md">
                        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/30">
                            <div className="flex items-center justify-between mb-8">
                                <button
                                    onClick={() => navigate('/login')}
                                    className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
                                    title="Back to Login"
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </button>
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                        <Shield className="h-8 w-8 text-white" />
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900">Password Recovery</h1>
                                    <p className="text-gray-600 text-sm">Reset your MOODMATE password</p>
                                </div>
                                <div className="w-9"></div>
                            </div>

                            <div className="text-center mb-6">
                                <p className="text-gray-600">
                                    Enter your email address to retrieve your security question:
                                </p>
                            </div>

                            <form onSubmit={handleEmailSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                                            placeholder="Enter your email"
                                            required
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                >
                                    {loading ? (
                                        <div className="flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                                            Searching...
                                        </div>
                                    ) : (
                                        'Get Security Question'
                                    )}
                                </button>
                            </form>

                            <div className="mt-6 text-center">
                                <Link
                                    to="/login"
                                    className="text-green-600 hover:text-green-700 font-medium transition-colors"
                                >
                                    Back to Sign In
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    
    if (step === 'question') {
        return (
            <div className="min-h-screen relative">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-green-900/90 via-green-800/80 to-green-700/90"></div>
                </div>

                <div className="fixed inset-0 overflow-hidden pointer-events-none z-10">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-200/20 to-green-300/20 rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-green-300/20 to-green-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
                </div>

                <div className="relative z-20 min-h-screen flex items-center justify-center px-4">
                    <div className="w-full max-w-md">
                        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/30">
                            <div className="flex items-center justify-between mb-8">
                                <button
                                    onClick={() => setStep('email')}
                                    className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </button>
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                        <Shield className="h-8 w-8 text-white" />
                                    </div>
                                    <h1 className="text-2xl font-bold text-gray-900">Security Question</h1>
                                    <p className="text-gray-600 text-sm">Answer your security question</p>
                                </div>
                                <div className="w-9"></div>
                            </div>

                            <div className="text-center mb-6">
                                <p className="text-gray-600 mb-4">
                                    Please answer your security question:
                                </p>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="font-medium text-gray-800">{securityQuestion}</p>
                                </div>
                            </div>

                            <form onSubmit={handleAnswerSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Your Answer
                                    </label>
                                    <input
                                        type="text"
                                        value={securityAnswer}
                                        onChange={(e) => setSecurityAnswer(e.target.value)}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                                        placeholder="Enter your answer"
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Answer is case-sensitive
                                    </p>
                                </div>

                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-green-700 hover:to-green-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                                >
                                    {loading ? (
                                        <div className="flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                                            Verifying...
                                        </div>
                                    ) : (
                                        'Verify Answer'
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    
    return (
        <div className="min-h-screen relative">
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-green-900/90 via-green-800/80 to-green-700/90"></div>
            </div>

            <div className="fixed inset-0 overflow-hidden pointer-events-none z-10">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-200/20 to-green-300/20 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-green-300/20 to-green-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            <div className="relative z-20 min-h-screen flex items-center justify-center px-4">
                <div className="w-full max-w-md">
                    <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/30">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="h-8 w-8 text-green-600" />
                            </div>
                            <h2 className="text-xl font-semibold text-gray-800 mb-2">Check your email</h2>
                            <p className="text-gray-600 mb-8">
                                We've sent you a sign-in link. Open it on this device to finish sign-in.
                            </p>

                            <button
                                onClick={() => navigate('/login')}
                                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-green-700 hover:to-green-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                            >
                                Back to Sign In
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPasswordPage;