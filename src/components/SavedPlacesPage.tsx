import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, ExternalLink, Trash2, LogOut, Calendar, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface SavedPlace {
  id: string;
  name: string;
  query: string;
  emotion: string;
  activityType: string;
  savedAt: string;
  suggestion: string;
}

const SavedPlacesPage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, logout } = useAuth();
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    if (userProfile && userProfile.email !== 'guest@moodmate.demo') {
      const savedPlacesKey = `savedPlaces_${userProfile.email}`;
      const places = localStorage.getItem(savedPlacesKey);
      if (places) {
        setSavedPlaces(JSON.parse(places));
      }
    }
  }, [userProfile]);

  const openGoogleMaps = (query: string) => {
    const encodedQuery = encodeURIComponent(query);
    const googleMapsUrl = `https://www.google.com/maps/search/${encodedQuery}`;
    window.open(googleMapsUrl, '_blank');
  };

  const removePlace = (placeId: string) => {
    if (userProfile && userProfile.email !== 'guest@moodmate.demo') {
      const updatedPlaces = savedPlaces.filter(place => place.id !== placeId);
      setSavedPlaces(updatedPlaces);
      
      const savedPlacesKey = `savedPlaces_${userProfile.email}`;
      localStorage.setItem(savedPlacesKey, JSON.stringify(updatedPlaces));
    }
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
    return emojis[emotion.toLowerCase()] || '🤔';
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
    return colors[emotion.toLowerCase()] || '#6B7280';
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
          <p className="text-gray-600 mb-6">Please log in to view your saved places.</p>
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
        className="absolute inset-0 bg-cover bg-center bg-no-repeat -z-10"
        style={{
          backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/80 via-green-800/70 to-green-700/80 -z-10"></div>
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
              <MapPin className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">Saved Places</h1>
                <p className="text-green-100">Your favorite wellness locations</p>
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
        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {savedPlaces.length}
            </div>
            <p className="text-gray-600">Total Saved Places</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {new Set(savedPlaces.map(p => p.emotion)).size}
            </div>
            <p className="text-gray-600">Emotions Covered</p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">
              {savedPlaces.filter(p => p.activityType === 'outdoor').length}
            </div>
            <p className="text-gray-600">Outdoor Locations</p>
          </div>
        </div>

        
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {savedPlaces.length === 0 ? (
            <div className="p-12 text-center">
              <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Saved Places Yet</h3>
              <p className="text-gray-600 mb-6">
                Start analyzing your emotions and save outdoor activity locations to build your personal wellness map!
              </p>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Start Emotion Analysis
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {savedPlaces.map((place) => (
                <div key={place.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      
                      <div 
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: getEmotionColor(place.emotion) }}
                      >
                        {getEmotionEmoji(place.emotion)}
                      </div>

                      
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800 mb-1">{place.name}</h3>
                        <p className="text-gray-600 text-sm mb-2">{place.suggestion}</p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(place.savedAt).toLocaleDateString()}
                          </span>
                          <span className="capitalize">{place.emotion} • {place.activityType}</span>
                        </div>
                      </div>
                    </div>

                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openGoogleMaps(place.query)}
                        className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                        title={`Find ${place.query} on Google Maps`}
                      >
                        <MapPin className="h-4 w-4" />
                        <span className="hidden sm:inline">Open Maps</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>

                      <button
                        onClick={() => removePlace(place.id)}
                        className="flex items-center gap-2 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                        title="Remove from saved places"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        
        <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-xl p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">💡 Tips for Using Saved Places</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
              <span>Save places during outdoor emotion analysis to build your personal wellness map</span>
            </div>
            <div className="flex items-start gap-2">
              <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
              <span>Revisit saved places when experiencing similar emotions for proven relief</span>
            </div>
            <div className="flex items-start gap-2">
              <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
              <span>Each saved place is linked to the emotion and suggestion that led you there</span>
            </div>
            <div className="flex items-start gap-2">
              <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
              <span>Use "Open Maps" to get directions and explore nearby similar locations</span>
            </div>
          </div>
        </div>
      </div>

      
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Confirm Logout</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to logout from MOODMATE?
              </p>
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

export default SavedPlacesPage;