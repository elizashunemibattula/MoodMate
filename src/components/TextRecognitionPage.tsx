import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, ArrowLeft, LogOut, Send, Loader, CheckCircle, AlertCircle, Brain, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import TransformerEmotionAnalyzer from '../utils/transformerModels';


type UpperEmotion = 'Happy' | 'Sad' | 'Angry' | 'Fear' | 'Surprise' | 'Disgust' | 'Neutral';
type LowerEmotion = 'happiness' | 'sadness' | 'anger' | 'fear' | 'surprise' | 'disgust' | 'neutral';
type DetectedEmotion = UpperEmotion | LowerEmotion;

type Score = {
    emotion: DetectedEmotion;
    score: number; 
};

type EmotionResult = {
    emotion: DetectedEmotion;
    confidence: number; 
    allScores: Score[];
    modelUsed?: string;
    corrected?: boolean;
    safeguardingMessage?: string; 
};

type ModelStatus = { loaded: boolean; loading: boolean };
type ModelLoadingStatus = {
    distilbert: ModelStatus;
    roberta: ModelStatus;
};

const TextRecognitionPage: React.FC = () => {
    const { logout, userProfile, incrementAnalysisCount } = useAuth();
    const [textInput, setTextInput] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [emotionResult, setEmotionResult] = useState<EmotionResult | null>(null);
    const [showDataConsentModal, setShowDataConsentModal] = useState(false);
    const [showCorrectionModal, setShowCorrectionModal] = useState(false);
    const [error, setError] = useState('');
    const [showOutdoorIndoorModal, setShowOutdoorIndoorModal] = useState(false);
    const [dataStorageConsent, setDataStorageConsent] = useState(false);
    const [selectedModel, setSelectedModel] = useState<'distilbert' | 'roberta' | 'ensemble'>('ensemble');
    const [modelLoadingStatus, setModelLoadingStatus] = useState<ModelLoadingStatus>({
        distilbert: { loaded: false, loading: false },
        roberta: { loaded: false, loading: false }
    });
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const loadModels = async () => {
            setModelLoadingStatus((prev) => ({
                distilbert: { ...prev.distilbert, loading: true },
                roberta: { ...prev.roberta, loading: true }
            }));

            try {
                const [distilBERTLoaded, robertaLoaded] = await Promise.all([
                    TransformerEmotionAnalyzer.loadDistilBERT(),
                    TransformerEmotionAnalyzer.loadRoBERTa()
                ]);

                setModelLoadingStatus({
                    distilbert: { loaded: Boolean(distilBERTLoaded), loading: false },
                    roberta: { loaded: Boolean(robertaLoaded), loading: false }
                });

                if (distilBERTLoaded || robertaLoaded) {
                    console.log(`Models loaded - DistilBERT: ${distilBERTLoaded}, RoBERTa: ${robertaLoaded}`);
                } else {
                    console.log('Advanced models unavailable - using fallback analysis');
                }
            } catch (err: unknown) {
                console.warn('Model loading failed (expected in demo environments):', err);
                setModelLoadingStatus({
                    distilbert: { loaded: false, loading: false },
                    roberta: { loaded: false, loading: false }
                });
            }
        };

        loadModels();
    }, []);

    const emotions = [
        { name: 'Happy', color: '#10B981', emoji: '😊' },
        { name: 'Sad', color: '#3B82F6', emoji: '😢' },
        { name: 'Angry', color: '#EF4444', emoji: '😠' },
        { name: 'Fear', color: '#8B5CF6', emoji: '😨' },
        { name: 'Surprise', color: '#F59E0B', emoji: '😲' },
        { name: 'Disgust', color: '#84CC16', emoji: '🤢' },
        { name: 'Neutral', color: '#6B7280', emoji: '😐' }
    ] as const;

    const analyzeText = async () => {
        if (textInput.trim().length < 10) {
            setError('Please enter at least 10 characters for accurate analysis.');
            return;
        }

        setIsAnalyzing(true);
        setError('');

        try {
            let analysisResult: EmotionResult;

            if (selectedModel === 'ensemble' && modelLoadingStatus.distilbert.loaded && modelLoadingStatus.roberta.loaded) {
                analysisResult = (await TransformerEmotionAnalyzer.analyzeWithEnsemble(textInput)) as EmotionResult;
            } else if (selectedModel === 'distilbert' && modelLoadingStatus.distilbert.loaded) {
                analysisResult = (await TransformerEmotionAnalyzer.analyzeWithDistilBERT(textInput)) as EmotionResult;
            } else if (selectedModel === 'roberta' && modelLoadingStatus.roberta.loaded) {
                analysisResult = (await TransformerEmotionAnalyzer.analyzeWithRoBERTa(textInput)) as EmotionResult;
            } else {
                console.log('Using fallback analysis - models not loaded');
                analysisResult = TransformerEmotionAnalyzer.performFallbackAnalysis(textInput) as EmotionResult;
            }

            setEmotionResult(analysisResult);
        } catch (err: unknown) {
            console.error('Analysis error:', err);
            const fallbackResult = TransformerEmotionAnalyzer.performFallbackAnalysis(textInput) as EmotionResult;
            setEmotionResult(fallbackResult);
            setError('Advanced models unavailable. Using fallback analysis.');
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
                    analysisType: 'text',
                    modelUsed: emotionResult.modelUsed || 'Advanced NLP',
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
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage:
                        'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
                }}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-green-900/80 via-green-800/70 to-green-700/80"></div>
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
                            <MessageCircle className="h-8 w-8" />
                            <div>
                                <h1 className="text-2xl font-bold">Text-Based Emotion Recognition</h1>
                                <p className="text-green-100">Analyze your emotions through written text using advanced technology</p>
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
                    
                    <div className="p-6 border-b bg-gradient-to-r from-blue-50 to-green-50">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">AI Model Status</h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            
                            <div
                                className={`p-4 rounded-lg border-2 ${modelLoadingStatus.distilbert.loaded
                                        ? 'bg-green-50 border-green-200'
                                        : modelLoadingStatus.distilbert.loading
                                            ? 'bg-yellow-50 border-yellow-200'
                                            : 'bg-red-50 border-red-200'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    {modelLoadingStatus.distilbert.loading && <Loader className="h-5 w-5 animate-spin text-yellow-600" />}
                                    {modelLoadingStatus.distilbert.loaded && <CheckCircle className="h-5 w-5 text-green-600" />}
                                    {!modelLoadingStatus.distilbert.loaded &&
                                        !modelLoadingStatus.distilbert.loading && <AlertCircle className="h-5 w-5 text-red-600" />}
                                    <div>
                                        <h3 className="font-semibold">DistilBERT</h3>
                                        <p className="text-sm text-gray-600">
                                            {modelLoadingStatus.distilbert.loading
                                                ? 'Loading...'
                                                : modelLoadingStatus.distilbert.loaded
                                                    ? 'Ready'
                                                    : 'Failed to load'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            
                            <div
                                className={`p-4 rounded-lg border-2 ${modelLoadingStatus.roberta.loaded
                                        ? 'bg-green-50 border-green-200'
                                        : modelLoadingStatus.roberta.loading
                                            ? 'bg-yellow-50 border-yellow-200'
                                            : 'bg-red-50 border-red-200'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    {modelLoadingStatus.roberta.loading && <Loader className="h-5 w-5 animate-spin text-yellow-600" />}
                                    {modelLoadingStatus.roberta.loaded && <CheckCircle className="h-5 w-5 text-green-600" />}
                                    {!modelLoadingStatus.roberta.loaded &&
                                        !modelLoadingStatus.roberta.loading && <AlertCircle className="h-5 w-5 text-red-600" />}
                                    <div>
                                        <h3 className="font-semibold">RoBERTa</h3>
                                        <p className="text-sm text-gray-600">
                                            {modelLoadingStatus.roberta.loading
                                                ? 'Loading...'
                                                : modelLoadingStatus.roberta.loaded
                                                    ? 'Ready'
                                                    : 'Failed to load'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Choose Analysis Model:</label>
                            <div className="flex gap-2 flex-wrap">
                                <button
                                    onClick={() => setSelectedModel('ensemble')}
                                    disabled={!modelLoadingStatus.distilbert.loaded || !modelLoadingStatus.roberta.loaded}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${selectedModel === 'ensemble' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        } ${!modelLoadingStatus.distilbert.loaded || !modelLoadingStatus.roberta.loaded ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <Zap className="h-4 w-4" />
                                    Ensemble (Best)
                                </button>
                                <button
                                    onClick={() => setSelectedModel('roberta')}
                                    disabled={!modelLoadingStatus.roberta.loaded}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${selectedModel === 'roberta' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        } ${!modelLoadingStatus.roberta.loaded ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <Brain className="h-4 w-4" />
                                    RoBERTa
                                </button>
                                <button
                                    onClick={() => setSelectedModel('distilbert')}
                                    disabled={!modelLoadingStatus.distilbert.loaded}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${selectedModel === 'distilbert' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        } ${!modelLoadingStatus.distilbert.loaded ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <Brain className="h-4 w-4" />
                                    DistilBERT
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-2">
                                Ensemble combines both models for highest accuracy. Individual models available if only one loads.
                            </p>
                        </div>
                    </div>

                    
                    <div className="p-6">
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 mb-4">Share Your Thoughts</h2>
                            <p className="text-gray-600 mb-4">
                                Write about how you're feeling, what's on your mind, or describe your current emotional state. The more
                                you share, the better we can understand and help.
                            </p>

                            <div className="relative">
                                <textarea
                                    value={textInput}
                                    onChange={(e) => setTextInput(e.target.value)}
                                    className="w-full h-40 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                                    placeholder="Express your feelings here... (minimum 10 characters)"
                                    disabled={isAnalyzing}
                                />
                                <div className="absolute bottom-3 right-3 text-sm text-gray-500">{textInput.length}/500</div>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center gap-3">
                                <AlertCircle className="h-5 w-5" />
                                {error}
                            </div>
                        )}

                        {!emotionResult && (
                            <div className="text-center">
                                <button
                                    onClick={analyzeText}
                                    disabled={isAnalyzing || textInput.trim().length < 10}
                                    className={`flex items-center gap-2 px-8 py-3 rounded-lg font-semibold transition-all mx-auto ${isAnalyzing || textInput.trim().length < 10
                                            ? 'bg-gray-400 text-white cursor-not-allowed'
                                            : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600'
                                        }`}
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <Loader className="h-5 w-5 animate-spin" />
                                            Analyzing with{' '}
                                            {selectedModel === 'ensemble' ? 'Ensemble Models' : selectedModel === 'roberta' ? 'RoBERTa' : 'DistilBERT'}
                                            ...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-5 w-5" />
                                            Analyze with AI
                                        </>
                                    )}
                                </button>
                            </div>
                        )}

                        {emotionResult && (
                            <>
                                
                                {emotionResult.safeguardingMessage && (
                                    <div className="bg-red-50 border-4 border-red-500 rounded-xl p-6 mb-6">
                                        <div className="text-center mb-6">
                                            <div className="text-6xl mb-3">🆘</div>
                                            <h2 className="text-3xl font-bold text-red-600 mb-4">We're Here for You</h2>
                                            <div className="bg-white/70 rounded-lg p-6 text-left">
                                                <p className="text-lg text-red-800 mb-4 font-semibold">
                                                    We noticed your message contains concerning content. Your life has value and you matter.
                                                </p>
                                                <div className="space-y-3 text-red-700">
                                                    <p>💝 <strong>You are not alone</strong> - There are people who care about you and want to help.</p>
                                                    <p>🌟 <strong>This feeling is temporary</strong> - Even in the darkest moments, there is hope for better days.</p>
                                                    <p>🤝 <strong>Professional help is available</strong> - Trained counselors are ready to support you.</p>
                                                </div>
                                                <div className="mt-6 p-4 bg-red-100 rounded-lg">
                                                    <h3 className="font-bold text-red-800 mb-3">🚨 Immediate Help Available:</h3>
                                                    <div className="space-y-2 text-sm">
                                                        <p><strong>Crisis Helpline:</strong> <a href="tel:988" className="text-blue-600 hover:underline">988 (Suicide & Crisis Lifeline)</a></p>
                                                        <p><strong>Text Support:</strong> Text HOME to <a href="sms:741741" className="text-blue-600 hover:underline">741741</a></p>
                                                        <p><strong>Online Chat:</strong> <a
                                                            href="https://suicidepreventionlifeline.org/chat/"
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline"
                                                        >suicidepreventionlifeline.org/chat</a></p>
                                                        <p><strong>Emergency:</strong> Call <a href="tel:911" className="text-blue-600 hover:underline">911</a> or go to your nearest emergency room</p>
                                                    </div>
                                                </div>
                                                <div className="mt-4 text-center">
                                                    <p className="text-red-800 font-medium">
                                                        Please reach out to a mental health professional, trusted friend, or family member. You deserve support and care.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                
                                {!emotionResult.safeguardingMessage && (
                                    <div
                                        className="border-4 rounded-xl p-6 mb-6"
                                        style={{
                                            borderColor: getEmotionColor(String(emotionResult.emotion)),
                                            backgroundColor: `${getEmotionColor(String(emotionResult.emotion))}10`
                                        }}
                                    >
                                        <div className="text-center mb-6">
                                            <div className="text-6xl mb-3">{getEmotionEmoji(String(emotionResult.emotion))}</div>
                                            <h2
                                                className="text-3xl font-bold mb-2 capitalize"
                                                style={{ color: getEmotionColor(String(emotionResult.emotion)) }}
                                            >
                                                {emotionResult.emotion}
                                            </h2>
                                            <p className="text-lg text-gray-600">
                                                Confidence: {emotionResult.corrected ? '95.0' : (emotionResult.confidence * 100).toFixed(1)}%
                                                {emotionResult.corrected && <span className="text-green-600 ml-2">(Corrected by you)</span>}
                                            </p>
                                            <p className="text-sm text-gray-500">Model: {emotionResult.modelUsed || 'Unknown'}</p>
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
                                                                borderColor: index === 0 ? getEmotionColor(String(item.emotion)) : 'transparent'
                                                            }}
                                                        >
                                                            <span className={`${index === 0 ? 'font-semibold' : 'font-normal'} capitalize text-gray-800`}>
                                                                {getEmotionEmoji(String(item.emotion))} {item.emotion}
                                                            </span>
                                                            <span className="font-medium text-gray-600">{(item.score * 100).toFixed(1)}%</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    
                    {emotionResult && (
                        <div className="bg-gray-50 p-6 border-t text-center">
                            <button
                                onClick={() => {
                                    setEmotionResult(null);
                                    setTextInput('');
                                    setError('');
                                }}
                                className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                            >
                                Analyze New Text
                            </button>
                        </div>
                    )}
                </div>

                
                <div className="mt-6 bg-white/70 backdrop-blur-sm rounded-xl p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">How to use:</h3>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700">
                        <li>Write about your feelings, thoughts, or current emotional state</li>
                        <li>Make sure to write at least 10 characters for accurate analysis</li>
                        <li>Click "Analyze with AI" to process your text with advanced models</li>
                        <li>Confirm if the detected emotion is correct or choose to correct it</li>
                        <li>Proceed to get personalized suggestions</li>
                    </ol>
                    <p className="mt-4 text-sm text-gray-600">
                        <strong>Note:</strong> Your text is analyzed using state-of-the-art transformer models (DistilBERT & RoBERTa).
                        All analysis is done locally in your browser - your data never leaves your device.
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                        <strong>Models:</strong> DistilBERT is faster, RoBERTa is more accurate, Ensemble combines both for optimal results.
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

            
            {showOutdoorIndoorModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center mb-6">
                            <div className="text-4xl mb-3">{getEmotionEmoji(String(emotionResult?.emotion ?? ''))}</div>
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

            
            {showDataConsentModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center mb-6">
                            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <MessageCircle className="h-8 w-8 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Data Storage Consent</h3>
                            <p className="text-gray-600">
                                Would you like us to store your emotion analysis data to provide more personalized suggestions in the future?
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

            
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <LogOut className="h-8 w-8 text-orange-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Logout</h3>
                            <p className="text-gray-600 mb-6">Are you sure you want to logout? Your current text analysis will be lost.</p>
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

export default TextRecognitionPage;
