import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MessageCircle, Mic, LogOut, User, History, Heart, Menu, X, Lock, Edit, Trash2, BarChart3, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout, userProfile } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showHamburgerMenu, setShowHamburgerMenu] = useState(false);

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

  const handleMenuItemClick = (path: string) => {
    setShowHamburgerMenu(false);
    if (path === 'logout') {
      handleLogout();
    } else if (path === 'intro') {
      navigate('/');
    } else {
      navigate(path);
    }
  };
  const analysisOptions = [
    {
      id: 'facial',
      title: 'Facial Recognition',
      description: 'Analyze emotions through facial expressions using advanced computer vision',
      icon: Camera,
      color: 'from-blue-500 to-blue-600',
      hoverColor: 'from-blue-600 to-blue-700',
      path: '/facial-recognition',
      features: ['Real-time analysis', 'High accuracy detection', 'Privacy-focused processing', 'Works in any lighting'],
      technology: ['FER+ Deep Learning Model', 'TensorFlow.js', 'Computer Vision', 'Facial Landmark Detection'],
      accuracy: '92%',
      steps: [
        'Click "Start Camera" to activate',
        'Position face in camera view',
        'Click "Capture & Analyze"',
        'Confirm detected emotion',
        'Get personalized suggestions'
      ]
    },
    {
      id: 'text',
      title: 'Text Analysis',
      description: 'Understand emotions through written text using natural language processing',
      icon: MessageCircle,
      color: 'from-green-500 to-green-600',
      hoverColor: 'from-green-600 to-green-700',
      path: '/text-recognition',
      features: ['Context-aware analysis', 'Multi-language support', 'Sentiment detection', 'Advanced NLP models'],
      technology: ['DistilBERT Transformer', 'RoBERTa Model', 'Ensemble Learning', 'Natural Language Processing'],
      accuracy: '89%',
      steps: [
        'Write about your feelings',
        'Choose AI model (Ensemble recommended)',
        'Click "Analyze with AI"',
        'Review emotion results',
        'Choose data storage preference'
      ]
    },
    {
      id: 'voice',
      title: 'Voice Recognition',
      description: 'Analyze emotions through speech patterns and vocal characteristics',
      icon: Mic,
      color: 'from-purple-500 to-purple-600',
      hoverColor: 'from-purple-600 to-purple-700',
      path: '/voice-recognition',
      features: ['Voice pattern analysis', 'Tone recognition', 'Speech-to-emotion mapping', 'Real-time processing'],
      technology: ['Wav2Vec2 Model', 'Speech Processing', 'Audio Feature Extraction', 'Emotion Classification'],
      accuracy: '87%',
      steps: [
        'Click "Start Recording"',
        'Speak about your feelings',
        'Click "Stop Recording"',
        'Click "Analyze Emotion"',
        'Confirm and get suggestions'
      ]
    }
  ];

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
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            
            <button
              onClick={() => setShowHamburgerMenu(!showHamburgerMenu)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="Menu"
            >
              <Menu className="h-6 w-6" />
            </button>
           
            <div>
              <h1 className="text-2xl font-bold">MOODMATE Dashboard</h1>
              <p className="text-green-100">Your mental wellness companion</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {userProfile && (
              <div className="text-right">
                <p className="font-semibold">Welcome, {userProfile.firstName}!</p>
                <p className="text-sm text-green-200">{userProfile.email}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title={userProfile ? `Logout ${userProfile.firstName}` : 'Logout'}
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      
      {showHamburgerMenu && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowHamburgerMenu(false)}>
          <div 
            className="fixed top-0 left-0 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out"
            onClick={(e) => e.stopPropagation()}
          >
            
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <User className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Account Menu</h2>
                    {userProfile && (
                      <p className="text-sm text-green-200">{userProfile.firstName} {userProfile.lastName}</p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setShowHamburgerMenu(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            
            <div className="p-4 space-y-2">
              <button
                onClick={() => handleMenuItemClick('/account-details')}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 rounded-lg transition-colors"
              >
                <User className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-gray-800">Account Details</span>
              </button>

              <button
                onClick={() => handleMenuItemClick('/change-password')}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Lock className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-gray-800">Change Password</span>
              </button>

              <button
                onClick={() => handleMenuItemClick('/history')}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 rounded-lg transition-colors"
              >
                <History className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-gray-800">History</span>
              </button>

              <button
                onClick={() => handleMenuItemClick('/edit-profile')}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-gray-800">Edit Profile</span>
              </button>

              <button
                onClick={() => handleMenuItemClick('/saved-places')}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 rounded-lg transition-colors"
              >
                <MapPin className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-gray-800">Saved Places</span>
              </button>

              <div className="border-t border-gray-200 my-4"></div>

              <button
                onClick={() => handleMenuItemClick('logout')}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="h-5 w-5 text-gray-600" />
                <span className="font-medium text-gray-800">Logout</span>
              </button>

              <button
                onClick={() => handleMenuItemClick('/delete-account')}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-red-50 rounded-lg transition-colors text-red-600"
              >
                <Trash2 className="h-5 w-5 text-red-600" />
                <span className="font-medium">Delete Account</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto p-6">
        
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 mb-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Heart className="h-10 w-10 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              How are you feeling today?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Choose your preferred method to analyze your emotions and receive personalized recommendations 
              for your mental wellness journey.
            </p>
          </div>
        </div>

        
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {analysisOptions.map((option) => (
            <div
              key={option.id}
              className="group bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-2 h-[850px] flex flex-col"
              onClick={() => navigate(option.path)}
            >
              <div className={`h-2 bg-gradient-to-r ${option.color}`}></div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center mb-6">
                  <div className={`w-14 h-14 bg-gradient-to-br ${option.color} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <option.icon className="h-7 w-7 text-white" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-xl font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">
                      {option.title}
                    </h3>
                  </div>
                </div>
                
                <p className="text-gray-600 mb-4 leading-relaxed text-sm">
                  {option.description}
                </p>
                
                
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-800 mb-2 text-sm">Technology:</h4>
                  <div className="space-y-1">
                    {option.technology.map((tech, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                        <span className="text-xs text-gray-600">{tech}</span>
                      </div>
                    ))}
                  </div>
                </div>

                
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-800 mb-2 text-sm">Features:</h4>
                  <div className="space-y-1">
                    {option.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                        <span className="text-xs text-gray-600">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                
                <div className="mb-4">
                  <h4 className="font-semibold text-gray-800 mb-2 text-sm">Accuracy Rate:</h4>
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 bg-gradient-to-r ${option.color} rounded-full transition-all duration-500`}
                        style={{ width: option.accuracy }}
                      ></div>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{option.accuracy}</span>
                  </div>
                </div>

                
                <div className="mb-6 flex-1">
                  <h4 className="font-semibold text-gray-800 mb-3 text-sm">How to Use:</h4>
                  <div className="space-y-2">
                    {option.steps.map((step, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className={`w-6 h-6 bg-gradient-to-br ${option.color} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5`}>
                          {index + 1}
                        </div>
                        <span className="text-xs text-gray-600 leading-relaxed">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button className={`w-full py-3 px-6 bg-gradient-to-r ${option.color} hover:${option.hoverColor} text-white rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl mt-auto`}>
                  Start Analysis
                </button>
              </div>
            </div>
          ))}
        </div>

        
        {userProfile && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-8 text-center">
            <div className="flex items-center justify-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-800">{userProfile.analysisHistory || 0}</p>
                <p className="text-gray-600">Total Emotion Analyses Completed</p>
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

export default Dashboard;