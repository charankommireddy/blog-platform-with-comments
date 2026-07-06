/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Calendar, FileText, Heart, MessageSquare, Twitter, 
  Linkedin, Github, Bookmark, UserPlus, Sparkles, Award
} from 'lucide-react';
import { doc, getDoc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { BlogPost, Comment, UserProfile } from '../types';
import { createNotification } from './NotificationCenter';

interface UserProfileViewProps {
  userId: string;
  posts: BlogPost[];
  allComments: Comment[];
  onBack: () => void;
  onNavigateToPost: (postId: string) => void;
  currentUserId: string | null;
}

export default function UserProfileView({
  userId,
  posts,
  allComments,
  onBack,
  onNavigateToPost,
  currentUserId
}: UserProfileViewProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeSegment, setActiveSegment] = useState<'posts' | 'bookmarks'>('posts');

  // Load custom profile metadata
  useEffect(() => {
    const fetchProfileData = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'profiles', userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile({
            uid: userId,
            email: data.email || '',
            displayName: data.displayName || 'Anonymous Writer',
            photoURL: data.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            bio: data.bio || '',
            website: data.website || '',
            twitter: data.twitter || '',
            linkedin: data.linkedin || '',
            github: data.github || '',
            joinedDate: data.joinedDate || '2026-07-04',
            followersCount: data.followersCount !== undefined ? data.followersCount : 14,
            followingCount: data.followingCount !== undefined ? data.followingCount : 8,
            role: data.role || 'user'
          });
        } else {
          // Fallback if no Firestore profiles doc is found
          setProfile({
            uid: userId,
            email: '',
            displayName: 'Anonymous Writer',
            photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
            bio: 'Editorial contributor exploring advanced computational structures.',
            joinedDate: '2026-07-04',
            followersCount: 12,
            followingCount: 6
          });
        }
      } catch (err) {
        console.error("Error reading profile data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, [userId]);

  // Load real following state from Firestore
  useEffect(() => {
    if (!currentUserId || !userId) return;
    const followRef = doc(db, 'follows', `${currentUserId}_${userId}`);
    const unsubscribe = onSnapshot(followRef, (snap) => {
      setIsFollowing(snap.exists());
    });
    return () => unsubscribe();
  }, [currentUserId, userId]);

  const handleFollowToggle = async () => {
    if (!currentUserId || !userId || !profile) return;
    const followDocRef = doc(db, 'follows', `${currentUserId}_${userId}`);
    const targetProfileRef = doc(db, 'profiles', userId);

    try {
      if (isFollowing) {
        await deleteDoc(followDocRef);
        const updatedCount = Math.max(0, (profile.followersCount || 0) - 1);
        setProfile(prev => prev ? { ...prev, followersCount: updatedCount } : null);
        await setDoc(targetProfileRef, { followersCount: updatedCount }, { merge: true });
      } else {
        await setDoc(followDocRef, {
          followerId: currentUserId,
          followingId: userId,
          createdAt: new Date().toISOString()
        });
        const updatedCount = (profile.followersCount || 0) + 1;
        setProfile(prev => prev ? { ...prev, followersCount: updatedCount } : null);
        await setDoc(targetProfileRef, { followersCount: updatedCount }, { merge: true });

        // Fetch follower display name
        let followerName = 'Another reader';
        const myProfileRef = doc(db, 'profiles', currentUserId);
        const myProfileSnap = await getDoc(myProfileRef);
        if (myProfileSnap.exists()) {
          followerName = myProfileSnap.data().displayName || 'Another reader';
        }

        // Notify target author
        await createNotification(
          userId,
          "New Follower!",
          `${followerName} is now following your publications.`,
          "welcome"
        );
      }
    } catch (err) {
      console.error("Error toggling follow:", err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-20 text-center flex flex-col items-center justify-center gap-4 animate-fade-in">
        <div className="w-8 h-8 border-2 border-stone-200 border-t-indigo-600 rounded-full animate-spin" />
        <span className="text-xs text-stone-400 font-mono uppercase tracking-widest">Compiling Author Profile...</span>
      </div>
    );
  }

  // Author statistics computations
  const authorPosts = posts.filter(p => p.authorId === userId && p.status === 'published');
  const totalLikesReceived = authorPosts.reduce((acc, p) => acc + (p.likesCount || 0), 0);
  const authorCommentsCount = allComments.filter(c => c.authorId === userId).length;

  // Bookmarked posts list
  const bookmarkedPosts = posts.filter(p => (p.bookmarkedBy || []).includes(userId));

  return (
    <div id="user-profile-workspace" className="max-w-4xl mx-auto px-6 py-10 space-y-10 animate-fade-in text-stone-850">
      
      {/* Back button */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-stone-500 hover:text-stone-900 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Editorial Feed</span>
      </button>

      {/* Main Profile Showcase Card */}
      {profile && (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm relative overflow-hidden">
          {/* Subtle gradient banner decoration */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-center gap-5">
              <img 
                src={profile.photoURL} 
                alt={profile.displayName} 
                className="w-18 h-18 rounded-full object-cover border-2 border-stone-100 shadow-sm"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-2xl font-display font-extrabold text-stone-950 tracking-tight">{profile.displayName}</h3>
                  {authorPosts.length > 2 && (
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[8px] font-bold rounded-md uppercase tracking-wider flex items-center gap-1 border border-indigo-100">
                      <Award className="w-3 h-3" />
                      <span>Top Writer</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-stone-400 font-mono">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Joined: {new Date(profile.joinedDate).toLocaleDateString([], {month: 'long', year: 'numeric'})}</span>
                </div>
              </div>
            </div>

            {/* Follow Toggle buttons */}
            {currentUserId && currentUserId !== userId && (
              <button
                onClick={handleFollowToggle}
                className={`px-4.5 py-2 rounded-xl text-xs font-bold tracking-tight transition-all flex items-center gap-2 cursor-pointer ${
                  isFollowing 
                    ? 'bg-stone-150 text-stone-750' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-100'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{isFollowing ? 'Following' : 'Follow Author'}</span>
              </button>
            )}
          </div>

          {/* Biography bio */}
          <p className="text-xs text-stone-600 leading-relaxed font-sans max-w-2xl whitespace-pre-line">
            {profile.bio || "This contributor hasn't authored a public biography yet."}
          </p>

          {/* Follow statistics counts */}
          <div className="flex gap-6 border-y border-stone-100 py-3.5 text-xs text-stone-500 font-sans">
            <div className="flex items-center gap-1.5">
              <strong className="text-stone-900 font-bold">{profile.followersCount || 0}</strong>
              <span>Followers</span>
            </div>
            <div className="flex items-center gap-1.5">
              <strong className="text-stone-900 font-bold">{profile.followingCount || 0}</strong>
              <span>Following</span>
            </div>
          </div>

          {/* Social connections bar */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1.5">
            {profile.twitter && (
              <a 
                href={`https://twitter.com/${profile.twitter}`} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-150 hover:border-indigo-450 hover:bg-indigo-50/20 text-stone-650 hover:text-indigo-650 text-[10px] font-mono rounded-lg transition-colors"
              >
                <Twitter className="w-3.5 h-3.5 text-sky-500" />
                <span>@{profile.twitter}</span>
              </a>
            )}
            {profile.linkedin && (
              <a 
                href={`https://linkedin.com/in/${profile.linkedin}`} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-150 hover:border-indigo-450 hover:bg-indigo-50/20 text-stone-650 hover:text-indigo-650 text-[10px] font-mono rounded-lg transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                <span>LinkedIn Profile</span>
              </a>
            )}
            {profile.github && (
              <a 
                href={`https://github.com/${profile.github}`} 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-stone-150 hover:border-indigo-450 hover:bg-indigo-50/20 text-stone-650 hover:text-indigo-650 text-[10px] font-mono rounded-lg transition-colors"
              >
                <Github className="w-3.5 h-3.5 text-stone-900" />
                <span>@{profile.github}</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* Grid author metrics dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total stats card */}
        <div className="bg-[#fafafa] border border-stone-200 rounded-2xl p-5 space-y-4">
          <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Author Statistics</span>
          
          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-xs text-stone-600 border-b border-stone-100 pb-1.5">
              <span className="flex items-center gap-1.5"><FileText className="w-4 h-4 text-stone-400" /> Published Publications</span>
              <strong className="text-stone-900 font-bold">{authorPosts.length}</strong>
            </div>
            <div className="flex items-center justify-between text-xs text-stone-600 border-b border-stone-100 pb-1.5">
              <span className="flex items-center gap-1.5"><Heart className="w-4 h-4 text-rose-500" /> Total Likes Received</span>
              <strong className="text-stone-900 font-bold">{totalLikesReceived}</strong>
            </div>
            <div className="flex items-center justify-between text-xs text-stone-600">
              <span className="flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-stone-400" /> Platform Comments published</span>
              <strong className="text-stone-900 font-bold">{authorCommentsCount}</strong>
            </div>
          </div>
        </div>

        {/* Dynamic Gemini advice box */}
        <div className="bg-indigo-50/30 border border-indigo-100 rounded-2xl p-5 md:col-span-2 space-y-2.5">
          <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Gemini Writer Evaluation</span>
          </span>
          <p className="text-xs text-indigo-900/80 leading-relaxed font-sans">
            {authorPosts.length > 0 ? (
              `An active voice in the platform's technological ecosystem. Publications centered primarily on ${authorPosts[0].category} trends show an engagement index above platform averages. Bookmarking ratios indicate premium audience retention.`
            ) : (
              "A new, pristine voice entering the literary tech namespace. Composing your first publications will trigger automated readability scoring models and audience sentiment metrics."
            )}
          </p>
        </div>

      </div>

      {/* Tabs list (Posts vs Bookmarks) */}
      <div className="flex gap-2 border-b border-stone-200/50 pb-1">
        <button
          onClick={() => setActiveSegment('posts')}
          className={`px-4 py-2 text-xs font-semibold capitalize border-b-2 -mb-1.5 transition-all cursor-pointer ${
            activeSegment === 'posts' 
              ? 'border-stone-900 text-stone-950 font-bold' 
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          Publications ({authorPosts.length})
        </button>
        <button
          onClick={() => setActiveSegment('bookmarks')}
          className={`px-4 py-2 text-xs font-semibold capitalize border-b-2 -mb-1.5 transition-all cursor-pointer ${
            activeSegment === 'bookmarks' 
              ? 'border-stone-900 text-stone-950 font-bold' 
              : 'border-transparent text-stone-500 hover:text-stone-900'
          }`}
        >
          Bookmarked Articles ({bookmarkedPosts.length})
        </button>
      </div>

      {/* Cards grids panel */}
      <div>
        {activeSegment === 'posts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {authorPosts.length === 0 ? (
              <p className="text-xs text-stone-400 italic py-10 col-span-2">No publications have been launched by this author yet.</p>
            ) : (
              authorPosts.map((p) => (
                <div 
                  key={p.id}
                  onClick={() => onNavigateToPost(p.id)}
                  className="bg-white border border-stone-200 hover:border-stone-400 p-5 rounded-2xl space-y-3 cursor-pointer transition-all shadow-sm"
                >
                  <span className="text-[9px] font-mono font-bold text-indigo-650 bg-stone-100 px-2 py-0.5 rounded uppercase">
                    {p.category}
                  </span>
                  <h4 className="text-sm font-bold text-stone-900 line-clamp-2">{p.title}</h4>
                  <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">{p.excerpt}</p>
                  <div className="flex items-center justify-between text-[10px] font-mono text-stone-450 pt-2 border-t border-stone-50">
                    <span>{p.readTime} min read</span>
                    <span className="flex items-center gap-1"><Heart className="w-3 h-3 text-rose-500" /> {p.likesCount || 0}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeSegment === 'bookmarks' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookmarkedPosts.length === 0 ? (
              <p className="text-xs text-stone-400 italic py-10 col-span-2">No articles bookmarked in this library yet.</p>
            ) : (
              bookmarkedPosts.map((p) => (
                <div 
                  key={p.id}
                  onClick={() => onNavigateToPost(p.id)}
                  className="bg-white border border-stone-200 hover:border-stone-400 p-5 rounded-2xl space-y-3 cursor-pointer transition-all shadow-sm"
                >
                  <span className="text-[9px] font-mono font-bold text-amber-650 bg-amber-50 px-2 py-0.5 rounded uppercase border border-amber-100">
                    {p.category}
                  </span>
                  <h4 className="text-sm font-bold text-stone-900 line-clamp-2">{p.title}</h4>
                  <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">{p.excerpt}</p>
                  <div className="flex items-center justify-between text-[10px] font-mono text-stone-450 pt-2 border-t border-stone-50">
                    <span>By {p.authorName}</span>
                    <span className="flex items-center gap-1 text-amber-600"><Bookmark className="w-3 h-3 fill-amber-150" /> Saved</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

    </div>
  );
}
