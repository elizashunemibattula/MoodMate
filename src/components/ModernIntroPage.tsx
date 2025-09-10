import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X, Heart, Shield, Users, Camera, MessageCircle, Mic, Star, CheckCircle, Send } from 'lucide-react';


interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

const FadeIn: React.FC<FadeInProps> = ({ children, delay = 0, className = '' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [elementRef, setElementRef] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!elementRef) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(elementRef);
    return () => observer.disconnect();
  }, [elementRef, delay]);

  return (
    <div
      ref={setElementRef}
      className={`transition-all duration-1000 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
};

const ModernIntroPage: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { type: 'bot', message: 'Hello dear! Welcome to MOODMATE! I\'m here to help you understand how to use our mental wellness platform. How can I assist you today?' }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [showCookiesModal, setShowCookiesModal] = useState(false);

  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMobileMenuOpen(false);
    }
  };

  const handleNavigation = (path: string) => {
    if (path === 'guest') {
      setShowGuestModal(true);
    } else {
      navigate(path);
    }
  };

  const handleGuestContinue = () => {
    setShowGuestModal(false);
    navigate('/dashboard');
  };

  const handleGuestLoginRegister = () => {
    setShowGuestModal(false);
    navigate('/register');
  };

  
  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentMessage.trim()) return;

    
    const userMessage = { type: 'user', message: currentMessage };
    setChatMessages(prev => [...prev, userMessage]);

    
    const botResponse = generateBotResponse(currentMessage);
    setTimeout(() => {
      setChatMessages(prev => [...prev, { type: 'bot', message: botResponse }]);
    }, 1000);

    setCurrentMessage('');
  };

  
  const handleCookiesAccept = () => {
    localStorage.setItem('moodmate_cookies_accepted', 'true');
    setShowCookiesModal(false);
  };

  const handleCookiesDecline = () => {
    localStorage.setItem('moodmate_cookies_accepted', 'false');
    setShowCookiesModal(false);
  };

  
  useEffect(() => {
    const cookiesAccepted = localStorage.getItem('moodmate_cookies_accepted');
    if (!cookiesAccepted) {
      setTimeout(() => {
        setShowCookiesModal(true);
      }, 2000);
    }
  }, []);

  const generateBotResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    
    
    if (message.includes('depressed') || message.includes('sad') || message.includes('anxious') || 
        message.includes('help me') || message.includes('feeling') || message.includes('emotion') ||
        message.includes('mental health') || message.includes('therapy') || message.includes('counseling')) {
      return "I understand you're looking for emotional support. For personalized mental health assistance and emotion analysis, please register or login to experience our full MOODMATE platform. Our AI-powered tools can provide tailored recommendations based on your specific needs.";
    }

   
    if (message.includes('how') && (message.includes('use') || message.includes('work') || message.includes('start'))) {
      return "Great question! Here's how MOODMATE works:\n\n  Register/Login - Create your account for personalized experience\n Choose Analysis Method - Pick from Facial Recognition, Text Analysis, or Voice Recognition\n Get Analysis - Our AI analyzes your emotions\n Receive Suggestions - Get personalized recommendations\n Track Progress - View your emotion history\n\nWould you like details about any specific step?";
    }

    
    if (message.includes('facial') || message.includes('camera') || message.includes('face')) {
      return "Facial Recognition uses advanced AI to analyze your facial expressions:\n\n• Click 'Start Camera' to activate webcam\n• Position your face in the camera view\n• Click 'Capture & Analyze' for emotion detection\n• Get instant results with confidence scores\n• Receive personalized suggestions\n\nIt's completely private - all processing happens in your browser!";
    }

    
    if (message.includes('text') || message.includes('writing') || message.includes('type')) {
      return "Text Analysis understands emotions in your writing:\n\n• Write about your feelings (minimum 10 characters)\n• Our AI analyzes emotional content using advanced NLP\n• Get detailed emotion breakdown with confidence scores\n• Choose to correct results if needed\n• Receive tailored activity suggestions\n\nPowered by DistilBERT and RoBERTa models!";
    }

    
    if (message.includes('voice') || message.includes('speech') || message.includes('talk') || message.includes('microphone')) {
      return "Voice Recognition analyzes your speech patterns:\n\n• Click 'Start Recording' to begin\n• Speak naturally about your feelings\n• Our AI analyzes tone, pitch, and speech patterns\n• Get combined audio + text analysis\n• Receive personalized recommendations\n\nUses advanced Wav2Vec2 technology for accurate results!";
    }

    
    if (message.includes('register') || message.includes('account') || message.includes('sign up')) {
      return "Creating Your Account:\n\n• Fill in your personal details\n• Choose a strong password (or use our generator)\n• Select a security question\n• Complete human verification\n• Start your wellness journey!\n\n**Benefits:** Personalized suggestions, emotion history tracking, and tailored recommendations based on your patterns.";
    }

    
    if (message.includes('guest') || message.includes('without account')) {
      return "Guest Mode lets you try MOODMATE without registration:\n\n• Click 'Continue as Guest' in navigation\n• Access all analysis tools\n• Get general (not personalized) suggestions\n• No data saved or tracked\n\nFor the full experience with personalized recommendations and history tracking, I recommend creating an account!";
    }

    
    if (message.includes('privacy') || message.includes('secure') || message.includes('data') || message.includes('safe')) {
      return "Your Privacy is Our Priority:\n\n• All emotion analysis happens locally in your browser\n• No data sent to external servers without consent\n• You choose what to save and what to keep private\n• Strong encryption for all stored data\n• Complete control over your information\n\nWe believe mental health data should remain completely under your control!";
    }

    
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
      return "Hello friend! I'm your MOODMATE assistant, available 24/7 to help you navigate our mental wellness platform. I can explain how to use our emotion recognition tools, answer questions about features, or guide you through getting started. What would you like to know?";
    }

    
    return "I'm here to help you understand MOODMATE! I can explain:\n\n How to use our emotion recognition tools\n App features and navigation\n Privacy and security\n Account creation and guest mode\n\nFor personal emotional support, please register to access our full AI-powered platform. What specific topic would you like to learn about?";
  };

  return (
    <div className="min-h-screen bg-white">
      
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'backdrop-blur-md bg-white/90 border-b border-green-200/50 shadow-sm' 
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            
            <div className="flex items-center space-x-3">
              <span className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'serif' }}>
                MOODMATE
              </span>
            </div>

            
            <nav className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => scrollToSection('hero')}
                className="text-gray-900 hover:text-green-600 font-medium transition-colors drop-shadow-sm"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('mission')}
                className="text-gray-900 hover:text-green-600 font-medium transition-colors drop-shadow-sm"
              >
                Mission
              </button>
              <button
                onClick={() => scrollToSection('approach')}
                className="text-gray-900 hover:text-green-600 font-medium transition-colors drop-shadow-sm"
              >
                Approach
              </button>
              <button
                onClick={() => handleNavigation('guest')}
                className="text-gray-900 hover:text-green-600 font-medium transition-colors drop-shadow-sm"
              >
                Continue as Guest
              </button>
              <button
                onClick={() => scrollToSection('about')}
                className="text-gray-900 hover:text-green-600 font-medium transition-colors drop-shadow-sm"
              >
                About
              </button>
              <button
                onClick={() => handleNavigation('/register')}
                className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 transition-colors font-medium"
              >
                Register
              </button>
            </nav>

            
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-gray-700 hover:text-green-600 transition-colors"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          
          {isMobileMenuOpen && (
            <div className="md:hidden absolute top-full left-0 right-0 bg-white/95 backdrop-blur-md border-b border-green-200/50 shadow-lg">
              <nav className="px-4 py-6 space-y-4">
                <button
                  onClick={() => scrollToSection('hero')}
                  className="block w-full text-left text-gray-900 hover:text-green-600 font-medium py-2 transition-colors"
                >
                  Home
                </button>
                <button
                  onClick={() => scrollToSection('mission')}
                  className="block w-full text-left text-gray-900 hover:text-green-600 font-medium py-2 transition-colors"
                >
                  Mission
                </button>
                <button
                  onClick={() => scrollToSection('approach')}
                  className="block w-full text-left text-gray-900 hover:text-green-600 font-medium py-2 transition-colors"
                >
                  Approach
                </button>
                <button
                  onClick={() => scrollToSection('about')}
                  className="block w-full text-left text-gray-900 hover:text-green-600 font-medium py-2 transition-colors"
                >
                  About
                </button>
                <button
                  onClick={() => handleNavigation('guest')}
                  className="block w-full bg-green-600 text-white px-6 py-3 rounded-full hover:bg-green-700 transition-colors font-medium text-center mt-4"
                >
                  Get Started
                </button>
              </nav>
            </div>
          )}
        </div>
      </header>

      
      <section id="hero" className="relative min-h-screen flex items-center justify-center">
        
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-green-900/80 via-green-800/70 to-green-700/80"></div>
        </div>

        
        <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 text-center">
          <FadeIn delay={100}>
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight" style={{ fontFamily: 'serif' }}>
              Your Mental Health
              <span className="block bg-gradient-to-r from-green-300 to-green-400 bg-clip-text text-transparent">
                Companion
              </span>
            </h1>
          </FadeIn>
          
          <FadeIn delay={200}>
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
              Advanced Emotion Recognition through facial expressions, text analysis, 
              and voice patterns to support your mental wellness journey.
            </p>
          </FadeIn>

          <FadeIn delay={300}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => handleNavigation('/register')}
                className="bg-green-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-green-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                Start Your Journey
              </button>
              <button
                onClick={() => handleNavigation('/login')}
                className="border-2 border-white text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-green-900 transition-all duration-300"
              >
                Sign In
              </button>
            </div>
          </FadeIn>
        </div>
      </section>

      
      <section id="mission" className="py-20 md:py-32 bg-white">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <FadeIn delay={100}>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'serif' }}>
              Our Mission
            </h2>
          </FadeIn>
          
          <FadeIn delay={200}>
            <p className="text-xl md:text-2xl text-gray-700 leading-relaxed max-w-3xl mx-auto">
              We believe that understanding your emotions is the first step toward better mental health. 
              Through cutting-edge AI technology models, we make emotional awareness accessible, private, and actionable.
            </p>
          </FadeIn>
        </div>
      </section>

      
      <div className="h-20 bg-gray-50"></div>

      
      <section className="py-20 md:py-32 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <FadeIn delay={100}>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'serif' }}>
                Who We Serve?!
              </h2>
            </FadeIn>
            
            <FadeIn delay={200}>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                MOODMATE is designed for students, young adults, and anyone seeking to better understand 
                their emotional well-being through technology-assisted self-awareness.
              </p>
            </FadeIn>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FadeIn delay={100}>
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Students
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Navigate academic stress and emotional challenges with AI-powered insights and personalised recommendations.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={150}>
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-500 rounded-2xl flex items-center justify-center mb-6">
                  <Heart className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Young Adults
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Build emotional intelligence and coping strategies during life transitions and career development.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={200}>
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Mental Health Advocates
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Proactive individuals seeking tools for emotional self-awareness and mental wellness maintenance.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      
      <section id="approach" className="py-20 md:py-32 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <FadeIn delay={100}>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'serif' }}>
                Our Approach
              </h2>
            </FadeIn>
            
            <FadeIn delay={200}>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                Three powerful methods of emotion recognition, each designed to provide accurate, 
                personalized insights into your mental state.
              </p>
            </FadeIn>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FadeIn delay={100}>
              <div className="group bg-white rounded-3xl p-8 border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Camera className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Facial Recognition
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Advanced computer vision analyzes facial expressions using the FER+ model for real-time emotion detection.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Real-time analysis</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">High accuracy detection</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Privacy - focused processing</span>
                  </div>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={150}>
              <div className="group bg-white rounded-3xl p-8 border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <MessageCircle className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Text Analysis
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Natural language processing with DistilBERT and RoBERTa models analyzes emotional content in written text.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Context-aware analysis</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Sentiment detection</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Multi-language support</span>
                  </div>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={200}>
              <div className="group bg-white rounded-3xl p-8 border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105">
                <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-green-700 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Mic className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Voice Recognition
                </h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Speech pattern analysis examines tone, pitch, and vocal characteristics to understand emotional states.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Voice pattern analysis</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Tone recognition</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600">Speech-to-emotion mapping</span>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      
      <section id="about" className="py-20 md:py-32 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-7">
              <FadeIn delay={100}>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'serif' }}>
                  About MOODMATE
                </h2>
              </FadeIn>
              
              <FadeIn delay={200}>
                <p className="text-xl text-gray-700 mb-6 leading-relaxed">
                  MOODMATE was born from the understanding that mental health awareness shouldn't be complicated or intimidating. 
                  We've created an intuitive platform that makes emotional self-discovery accessible to everyone.
                </p>
              </FadeIn>

              <FadeIn delay={300}>
                <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                  Our team combines expertise in artificial intelligence, psychology, and user experience design to create 
                  a tool that not only understands your emotions but provides actionable insights for better mental wellness.
                </p>
              </FadeIn>

              <FadeIn delay={400}>
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">100%</div>
                    <div className="text-sm text-gray-600">User Friendly</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">100%</div>
                    <div className="text-sm text-gray-600">Privacy Protected</div>
                  </div>
                </div>
              </FadeIn>
            </div>

            <div className="md:col-span-5">
              <FadeIn delay={200}>
                <div className="relative">
                  <img
                    src="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&fit=crop"
                    alt="Mental health technology"
                    className="rounded-2xl shadow-2xl w-full h-96 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-green-900/20 to-transparent rounded-2xl"></div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      
      <section className="py-20 md:py-32 bg-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <FadeIn delay={100}>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'serif' }}>
                Our Values
              </h2>
            </FadeIn>
            
            <FadeIn delay={200}>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto">
                The principles that guide everything we do at MOODMATE.
              </p>
            </FadeIn>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FadeIn delay={100}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Privacy First
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Your emotional data is processed locally and never stored without your explicit consent. 
                  Complete privacy and security guaranteed.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={150}>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  AI-Powered
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Advanced machine learning models and emotion recognition technology 
                  for the most accurate emotional analysis available.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={200}>
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-green-700 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Heart className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'serif' }}>
                  Personalized Care
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Receive tailored recommendations and suggestions based on your unique 
                  emotional patterns and personal preferences.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                
                <span className="text-2xl font-bold" style={{ fontFamily: 'serif' }}>
                  MOODMATE
                </span>
              </div>
              <p className="text-gray-400 leading-relaxed mb-6 max-w-md">
                Your mental health companion, providing personalized emotional insights 
                and wellness recommendations through advanced technology.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors cursor-pointer">
                  <Star className="h-5 w-5" />
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-green-600 transition-colors cursor-pointer">
                  <Heart className="h-5 w-5" />
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <div className="space-y-2">
                <button
                  onClick={() => scrollToSection('hero')}
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Home
                </button>
                <button
                  onClick={() => scrollToSection('mission')}
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Mission
                </button>
                <button
                  onClick={() => scrollToSection('approach')}
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Approach
                </button>
                <button
                  onClick={() => scrollToSection('about')}
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  About
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Get Started</h4>
              <div className="space-y-2">
                <button
                  onClick={() => handleNavigation('/register')}
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Sign Up
                </button>
                <button
                  onClick={() => handleNavigation('/login')}
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => handleNavigation('guest')}
                  className="block text-gray-400 hover:text-white transition-colors"
                >
                  Try as Guest
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2025 MOODMATE.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <span className="text-gray-400 text-sm hover:text-white transition-colors cursor-pointer">
                Privacy Policy
              </span>
              <span className="text-gray-400 text-sm hover:text-white transition-colors cursor-pointer">
                Terms of Service
              </span>
              <span className="text-gray-400 text-sm hover:text-white transition-colors cursor-pointer">
                Contact: moodmate@gmail.com
              </span>
            </div>
          </div>
        </div>

        
        <div className="fixed bottom-6 right-6 z-50">
          {!showChatbot && (
            <div className="relative">
              <button
                onClick={() => setShowChatbot(true)}
                className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-all duration-300 animate-pulse"
              >
                <MessageCircle className="h-8 w-8 text-white" />
              </button>
              <div className="absolute -top-12 right-0 bg-green-600 text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap">
                24/7 Help Available
              </div>
            </div>
          )}

          {showChatbot && (
            <div className="w-96 h-96 bg-white rounded-2xl shadow-2xl border border-green-200 flex flex-col">
              
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MessageCircle className="h-5 w-5" />
                  <span className="font-semibold">MOODMATE Assistant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse"></div>
                  <span className="text-xs">24/7 Online</span>
                  <button
                    onClick={() => setShowChatbot(false)}
                    className="p-1 hover:bg-white/20 rounded"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs p-3 rounded-2xl text-sm ${
                        msg.type === 'user'
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                      style={{ whiteSpace: 'pre-line' }}
                    >
                      {msg.message}
                    </div>
                  </div>
                ))}
              </div>

              
              <form onSubmit={handleChatSubmit} className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    placeholder="Ask me anything about MOODMATE..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm text-gray-900 placeholder-gray-500"
                  />
                  <button
                    type="submit"
                    disabled={!currentMessage.trim()}
                    className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        
        {showCookiesModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full p-8 border border-white/30">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Welcome to MOODMATE</h3>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  We use cookies and local storage to enhance your experience and provide personalized mental health insights. 
                  By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
                <div className="space-y-3">
                  <button
                    onClick={handleCookiesAccept}
                    className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all font-semibold shadow-lg"
                  >
                    Accept Cookies
                  </button>
                  <button
                    onClick={handleCookiesDecline}
                    className="w-full px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all font-semibold shadow-lg"
                  >
                    Decline
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  You can change your preferences anytime in settings.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {showGuestModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full p-8 border border-white/30">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Guest Access</h3>
                <p className="text-gray-600 mb-8 leading-relaxed">
                  You will get only <strong>generalized suggestions</strong> if you don't register or login. 
                  For personalized recommendations based on your emotional patterns, please create an account.
                </p>
                <div className="space-y-4">
                  <button
                    onClick={handleGuestContinue}
                    className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all font-semibold shadow-lg"
                  >
                    Continue as Guest
                  </button>
                  <button
                    onClick={handleGuestLoginRegister}
                    className="w-full px-6 py-3 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all font-semibold shadow-lg"
                  >
                    Login or Register
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};

export default ModernIntroPage;