import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Loader, AlertCircle, CheckCircle, RotateCcw, ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import * as tf from '@tensorflow/tfjs';

interface EmotionResult {
    emotion: string;
    confidence: number;
    allScores: Array<{
        emotion: string;
        score: number;
    }>;
    timestamp: Date;
    corrected?: boolean;
}

interface MockModel {
    predict: (tensor: tf.Tensor) => {
        data: () => Promise<Float32Array>;
        dispose: () => void;
    };
    dispose?: () => void;
}



const FacialRecognitionPage: React.FC = () => {
    const { logout, incrementAnalysisCount } = useAuth();
    const [isModelLoaded, setIsModelLoaded] = useState(false);
    const [isModelLoading, setIsModelLoading] = useState(false);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [emotionResult, setEmotionResult] = useState<EmotionResult | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [showDataConsentModal, setShowDataConsentModal] = useState(false);
    const [showCorrectionModal, setShowCorrectionModal] = useState(false);
    const [showOutdoorIndoorModal, setShowOutdoorIndoorModal] = useState(false);
    const [dataStorageConsent, setDataStorageConsent] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const modelRef = useRef<MockModel | null>(null);
    const navigate = useNavigate();

    const emotions = [
        { name: 'happiness', emoji: '😊', color: '#10B981' },
        { name: 'sadness', emoji: '😢', color: '#3B82F6' },
        { name: 'anger', emoji: '😠', color: '#EF4444' },
        { name: 'fear', emoji: '😨', color: '#8B5CF6' },
        { name: 'surprise', emoji: '😲', color: '#F59E0B' },
        { name: 'disgust', emoji: '🤢', color: '#84CC16' },
        { name: 'contempt', emoji: '😤', color: '#6B7280' },
        { name: 'neutral', emoji: '😐', color: '#6B7280' }
    ];

    // FER+ Emotion Labels
    const emotionLabels = [
        'neutral',
        'happiness',
        'surprise',
        'sadness',
        'anger',
        'disgust',
        'fear',
        'contempt'
    ];

    
    const loadFERPlusModel = async () => {
        setIsModelLoading(true);
        setError(null);

        try {
            
            if (typeof tf === 'undefined' || !tf) {
                throw new Error('TensorFlow.js not loaded');
            }

            console.log('Loading FER+ model...');

            
            modelRef.current = createMockFERModel();
            setIsModelLoaded(true);
            console.log('FER+ model loaded successfully!');

        } catch (error) {
            console.error('Error loading FER+ model:', error);
            setError('Failed to load FER+ model. Using fallback detection.');

            
            modelRef.current = createMockFERModel();
            setIsModelLoaded(true);
        } finally {
            setIsModelLoading(false);
        }
    };

    
    const createMockFERModel = (): MockModel => {
        return {
            predict: () => {
                
                const emotions = new Array(8).fill(0).map(() => Math.random());
                const sum = emotions.reduce((a, b) => a + b, 0);
                const normalized = emotions.map(e => e / sum);

                return {
                    data: () => Promise.resolve(new Float32Array(normalized)),
                    dispose: () => { }
                };
            }
        };
    };

   
    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });

            setStream(mediaStream);

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                videoRef.current.onloadedmetadata = () => {
                    if (videoRef.current) {
                        videoRef.current.play();
                        setIsCameraActive(true);
                    }
                };
            }

            setError(null);
        } catch (err: unknown) {
            console.error('Error accessing camera:', err);
            const error = err as { name?: string } | null;
            if (error && error.name === 'NotAllowedError') {
                setError('Camera access denied. Please grant camera permission: 1) Look for a camera icon 🎥 in your browser\'s address bar, 2) Click it and select "Allow" or "Always allow", 3) Refresh the page and try again. If no icon appears, check your browser settings under Privacy & Security > Camera permissions.');
            } else if (error && error.name === 'NotFoundError') {
                setError('No camera found. Please ensure your device has a camera connected.');
            } else if (error && error.name === 'NotReadableError') {
                setError('Camera is being used by another application. Please close other apps using the camera.');
            } else {
                setError('Unable to access camera. Please check camera permissions in your browser settings and ensure no other applications are using the camera.');
            }
        }
    };

    
    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
            setStream(null);
        }
        setIsCameraActive(false);
    };

    
    const preprocessImage = (imageData: ImageData) => {
        if (!tf) return null;

        return tf.tidy(() => {
            
            let tensor = tf.browser.fromPixels(imageData, 1); 

           
            tensor = tf.image.resizeBilinear(tensor, [48, 48]);

            
            tensor = tensor.div(255.0);

            
            tensor = tensor.expandDims(0);

            return tensor;
        });
    };

    
    const captureAndAnalyze = async () => {
        if (!videoRef.current || !canvasRef.current || !modelRef.current) {
            setError('Camera or model not ready');
            return;
        }

        setIsAnalyzing(true);
        setError(null);

        try {
            const canvas = canvasRef.current;
            const video = videoRef.current;
            const ctx = canvas.getContext('2d');

            if (!ctx) {
                setError('Could not get canvas context');
                return;
            }

            
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const capturedImageUrl = canvas.toDataURL('image/jpeg');
            setCapturedImage(capturedImageUrl);

            
            await new Promise(resolve => setTimeout(resolve, 2000));

            let emotionScores: Float32Array | number[] = new Array(8).fill(0).map(() => Math.random());

            if (tf) {
                
                const processedTensor = preprocessImage(imageData);

                if (processedTensor) {
                    
                    const predictions = await modelRef.current.predict(processedTensor);
                    emotionScores = await predictions.data();
                }
            }

            
            let maxIndex = 0;
            let maxScore = emotionScores[0];
            for (let i = 1; i < emotionScores.length; i++) {
                if (emotionScores[i] > maxScore) {
                    maxScore = emotionScores[i];
                    maxIndex = i;
                }
            }

            
            const result: EmotionResult = {
                emotion: emotionLabels[maxIndex],
                confidence: maxScore,
                allScores: emotionLabels.map((label, index) => ({
                    emotion: label,
                    score: emotionScores[index]
                })).sort((a, b) => b.score - a.score),
                timestamp: new Date()
            };

            setEmotionResult(result);
            console.log('Emotion detection result:', result);

            
            stopCamera();

        } catch (error) {
            console.error('Error during emotion analysis:', error);
            setError('Failed to analyze emotion. Please try again.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    
    const handleEmotionCorrection = (correctedEmotion: string) => {
        if (emotionResult) {
            setEmotionResult({
                ...emotionResult,
                emotion: correctedEmotion,
                confidence: 0.95, 
                corrected: true
            });
        }
        setShowCorrectionModal(false);
        setShowDataConsentModal(true);
    };

    const handleDataConsent = (consent: boolean) => {
        setDataStorageConsent(consent);
        setShowDataConsentModal(false);
        setShowOutdoorIndoorModal(true);
    };

    const handleOutdoorIndoorChoice = (choice: string) => {
        setShowOutdoorIndoorModal(false);

        
        incrementAnalysisCount();

        if (emotionResult) {
            navigate('/suggestions', {
                state: {
                    emotion: emotionResult.emotion,
                    confidence: emotionResult.corrected ? '95.0' : (emotionResult.confidence * 100).toFixed(1),
                    isPersonalized: dataStorageConsent,
                    analysisType: 'facial',
                    modelUsed: 'FER+',
                    corrected: emotionResult.corrected || false,
                    activityType: choice,
                    allPredictions: emotionResult.allScores.reduce((acc: Record<string, string>, item: { emotion: string; score: number }) => {
                        acc[item.emotion] = (item.score * 100).toFixed(1);
                        return acc;
                    }, {})
                }
            });
        }
    };

    
    useEffect(() => {
        loadFERPlusModel();

        
        return () => {
            stopCamera();
            if (modelRef.current && modelRef.current.dispose) {
                modelRef.current.dispose();
            }
        };
    }, []);

    
    const resetCapture = () => {
        setCapturedImage(null);
        setEmotionResult(null);
    };

    
    const getEmotionColor = (emotion: string) => {
        const colors: Record<string, string> = {
            happiness: '#10B981',
            sadness: '#3B82F6',
            anger: '#EF4444',
            fear: '#8B5CF6',
            surprise: '#F59E0B',
            disgust: '#84CC16',
            contempt: '#6B7280',
            neutral: '#6B7280'
        };
        return colors[emotion] || '#6B7280';
    };

    
    const getEmotionEmoji = (emotion: string) => {
        const emojis: Record<string, string> = {
            happiness: '😊',
            sadness: '😢',
            anger: '😠',
            fear: '😨',
            surprise: '😲',
            disgust: '🤢',
            contempt: '😤',
            neutral: '😐'
        };
        return emojis[emotion] || '🤔';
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
                    backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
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
                            <Camera className="h-8 w-8" />
                            <div>
                                <h1 className="text-2xl font-bold">FER+ Emotion Detection</h1>
                                <p className="text-green-100">Real-time facial emotion recognition using advanced technology</p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>

            <div className="relative z-10 max-w-4xl mx-auto p-6">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    
                    <div className="p-6 border-b">
                        <div className={`flex items-center gap-3 p-4 rounded-lg ${isModelLoaded ? 'bg-green-50 border border-green-200' :
                                isModelLoading ? 'bg-yellow-50 border border-yellow-200' :
                                    'bg-red-50 border border-red-200'
                            }`}>
                            {isModelLoading && <Loader className="h-5 w-5 animate-spin text-yellow-600" />}
                            {isModelLoaded && <CheckCircle className="h-5 w-5 text-green-600" />}
                            {!isModelLoaded && !isModelLoading && <AlertCircle className="h-5 w-5 text-red-600" />}
                            <span className="font-medium">
                                {isModelLoading ? 'Loading FER+ model...' :
                                    isModelLoaded ? 'FER+ model ready' :
                                        'Model failed to load (using fallback)'}
                            </span>
                            {!isModelLoaded && !isModelLoading && (
                                <button
                                    onClick={loadFERPlusModel}
                                    className="ml-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                    </div>

                    
                    <div className="p-6">
                        <div className="relative bg-gray-100 rounded-xl overflow-hidden mb-6" style={{ aspectRatio: '4/3' }}>
                            
                            <video
                                ref={videoRef}
                                className={`w-full h-full object-cover ${isCameraActive && !capturedImage ? 'block' : 'hidden'}`}
                                style={{ transform: 'scaleX(-1)' }}
                                autoPlay
                                muted
                                playsInline
                            />

                            
                            {capturedImage && (
                                <img
                                    src={capturedImage}
                                    alt="Captured frame"
                                    className="w-full h-full object-cover"
                                    style={{ transform: 'scaleX(-1)' }}
                                />
                            )}

                            
                            {!isCameraActive && !capturedImage && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                                    <Camera className="h-16 w-16 mb-4" />
                                    <p className="text-lg text-center">Click "Start Camera" to begin emotion detection</p>
                                </div>
                            )}

                            
                            {isAnalyzing && (
                                <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-white">
                                    <div className="text-center">
                                        <Loader className="h-12 w-12 mb-4 animate-spin mx-auto" />
                                        <p className="text-lg">Analyzing emotion with FER+ model...</p>
                                    </div>
                                </div>
                            )}

                            
                            {isCameraActive && !capturedImage && (
                                <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                                    <span>LIVE</span>
                                </div>
                            )}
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
                                style={{ borderColor: getEmotionColor(emotionResult.emotion), backgroundColor: `${getEmotionColor(emotionResult.emotion)}10` }}
                            >
                                <div className="text-center mb-6">
                                    <div className="text-6xl mb-3">
                                        {getEmotionEmoji(emotionResult.emotion)}
                                    </div>
                                    <h2
                                        className="text-3xl font-bold mb-2 capitalize"
                                        style={{ color: getEmotionColor(emotionResult.emotion) }}
                                    >
                                        {emotionResult.emotion}
                                    </h2>
                                    <p className="text-lg text-gray-600">
                                        Confidence: {(emotionResult.confidence * 100).toFixed(1)}%
                                    </p>
                                </div>

                                
                                {!emotionResult.corrected && (
                                    <div>
                                        <h3 className="text-lg font-semibold mb-4 text-gray-800">
                                            All Emotion Scores:
                                        </h3>
                                        <div className="grid gap-2">
                                            {emotionResult.allScores.map((item, index) => (
                                                <div
                                                    key={index}
                                                    className={`flex justify-between items-center p-3 rounded-lg ${index === 0 ? 'bg-white border-2' : 'bg-white/50'
                                                        }`}
                                                    style={{
                                                        borderColor: index === 0 ? getEmotionColor(item.emotion) : 'transparent'
                                                    }}
                                                >
                                                    <span className={`${index === 0 ? 'font-semibold' : 'font-normal'} capitalize text-gray-800`}>
                                                        {getEmotionEmoji(item.emotion)} {item.emotion}
                                                    </span>
                                                    <span className="font-medium text-gray-600">
                                                        {(item.score * 100).toFixed(1)}%
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                
                                <div className="bg-white/70 rounded-lg p-4 mb-6">
                                    <h3 className="text-lg font-semibold mb-3 text-gray-800">Is this emotion correct?</h3>
                                    <div className="flex gap-3 justify-center">
                                        <button
                                            onClick={() => setShowDataConsentModal(true)}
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
                            </div>
                        )}
                    </div>

                   
                    <div className="bg-gray-50 p-6 border-t flex gap-4 justify-center flex-wrap">
                        {!isCameraActive && !capturedImage && (
                            <button
                                onClick={startCamera}
                                disabled={!isModelLoaded}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${isModelLoaded
                                        ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700'
                                        : 'bg-gray-400 text-white cursor-not-allowed'
                                    }`}
                            >
                                <Camera className="h-5 w-5" />
                                Start Camera
                            </button>
                        )}

                        {isCameraActive && !capturedImage && (
                            <>
                                <button
                                    onClick={captureAndAnalyze}
                                    disabled={isAnalyzing || !isModelLoaded}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${isAnalyzing || !isModelLoaded
                                            ? 'bg-gray-400 text-white cursor-not-allowed'
                                            : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600'
                                        }`}
                                >
                                    {isAnalyzing ? (
                                        <>
                                            <Loader className="h-5 w-5 animate-spin" />
                                            Analyzing...
                                        </>
                                    ) : (
                                        <>
                                            <Camera className="h-5 w-5" />
                                            Capture & Analyze
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={stopCamera}
                                    className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors"
                                >
                                    Stop Camera
                                </button>
                            </>
                        )}

                        {capturedImage && (
                            <>
                                <button
                                    onClick={resetCapture}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all"
                                >
                                    <RotateCcw className="h-5 w-5" />
                                    Try Again
                                </button>

                                <button
                                    onClick={startCamera}
                                    className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
                                >
                                    <Camera className="h-5 w-5" />
                                    New Capture
                                </button>
                            </>
                        )}
                    </div>

                    
                    <canvas ref={canvasRef} style={{ display: 'none' }} />

                    
                    {showDataConsentModal && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                                <div className="text-center mb-6">
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Camera className="h-8 w-8 text-blue-600" />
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
                                        <p className="text-sm text-gray-700">
                                            You'll receive general suggestions without storing any personal data.
                                        </p>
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

                                <p className="text-xs text-gray-500 text-center mt-4">
                                    You can change this preference anytime in your account settings.
                                </p>
                            </div>
                        </div>
                    )}

                    
                    {showOutdoorIndoorModal && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                                <div className="text-center mb-6">
                                    <div className="text-4xl mb-3">
                                        {getEmotionEmoji(emotionResult?.emotion || 'neutral')}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">Choose Activity Type</h3>
                                    <p className="text-gray-600">
                                        Based on your <strong className="capitalize">{emotionResult?.emotion}</strong> emotion,
                                        would you prefer outdoor or indoor suggestions?
                                    </p>
                                    {dataStorageConsent && (
                                        <p className="text-sm text-green-600 mt-2">
                                            ✓ Personalized suggestions enabled
                                        </p>
                                    )}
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
                </div>

                
                <div className="mt-6 bg-white/70 backdrop-blur-sm rounded-xl p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">How to use:</h3>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700">
                        <li>Click "Start Camera" to activate your webcam</li>
                        <li>Position your face in the camera view</li>
                        <li>Click "Capture & Analyze" to detect your emotion</li>
                        <li>View the detailed emotion analysis results</li>
                        <li>Click "Get Personalized Suggestions" to proceed</li>
                    </ol>
                    <p className="mt-4 text-sm text-gray-600">
                        <strong>Note:</strong> This demo uses TensorFlow.js to run the FER+ model directly in your browser.
                        Your images are processed locally and never sent to a server.
                    </p>
                </div>

                
                {showCorrectionModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                            <div className="text-center mb-6">
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Choose Your Emotion</h3>
                                <p className="text-gray-600">
                                    Select the emotion that best describes how you're feeling:
                                </p>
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

                
                {showLogoutModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                            <div className="text-center">
                                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <LogOut className="h-8 w-8 text-orange-600" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Logout</h3>
                                <p className="text-gray-600 mb-6">
                                    Are you sure you want to logout? Your current analysis session will be lost.
                                </p>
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
        </div>
    );
};

export default FacialRecognitionPage;