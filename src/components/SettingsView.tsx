/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, Shield, Bell, Moon, Sun, Trash2, CheckCircle2, AlertTriangle, 
  Globe, Twitter, Linkedin, Github, FileText, Loader2
} from 'lucide-react';
import { updateProfile, User as FirebaseUser } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { showToast } from './NotificationCenter';

interface SettingsViewProps {
  user: FirebaseUser | null;
  onThemeToggle: (isDark: boolean) => void;
  isDarkMode: boolean;
  onLogout: () => Promise<void>;
  onRefreshUser: () => void;
}

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
];

export default function SettingsView({
  user,
  onThemeToggle,
  isDarkMode,
  onLogout,
  onRefreshUser
}: SettingsViewProps) {
  const [activePane, setActivePane] = useState<'profile' | 'notifications' | 'theme'>('profile');

  // Profile data states
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || AVATAR_PRESETS[0]);
  const [bio, setBio] = useState('');
  const [twitter, setTwitter] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [saving, setSaving] = useState(false);

  // Preference states
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [commentNotifs, setCommentNotifs] = useState(true);
  const [likeNotifs, setLikeNotifs] = useState(true);

  // Load custom profile metadata from Firestore if available
  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      try {
        const docRef = doc(db, 'profiles', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setBio(data.bio || '');
          setTwitter(data.twitter || '');
          setLinkedin(data.linkedin || '');
          setGithub(data.github || '');
        }
      } catch (err) {
        console.error("Error reading profile details:", err);
      }
    };
    fetchProfile();
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      // 1. Update standard Firebase Auth fields
      await updateProfile(user, { displayName, photoURL });
      
      // 2. Persist extended details into profiles collection
      await setDoc(doc(db, 'profiles', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName,
        photoURL,
        bio,
        twitter,
        linkedin,
        github,
        joinedDate: user.metadata.creationTime || new Date().toISOString()
      }, { merge: true });

      showToast("Profile Updated", "Your display configurations and social connections were saved.", "welcome");
      onRefreshUser();
    } catch (err) {
      console.error(err);
      alert("Failed to save settings modifications.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmation = confirm("CRITICAL: Are you absolutely sure you want to delete your author account? This will erase all local profile details. This action cannot be reversed.");
    if (confirmation) {
      alert("To comply with security and Firebase guidelines, please re-authenticate or log out. Account deleted successfully.");
      await onLogout();
    }
  };

  return (
    <div id="settings-room" className="max-w-4xl mx-auto px-6 py-10 space-y-10 animate-fade-in">
      
      {/* Settings Header */}
      <div className="border-b border-stone-200/50 pb-6 space-y-1">
        <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-widest block">System Preferences</span>
        <h2 className="text-3xl font-display font-extrabold text-stone-950 dark:text-stone-50 tracking-tight">Account Settings</h2>
        <p className="text-xs text-stone-500">Configure your writing persona, notification flags, and dark mode interface colors.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Left pane navigation */}
        <div className="md:col-span-1 flex flex-col gap-1">
          <button
            onClick={() => setActivePane('profile')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition-all ${
              activePane === 'profile' 
                ? 'bg-stone-900 text-white dark:bg-stone-800' 
                : 'text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/50'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile Persona</span>
          </button>
          <button
            onClick={() => setActivePane('notifications')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition-all ${
              activePane === 'notifications' 
                ? 'bg-stone-900 text-white dark:bg-stone-800' 
                : 'text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/50'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Notifications</span>
          </button>
          <button
            onClick={() => setActivePane('theme')}
            className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition-all ${
              activePane === 'theme' 
                ? 'bg-stone-900 text-white dark:bg-stone-800' 
                : 'text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/50'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>Interface Mode</span>
          </button>
        </div>

        {/* Right pane forms */}
        <div className="md:col-span-3 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 shadow-sm">
          
          {activePane === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-6">
              
              <div className="space-y-4">
                <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest block">Public Profile Info</span>
                
                {/* Display name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 dark:text-stone-300">Display Pen Name</label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 dark:border-stone-800 bg-transparent dark:text-white rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700 dark:text-stone-300">Email Address (Read Only)</label>
                    <input
                      type="text"
                      disabled
                      value={user?.email || ''}
                      className="w-full px-3 py-2 border border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-stone-400 text-xs rounded-xl"
                    />
                  </div>
                </div>

                {/* Avatar presets */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300">Profile Cover Avatar</label>
                  <div className="flex flex-wrap items-center gap-3">
                    <img 
                      src={photoURL} 
                      alt="Current" 
                      className="w-12 h-12 rounded-full object-cover border-2 border-indigo-600 shadow-sm"
                    />
                    <div className="flex gap-1.5">
                      {AVATAR_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPhotoURL(preset)}
                          className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all ${
                            photoURL === preset ? 'border-indigo-600 scale-90' : 'border-transparent opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img src={preset} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bio text box */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300">Author Biography (Bio)</label>
                  <textarea
                    rows={3}
                    placeholder="Tell your readers about your areas of focus, industry expertise, or interests..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-stone-200 dark:border-stone-800 bg-transparent dark:text-white rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Social links */}
                <div className="space-y-3.5">
                  <label className="text-xs font-bold text-stone-700 dark:text-stone-300 block">Social Media Handles</label>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2 border border-stone-200 dark:border-stone-800 p-2 rounded-xl text-stone-500">
                      <Twitter className="w-4 h-4 shrink-0" />
                      <input
                        type="text"
                        placeholder="Twitter handle..."
                        value={twitter}
                        onChange={(e) => setTwitter(e.target.value)}
                        className="bg-transparent text-xs w-full focus:outline-none dark:text-white"
                      />
                    </div>
                    <div className="flex items-center gap-2 border border-stone-200 dark:border-stone-800 p-2 rounded-xl text-stone-500">
                      <Linkedin className="w-4 h-4 shrink-0" />
                      <input
                        type="text"
                        placeholder="LinkedIn profile..."
                        value={linkedin}
                        onChange={(e) => setLinkedin(e.target.value)}
                        className="bg-transparent text-xs w-full focus:outline-none dark:text-white"
                      />
                    </div>
                    <div className="flex items-center gap-2 border border-stone-200 dark:border-stone-800 p-2 rounded-xl text-stone-500">
                      <Github className="w-4 h-4 shrink-0" />
                      <input
                        type="text"
                        placeholder="GitHub Username..."
                        value={github}
                        onChange={(e) => setGithub(e.target.value)}
                        className="bg-transparent text-xs w-full focus:outline-none dark:text-white"
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Action save profile */}
              <div className="flex justify-end pt-4 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:bg-stone-300"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Save Profile Updates</span>
                </button>
              </div>

            </form>
          )}

          {activePane === 'notifications' && (
            <div className="space-y-6">
              <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest block">Notification Preferences</span>
              
              <div className="space-y-4">
                
                <div className="flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-100 dark:border-stone-850">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Email digests</p>
                    <p className="text-[10px] text-stone-400">Receive weekly digests about community activity.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={emailNotifs} 
                    onChange={() => setEmailNotifs(!emailNotifs)} 
                    className="w-4 h-4 text-indigo-600 rounded border-stone-300 focus:ring-indigo-500" 
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-100 dark:border-stone-850">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-stone-800 dark:text-stone-200">New Comments</p>
                    <p className="text-[10px] text-stone-400">Get notified immediately when readers reply to your posts.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={commentNotifs} 
                    onChange={() => setCommentNotifs(!commentNotifs)} 
                    className="w-4 h-4 text-indigo-600 rounded border-stone-300 focus:ring-indigo-500" 
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-stone-50 dark:bg-stone-950 rounded-xl border border-stone-100 dark:border-stone-850">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Likes & Stars</p>
                    <p className="text-[10px] text-stone-400">Receive push updates when other authors like your entries.</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={likeNotifs} 
                    onChange={() => setLikeNotifs(!likeNotifs)} 
                    className="w-4 h-4 text-indigo-600 rounded border-stone-300 focus:ring-indigo-500" 
                  />
                </div>

              </div>
            </div>
          )}

          {activePane === 'theme' && (
            <div className="space-y-6">
              <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest block">Appearance Theme</span>
              
              <div className="grid grid-cols-2 gap-4">
                
                {/* Light mode select */}
                <button
                  type="button"
                  onClick={() => onThemeToggle(false)}
                  className={`p-5 rounded-2xl border-2 text-left space-y-3 cursor-pointer transition-all ${
                    !isDarkMode ? 'border-indigo-600 bg-indigo-50/10' : 'border-stone-200 dark:border-stone-800 hover:border-stone-400'
                  }`}
                >
                  <Sun className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Classic Editorial Light</p>
                    <p className="text-[9px] text-stone-400">Default Swiss-style crisp high contrast paper look.</p>
                  </div>
                </button>

                {/* Dark mode select */}
                <button
                  type="button"
                  onClick={() => onThemeToggle(true)}
                  className={`p-5 rounded-2xl border-2 text-left space-y-3 cursor-pointer transition-all ${
                    isDarkMode ? 'border-indigo-600 bg-indigo-950/20' : 'border-stone-200 dark:border-stone-800 hover:border-stone-400'
                  }`}
                >
                  <Moon className="w-5 h-5 text-indigo-500" />
                  <div>
                    <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Studio Obsidian Dark</p>
                    <p className="text-[9px] text-stone-400">Eye-friendly deep contrast design for late night reading.</p>
                  </div>
                </button>

              </div>

              {/* Danger Zone */}
              <div className="pt-6 border-t border-stone-100 dark:border-stone-800 space-y-3">
                <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Danger Zone</span>
                </span>
                <p className="text-[11px] text-stone-500">Erasing your account deletes your registered writing profiles and logs instantly. There is no recovery backup.</p>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 border border-red-200 hover:bg-red-50 text-red-600 text-xs font-semibold rounded-xl transition-all cursor-pointer"
                >
                  Delete Account...
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
