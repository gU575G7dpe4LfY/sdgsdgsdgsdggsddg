import React, { useState } from 'react';
import { X, User, Mail, Calendar, Edit3, Save, LogOut, Shield } from 'lucide-react';
import { useAuth } from './AuthContext';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { user, logout, updateProfile, isLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    username: user?.username || '',
    email: user?.email || ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !user) return null;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!editData.email) {
      newErrors.email = 'Email requis';
    } else if (!/\S+@\S+\.\S+/.test(editData.email)) {
      newErrors.email = 'Email invalide';
    }

    if (!editData.username) {
      newErrors.username = 'Nom d\'utilisateur requis';
    } else if (editData.username.length < 3) {
      newErrors.username = 'Minimum 3 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      const success = await updateProfile({
        username: editData.username,
        email: editData.email
      });
      
      if (success) {
        setIsEditing(false);
        setErrors({});
      } else {
        setErrors({ general: 'Erreur lors de la mise à jour' });
      }
    } catch (error) {
      setErrors({ general: 'Une erreur est survenue' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      username: user.username,
      email: user.email
    });
    setErrors({});
  };

  const handleLogout = () => {
    logout();
    onClose();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay avec effet Matrix */}
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm">
        {/* Particules Matrix */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="absolute text-green-400/30 font-mono text-xs animate-matrix-rain"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${4 + Math.random() * 2}s`,
                textShadow: '0 0 8px #22C55E'
              }}
            >
              {['0', '1', 'X', '#', 'USER', 'PROFILE', '█', '▓'][Math.floor(Math.random() * 8)]}
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-black/95 backdrop-blur-xl border border-green-400/40 rounded-xl p-6 sm:p-8
                      shadow-[0_0_50px_rgba(34,197,94,0.3)] animate-float-gentle">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-400/20 rounded-lg">
              <User className="w-6 h-6 text-green-400" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-mono text-green-400 tracking-[0.1em]"
                style={{ 
                  textShadow: '0 0 15px #22C55E',
                  fontFamily: "'Audiowide', 'Share Tech Mono', 'Orbitron', monospace"
                }}>
              PROFIL
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-green-400 hover:text-white transition-all duration-300 hover:scale-110"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Avatar */}
        <div className="text-center mb-6">
          <div className="relative inline-block">
            <div className="w-20 h-20 bg-gradient-to-br from-green-400/20 to-green-400/40 rounded-full 
                           flex items-center justify-center border-2 border-green-400/50
                           shadow-[0_0_30px_rgba(34,197,94,0.3)]">
              <User className="w-10 h-10 text-green-400" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full 
                           flex items-center justify-center border-2 border-black">
              <div className="w-2 h-2 bg-black rounded-full" />
            </div>
          </div>
          <h3 className="text-lg font-bold font-mono text-white mt-3"
              style={{ textShadow: '0 0 10px #22C55E' }}>
            {user.username}
          </h3>
        </div>

        {/* Profile Info */}
        <div className="space-y-4 mb-6">
          {/* Username */}
          <div className="bg-black/40 rounded-lg p-4 border border-green-400/20">
            <div className="flex items-center justify-between mb-2">
              <label className="text-green-400 font-mono font-bold text-sm flex items-center gap-2">
                <User className="w-4 h-4" />
                NOM D'UTILISATEUR
              </label>
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-green-400/60 hover:text-green-400 transition-colors duration-300"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              )}
            </div>
            {isEditing ? (
              <input
                type="text"
                value={editData.username}
                onChange={(e) => setEditData(prev => ({ ...prev, username: e.target.value }))}
                className={`w-full px-3 py-2 bg-black/60 backdrop-blur-sm border rounded-lg
                          font-mono text-white placeholder-green-400/40
                          transition-all duration-300 focus:outline-none
                          ${errors.username 
                            ? 'border-red-400/60 focus:border-red-400/80' 
                            : 'border-green-400/40 focus:border-green-400/80'
                          }
                          focus:shadow-[0_0_20px_rgba(34,197,94,0.3)]`}
                disabled={isSubmitting}
              />
            ) : (
              <p className="text-white font-mono">{user.username}</p>
            )}
            {errors.username && (
              <p className="text-red-400 font-mono text-xs mt-1">{errors.username}</p>
            )}
          </div>

          {/* Email */}
          <div className="bg-black/40 rounded-lg p-4 border border-green-400/20">
            <label className="text-green-400 font-mono font-bold text-sm flex items-center gap-2 mb-2">
              <Mail className="w-4 h-4" />
              EMAIL
            </label>
            {isEditing ? (
              <input
                type="email"
                value={editData.email}
                onChange={(e) => setEditData(prev => ({ ...prev, email: e.target.value }))}
                className={`w-full px-3 py-2 bg-black/60 backdrop-blur-sm border rounded-lg
                          font-mono text-white placeholder-green-400/40
                          transition-all duration-300 focus:outline-none
                          ${errors.email 
                            ? 'border-red-400/60 focus:border-red-400/80' 
                            : 'border-green-400/40 focus:border-green-400/80'
                          }
                          focus:shadow-[0_0_20px_rgba(34,197,94,0.3)]`}
                disabled={isSubmitting}
              />
            ) : (
              <p className="text-white font-mono">{user.email}</p>
            )}
            {errors.email && (
              <p className="text-red-400 font-mono text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* Date de création */}
          <div className="bg-black/40 rounded-lg p-4 border border-green-400/20">
            <label className="text-green-400 font-mono font-bold text-sm flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4" />
              MEMBRE DEPUIS
            </label>
            <p className="text-white font-mono">{formatDate(user.createdAt)}</p>
          </div>
        </div>

        {/* Erreur générale */}
        {errors.general && (
          <div className="bg-red-400/10 border border-red-400/30 rounded-lg p-3 mb-4">
            <p className="text-red-400 font-mono text-sm text-center">{errors.general}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className={`flex-1 py-3 px-4 rounded-lg font-mono font-bold text-sm tracking-[0.1em]
                          transition-all duration-300 transform relative overflow-hidden group
                          ${isSubmitting
                            ? 'bg-gray-600/20 border border-gray-600/40 text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-green-400/20 to-green-400/30 border border-green-400 text-green-400 hover:from-green-400/30 hover:to-green-400/40 hover:scale-[1.02]'
                          }`}
                style={!isSubmitting ? { 
                  textShadow: '0 0 15px #22C55E',
                  boxShadow: '0 0 20px rgba(34,197,94,0.3)'
                } : {}}
              >
                <div className="flex items-center justify-center gap-2">
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin" />
                      <span>SAUVEGARDE...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>SAUVEGARDER</span>
                    </>
                  )}
                </div>
              </button>
              <button
                onClick={handleCancel}
                disabled={isSubmitting}
                className="flex-1 py-3 px-4 rounded-lg font-mono font-bold text-sm tracking-[0.1em]
                         bg-gray-600/20 border border-gray-600/40 text-gray-400
                         hover:border-gray-600/60 hover:text-gray-300 transition-all duration-300
                         disabled:opacity-50"
              >
                ANNULER
              </button>
            </>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full py-3 px-4 rounded-lg font-mono font-bold text-sm tracking-[0.1em]
                       bg-gradient-to-r from-red-400/20 to-red-400/30 border border-red-400 text-red-400
                       hover:from-red-400/30 hover:to-red-400/40 hover:scale-[1.02] transition-all duration-300
                       shadow-[0_0_20px_rgba(255,0,65,0.3)] hover:shadow-[0_0_30px_rgba(255,0,65,0.5)]"
              style={{ 
                textShadow: '0 0 15px #FF0041'
              }}
            >
              <div className="flex items-center justify-center gap-2">
                <LogOut className="w-4 h-4" />
                <span>SE DÉCONNECTER</span>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};