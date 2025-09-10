import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, AlertTriangle, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const DeleteAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, logout } = useAuth();
  const [confirmationText, setConfirmationText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleDeleteAccount = async () => {
    if (confirmationText.toLowerCase() !== 'delete') {
      return;
    }

    setLoading(true);

    try {
      
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (userProfile) {
        
        localStorage.removeItem(`userProfile_${userProfile.email}`);
        localStorage.removeItem(`userPassword_${userProfile.email}`);
        localStorage.removeItem(`emotionHistory_${userProfile.email}`);
        
        
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.includes(userProfile.email)) {
            localStorage.removeItem(key);
          }
        });
      }

      
      await logout();
      navigate('/');
      
    } catch (error) {
      console.error('Failed to delete account:', error);
    } finally {
      setLoading(false);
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

  const isDeleteEnabled = confirmationText.toLowerCase() === 'delete';

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">Please log in to access account settings.</p>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-100 to-orange-100">
      
      <div className="bg-gradient-to-r from-red-600 to-orange-600 text-white p-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              title="Back to Dashboard"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center space-x-3">
              <Trash2 className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">Delete Account</h1>
                <p className="text-red-100">Permanently remove your MOODMATE account</p>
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

      <div className="relative z-10 max-w-2xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          
          <div className="bg-red-50 border-b border-red-200 p-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-red-800">Danger Zone</h2>
                <p className="text-red-600">This action cannot be undone</p>
              </div>
            </div>
          </div>

          
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Account to be deleted:</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">
                    {userProfile.firstName.charAt(0)}{userProfile.lastName.charAt(0)}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">
                    {userProfile.firstName} {userProfile.lastName}
                  </p>
                  <p className="text-gray-600">@{userProfile.username}</p>
                  <p className="text-sm text-gray-500">{userProfile.email}</p>
                </div>
              </div>
            </div>
          </div>

          
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">What will be deleted:</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-red-700">
                <Trash2 className="h-5 w-5" />
                <span>Your profile information and account details</span>
              </div>
              <div className="flex items-center space-x-3 text-red-700">
                <Trash2 className="h-5 w-5" />
                <span>All emotion analysis history and data</span>
              </div>
              <div className="flex items-center space-x-3 text-red-700">
                <Trash2 className="h-5 w-5" />
                <span>Saved preferences and settings</span>
              </div>
              <div className="flex items-center space-x-3 text-red-700">
                <Trash2 className="h-5 w-5" />
                <span>Access to your MOODMATE account</span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-yellow-800">Important Notice:</p>
                  <p className="text-yellow-700 text-sm mt-1">
                    Once you delete your account, all your data will be permanently removed from our systems. 
                    This action cannot be reversed, and you will need to create a new account if you wish to use MOODMATE again.
                  </p>
                </div>
              </div>
            </div>
          </div>

          
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Confirm Account Deletion</h3>
            <p className="text-gray-600 mb-4">
              To confirm deletion, please type <strong className="text-red-600">delete</strong> in the box below:
            </p>
            
            <div className="mb-6">
              <input
                type="text"
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Type 'delete' to confirm"
              />
              <p className="text-xs text-gray-500 mt-1">
                This is case-insensitive
              </p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={!isDeleteEnabled || loading}
                className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-colors ${
                  isDeleteEnabled && !loading
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Deleting Account...
                  </div>
                ) : (
                  'Delete Account'
                )}
              </button>
            </div>

            {!isDeleteEnabled && confirmationText && (
              <p className="text-red-600 text-sm mt-2">
                Please type "delete" exactly to enable the delete button
              </p>
            )}
          </div>
        </div>

        
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-blue-800 mb-2">Need Help?</h3>
          <p className="text-blue-700 text-sm">
            If you're having issues with your account or just need a break, consider temporarily 
            deactivating instead of permanently deleting. Contact our support team for assistance.
          </p>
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
                Are you sure you want to logout? Your account deletion progress will be lost.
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

export default DeleteAccountPage;