import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft, AlertCircle, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const SecurityQuestionPage: React.FC = () => {
  const navigate = useNavigate();
  const { pendingUserProfile, verifySecurityAnswer, setRequiresSecurityQuestion } = useAuth();
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!answer.trim()) {
      setError('Please provide an answer');
      setLoading(false);
      return;
    }

    
    await new Promise(resolve => setTimeout(resolve, 1000));

    const isCorrect = verifySecurityAnswer(answer);
    
    if (isCorrect) {
      
      navigate('/dashboard');
    } else {
      setError('Incorrect answer. Please try again.');
    }
    
    setLoading(false);
  };

  const handleBack = () => {
    setRequiresSecurityQuestion(false);
    navigate('/login');
  };

  if (!pendingUserProfile) {
    navigate('/login');
    return null;
  }

  return (
    <div className="min-h-screen relative">
      
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url("https://images.pexels.com/photos/1072179/pexels-photo-1072179.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop")'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/90 via-green-800/80 to-green-700/90"></div>
      </div>

      
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-10">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-200/20 to-green-300/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-green-300/20 to-green-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      
      <div className="relative z-20 min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/30">
            
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={handleBack}
                className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
                title="Back to Login"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">Security Verification</h1>
                <p className="text-gray-600 text-sm">Answer your security question</p>
              </div>
              <div className="w-9"></div>
            </div>

            
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">
                  {pendingUserProfile.firstName.charAt(0)}{pendingUserProfile.lastName.charAt(0)}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {pendingUserProfile.firstName} {pendingUserProfile.lastName}
                </p>
                <p className="text-sm text-gray-600">{pendingUserProfile.email}</p>
              </div>
            </div>

            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Security Question
                </label>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                  <p className="font-medium text-gray-800">
                    {pendingUserProfile.securityQuestion}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Answer
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg transition-all duration-300"
                    placeholder="Enter your answer"
                    required
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Answer is case-insensitive
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl flex items-center gap-3">
                  <AlertCircle className="h-5 w-5" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !answer.trim()}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-2xl font-semibold text-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                    Verifying...
                  </div>
                ) : (
                  'Verify & Continue'
                )}
              </button>
            </form>

            
            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">
                This is the security question you set during registration. 
                If you can't remember the answer, please contact support.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityQuestionPage;