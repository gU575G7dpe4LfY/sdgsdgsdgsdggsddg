import React, { useState } from 'react';
import { User, LogIn } from 'lucide-react';
import { useAuth } from './AuthContext';
import { LoginModal } from './LoginModal';
import { ProfileModal } from './ProfileModal';

interface AccountButtonProps {
  onLoginModalChange?: (isOpen: boolean) => void;
}

export const AccountButton: React.FC<AccountButtonProps> = ({ onLoginModalChange }) => {
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const handleLoginModalOpen = () => {
    setShowLoginModal(true);
    onLoginModalChange?.(true);
  };

  const handleLoginModalClose = () => {
    setShowLoginModal(false);
    onLoginModalChange?.(false);
  };

  const handleClick = () => {
    if (user) {
      setShowProfileModal(true);
    } else {
      handleLoginModalOpen();
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="group relative flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 
                   bg-black/60 backdrop-blur-sm border border-cyan-400/40 rounded-lg
                   text-cyan-400 hover:text-white font-mono font-bold text-xs sm:text-sm
                   transition-all duration-300 hover:border-cyan-400/80 hover:scale-105
                   shadow-[0_0_15px_rgba(0,255,255,0.2)] hover:shadow-[0_0_25px_rgba(0,255,255,0.4)]"
        style={{ textShadow: '0 0 8px #00FFFF' }}
      >
        {/* Effet de fond au hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/5 via-cyan-400/10 to-cyan-400/5 
                       opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-lg" />
        
        <div className="relative z-10 flex items-center gap-2">
          {user ? (
            <>
              <div className="p-1 bg-green-400/20 rounded-full">
                <User className="w-3 h-3 sm:w-4 sm:h-4 text-green-400" />
              </div>
              <span className="hidden sm:inline truncate max-w-20">
                {user.username}
              </span>
              <span className="sm:hidden">
                PROFIL
              </span>
            </>
          ) : (
            <>
              <LogIn className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>CONNEXION</span>
            </>
          )}
        </div>
      </button>

      <LoginModal 
        isOpen={showLoginModal}
        onClose={handleLoginModalClose}
      />
      
      <ProfileModal 
        isOpen={showProfileModal} 
        onClose={() => setShowProfileModal(false)} 
      />
    </>
  );
};