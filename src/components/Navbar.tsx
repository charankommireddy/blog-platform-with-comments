/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Sparkles, PenTool, LogOut, LogIn, User, LayoutDashboard, ShieldCheck, 
  Settings, HelpCircle, Menu, X, BookOpen, Sun, Moon, Mail
} from 'lucide-react';
import { User as FirebaseUser, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import NotificationCenter from './NotificationCenter';

interface NavbarProps {
  user: FirebaseUser | null;
  onOpenAuth: () => void;
  onNavigateToWrite: () => void;
  onNavigateToHome: () => void;
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  currentView: string;
  onNavigateToView: (view: 'feed' | 'write' | 'detail' | 'dashboard' | 'admin' | 'settings' | 'about' | 'contact' | 'privacy' | 'terms' | 'tests' | 'emails') => void;
  isDarkMode: boolean;
  onThemeToggle: () => void;
}

// Complete set of requested editorial categories
const CATEGORIES = [
  'All', 'Technology', 'AI', 'Programming', 'Web Development', 
  'Cyber Security', 'Cloud', 'Career', 'Education', 'Other'
];

export default function Navbar({
  user,
  onOpenAuth,
  onNavigateToWrite,
  onNavigateToHome,
  selectedCategory,
  onSelectCategory,
  currentView,
  onNavigateToView,
  isDarkMode,
  onThemeToggle
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleSignOut = () => {
    signOut(auth)
      .then(() => onNavigateToView('feed'))
      .catch(err => console.error('Sign out error:', err));
  };

  return (
    <header className="sticky top-0 z-40 bg-[#fcfbf9]/90 dark:bg-stone-950/90 backdrop-blur-md border-b border-stone-200/65 dark:border-stone-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          id="navbar-logo"
          onClick={() => {
            onNavigateToHome();
            onSelectCategory('All');
          }}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 bg-stone-900 dark:bg-stone-100 text-[#fcfbf9] dark:text-stone-950 rounded-xl flex items-center justify-center font-display font-bold text-xl transition-all group-hover:scale-105 shadow-md shadow-stone-900/10 dark:shadow-none">
            EJ
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-base text-stone-900 dark:text-stone-50 tracking-tight leading-none group-hover:text-indigo-600 transition-colors">
              Editorial Journal
            </span>
            <span className="text-[9px] text-stone-400 font-mono tracking-wider uppercase mt-1">
              Software Craftsmanship & Tech
            </span>
          </div>
        </div>

        {/* Desktop Category Filters Panel */}
        <nav className="hidden xl:flex items-center gap-1.5 bg-stone-100/70 dark:bg-stone-900/40 border border-stone-200/50 dark:border-stone-800/50 p-1 rounded-xl max-w-2xl overflow-x-auto">
          {CATEGORIES.slice(0, 6).map((cat) => (
            <button
              id={`nav-category-${cat.toLowerCase()}`}
              key={cat}
              onClick={() => {
                onNavigateToHome();
                onSelectCategory(cat);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all duration-150 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-sm border border-stone-200/40 dark:border-stone-700/30'
                  : 'text-stone-500 hover:text-stone-900 dark:text-stone-450 dark:hover:text-stone-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </nav>

        {/* Actions Bar */}
        <div className="flex items-center gap-3">
          
          {/* Light/Dark Mode Switcher */}
          <button
            onClick={onThemeToggle}
            className="p-2 border border-stone-200 dark:border-stone-800 rounded-full hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-500 hover:text-stone-850 dark:text-stone-400 dark:hover:text-stone-100 cursor-pointer transition-colors"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Real-time Notification Center Bell */}
          <NotificationCenter 
            userId={user ? user.uid : null} 
            onNavigateToPost={(postId) => {
              onNavigateToView('feed'); // resets feed view trigger
            }}
          />

          {user ? (
            <div className="flex items-center gap-3.5 relative">
              
              {/* Quick Write Button */}
              <button
                id="nav-write-btn"
                onClick={onNavigateToWrite}
                className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl tracking-tight transition-all shadow-md shadow-indigo-100 dark:shadow-none cursor-pointer"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Write</span>
              </button>

              {/* User Dropdown Avatar Anchor */}
              <div 
                className="relative cursor-pointer"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              >
                <img
                  src={user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={user.displayName || 'Author'}
                  className="w-9 h-9 rounded-full object-cover border-2 border-stone-200 dark:border-stone-800 hover:border-indigo-600 transition-colors"
                  referrerPolicy="no-referrer"
                />

                {/* User Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-3.5 w-52 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl py-2 z-50 animate-fade-in text-stone-700 dark:text-stone-300">
                    <div className="px-4 py-2 border-b border-stone-100 dark:border-stone-800">
                      <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">{user.displayName || 'Writer'}</p>
                      <p className="text-[10px] text-stone-400 truncate">{user.email}</p>
                    </div>

                    <button
                      onClick={() => { onNavigateToView('dashboard'); setUserDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-semibold flex items-center gap-2"
                    >
                      <LayoutDashboard className="w-4 h-4 text-stone-400" />
                      <span>Author Workspace</span>
                    </button>

                    <button
                      onClick={() => { onNavigateToView('admin'); setUserDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-semibold flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-indigo-500" />
                      <span>Supervisor Admin</span>
                    </button>

                    <button
                      onClick={() => { onNavigateToView('tests'); setUserDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-semibold flex items-center gap-2 text-emerald-650 dark:text-emerald-400"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Interactive Test Center</span>
                    </button>

                    <button
                      onClick={() => { onNavigateToView('emails'); setUserDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-semibold flex items-center gap-2 text-amber-650 dark:text-amber-400"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Email Template Hub</span>
                    </button>

                    <button
                      onClick={() => { onNavigateToView('settings'); setUserDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-stone-50 dark:hover:bg-stone-800 text-xs font-semibold flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4 text-stone-400" />
                      <span>Account Settings</span>
                    </button>

                    <hr className="border-stone-100 dark:border-stone-850 my-1" />

                    <button
                      onClick={() => { handleSignOut(); setUserDropdownOpen(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <button
              id="nav-signin-btn"
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-4.5 py-2.5 border border-stone-350 dark:border-stone-700 hover:border-stone-900 dark:hover:border-stone-100 text-stone-900 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-stone-900 text-xs font-bold rounded-xl tracking-tight transition-all cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {/* Hamburger Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 border border-stone-200 dark:border-stone-800 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-500 hover:text-stone-900 xl:hidden cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

        </div>
      </div>

      {/* Expanded Mobile Menu overlay */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white dark:bg-stone-950 border-t border-stone-100 dark:border-stone-850 py-4 px-6 space-y-4 animate-slide-down text-stone-800 dark:text-stone-200">
          
          {/* Mobile Categories list */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest block">Explore Categories</span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    onSelectCategory(cat);
                    onNavigateToHome();
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-stone-100 dark:border-stone-850" />

          {/* Quick legal/static navigators */}
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
            <button onClick={() => { onNavigateToView('about'); setMobileMenuOpen(false); }} className="text-left py-1 hover:text-indigo-650">About Manifesto</button>
            <button onClick={() => { onNavigateToView('contact'); setMobileMenuOpen(false); }} className="text-left py-1 hover:text-indigo-650">Contact Staff</button>
            <button onClick={() => { onNavigateToView('privacy'); setMobileMenuOpen(false); }} className="text-left py-1 hover:text-indigo-650">Privacy Policy</button>
            <button onClick={() => { onNavigateToView('terms'); setMobileMenuOpen(false); }} className="text-left py-1 hover:text-indigo-650">Terms of Use</button>
          </div>

        </div>
      )}
    </header>
  );
}
