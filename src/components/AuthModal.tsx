/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Lock, User, Sparkles, Loader2, Image as ImageIcon } from 'lucide-react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { auth } from '../firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
];

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (!displayName.trim()) {
          throw new Error('Please enter a display name');
        }
        // Sign Up
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Update user profile with Display Name and Avatar
        await updateProfile(userCredential.user, {
          displayName: displayName.trim(),
          photoURL: selectedAvatar
        });
      } else {
        // Sign In
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err: any) {
      console.error('Authentication error:', err);
      let msg = err.message;
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        msg = 'Invalid email or password';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = 'This email is already registered';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div 
        id="auth-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
      />

      {/* Modal Card */}
      <motion.div 
        id="auth-modal-container"
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: 'spring', duration: 0.4 }}
        className="relative w-full max-w-md bg-[#fcfbf9] border border-stone-200/80 shadow-2xl rounded-2xl overflow-hidden p-8 z-10"
      >
        <button 
          id="auth-modal-close-btn"
          onClick={onClose}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-900 transition-colors duration-150"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <div className="flex items-center gap-2 text-indigo-600 font-display font-semibold tracking-wider text-xs uppercase mb-1">
            <Sparkles className="w-4.5 h-4.5" />
            <span>Editorial Journal</span>
          </div>
          <h2 id="auth-modal-title" className="text-2xl font-display font-bold text-stone-900 tracking-tight">
            {isSignUp ? 'Create your author profile' : 'Sign in to your account'}
          </h2>
          <p className="text-sm text-stone-500 mt-1">
            {isSignUp ? 'Join other writers and thinkers.' : 'Welcome back to your writing space.'}
          </p>
        </div>

        {error && (
          <div id="auth-error-banner" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
                  Display Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
                  <input
                    id="auth-displayName-input"
                    type="text"
                    required
                    placeholder="E.g., Charlotte Bronte"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-xl text-stone-950 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Choose Author Avatar</span>
                  <span className="text-[10px] text-stone-400 font-normal normal-case">Select from gallery</span>
                </label>
                <div className="flex items-center gap-3 overflow-x-auto py-1">
                  {PRESET_AVATARS.map((avatar, idx) => (
                    <button
                      id={`avatar-option-${idx}`}
                      key={idx}
                      type="button"
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`relative flex-shrink-0 w-11 h-11 rounded-full overflow-hidden border-2 transition-all ${
                        selectedAvatar === avatar ? 'border-indigo-600 ring-2 ring-indigo-500/20 scale-105' : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <img src={avatar} alt={`Avatar ${idx}`} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
              <input
                id="auth-email-input"
                type="email"
                required
                placeholder="writer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-xl text-stone-950 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
              <input
                id="auth-password-input"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-xl text-stone-950 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
              />
            </div>
          </div>

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-stone-900 text-white rounded-xl text-sm font-medium hover:bg-stone-800 disabled:bg-stone-600 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-stone-900/10 transition-all mt-2"
          >
            {loading ? (
              <Loader2 className="w-4.5 h-4.5 animate-spin" />
            ) : (
              <span>{isSignUp ? 'Register Author' : 'Sign In'}</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-stone-150 text-center text-xs text-stone-500">
          <span>
            {isSignUp ? 'Already have an author account?' : 'New to Editorial Journal?'}
          </span>
          <button
            id="auth-toggle-btn"
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="ml-1 text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer underline underline-offset-2"
          >
            {isSignUp ? 'Sign In Instead' : 'Register Here'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
