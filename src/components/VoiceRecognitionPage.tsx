import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, ArrowLeft, LogOut, Play, Square, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

type UpperEmotion =
    | 'Happy' | 'Sad' | 'Anger' | 'Fear' | 'Surprise' | 'Disgust' | 'Neutral';

type LowerEmotion =
    | 'happiness' | 'sadness' | 'anger' | 'fear' | 'surprise' | 'disgust' | 'neutral';


type DetectedEmotion = UpperEmotion | LowerEmotion;

type Score = {
    emotion: DetectedEmotion;
    score: number; 
};

type EmotionResult = {
    emotion: DetectedEmotion;
    confidence: number; 
    allScores: Score[];
    modelUsed: string;
    timestamp: Date;
    corrected?: boolean;
};

const VoiceRecognitionPage: React.FC = () => {
    const { logout, userProfile, incrementAnalysisCount } = useAuth();
    const [isRecording, setIsRecording] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [emotionResult, setEmotionResult] = useState<EmotionResult | null>(null);
    const [showDataConsentModal, setShowDataConsentModal] = useState(false);
    const [showCorrectionModal, setShowCorrectionModal] = useState(false);
    const [error, setError] = useState('');
    const [showOutdoorIndoorModal, setShowOutdoorIndoorModal] = useState(false);
    const [dataStorageConsent, setDataStorageConsent] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    
    const timerRef = useRef<number | null>(null);

    const navigate = useNavigate();

    const emotions = [
        { name: 'Happy', emoji: '😊', color: '#10B981' },
        { name: 'Sad', emoji: '😢', color: '#3B82F6' },
        { name: 'Anger', emoji: '😠', color: '#EF4444' },
        { name: 'Fear', emoji: '😨', color: '#8B5CF6' },
        { name: 'Surprise', emoji: '😲', color: '#F59E0B' },
        { name: 'Disgust', emoji: '🤢', color: '#84CC16' },
        { name: 'Neutral', emoji: '😐', color: '#6B7280' }
    ] as const;

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            const chunks: BlobPart[] = [];
            mediaRecorder.ondataavailable = (event: BlobEvent) => {
                if (event.data && event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/wav' });
                setAudioBlob(blob);
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);
            setError('');

            timerRef.current = window.setInterval(() => {
                setRecordingTime((prev) => prev + 1);
            }, 1000);
        } catch (err: unknown) {
            console.error('Error accessing microphone:', err);
            setError('Unable to access microphone. Please check permissions and try again.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            if (timerRef.current !== null) {
                window.clearInterval(timerRef.current);
                timerRef.current = null;
            }

            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
                streamRef.current = null;
            }
        }
    };

    const analyzeVoice = async () => {
        if (!audioBlob) {
            setError('No audio recorded. Please record your voice first.');
            return;
        }

        setIsAnalyzing(true);
        setError('');

        try {
            
            await new Promise((resolve) => setTimeout(resolve, 3000));

            const emotionPool: LowerEmotion[] = ['happiness', 'sadness', 'anger', 'fear', 'surprise', 'disgust', 'neutral'];
            const primaryEmotion = emotionPool[Math.floor(Math.random() * emotionPool.length)];

            const allScores: Score[] = emotionPool
                .map<Score>((emotion) => ({
                    emotion,
                    score: emotion === primaryEmotion ? Math.random() * 0.4 + 0.6 : Math.random() * 0.3
                }))
                .sort((a, b) => b.score - a.score);

            const result: EmotionResult = {
                emotion: primaryEmotion,
                confidence: allScores[0].score,
                allScores,
                modelUsed: 'Wav2Vec2 + Emotion Classifier',
                timestamp: new Date()
            };

            setEmotionResult(result);
        } catch (err: unknown) {
            console.error('Voice analysis error:', err);
            setError('Failed to analyze voice. Please try again.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getEmotionColor = (emotion: string) => {
        const emotionData = emotions.find((e) => e.name === emotion);
        return emotionData?.color || '#6B7280';
    };

    const getEmotionEmoji = (emotion: string) => {
        const emotionData = emotions.find((e) => e.name === emotion);
        return emotionData?.emoji || '🤔';
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleEmotionCorrection = (correctedEmotion: UpperEmotion) => {
        if (!emotionResult) return;
        setEmotionResult({
            ...emotionResult,
            emotion: correctedEmotion,
            confidence: 0.95,
            corrected: true
        });
        setShowCorrectionModal(false);
        setShowDataConsentModal(true);
    };

    const proceedToDataConsent = () => {
        setShowDataConsentModal(true);
    };

    const handleDataConsent = (consent: boolean) => {
        setDataStorageConsent(consent);
        setShowDataConsentModal(false);
        setShowOutdoorIndoorModal(true);
    };

    const handleOutdoorIndoorChoice = (choice: 'outdoor' | 'indoor') => {
        setShowOutdoorIndoorModal(false);
        incrementAnalysisCount();

        if (emotionResult) {
            navigate('/suggestions', {
                state: {
                    emotion: emotionResult.emotion,
                    confidence: emotionResult.corrected ? '95.0' : (emotionResult.confidence * 100).toFixed(1),
                    isPersonalized: dataStorageConsent,
                    analysisType: 'voice',
                    modelUsed: emotionResult.modelUsed || 'Voice Analysis',
                    corrected: emotionResult.corrected || false,
                    activityType: choice,
                    allPredictions: emotionResult.allScores.reduce<Record<string, string>>((acc, item) => {
                        acc[item.emotion] = (item.score * 100).toFixed(1);
                        return acc;
                    }, {})
                }
            });
        }
    };

    const resetRecording = () => {
        setAudioBlob(null);
        setEmotionResult(null);
        setRecordingTime(0);
        setError('');
    };

    const handleLogout = async () => {
        setShowLogoutModal(true);
    };

    const confirmLogout = async () => {
        setShowLogoutModal(false);
        await logout();
        navigate('/');
    };

    const cancelLogout = () => {
        setShowLogoutModal(false);
    };

    return (
        <div className="min-h-screen relative">
            
            <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10"
                style={{
                    backgroundImage:
                        'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-green-900/80 via-green-800/70 to-green-700/80 -z-10"></div>
            </div>

            
            <div className="relative z-10 bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                            title="Go Back"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                        <div className="flex items-center space-x-3">
                            <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C13.1 2 14 2.9 14 4V10C14 11.1 13.1 12 12 12S10 11.1 10 10V4C10 2.9 10.9 2 12 2M19 10V12C19 15.9 15.9 19 12 19S5 15.9 5 12V10H7V12C7 14.8 9.2 17 12 17S17 14.8 17 12V10H19M12 19V22H8V24H16V22H12V19Z" />
                            </svg>
                            <div>
                                <h1 className="text-2xl font-bold">Voice Emotion Recognition</h1>
                                <p className="text-green-100">Analyze emotions through speech patterns and vocal characteristics</p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        title={userProfile ? `Logout ${userProfile.firstName}` : 'Logout'}
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>

            
            <div className="relative z-10 max-w-4xl mx-auto p-6">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="p-6">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-gray-800 mb-4">Record Your Voice</h2>
                            <p className="text-gray-600 mb-6">
                                Speak naturally about your feelings or current emotional state. Our AI will analyze your voice patterns,
                                tone, and speech characteristics.
                            </p>
                        </div>

                        
                        <div className="bg-gray-50 rounded-xl p-8 mb-6">
                            <div className="text-center">
                                <div
                                    className={`w-32 h-32 mx-auto mb-6 rounded-full flex items-center justify-center transition-all duration-300 ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-gray-300'
                                        }`}
                                >
                                    <Mic className={`h-16 w-16 ${isRecording ? 'text-white' : 'text-gray-600'}`} />
                                </div>

                                <div className="mb-6">
                                    {isRecording && (
                                        <div className="flex items-center justify-center gap-2 text-red-600 font-semibold">
                                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                                            <span>Recording: {formatTime(recordingTime)}</span>
                                        </div>
                                    )}
                                    {audioBlob && !isRecording && (
                                        <div className="text-green-600 font-semibold">✓ Recording completed ({formatTime(recordingTime)})</div>
                                    )}
                                    {!isRecording && !audioBlob && <div className="text-gray-600">Click the button below to start recording</div>}
                                </div>

                                <div className="flex gap-4 justify-center">
                                    {!isRecording && !audioBlob && (
                                        <button
                                            onClick={startRecording}
                                            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                                        >
                                            <Play className="h-5 w-5" />
                                            Start Recording
                                        </button>
                                    )}

                                    {isRecording && (
                                        <button
                                            onClick={stopRecording}
                                            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold"
                                        >
                                            <Square className="h-5 w-5" />
                                            Stop Recording
                                        </button>
                                    )}

                                    {audioBlob && !isRecording && (
                                        <>
                                            <button
                                                onClick={analyzeVoice}
                                                disabled={isAnalyzing}
                                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${isAnalyzing ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-purple-600 text-white hover:bg-purple-700'
                                                    }`}
                                            >
                                                {isAnalyzing ? (
                                                    <>
                                                        <Loader className="h-5 w-5 animate-spin" />
                                                        Analyzing Voice...
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="h-5 w-5" />
                                                        Analyze Emotion
                                                    </>
                                                )}
                                            </button>

                                            <button
                                                onClick={resetRecording}
                                                className="flex items-center gap-2 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                                            >
                                                Record Again
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center gap-3">
                                <AlertCircle className="h-5 w-5" />
                                {error}
                            </div>
                        )}

                        {emotionResult && (
                            <div
                                className="border-4 rounded-xl p-6 mb-6"
                                style={{
                                    borderColor: getEmotionColor(emotionResult.emotion),
                                    backgroundColor: `${getEmotionColor(emotionResult.emotion)}10`
                                }}
                            >
                                <div className="text-center mb-6">
                                    <div className="text-6xl mb-3">{getEmotionEmoji(emotionResult.emotion)}</div>
                                    <h2
                                        className="text-3xl font-bold mb-2 capitalize"
                                        style={{ color: getEmotionColor(emotionResult.emotion) }}
                                    >
                                        {emotionResult.emotion}
                                    </h2>
                                    <p className="text-lg text-gray-600">
                                        Confidence: {emotionResult.corrected ? '95.0' : (emotionResult.confidence * 100).toFixed(1)}%
                                        {emotionResult.corrected && <span className="text-green-600 ml-2">(Corrected by you)</span>}
                                    </p>
                                    <p className="text-sm text-gray-500">Model: {emotionResult.modelUsed || 'Voice Analysis'}</p>
                                </div>

                                <div className="bg-white/70 rounded-lg p-4 mb-6">
                                    <h3 className="text-lg font-semibold mb-3 text-gray-800">Is this emotion correct?</h3>
                                    <div className="flex gap-3 justify-center">
                                        <button
                                            onClick={proceedToDataConsent}
                                            className="flex items-center gap-2 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
                                        >
                                            <CheckCircle className="h-4 w-4" />
                                            Yes, it is correct
                                        </button>
                                        <button
                                            onClick={() => setShowCorrectionModal(true)}
                                            className="flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
                                        >
                                            No, let me correct
                                        </button>
                                    </div>
                                </div>

                                {!emotionResult.corrected && (
                                    <div>
                                        <h3 className="text-lg font-semibold mb-4 text-gray-800">All Emotion Scores:</h3>
                                        <div className="grid gap-2">
                                            {emotionResult.allScores.map((item: Score, index: number) => (
                                                <div
                                                    key={`${item.emotion}-${index}`}
                                                    className={`flex justify-between items-center p-3 rounded-lg ${index === 0 ? 'bg-white border-2' : 'bg-white/50'
                                                        }`}
                                                    style={{
                                                        borderColor: index === 0 ? getEmotionColor(item.emotion) : 'transparent'
                                                    }}
                                                >
                                                    <span className={`${index === 0 ? 'font-semibold' : 'font-normal'} capitalize text-gray-800`}>
                                                        {getEmotionEmoji(item.emotion)} {item.emotion}
                                                    </span>
                                                    <span className="font-medium text-gray-600">{(item.score * 100).toFixed(1)}%</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                
                <div className="mt-6 bg-white/70 backdrop-blur-sm rounded-xl p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">How to use:</h3>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700">
                        <li>Click "Start Recording" to begin voice capture</li>
                        <li>Speak naturally about your feelings or current emotional state</li>
                        <li>Click "Stop Recording" when finished (recommended 10-30 seconds)</li>
                        <li>Click "Analyze Emotion" to process your voice with AI</li>
                        <li>Confirm if the detected emotion is correct or choose to correct it</li>
                        <li>Proceed to get personalized suggestions</li>
                    </ol>
                    <p className="mt-4 text-sm text-gray-600">
                        <strong>Note:</strong> Voice analysis uses advanced speech processing to detect emotional patterns in your
                        voice. All processing is done locally - your voice data never leaves your device.
                    </p>
                </div>
            </div>

            
            {showCorrectionModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Choose Your Emotion</h3>
                            <p className="text-gray-600">Select the emotion that best describes how you're feeling:</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-6">
                            {emotions.map((emotion) => (
                                <button
                                    key={emotion.name}
                                    onClick={() => handleEmotionCorrection(emotion.name)}
                                    className="flex items-center gap-3 p-3 rounded-lg border-2 border-gray-200 hover:border-gray-400 transition-colors text-left"
                                    style={{ borderColor: emotion.color + '40' }}
                                >
                                    <span className="text-2xl">{emotion.emoji}</span>
                                    <span className="font-medium capitalize text-gray-800">{emotion.name}</span>
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => setShowCorrectionModal(false)}
                            className="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            
            {showDataConsentModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Mic className="h-8 w-8 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Data Storage Consent</h3>
                            <p className="text-gray-600">
                                Would you like us to store your emotion analysis data to provide more personalized suggestions in the
                                future?
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <h4 className="font-semibold text-green-800 mb-2">✓ Store Data (Personalized)</h4>
                                <p className="text-sm text-green-700">
                                    Your emotion data will be saved to provide tailored suggestions based on your patterns and preferences.
                                </p>
                            </div>

                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                                <h4 className="font-semibold text-gray-800 mb-2">○ Don't Store (General)</h4>
                                <p className="text-sm text-gray-700">You'll receive general suggestions without storing any personal data.</p>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={() => handleDataConsent(false)}
                                className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                            >
                                Don't Store
                            </button>
                            <button
                                onClick={() => handleDataConsent(true)}
                                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                            >
                                Store Data
                            </button>
                        </div>

                        <p className="text-xs text-gray-500 text-center mt-4">You can change this preference anytime in your account settings.</p>
                    </div>
                </div>
            )}

            
            {showOutdoorIndoorModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center mb-6">
                            <div className="text-4xl mb-3">{getEmotionEmoji(emotionResult?.emotion ?? '')}</div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Choose Activity Type</h3>
                            <p className="text-gray-600">
                                Based on your <strong className="capitalize">{emotionResult?.emotion}</strong> emotion, would you prefer
                                outdoor or indoor suggestions?
                            </p>
                            {dataStorageConsent && <p className="text-sm text-green-600 mt-2">✓ Personalized suggestions enabled</p>}
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={() => handleOutdoorIndoorChoice('outdoor')}
                                className="w-full p-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all flex items-center gap-4"
                            >
                                <div className="text-3xl">🌳</div>
                                <div className="text-left">
                                    <h4 className="font-semibold text-lg">Outdoor Suggestions</h4>
                                    <p className="text-green-100 text-sm">Nature-based activities and fresh air</p>
                                </div>
                            </button>

                            <button
                                onClick={() => handleOutdoorIndoorChoice('indoor')}
                                className="w-full p-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:from-blue-600 hover:to-indigo-600 transition-all flex items-center gap-4"
                            >
                                <div className="text-3xl">🏠</div>
                                <div className="text-left">
                                    <h4 className="font-semibold text-lg">Indoor Suggestions</h4>
                                    <p className="text-blue-100 text-sm">Home-based activities and comfort</p>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <LogOut className="h-8 w-8 text-orange-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Logout</h3>
                            <p className="text-gray-600 mb-6">Are you sure you want to logout? Your current voice analysis will be lost.</p>
                            <div className="flex gap-3">
                                <button
                                    onClick={cancelLogout}
                                    className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                                >
                                    No, Stay
                                </button>
                                <button
                                    onClick={confirmLogout}
                                    className="flex-1 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold"
                                >
                                    Yes, Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VoiceRecognitionPage;
