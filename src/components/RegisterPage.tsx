import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, Heart, Sparkles, Shield, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { validateEmail, validatePassword, generateEncryptedPassword } from '../utils/validation';

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
      email: '',
      phoneNumber: '',
    password: '',
    confirmPassword: '',
    securityQuestion: '',
    securityAnswer: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPasswordGenerator, setShowPasswordGenerator] = useState(false);
  const [humanVerified, setHumanVerified] = useState(false);
  const [verificationChallenge, setVerificationChallenge] = useState({ question: '', answer: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [showVerification, setShowVerification] = useState(false);

  const securityQuestions = [
    "What was the name of your first pet?",
    "What is your mother's maiden name?",
    "What was the name of your first school?",
    "What is your favorite movie?",
    "What city were you born in?",
    "What is your favorite food?",
    "What was your childhood nickname?",
    "What is the name of your best friend?",
    "What was your favorite cartoon growing up?",
    "What is the middle name of your youngest sibling?",
    "What is the name of your favorite actor or actress?",
    "What is the name of the first pet you remember from childhood?",
    "What is your favorite outdoor activity?",
    "What is the nickname your family calls you?"

  ];

  const navigate = useNavigate();
  const { register } = useAuth();

  
  const generateChallenge = () => {
    const challenges = [
      { question: "What is 5 + 3?", answer: 8 },
      { question: "What is 7 - 2?", answer: 5 },
      { question: "What is 4 × 2?", answer: 8 },
      { question: "What is 9 ÷ 3?", answer: 3 },
      { question: "What is 6 + 4?", answer: 10 },
      { question: "What is 8 - 3?", answer: 5 },
      { question: "What is 3 × 3?", answer: 9 },
      { question: "What is 12 ÷ 4?", answer: 3 },
      { question: "What is 3 + 11?", answer: 14 },
      { question: "What is 3 + 11?", answer: 14 },
      { question: "What is 9 + 8?", answer: 17 },
      { question: "What is 21 ÷ 7?", answer: 3 },
      { question: "What is 8 × 3?", answer: 24 },
      { question: "What is 30 - 12?", answer: 18 },
      { question: "What is 6 + 7?", answer: 13 },
      { question: "What is 13 - 6?", answer: 7 },
      { question: "What is 4 + 9?", answer: 13 },
      { question: "What is 18 - 11?", answer: 7 },
      { question: "What is 2 × 9?", answer: 18 },
      { question: "What is 24 ÷ 6?", answer: 4 },
      { question: "How many letters are in 'HELLO'?", answer: 5 },
      { question: "How many letters are in 'WORLD'?", answer: 5 },
      { question: "How many letters are in 'REACT'?", answer: 5 },
      { question: "How many letters are in 'FIREBASE'?", answer: 8 },
      { question: "How many letters are in 'JAVASCRIPT'?", answer: 10 },
      { question: "How many letters are in 'MOODMATE'?", answer: 8 },
      { question: "How many letters are in 'COMPUTER'?", answer: 8 },
      { question: "How many letters are in 'PYTHON'?", answer: 6 },
      { question: "How many days in a week?", answer: 7 }
    ];
    const randomChallenge = challenges[Math.floor(Math.random() * challenges.length)];
    setVerificationChallenge(randomChallenge);
    setUserAnswer('');
    setHumanVerified(false);
  };

  const verifyHuman = () => {
    if (parseInt(userAnswer) === verificationChallenge.answer) {
      setHumanVerified(true);
      setShowVerification(false);
    } else {
      alert('Incorrect answer. Please try again.');
      generateChallenge();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const generatePassword = () => {
    const generatedPassword = generateEncryptedPassword();
    setFormData(prev => ({
      ...prev,
      password: generatedPassword,
      confirmPassword: generatedPassword
    }));
    setShowPasswordGenerator(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    
    if (!formData.firstName.trim()) {
      setError('First name is required');
      setLoading(false);
      return;
    }

    if (!formData.lastName.trim()) {
      setError('Last name is required');
      setLoading(false);
      return;
    }

    if (!formData.username.trim()) {
      setError('Username is required');
      setLoading(false);
      return;
    }

    if (!validateEmail(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    if (!formData.securityQuestion) {
      setError('Please select a security question');
      setLoading(false);
      return;
    }

    if (!formData.securityAnswer.trim()) {
      setError('Please provide an answer to the security question');
      setLoading(false);
      return;
    }

    if (!validatePassword(formData.password)) {
      setError('Password must be at least 8 characters with uppercase, lowercase, number, and special character');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (!humanVerified) {
      setError('Please complete human verification');
      setShowVerification(true);
      generateChallenge();
      setLoading(false);
      return;
    }

    try {
      
      const existingProfile = localStorage.getItem(`userProfile_${formData.email}`);
      if (existingProfile) {
        setError('This email is already registered. Please try logging in instead.');
        setLoading(false);
        return;
      }

      await register(formData.email, formData.password, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        username: formData.username,
        phoneNumber: formData.phoneNumber,
        securityQuestion: formData.securityQuestion,
        securityAnswer: formData.securityAnswer.toLowerCase().trim()
      });
      
      
      navigate('/dashboard');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 py-8">
      
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/80 via-green-800/70 to-green-700/80"></div>
      </div>

      
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-10">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-200/20 to-green-300/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-green-300/20 to-green-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-green-200/10 to-green-300/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      
      <div className="relative w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center z-20">
        
        <div className="hidden lg:block text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start mb-8">
            <div>
              <h1 className="text-4xl font-bold text-white drop-shadow-lg">MOODMATE</h1>
              <p className="text-white/90">Your Mental Health Companion</p>
            </div>
          </div>
          
          <div className="space-y-6 mb-12">
            <h2 className="text-4xl font-bold text-white leading-tight drop-shadow-lg">
              Join Our
              <span className="block bg-gradient-to-r from-green-300 to-green-400 bg-clip-text text-transparent">
                Mental Wellness Community
              </span>
            </h2>
            <p className="text-xl text-white/90 leading-relaxed drop-shadow-md">
              Start your journey to better mental health with AI-powered emotion analysis and personalized care.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="flex items-center space-x-4 p-6 bg-white/90 backdrop-blur-sm rounded-2xl border border-white/30 shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Secure & Private</h3>
                <p className="text-sm text-gray-600">Your data stays safe with advanced encryption</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 p-6 bg-white/90 backdrop-blur-sm rounded-2xl border border-white/30 shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-500 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Multi-Modal Analysis</h3>
                <p className="text-sm text-gray-600">Facial, text, and voice emotion recognition</p>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-6 bg-white/90 backdrop-blur-sm rounded-2xl border border-white/30 shadow-lg">
              <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-700 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">AI-Powered Insights</h3>
                <p className="text-sm text-gray-600">Advanced machine learning for accurate analysis</p>
              </div>
            </div>
          </div>
        </div>

        
        <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 w-full max-w-md mx-auto border border-white/30">
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={() => navigate('/')}
              className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
              title="Back to Home"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Join MOODMATE</h1>
              <p className="text-gray-600">Join our wellness community</p>
            </div>
            <div className="w-9"></div>
          </div>
          
          <form onSubmit={handleRegister} className="space-y-6">
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                    placeholder="First name"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                    placeholder="Last name"
                    required
                  />
                </div>
              </div>
            </div>

            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                  placeholder="Choose a username"
                  required
                />
              </div>
            </div>

            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    phoneNumber: e.target.value.replace(/\D/g, '')
                  }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                  placeholder="Enter your phone number"
                  maxLength={10}
                  required
                />
              </div>
            </div>

            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Security Question
              </label>
              <select
                name="securityQuestion"
                value={formData.securityQuestion}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white transition-colors"
                required
              >
                <option value="">Select a security question</option>
                {securityQuestions.map((question, index) => (
                  <option key={index} value={question}>
                    {question}
                  </option>
                ))}
              </select>
            </div>

            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Security Answer
              </label>
              <input
                type="text"
                name="securityAnswer"
                value={formData.securityAnswer}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                placeholder="Enter your answer"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Remember this answer - you'll need it to recover your password
              </p>
            </div>

            
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPasswordGenerator(!showPasswordGenerator)}
                  className="text-xs text-green-600 hover:text-green-700 transition-colors"
                >
                  Generate Strong Password
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                  placeholder="Create a password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              
              {showPasswordGenerator && (
                <div className="mt-2 p-3 bg-green-50 rounded-xl border border-green-200">
                  <p className="text-sm text-green-800 mb-2">Generate a secure password?</p>
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="text-sm bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Generate Password
                  </button>
                </div>
              )}
            </div>

            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors"
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
                {error}
              </div>
            )}
            
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Human Verification
              </label>
              <div className="flex items-center gap-4">
                <div className={`flex-1 p-4 border-2 rounded-xl transition-all ${
                  humanVerified 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-300 bg-gray-50'
                }`}>
                  {humanVerified ? (
                    <div className="flex items-center gap-2 text-green-700">
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                      <span className="font-medium">Verified as Human</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-gray-600">
                      <div className="w-6 h-6 border-2 border-gray-400 rounded-full flex items-center justify-center">
                        <span className="text-gray-400 text-sm">?</span>
                      </div>
                      <span>Click to verify you're human</span>
                    </div>
                  )}
                </div>
                {!humanVerified && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowVerification(true);
                      generateChallenge();
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Verify
                  </button>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !humanVerified}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 px-4 rounded-xl hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Creating Account...
                </div>
              ) : (
                humanVerified ? 'Create Account' : 'Complete Verification First'
              )}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-green-600 hover:text-green-700 font-medium transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>


      
      {showVerification && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full p-8 border border-white/30">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-white text-2xl">🤖</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Verify You're Human</h3>
              <p className="text-gray-600 mb-6">
                Please solve this simple question to continue:
              </p>
              
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <p className="text-xl font-semibold text-gray-800 mb-4">
                  {verificationChallenge.question}
                </p>
                <input
                  type="number"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-center text-lg font-semibold"
                  placeholder="Your answer"
                  autoFocus
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowVerification(false)}
                  className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={verifyHuman}
                  disabled={!userAnswer}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
                >
                  Verify
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterPage;