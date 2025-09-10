import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, History, Calendar, Camera, MessageCircle, Mic, TrendingUp, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HistoryEntry {
    id: number;
    emotion: string;
    confidence: number;
    analysisType: 'facial' | 'text' | 'voice';
    timestamp: string;
    date: string;
    time: string;
    modelUsed?: string;
}

type FilterType = 'all' | 'facial' | 'text' | 'voice';
type SortBy = 'date' | 'emotion' | 'confidence';

const HistoryPage: React.FC = () => {
    const navigate = useNavigate();
    const { userProfile, logout } = useAuth();
    const [historyData, setHistoryData] = useState<HistoryEntry[]>([]);
    const [filteredData, setFilteredData] = useState<HistoryEntry[]>([]);
    const [filterType, setFilterType] = useState<FilterType>('all');
    const [sortBy, setSortBy] = useState<SortBy>('date');
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    useEffect(() => {
        if (userProfile && userProfile.email !== 'guest@moodmate.demo') {
            const historyKey = `emotionHistory_${userProfile.email}`;
            const savedHistory = localStorage.getItem(historyKey);
            if (savedHistory) {
                const history = JSON.parse(savedHistory) as HistoryEntry[];
                setHistoryData(history);
                setFilteredData(history);
            }
        }
    }, [userProfile]);

    useEffect(() => {
        let filtered = historyData;

        if (filterType !== 'all') {
            filtered = historyData.filter(entry => entry.analysisType === filterType);
        }

        filtered = [...filtered].sort((a, b) => {
            switch (sortBy) {
                case 'date':
                    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
                case 'emotion':
                    return a.emotion.localeCompare(b.emotion);
                case 'confidence':
                    return b.confidence - a.confidence;
                default:
                    return 0;
            }
        });

        setFilteredData(filtered);
    }, [historyData, filterType, sortBy]);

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

    const getAnalysisIcon = (type: HistoryEntry['analysisType']) => {
        switch (type) {
            case 'facial':
                return <Camera className="h-5 w-5" />;
            case 'text':
                return <MessageCircle className="h-5 w-5" />;
            case 'voice':
                return <Mic className="h-5 w-5" />;
            default:
                return <MessageCircle className="h-5 w-5" />;
        }
    };

    const getEmotionStats = () => {
        const emotionCounts: Record<string, number> = {};
        historyData.forEach(entry => {
            emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
        });

        const sortedEmotions = Object.entries(emotionCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3);

        return sortedEmotions; 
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

    if (!userProfile) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
                    <p className="text-gray-600 mb-6">Please log in to view your history.</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        Go to Login
                    </button>
                </div>
            </div>
        );
    }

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
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                            title="Back to Dashboard"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                        <div className="flex items-center space-x-3">
                            <History className="h-8 w-8" />
                            <div>
                                <h1 className="text-2xl font-bold">Emotion Analysis History</h1>
                                <p className="text-green-100">Your mental wellness journey over time</p>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        title="Logout"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>
            </div>

            <div className="relative z-10 max-w-6xl mx-auto p-6">
                
                <div className="grid md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-2">{historyData.length}</div>
                        <p className="text-gray-600">Total Analyses</p>
                    </div>

                    {getEmotionStats().map(([emotion, count]) => (
                        <div key={emotion} className="bg-white rounded-xl shadow-lg p-6 text-center">
                            <div className="flex items-center justify-center mb-2">
                                <span className="text-2xl mr-2">{getEmotionEmoji(emotion)}</span>
                                <span className="text-2xl font-bold" style={{ color: getEmotionColor(emotion) }}>
                                    {count}
                                </span>
                            </div>
                            <p className="text-gray-600 capitalize">Most {emotion}</p>
                        </div>
                    ))}
                </div>

                
                <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                    <div className="flex flex-wrap gap-4 items-center justify-between">
                        <div className="flex flex-wrap gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Type</label>
                                <select
                                    value={filterType}
                                    onChange={(e) => setFilterType(e.target.value as FilterType)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="all">All Types</option>
                                    <option value="facial">Facial Recognition</option>
                                    <option value="text">Text Analysis</option>
                                    <option value="voice">Voice Recognition</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Sort by</label>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as SortBy)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                >
                                    <option value="date">Date (Newest First)</option>
                                    <option value="emotion">Emotion (A-Z)</option>
                                    <option value="confidence">Confidence (High-Low)</option>
                                </select>
                            </div>
                        </div>

                        <div className="text-sm text-gray-600">
                            Showing {filteredData.length} of {historyData.length} entries
                        </div>
                    </div>
                </div>

                
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    {filteredData.length === 0 ? (
                        <div className="p-12 text-center">
                            <History className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">No History Found</h3>
                            <p className="text-gray-600 mb-6">
                                {historyData.length === 0
                                    ? "You haven't performed any emotion analyses yet. Start by analyzing your emotions!"
                                    : 'No entries match your current filter. Try adjusting your filters.'}
                            </p>
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                            >
                                Start Analysis
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-200">
                            {filteredData.map((entry) => (
                                <div key={entry.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-4">
                                            
                                            <div
                                                className="flex items-center space-x-3"
                                            >
                                                <div
                                                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                                                    style={{ backgroundColor: getEmotionColor(entry.emotion) }}
                                                >
                                                    {getEmotionEmoji(entry.emotion)}
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-800 capitalize">{entry.emotion}</h3>
                                                    <p className="text-sm text-gray-600">{entry.confidence.toFixed(1)}% confidence</p>
                                                </div>
                                            </div>

                                            
                                            <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full">
                                                {getAnalysisIcon(entry.analysisType)}
                                                <span className="text-sm font-medium text-gray-700 capitalize">{entry.analysisType}</span>
                                            </div>

                                            
                                            {entry.modelUsed && (
                                                <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                                    {entry.modelUsed}
                                                </div>
                                            )}
                                        </div>

                                        
                                        <div className="text-right">
                                            <div className="flex items-center space-x-2 text-gray-600">
                                                <Calendar className="h-4 w-4" />
                                                <span className="text-sm">{entry.date}</span>
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">{entry.time}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                
                {historyData.length > 0 && (
                    <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
                        <div className="flex items-center space-x-3 mb-6">
                            <TrendingUp className="h-6 w-6 text-green-600" />
                            <h3 className="text-xl font-bold text-gray-800">Your Insights</h3>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="p-4 bg-green-50 rounded-lg">
                                <h4 className="font-semibold text-green-800 mb-2">Most Common Emotion</h4>
                                <div className="flex items-center space-x-2">
                                    <span className="text-2xl">{getEmotionEmoji(getEmotionStats()[0]?.[0] || 'neutral')}</span>
                                    <span className="font-medium capitalize">{getEmotionStats()[0]?.[0] || 'None'}</span>
                                    <span className="text-sm text-gray-600">({getEmotionStats()[0]?.[1] || 0} times)</span>
                                </div>
                            </div>

                            <div className="p-4 bg-blue-50 rounded-lg">
                                <h4 className="font-semibold text-blue-800 mb-2">Analysis Streak</h4>
                                <p className="text-2xl font-bold text-blue-600">
                                    {historyData.length > 0 ? Math.min(historyData.length, 7) : 0} days
                                </p>
                                <p className="text-sm text-gray-600">Keep tracking your emotions!</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <LogOut className="h-8 w-8 text-orange-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Logout</h3>
                            <p className="text-gray-600 mb-6">Are you sure you want to logout from MOODMATE?</p>
                            <div className="flex gap-3">
                                <button
                                    onClick={cancelLogout}
                                    className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmLogout}
                                    className="flex-1 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HistoryPage;
