import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const IntroPage: React.FC = () => {
  const navigate = useNavigate();
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [currentFeatureIndex, setCurrentFeatureIndex] = useState(0);

  
  const heartfeltMessages = [
    "Your feelings matter, and so do you ✨",
    "Every emotion is valid and deserves care 💝",
    "Small steps lead to beautiful transformations 🌱",
    "You deserve peace, joy, and inner harmony 🕊️",
    "Your mental wellness journey starts here 🌟",
    "Breathe deeply, you're exactly where you need to be 🌸",
    "Your courage to seek support shows your strength 💪",
    "Today is a new opportunity for emotional growth 🌅"
  ];

  
  const features = [
    {
      id: 'facial',
      title: 'Facial Emotion Recognition',
      subtitle: 'ADVANCED COMPUTER VISION',
      description: 'Our sophisticated facial recognition technology analyzes micro-expressions and facial patterns to understand your emotional state. Using advanced computer vision algorithms, we can detect subtle changes in your facial expressions that reveal your true feelings, providing accurate insights into your emotional well-being.',
      image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200&h=700&fit=crop',
      features: ['Real-time analysis', 'High accuracy detection', 'Privacy-focused processing']
    },
    {
      id: 'text',
      title: 'Text-Based Emotion Analysis',
      subtitle: 'NATURAL LANGUAGE PROCESSING',
      description: 'Through advanced natural language processing, we analyze the emotional content of your written words. Our system understands context, sentiment, and emotional nuances in your text, helping you gain insights into your feelings through the power of language and written expression.',
      image: 'https://images.pexels.com/photos/261895/pexels-photo-261895.jpeg?auto=compress&cs=tinysrgb&w=1200&h=700&fit=crop',
      features: ['Context-aware analysis', 'Sentiment detection', 'Multi-language support']
    },
    {
      id: 'voice',
      title: 'Voice Emotion Recognition',
      subtitle: 'SPEECH PATTERN ANALYSIS',
      description: 'Your voice carries emotional information beyond just words. Our voice analysis technology examines tone, pitch, pace, and speech patterns to understand your emotional state. This comprehensive approach provides deep insights into how you\'re feeling through the unique characteristics of your voice.',
      image: 'https://images.pexels.com/photos/3760067/pexels-photo-3760067.jpeg?auto=compress&cs=tinysrgb&w=1200&h=700&fit=crop',
      features: ['Voice pattern analysis', 'Tone recognition', 'Speech-to-emotion mapping']
    }
  ];

  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => (prev + 1) % heartfeltMessages.length);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeatureIndex((prev) => (prev + 1) % features.length);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleNavigation = (path: string) => {
    if (path === 'about') {
      setShowAboutModal(true);
    } else if (path === 'contact') {
      setShowContactModal(true);
    } else if (path === 'guest') {
      navigate('/dashboard');
    } else {
      navigate(path);
    }
  };

  const nextFeature = () => {
    setCurrentFeatureIndex((prev) => (prev + 1) % features.length);
  };

  const prevFeature = () => {
    setCurrentFeatureIndex((prev) => (prev - 1 + features.length) % features.length);
  };

  return (
    <div className="min-h-screen relative">
      
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-8 py-4">
          
          <div className="absolute left-8 top-1/2 transform -translate-y-1/2">
            <div className="flex items-center space-x-3">
              <span className="text-white font-bold text-lg" style={{ fontFamily: 'Broadway, serif' }}>MOODMATE</span>
            </div>
          </div>
          
          <div className="flex items-center justify-center space-x-12 text-white">
            <button
              onClick={() => handleNavigation('/login')}
              className="text-lg font-medium hover:text-emerald-300 transition-colors cursor-pointer font-serif"
            >
              Home
            </button>
            <button
              onClick={() => handleNavigation('about')}
              className="text-lg font-medium hover:text-emerald-300 transition-colors cursor-pointer font-serif"
            >
              About Us
            </button>
            <button
              onClick={() => handleNavigation('contact')}
              className="text-lg font-medium hover:text-emerald-300 transition-colors cursor-pointer font-serif"
            >
              Contact us
            </button>
            <button
              onClick={() => handleNavigation('guest')}
              className="text-lg font-medium hover:text-emerald-300 transition-colors cursor-pointer font-serif"
            >
              Continue as Guest
            </button>
            <button
              onClick={() => handleNavigation('/register')}
              className="text-lg font-medium hover:text-emerald-300 transition-colors cursor-pointer font-serif"
            >
              Sign up
            </button>
            <button
              onClick={() => handleNavigation('/login')}
              className="text-lg font-medium hover:text-emerald-300 transition-colors cursor-pointer font-serif"
            >
              Login
            </button>
          </div>
        </div>
      </nav>

      
      <div className="h-screen relative">
        
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
          }}
        >
          <div className="absolute inset-0 bg-black/60"></div>
        </div>

        
        <div className="relative z-20 h-screen flex items-center justify-center pt-32">
          <div className="w-full px-8 flex justify-center">
            <div className="max-w-3xl text-center">
              
              <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-lg font-serif">
                Welcome dear Friend!
              </h1>
              <p className="text-2xl text-white/90 mb-8 drop-shadow-md font-serif">
                Boost up your mood with
              </p>

              
              <div className="mb-10 flex flex-col items-center">
                <div className="text-7xl font-bold leading-none mb-4 font-serif">
                  <span className="text-transparent stroke-white stroke-2" style={{ WebkitTextStroke: '2px white', WebkitTextFillColor: 'transparent' }}>
                    MOOD
                  </span>
                </div>
                <div className="text-7xl font-bold leading-none mb-6 font-serif">
                  <span className="text-white drop-shadow-lg">
                    MATE
                  </span>
                </div>
              
                
                <div className="mb-8">
                  <div 
                    key={currentMessageIndex}
                    className="text-white text-2xl font-serif italic animate-fade-in-out drop-shadow-md"
                  >
                    {heartfeltMessages[currentMessageIndex]}
                  </div>
                </div>
              </div>

              
              <div className="max-w-2xl mx-auto">
                <p className="text-white/90 text-lg leading-relaxed mb-6 drop-shadow-md font-serif">
                  To develop a user-centric Web app that detects a user's emotion using 
                  text-based emotion recognition and facial expression analysis, 
                  confirms it through direct feedback, and provides personalised, 
                  location-based activity recommendations to improve mental well-being. {' '}
                  <button 
                    onClick={() => handleNavigation('/login')}
                    className="text-white/80 italic hover:text-emerald-300 transition-colors cursor-pointer drop-shadow-md font-serif hover:scale-105 transform duration-300"
                  >
                    Learn more
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div className="min-h-screen relative overflow-hidden">
        
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
          }}
        >
          <div className="absolute inset-0 bg-black/70"></div>
        </div>
        
        
        <div className="relative z-10 h-screen flex">
          
          <div className="w-full relative">
            <div 
              className="w-full h-full bg-cover bg-center relative transition-all duration-500 rounded-lg overflow-hidden"
              style={{
                backgroundImage: `url(${features[currentFeatureIndex].image})`
              }}
            >
              
              <div className="absolute inset-0 bg-black/60"></div>
              
              
              <div className="absolute left-0 top-0 h-full w-2/5 flex items-center justify-start">
                <div className="bg-black/40 backdrop-blur-xl rounded-r-3xl p-8 border border-white/20 h-5/6 flex flex-col justify-center">
                  
                  <div className="text-sm font-semibold text-emerald-300 tracking-wider mb-6 uppercase">
                    {features[currentFeatureIndex].subtitle}
                  </div>
                  
                  
                  <h2 className="text-3xl font-bold leading-tight mb-4 text-white">
                    {features[currentFeatureIndex].title.split(' ').map((word, index) => (
                      <div key={index}>{word}</div>
                    ))}
                  </h2>
                  
                  
                  <p className="text-gray-200 text-sm leading-relaxed mb-6">
                    {features[currentFeatureIndex].description}
                  </p>

                  
                  <div className="space-y-2 mb-6">
                    {features[currentFeatureIndex].features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  
                  <button
                    onClick={() => handleNavigation('/login')}
                    className="inline-flex items-center px-4 py-2 border-2 border-emerald-400 text-emerald-400 rounded-full hover:bg-emerald-400 hover:text-black transition-all font-semibold text-sm"
                  >
                    LEARN MORE
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        
        <div className="absolute bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur-md p-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            
            <div className="flex items-center space-x-4">
              <span className="text-2xl font-bold text-white">
                {String(currentFeatureIndex + 1).padStart(2, '0')}
              </span>
              <div className="w-16 h-px bg-gray-400"></div>
              <span className="text-lg text-gray-300">
                {String(features.length).padStart(2, '0')}
              </span>
            </div>

            
            <div className="flex items-center space-x-3">
              {features.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentFeatureIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentFeatureIndex
                      ? 'bg-emerald-400 scale-125'
                      : 'bg-gray-500 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={prevFeature}
                className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full shadow-lg flex items-center justify-center hover:bg-white/30 transition-colors border border-white/30"
              >
                <ChevronLeft className="w-5 h-5 text-emerald-400" />
              </button>
              
              <button
                onClick={nextFeature}
                className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full shadow-lg flex items-center justify-center hover:bg-white/30 transition-colors border border-white/30"
              >
                <ChevronRight className="w-5 h-5 text-emerald-400" />
              </button>
            </div>
          </div>
        </div>
      </div>

      
      {showAboutModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-black/70 backdrop-blur-xl rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-8 text-white">
            <div className="flex justify-between items-start mb-8">
              <h2 className="text-4xl font-bold text-emerald-400 font-serif">About Us:</h2>
              <button
                onClick={() => setShowAboutModal(false)}
                className="text-white/70 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-8 font-serif">
              <div>
                <h3 className="text-2xl font-bold text-white mb-4">What is MoodMate?</h3>
                <p className="text-white/90 text-lg leading-relaxed">
                  MoodMate is an emotion-aware web application designed to help you understand your mood and feel better quickly and naturally. 
                  Using advanced technology, MoodMate detects how you're feeling through your words (and optionally your facial expressions) 
                  and recommends activities that can uplift your mood—whether you're at home or outside. Our main goal is to support your mental well-being 
                  through a smart and personalized experience.
                  MoodMate checks in with you, reads your text (and, if you allow, your facial cues), and identifies your current emotion. It then matches that state to a small set of evidence-based, low-effort actions—indoor or outdoor—that fit your time and energy. You try one, give quick feedback, and MoodMate learns what actually helps you, personalizing future suggestions. Everything is fast, optional (camera included), and kept private.
                  <b>Our promise</b>/n
                  Simple tools. Honest guidance. Real progress. MoodMate meets you where you are and helps you move one step better today.

                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white mb-4">Why Did We Build This?</h3>
                <p className="text-white/90 text-lg leading-relaxed">
                  Sometimes it's hard to explain how you feel or figure out what to do to feel better. MoodMate solves this by acting as a gentle guide, 
                  a digital buddy that listens, understands, and gives simple suggestions that might make your day a little brighter. Whether you're feeling happy, 
                  sad, angry, confused, or just "meh", MoodMate is here to nudge you towards small positive actions.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white mb-4">Who Is This For?</h3>
                <p className="text-white/90 text-lg leading-relaxed">
                  MoodMate is made for students and young adults who want a quick, easy way to check in with themselves 
                  and find meaningful ways to manage their emotions. No stress. No judgment.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white mb-4">Contact Us:</h3>
                <div className="space-y-2 text-white/90 text-lg">
                  <p><strong>Phone:</strong> 01234567899</p>
                  <p><strong>Email:</strong> moodmate@gmail.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      
      {showContactModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-black/70 backdrop-blur-xl rounded-2xl max-w-md w-full p-8 text-white">
            <div className="flex justify-between items-start mb-8">
              <h2 className="text-3xl font-bold text-emerald-400 font-serif">Contact Us:</h2>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-white/70 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4 text-white/90 text-lg font-serif">
              <p><strong>Phone:</strong> 01234567899</p>
              <p><strong>Email:</strong> moodmate@gmail.com</p>
            </div>
          </div>
        </div>
      )}

      
      <style>{`
        @keyframes fade-in-out {
          0% { opacity: 0; transform: translateY(10px); }
          10% { opacity: 1; transform: translateY(0); }
          90% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-10px); }
        }
        .animate-fade-in-out {
          animation: fade-in-out 10s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default IntroPage;