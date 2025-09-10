import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, LogOut, Star, Send, CheckCircle, MessageCircle, Camera, MapPin, ExternalLink, Bookmark } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const SuggestionsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, userProfile, saveEmotionAnalysis } = useAuth();
  
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [starRating, setStarRating] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [savedPlaces, setSavedPlaces] = useState<string[]>([]);
  const [userReviews, setUserReviews] = useState<any[]>([]);

  
  const {
    emotion = 'neutral',
    confidence = '0',
    isPersonalized = false,
    analysisType = 'facial',
    modelUsed = 'Unknown',
    corrected = false,
    activityType = 'outdoor',
    allPredictions = {}
  } = location.state || {};

  
  useEffect(() => {
    if (userProfile && userProfile.email !== 'guest@moodmate.demo') {
      const savedPlacesKey = `savedPlaces_${userProfile.email}`;
      const places = localStorage.getItem(savedPlacesKey);
      if (places) {
        const parsedPlaces = JSON.parse(places);
        setSavedPlaces(parsedPlaces.map((p: any) => p.id));
      }
    }
  }, [userProfile]);

  
  useEffect(() => {
    if (userProfile && userProfile.email !== 'guest@moodmate.demo') {
      const savedReviews = localStorage.getItem('moodmate_user_reviews');
      if (savedReviews) {
        setUserReviews(JSON.parse(savedReviews));
      }
    }
  }, []);

  
  useEffect(() => {
    if (emotion && analysisType && userProfile) {
      saveEmotionAnalysis({
        emotion,
        confidence: parseFloat(confidence) || 0,
        analysisType,
        timestamp: new Date().toISOString(),
        modelUsed
      });
    }
  }, [emotion, analysisType, confidence, modelUsed, userProfile, saveEmotionAnalysis]);
  const outdoorSuggestions: Record<string, string[]> = {
    happiness: [
      'Go for a celebratory walk or jog in the park|parks near me',
      'Have a picnic with friends or family|picnic areas near me',
      'Play outdoor sports or games|sports facilities near me',
      'Take photos of beautiful scenery|scenic viewpoints near me',
      'Go on a nature hike to maintain your positive mood|hiking trails near me',
      'Spend time in a garden or with plants|botanical gardens near me',
      'Watch the sunrise or sunset for perspective|scenic overlooks near me',
      'Go cycling or bike riding in nature|bike trails near me',
      'Have an outdoor barbecue or cookout|parks with grills near me'
    ],
    sadness: [
      'Take a gentle walk in nature for fresh perspective|nature walks near me',
      'Sit by water (lake, river, ocean) for calming effects|lakes near me',
      'Practice mindful breathing in a peaceful outdoor setting|quiet parks near me',
      'Go for a slow, contemplative walk|walking paths near me',
      'Spend time in a garden or with plants|gardens near me',
      'Watch the sunrise or sunset for perspective|scenic viewpoints near me',
      'Find a quiet bench in a park to reflect|peaceful parks near me',
      'Visit a memorial garden or peaceful outdoor space|memorial gardens near me'
    ],
    anger: [
      'Go for a vigorous run or walk to release tension|running tracks near me',
      'Find a private outdoor space to practice deep breathing|quiet parks near me',
      'Do outdoor physical exercise like hiking or cycling|bike trails near me',
      'Practice martial arts or boxing in an open area|outdoor fitness areas near me',
      'Throw stones into water or punch a tree (safely)|secluded beaches near me',
      'Scream in a secluded natural area to release frustration|remote hiking trails near me',
      'Do intense outdoor workouts like sprints|outdoor gyms near me',
      'Chop wood or do physical outdoor labor|community gardens near me'
    ],
    fear: [
      'Take a walk in a safe, familiar outdoor area|safe walking areas near me',
      'Practice breathing exercises in fresh air|peaceful parks near me',
      'Do grounding exercises in nature|meditation gardens near me',
      'Gentle outdoor movement like walking or stretching|walking paths near me',
      'Sit in sunlight for natural mood boosting|sunny parks near me',
      'Practice courage-building activities in safe outdoor spaces|community parks near me',
      'Visit a busy, well-lit public area for comfort|public squares near me',
      'Take a friend along for outdoor activities|dog parks near me'
    ],
    surprise: [
      'Take a walk to process and integrate the surprise|walking trails near me',
      'Sit in nature and reflect on the unexpected event|quiet gardens near me',
      'Do light physical activity to channel the energy|outdoor exercise areas near me',
      'Practice mindful observation of your surroundings|nature reserves near me',
      'Take deep breaths of fresh air to center yourself|fresh air parks near me',
      'Go somewhere peaceful to think through the situation|peaceful spots near me',
      'Take photos of nature to stay present|scenic photography spots near me',
      'Do gentle stretching outdoors|outdoor yoga areas near me'
    ],
    disgust: [
      'Get fresh air to cleanse your senses|fresh air locations near me',
      'Take a walk to distance yourself from the trigger|clean walking areas near me',
      'Practice breathing exercises in a clean outdoor environment|clean parks near me',
      'Do physical activity to shift your focus|outdoor gyms near me',
      'Spend time in beautiful natural surroundings|beautiful nature spots near me',
      'Practice mindfulness in a pleasant outdoor setting|serene outdoor locations near me',
      'Visit a flower garden for pleasant scents|flower gardens near me',
      'Go to a clean, well-maintained outdoor space|well maintained parks near me'
    ],
    neutral: [
      'Take a casual walk to connect with your surroundings|walking areas near me',
      'Try outdoor photography to engage your creativity|photogenic locations near me',
      'Do some light gardening or plant care|community gardens near me',
      'Practice mindfulness while observing nature|nature observation areas near me',
      'Go for a peaceful bike ride|bike paths near me',
      'Sit outside and journal about your day|outdoor seating areas near me',
      'Explore a new neighborhood on foot|walking neighborhoods near me',
      'Visit an outdoor market or fair|farmers markets near me'
    ],
    contempt: [
      'Take a walk to clear your mind and gain perspective|contemplative walking areas near me',
      'Practice outdoor meditation to release negative feelings|meditation spots near me',
      'Do physical exercise to channel the energy positively|outdoor fitness areas near me',
      'Spend time in nature to reconnect with positivity|uplifting nature spots near me',
      'Practice gratitude while observing natural beauty|scenic nature areas near me',
      'Go for a run to release tension and frustration|running trails near me',
      'Visit a place that inspires you outdoors|inspiring outdoor locations near me',
      'Do volunteer work in nature|environmental volunteer opportunities near me'
    ],
    anxious: [
      'Practice grounding exercises in nature (5-4-3-2-1 technique)|peaceful parks near me',
      'Take slow, mindful walks in a peaceful environment|nature trails near me',
      'Sit under a tree and focus on your breathing|quiet gardens near me',
      'Do gentle outdoor stretching or tai chi|outdoor exercise areas near me',
      'Listen to nature sounds while relaxing outside|nature reserves near me',
      'Practice progressive muscle relaxation in fresh air|meditation gardens near me',
      'Find a calm outdoor space away from crowds|secluded parks near me',
      'Do slow, rhythmic activities like walking|therapeutic walking paths near me'
    ]
  };

  const indoorSuggestions: Record<string, string[]> = {
    happiness: [
      'Dance to your favorite uplifting music',
      'Call a friend or family member to share your joy',
      'Write in a gratitude journal about positive things',
      'Do a creative activity like drawing or crafting',
      'Cook or bake something you enjoy',
      'Watch a feel-good movie or comedy show',
      'Practice a hobby that brings you satisfaction',
      'Organize a fun indoor game or activity',
      'Create art or music to express your happiness'
    ],
    sadness: [
      'Watch a comforting movie or read a good book',
      'Listen to soothing music that resonates with you',
      'Practice gentle indoor stretching or yoga',
      'Write in a journal about your feelings',
      'Call someone you trust for emotional support',
      'Practice self-compassion and self-care activities',
      'Create a cozy space with blankets and tea',
      'Look through happy photos or memories'
    ],
    anger: [
      'Do indoor exercises like jumping jacks or push-ups',
      'Practice deep breathing or guided meditation',
      'Write about what triggered your anger in a journal',
      'Practice progressive muscle relaxation',
      'Listen to calming music to cool down',
      'Do a creative outlet like drawing or crafting',
      'Take a cold shower to help regulate emotions',
      'Punch a pillow or do vigorous cleaning',
      'Practice mindful breathing exercises'
    ],
    fear: [
      'Practice deep breathing exercises to calm your nervous system',
      'Use grounding techniques (5-4-3-2-1 method)',
      'Talk to someone you trust about your fears',
      'Practice progressive muscle relaxation',
      'Listen to calming music or guided meditations',
      'Write about your fears to process them',
      'Do gentle movements like stretching or yoga',
      'Create a safe, comfortable environment',
      'Watch something light and comforting'
    ],
    surprise: [
      'Take a moment to sit quietly and process what happened',
      'Practice deep breathing to center yourself',
      'Write about the surprising event in a journal',
      'Talk to someone about your experience',
      'Do a calming activity to integrate the surprise',
      'Practice mindfulness to stay present',
      'Listen to soothing music while you process',
      'Take time to understand your feelings',
      'Do gentle stretching to release tension'
    ],
    disgust: [
      'Take deep breaths to calm your reaction',
      'Distance yourself from the trigger if possible',
      'Practice self-soothing techniques like deep breathing',
      'Do something pleasant to shift your focus',
      'Take a shower or wash your hands if appropriate',
      'Engage in a comforting activity like reading',
      'Listen to music that makes you feel better',
      'Clean or organize your space',
      'Practice mindfulness to process the feeling'
    ],
    neutral: [
      'Practice mindfulness in daily activities',
      'Read a book or watch an interesting documentary',
      'Try a new hobby or creative activity',
      'Do some light cleaning or organizing',
      'Practice gratitude by listing things you appreciate',
      'Learn something new online or through apps',
      'Do gentle stretching or relaxation exercises',
      'Call a friend or family member',
      'Plan something fun for the future'
    ],
    contempt: [
      'Practice deep breathing to release negative feelings',
      'Write in a journal to process your emotions',
      'Do indoor physical activity to channel the energy',
      'Practice self-reflection and mindfulness',
      'Listen to music that helps shift your mood',
      'Engage in a creative activity as an outlet',
      'Practice gratitude to shift perspective',
      'Do something kind for yourself',
      'Focus on positive aspects of your life'
    ],
    anxious: [
      'Practice deep breathing exercises to calm your nervous system',
      'Use grounding techniques (5-4-3-2-1 method)',
      'Talk to someone you trust about your worries',
      'Practice progressive muscle relaxation',
      'Listen to calming music or guided meditations',
      'Write about your anxious thoughts to process them',
      'Practice guided meditation using an app',
      'Create a calm, organized environment',
      'Do something pleasant to shift your focus',
      'Take a shower or wash your hands if appropriate',
      'Engage in a comforting activity like reading',
      'Listen to music that makes you feel better'
    ]
  };

  
  const openGoogleMaps = (searchQuery: string) => {
    const encodedQuery = encodeURIComponent(searchQuery);
    const googleMapsUrl = `https://www.google.com/maps/search/${encodedQuery}`;
    window.open(googleMapsUrl, '_blank');
  };

  
  const savePlace = (suggestion: string, locationQuery: string) => {
    if (!userProfile || userProfile.email === 'guest@moodmate.demo') {
      alert('Please register or login to save places');
      return;
    }

    const placeId = `${emotion}_${Date.now()}`;
    const newPlace = {
      id: placeId,
      name: locationQuery.charAt(0).toUpperCase() + locationQuery.slice(1),
      query: locationQuery,
      emotion: emotion,
      activityType: activityType,
      savedAt: new Date().toISOString(),
      suggestion: suggestion
    };

    const savedPlacesKey = `savedPlaces_${userProfile.email}`;
    const existingPlaces = JSON.parse(localStorage.getItem(savedPlacesKey) || '[]');
    const updatedPlaces = [...existingPlaces, newPlace];
    
    localStorage.setItem(savedPlacesKey, JSON.stringify(updatedPlaces));
    setSavedPlaces(prev => [...prev, placeId]);
    
    
    alert('Place saved successfully! Check your Saved Places in the menu.');
  };

  
  const isPlaceSaved = (suggestion: string, locationQuery: string) => {
    const placeId = `${emotion}_${locationQuery}`;
    return savedPlaces.some(id => id.includes(locationQuery));
  };
  
  const parseSuggestion = (suggestion: string) => {
    const parts = suggestion.split('|');
    return {
      text: parts[0],
      locationQuery: parts[1] || null
    };
  };

  const getSuggestions = () => {
    const pool = activityType?.toLowerCase() === 'outdoor' ? outdoorSuggestions : indoorSuggestions;
    const e = (emotion || 'neutral').toLowerCase();
    let list = pool[e];

    if (!list) {
      const map: Record<string, string> = { 
        happy: 'happiness', 
        sad: 'sadness', 
        angry: 'anger', 
        scared: 'fear', 
        surprised: 'surprise', 
        disgusted: 'disgust', 
        anxious: 'fear', 
        worried: 'fear', 
        contempt: 'contempt' 
      };
      list = pool[map[e]];
    }
    return list || pool.neutral || [
      'Take a moment to breathe and relax',
      'Go for a gentle walk', 
      'Listen to calming music',
      'Practice mindfulness',
      'Do something you enjoy'
    ];
  };

  const getEmotionColor = (emotion: string) => {
    const e = (emotion || 'neutral').toLowerCase();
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
    return colors[e] || '#6B7280';
  };

  const getEmotionEmoji = (emotion: string) => {
    const e = (emotion || 'neutral').toLowerCase();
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
    return emojis[e] || '🤔';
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

  const handleFeedbackSubmit = () => {
    if (starRating === 0) {
      alert('Please provide a star rating');
      return;
    }
    
    
    const newReview = {
      id: Date.now(),
      userName: userProfile ? `${userProfile.firstName} ${userProfile.lastName.charAt(0)}.` : 'Anonymous User',
      userInitials: userProfile ? `${userProfile.firstName.charAt(0)}${userProfile.lastName.charAt(0)}` : 'AU',
      emotion,
      activityType,
      isPersonalized,
      starRating,
      feedbackText,
      timestamp: new Date().toISOString(),
      date: new Date().toLocaleDateString(),
      timeAgo: 'Just now'
    };
    
    
    const existingReviews = JSON.parse(localStorage.getItem('moodmate_user_reviews') || '[]');
    const updatedReviews = [newReview, ...existingReviews];
    localStorage.setItem('moodmate_user_reviews', JSON.stringify(updatedReviews));
    setUserReviews(updatedReviews);
    
    setFeedbackSubmitted(true);
    setTimeout(() => {
      setShowFeedbackModal(false);
      setFeedbackSubmitted(false);
      setFeedbackText('');
      setStarRating(0);
    }, 2000);
  };

  const suggestions = getSuggestions();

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
              {analysisType === 'facial' ? <Camera className="h-8 w-8" /> : 
               analysisType === 'text' ? <MessageCircle className="h-8 w-8" /> :
               analysisType === 'voice' ? (
                 <svg className="h-8 w-8" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M12 2C13.1 2 14 2.9 14 4V10C14 11.1 13.1 12 12 12S10 11.1 10 10V4C10 2.9 10.9 2 12 2M19 10V12C19 15.9 15.9 19 12 19S5 15.9 5 12V10H7V12C7 14.8 9.2 17 12 17S17 14.8 17 12V10H19M12 19V22H8V24H16V22H12V19Z"/>
                 </svg>
               ) : <MessageCircle className="h-8 w-8" />}
              <div>
                <h1 className="text-2xl font-bold">
                  {activityType === 'outdoor' ? 'Outdoor' : 'Indoor'} Suggestions
                </h1>
                <p className="text-green-100">
                  {isPersonalized ? 'Personalized' : 'General'} recommendations for your emotional well-being
                </p>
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

      <div className="max-w-4xl mx-auto p-6 relative z-10">
        
        <div 
          className="bg-white rounded-xl shadow-lg p-6 mb-6 border-4"
          style={{ borderColor: getEmotionColor(emotion), backgroundColor: `${getEmotionColor(emotion)}10` }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="text-5xl">
                {getEmotionEmoji(emotion)}
              </div>
              <div>
                <h2 
                  className="text-2xl font-bold capitalize"
                  style={{ color: getEmotionColor(emotion) }}
                >
                  {emotion}
                </h2>
                <p className="text-gray-600">
                  Confidence: {confidence}%
                  {corrected && <span className="text-green-600 ml-2">(Corrected by you)</span>}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{activityType === 'outdoor' ? '🌳' : '🏠'}</span>
                <span className="font-semibold capitalize">{activityType} Activities</span>
              </div>
              <div className="text-sm text-gray-600">
                {isPersonalized ? '✓ Personalized' : '○ General'} suggestions
              </div>
            </div>
          </div>

          <div className="bg-white/70 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Analysis Type:</span> {analysisType === 'facial' ? 'Facial Recognition' : 'Text Analysis'}
              </div>
              <div>
                <span className="font-medium">AI Model:</span> {modelUsed}
              </div>
            </div>
          </div>
        </div>

        
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Recommended {activityType === 'outdoor' ? 'Outdoor' : 'Indoor'} Activities
          </h3>
          
          <div className="grid gap-4">
            {suggestions.map((suggestion, index) => (
              (() => {
                const { text, locationQuery } = parseSuggestion(suggestion);
                return (
                  <div 
                    key={index}
                    className="flex items-start space-x-4 p-4 rounded-lg border-l-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                    style={{ borderLeftColor: getEmotionColor(emotion) }}
                  >
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: getEmotionColor(emotion) }}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-800 leading-relaxed">{text}</p>
                    </div>
                    {activityType === 'outdoor' && locationQuery && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openGoogleMaps(locationQuery)}
                          className="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                          title={`Find ${locationQuery} on Google Maps`}
                        >
                          <MapPin className="h-4 w-4" />
                          <span className="hidden sm:inline">Find Places</span>
                          <ExternalLink className="h-3 w-3" />
                        </button>

                        {userProfile && userProfile.email !== 'guest@moodmate.demo' && (
                          <button
                            onClick={() => savePlace(text, locationQuery)}
                            disabled={isPlaceSaved(text, locationQuery)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                              isPlaceSaved(text, locationQuery)
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-green-500 text-white hover:bg-green-600'
                            }`}
                            title={isPlaceSaved(text, locationQuery) ? 'Already saved' : 'Save this place'}
                          >
                            <Bookmark className="h-4 w-4" />
                            <span className="hidden sm:inline">
                              {isPlaceSaved(text, locationQuery) ? 'Saved' : 'Save'}
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()
            ))}
          </div>
          
          
          {suggestions.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-600 text-lg">No suggestions available at the moment.</p>
              <p className="text-gray-500 text-sm mt-2">Please try again or contact support.</p>
            </div>
          )}
        </div>

        
        {activityType === 'outdoor' && (
          <div className="bg-blue-50 rounded-xl shadow-lg p-6 mb-6 border border-blue-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-blue-800">Google Maps Integration</h3>
                <p className="text-blue-600 text-sm">Find nearby locations for your outdoor activities</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-700">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500" />
                <span>Click "Find Places" to open Google Maps</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500" />
                <span>Automatically searches for nearby locations</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500" />
                <span>Get directions and reviews</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-500" />
                <span>Works on mobile and desktop</span>
              </div>
            </div>
          </div>
        )}

        
        <div className="bg-white rounded-xl shadow-lg p-6 text-center">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            How was your experience?
          </h3>
          <p className="text-gray-600 mb-6">
            Your feedback helps us improve our suggestions and provide better support.
          </p>
          <button
            onClick={() => setShowFeedbackModal(true)}
            className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-indigo-600 transition-all"
          >
            Provide Feedback
          </button>
        </div>

        
        {userReviews.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">
              User Reviews ({userReviews.length})
            </h3>
            
            <div className="space-y-4">
              {userReviews.map((review) => (
                <div 
                  key={review.id}
                  className="border-l-4 bg-gray-50 p-4 rounded-r-lg"
                  style={{ borderLeftColor: getEmotionColor(review.emotion) }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: getEmotionColor(review.emotion) }}
                      >
                        {review.userInitials}
                      </div>
                      <span className="font-semibold text-gray-800">{review.userName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span key={star} className={star <= review.starRating ? "text-yellow-400" : "text-gray-300"}>★</span>
                      ))}
                      <span className="text-sm text-gray-600 ml-1">({review.starRating}/5)</span>
                    </div>
                  </div>
                  {review.feedbackText && (
                    <p className="text-gray-700 text-sm mb-2">
                      "{review.feedbackText}"
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {review.timeAgo} • {review.emotion.charAt(0).toUpperCase() + review.emotion.slice(1)} • {review.activityType.charAt(0).toUpperCase() + review.activityType.slice(1)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Thank you for helping improve MOODMATE with your feedback!
              </p>
            </div>
          </div>
        )}

        
        <div className="mt-6 flex gap-4 justify-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
          >
            New Analysis
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold"
          >
            Try Different Activity Type
          </button>
        </div>
      </div>

      
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            {!feedbackSubmitted ? (
              <>
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Share Your Feedback</h3>
                  <p className="text-gray-600">
                    How helpful were the {activityType} suggestions for your {emotion} emotion?
                  </p>
                </div>

                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Rate your experience (1-5 stars)
                  </label>
                  <div className="flex justify-center space-x-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setStarRating(star)}
                        onMouseEnter={() => setHoveredStar(star)}
                        onMouseLeave={() => setHoveredStar(0)}
                        className="transition-colors"
                      >
                        <Star
                          className={`h-8 w-8 ${
                            star <= (hoveredStar || starRating)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <p className="text-center text-sm text-gray-500 mt-2">
                    {starRating > 0 && `${starRating} star${starRating > 1 ? 's' : ''} selected`}
                  </p>
                </div>

                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional comments (optional)
                  </label>
                  <textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    className="w-full h-24 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    placeholder="Tell us about your experience with the suggestions..."
                  />
                </div>

                
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowFeedbackModal(false)}
                    className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleFeedbackSubmit}
                    className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold flex items-center justify-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    Submit
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Thank You!</h3>
                <p className="text-gray-600">
                  Your feedback has been submitted successfully. It helps us improve our service.
                </p>
              </div>
            )}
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
                Are you sure you want to logout? You will lose access to your current suggestions.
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
  );
};

export default SuggestionsPage;