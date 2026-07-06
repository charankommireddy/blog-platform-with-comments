/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, PenTool, Plus, Sparkles, BookOpen, Clock, Heart, 
  Grid, Frown, ArrowRight, CheckCircle, Info, Filter, SlidersHorizontal, Eye
} from 'lucide-react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  collection, onSnapshot, addDoc, updateDoc, 
  deleteDoc, doc, serverTimestamp, getDocs 
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { BlogPost, Comment } from './types';

// Components
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import BlogPostCard from './components/BlogPostCard';
import BlogPostDetail from './components/BlogPostDetail';
import BlogPostForm from './components/BlogPostForm';
import DashboardView from './components/DashboardView';
import AdminPanel from './components/AdminPanel';
import SettingsView from './components/SettingsView';
import StaticPages from './components/StaticPages';
import UserProfileView from './components/UserProfileView';
import SEOStructuredData from './components/SEOStructuredData';
import ErrorBoundary from './components/ErrorBoundary';
import OfflinePage from './components/OfflinePage';
import EnterpriseTestSuite from './components/EnterpriseTestSuite';
import EmailTemplatesView from './components/EmailTemplatesView';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Dark Mode context state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Posts State
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);

  // Comments State (Realtime listening to ALL comments for Admin control)
  const [allComments, setAllComments] = useState<Comment[]>([]);

  // Navigation State
  const [currentView, setCurrentView] = useState<'feed' | 'write' | 'detail' | 'dashboard' | 'admin' | 'settings' | 'about' | 'contact' | 'privacy' | 'terms' | 'profile' | 'tests' | 'emails'>('feed');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);

  // Search, Category, Sorting and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'likes' | 'views'>('newest');
  const [readTimeFilter, setReadTimeFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Listen to Posts (Realtime Firestore Database Sync)
  useEffect(() => {
    setPostsLoading(true);
    const postsRef = collection(db, 'posts');
    
    const unsubscribe = onSnapshot(postsRef, (snapshot) => {
      const list: BlogPost[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          title: data.title || '',
          content: data.content || '',
          excerpt: data.excerpt || '',
          authorId: data.authorId || '',
          authorName: data.authorName || 'Anonymous',
          authorAvatar: data.authorAvatar || '',
          category: data.category || 'General',
          tags: data.tags || [],
          imageUrl: data.imageUrl || '',
          createdAt: data.createdAt,
          likesCount: data.likesCount || 0,
          likedBy: data.likedBy || [],
          bookmarkedBy: data.bookmarkedBy || [],
          status: data.status || 'published',
          readTime: data.readTime || 3,
          viewsCount: data.viewsCount || 0
        });
      });

      setPosts(list);
      setPostsLoading(false);

      // Seed database with beautiful default posts if empty!
      if (list.length === 0) {
        seedInitialPosts();
      }
    }, (error) => {
      setPostsLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'posts');
    });

    return () => unsubscribe();
  }, []);

  // Listen to Comments globally for Admin moderation capabilities
  useEffect(() => {
    const commentsRef = collection(db, 'comments');
    const unsubscribe = onSnapshot(commentsRef, (snapshot) => {
      const list: Comment[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          postId: data.postId,
          content: data.content,
          authorId: data.authorId,
          authorName: data.authorName,
          authorAvatar: data.authorAvatar,
          createdAt: data.createdAt,
          isFlagged: data.isFlagged || false
        });
      });
      setAllComments(list);
    }, (err) => {
      console.warn("Global comments stream subscription failed:", err);
    });
    return () => unsubscribe();
  }, []);

  // Automatically update the detail view if the currently open post changes in the background
  useEffect(() => {
    if (selectedPost) {
      const updated = posts.find(p => p.id === selectedPost.id);
      if (updated) {
        setSelectedPost(updated);
      }
    }
  }, [posts, selectedPost]);

  // Seed sample database entries for a rich out-of-the-box look
  const seedInitialPosts = async () => {
    const defaultSamplePosts = [
      {
        title: 'The Quiet Art of Mindful Creative Writing',
        excerpt: 'Exploring how stillness and dedicated offline spaces can unlock deep storytelling capabilities and enhance the editor within.',
        content: `Writing is an act of deep attention. In our hyper-accelerated world, the capacity to pay attention is both our most endangered resource and our most powerful creative asset.

Here are three core milestones to weave mindfulness into your writing routine:

1. The Sacred Offline Writing Screen
Try writing in a completely distraction-free workspace. Avoid opening secondary tabs, analytics views, or telemetry logs. Focus purely on your display heading, paragraph margins, and sentence rhythm. Let the layout guide your voice.

2. Diaphragmatic Breath Breaks
Every 500 words, pause. Close your eyes, take three deep breaths, and feel the weight of your fingers resting on the physical keyboard. Re-anchoring your body grounds your narrative presence, making your descriptive adjectives feel more visceral and authentic.

3. Objective Editing with Distance
When editing, read your draft as if it were authored by a supportive stranger. Be gentle with your deletions and courageous with your revisions. Good writing comes from a calm heart and an analytical mind.

Give these steps a try during your next composition session, and notice how the texture of your paragraphs deepens.`,
        category: 'Lifestyle',
        tags: ['mindfulness', 'writing', 'creativity'],
        imageUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&auto=format&fit=crop&q=80',
        authorId: 'system-seed',
        authorName: 'Charlotte Bronte',
        authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        likesCount: 12,
        likedBy: [],
        bookmarkedBy: [],
        status: 'published',
        readTime: 4,
        viewsCount: 120,
        createdAt: new Date()
      },
      {
        title: 'Optimizing Daily Routines for Deep Work & Peak Focus',
        excerpt: 'How configuring structured task priorities and scheduling distraction-free time blocks can triple your daily productivity.',
        content: `What does it mean to do truly deep work? Cal Newport defined it as professional activities performed in a state of distraction-free concentration that push your cognitive capabilities to their limit.

To build a routine optimized for focused thinking, we recommend structuring your workspace around three architectural boundaries:

- Single-Task Focus: Dedicate yourself completely to one conceptual task (e.g., coding, drawing, writing) during a specified block. Avoid the urge to multi-task or jump between tabs.
- Clear Visual Rhythm: Keep your digital and physical workspaces extremely clean. Clutter in your environment acts as a persistent cognitive tax that drains your active focus.
- Strict Completion Thresholds: Define a sharp endpoint for your work day. Allowing tasks to bleed into resting hours diminishes your cognitive recovery, leading to downstream burnout.

By implementing these boundaries, you'll find that you not only complete tasks faster but achieve a much higher level of craftsmanship.`,
        category: 'Productivity',
        tags: ['productivity', 'focus', 'habits'],
        imageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=80',
        authorId: 'system-seed',
        authorName: 'Marcus Aurelius',
        authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
        likesCount: 8,
        likedBy: [],
        bookmarkedBy: [],
        status: 'published',
        readTime: 3,
        viewsCount: 95,
        createdAt: new Date(Date.now() - 3600000 * 24) // 1 day ago
      },
      {
        title: 'Aesthetic Design Systems: More Than Just Gradients',
        excerpt: 'An inquiry into how whitespace, balanced margins, and robust typography pairing define high-end, premium user experiences.',
        content: `Many designers believe that creating a premium UI is about applying colorful purple-to-blue gradients, glowing shadows, or futuristic system logs. In truth, true luxury in design comes from minimalism, objective layout structure, and generous negative space.

In this piece, we explore the core pillars of aesthetic design:

- Typographic Hierarchy: Your choice of typeface should immediately signal the purpose of the app. Pair display-oriented fonts (like Space Grotesk) with highly legible sans-serif fonts (like Inter) for body text.
- Generous White Space: Allow your elements to breathe. Margins and padding should feel deliberate, establishing an organic rhythm that guides the reader's eye comfortably.
- High-Contrast Harmony: Ensure that text is highly legible against background containers. Subtle stone and slate colors provide a soothing, premium canvas that feels mature and refined.

When you strip away unnecessary clutter, the pure quality of your structure shines through, resulting in a timeless design.`,
        category: 'Design',
        tags: ['design', 'typography', 'minimalism'],
        imageUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&auto=format&fit=crop&q=80',
        authorId: 'system-seed',
        authorName: 'Dieter Rams',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        likesCount: 15,
        likedBy: [],
        bookmarkedBy: [],
        status: 'published',
        readTime: 3,
        viewsCount: 204,
        createdAt: new Date(Date.now() - 3600000 * 48) // 2 days ago
      }
    ];

    try {
      for (const p of defaultSamplePosts) {
        await addDoc(collection(db, 'posts'), {
          ...p,
          createdAt: serverTimestamp()
        });
      }
    } catch (err) {
      console.error('Error seeding initial blog posts:', err);
    }
  };

  // Create or Update Blog Post
  const handleSavePost = async (postData: Partial<BlogPost>, status: 'draft' | 'published') => {
    if (!user) return;

    try {
      if (editingPost) {
        const postDocRef = doc(db, 'posts', editingPost.id);
        await updateDoc(postDocRef, {
          ...postData,
          status,
        });
        setEditingPost(null);
      } else {
        await addDoc(collection(db, 'posts'), {
          ...postData,
          status,
          authorId: user.uid,
          authorName: user.displayName || 'Anonymous Author',
          authorAvatar: user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          likesCount: 0,
          likedBy: [],
          bookmarkedBy: [],
          viewsCount: 0,
          createdAt: serverTimestamp()
        });
      }
      setCurrentView('feed');
      setSelectedPost(null);
    } catch (err) {
      handleFirestoreError(err, editingPost ? OperationType.UPDATE : OperationType.CREATE, `posts/${editingPost ? editingPost.id : 'new'}`);
    }
  };

  // Delete Blog Post
  const handleDeletePost = async (postId: string) => {
    try {
      await deleteDoc(doc(db, 'posts', postId));
      setCurrentView('feed');
      setSelectedPost(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${postId}`);
    }
  };

  // Delete comment from supervisor role
  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteDoc(doc(db, 'comments', commentId));
    } catch (err) {
      console.error("Supervisor comment delete error:", err);
    }
  };

  // Toggle Like on Feed cards
  const handleFeedLikeToggle = async (post: BlogPost, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent card click navigation
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    const postDocRef = doc(db, 'posts', post.id);
    let updatedLikedBy = [...(post.likedBy || [])];
    let newLikesCount = post.likesCount || 0;

    if (updatedLikedBy.includes(user.uid)) {
      updatedLikedBy = updatedLikedBy.filter(uid => uid !== user.uid);
      newLikesCount = Math.max(0, newLikesCount - 1);
    } else {
      updatedLikedBy.push(user.uid);
      newLikesCount += 1;
    }

    try {
      await updateDoc(postDocRef, {
        likedBy: updatedLikedBy,
        likesCount: newLikesCount
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${post.id}`);
    }
  };

  // Toggle Bookmark on Feed cards
  const handleFeedBookmarkToggle = async (post: BlogPost, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    const postDocRef = doc(db, 'posts', post.id);
    let updatedBookmarks = [...(post.bookmarkedBy || [])];

    if (updatedBookmarks.includes(user.uid)) {
      updatedBookmarks = updatedBookmarks.filter(uid => uid !== user.uid);
    } else {
      updatedBookmarks.push(user.uid);
    }

    try {
      await updateDoc(postDocRef, {
        bookmarkedBy: updatedBookmarks
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Compute filtered & sorted posts list
  const filteredPosts = posts.filter(post => {
    // 1. Show published posts OR drafts belonging exclusively to the logged in author
    const isVisible = post.status === 'published' || (user && post.authorId === user.uid);
    if (!isVisible) return false;

    // 2. Category filtering
    const matchesCategory = selectedCategory === 'All' || post.category.toLowerCase().replace(/\s+/g, '') === selectedCategory.toLowerCase().replace(/\s+/g, '');
    if (!matchesCategory) return false;

    // 3. Estimated Reading Time range filter
    if (readTimeFilter !== 'all') {
      const rt = post.readTime || 3;
      if (readTimeFilter === 'short' && rt >= 3) return false;
      if (readTimeFilter === 'medium' && (rt < 3 || rt > 5)) return false;
      if (readTimeFilter === 'long' && rt <= 5) return false;
    }

    // 4. Instant Query search
    const normalizedQuery = searchQuery.toLowerCase().trim();
    if (!normalizedQuery) return true;

    return (
      post.title.toLowerCase().includes(normalizedQuery) ||
      post.content.toLowerCase().includes(normalizedQuery) ||
      (post.tags && post.tags.some(tag => tag.toLowerCase().includes(normalizedQuery))) ||
      (post.authorName && post.authorName.toLowerCase().includes(normalizedQuery)) ||
      post.category.toLowerCase().includes(normalizedQuery)
    );
  });

  // Apply active Sorting order
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === 'oldest') {
      const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return timeA - timeB;
    }
    if (sortBy === 'likes') {
      return (b.likesCount || 0) - (a.likesCount || 0);
    }
    if (sortBy === 'views') {
      return (b.viewsCount || 0) - (a.viewsCount || 0);
    }
    // Default: 'newest'
    const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });

  return (
    <ErrorBoundary>
      <OfflinePage>
        <div id="editorial-app-root" className="min-h-screen bg-[#fcfbf9] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors">
      
      {/* Universal Sticky Navbar */}
      <Navbar 
        user={user}
        onOpenAuth={() => setAuthModalOpen(true)}
        onNavigateToWrite={() => {
          setEditingPost(null);
          setCurrentView('write');
        }}
        onNavigateToHome={() => {
          setSelectedPost(null);
          setEditingPost(null);
          setCurrentView('feed');
        }}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        currentView={currentView}
        onNavigateToView={(view) => {
          setSelectedPost(null);
          setEditingPost(null);
          setCurrentView(view);
        }}
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
      />

      {/* Main Orchestration workspace */}
      <main className="flex-grow">
        
        {currentView === 'feed' && (
          <div id="feed-view-panel" className="max-w-7xl mx-auto px-6 py-12 space-y-12 animate-fade-in">
            
            {/* Swiss Editorial Hero Greeting Card */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-stone-200/50 dark:border-stone-800/80 pb-8">
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-widest block">
                  Curation & Technical Craftsmanship
                </span>
                <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight text-stone-950 dark:text-stone-50 leading-none">
                  Writings & Observations
                </h1>
                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 max-w-xl leading-relaxed">
                  A modern, distraction-free publishing canvas. Powered by synchronized Google Firestore models and intelligent Gemini AI helpers.
                </p>
              </div>

              {/* Connected auth badge with direct link to settings */}
              {user && (
                <div 
                  onClick={() => setCurrentView('settings')}
                  className="flex items-center gap-3 py-2 px-4 bg-white dark:bg-stone-900 rounded-xl border border-stone-200/50 dark:border-stone-800/80 text-xs cursor-pointer hover:border-stone-400 transition-colors"
                >
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-stone-600 dark:text-stone-300 font-medium">
                    Writer Identity: <strong className="text-stone-950 dark:text-white font-bold">{user.displayName || 'Writer'}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Instant Search Suggestions Bar & Extended Filters */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-center">
                {/* Search Bar Input */}
                <div className="relative lg:col-span-2">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-stone-400" />
                  <input
                    id="feed-search-input"
                    type="text"
                    placeholder="Type to search headline, tag, author, or categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-xl text-stone-900 dark:text-stone-100 focus:outline-none focus:border-indigo-500 text-xs transition-all shadow-sm"
                  />
                </div>

                {/* Sorter Selector */}
                <div className="flex items-center gap-2 bg-white dark:bg-stone-900 border border-stone-200/85 dark:border-stone-850 px-3.5 py-2.5 rounded-xl">
                  <SlidersHorizontal className="w-4 h-4 text-stone-400 shrink-0" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent text-xs font-semibold text-stone-700 dark:text-stone-300 focus:outline-none w-full cursor-pointer"
                  >
                    <option value="newest">Order: Newest published</option>
                    <option value="oldest">Order: Oldest published</option>
                    <option value="likes">Order: Most Liked first</option>
                    <option value="views">Order: Most Viewed first</option>
                  </select>
                </div>

                {/* Reading Time filter */}
                <div className="flex items-center gap-2 bg-white dark:bg-stone-900 border border-stone-200/85 dark:border-stone-850 px-3.5 py-2.5 rounded-xl">
                  <Clock className="w-4 h-4 text-stone-400 shrink-0" />
                  <select
                    value={readTimeFilter}
                    onChange={(e) => setReadTimeFilter(e.target.value as any)}
                    className="bg-transparent text-xs font-semibold text-stone-700 dark:text-stone-300 focus:outline-none w-full cursor-pointer"
                  >
                    <option value="all">Read Time: Any duration</option>
                    <option value="short">Short (&lt; 3 minutes)</option>
                    <option value="medium">Medium (3 - 5 minutes)</option>
                    <option value="long">Long (&gt; 5 minutes)</option>
                  </select>
                </div>
              </div>

              {/* Quick Search suggestions clickable pill deck */}
              <div className="flex flex-wrap items-center gap-2 text-[10px] text-stone-400 font-mono">
                <span className="uppercase tracking-widest font-bold">Trending suggestions:</span>
                {['Mindfulness', 'Deep Work', 'Minimalism', 'Typography', 'Technology', 'AI'].map((sug) => (
                  <button
                    key={sug}
                    onClick={() => setSearchQuery(sug)}
                    className="px-2 py-1 bg-stone-100 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800 text-stone-600 dark:text-stone-350 rounded-lg hover:border-stone-400 dark:hover:border-stone-600 cursor-pointer transition-colors"
                  >
                    {sug}
                  </button>
                ))}
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="px-2 py-1 bg-rose-50 text-rose-600 rounded-lg font-bold"
                  >
                    Reset Search
                  </button>
                )}
              </div>
            </div>

            {/* Grid posts cards */}
            {postsLoading ? (
              <div id="posts-loading-view" className="flex flex-col items-center justify-center py-24 gap-4">
                <div className="w-8 h-8 border-2 border-stone-200 border-t-indigo-600 rounded-full animate-spin" />
                <span className="text-[10px] text-stone-400 font-mono tracking-widest uppercase">Analyzing digital archives...</span>
              </div>
            ) : sortedPosts.length === 0 ? (
              <div id="posts-empty-view" className="flex flex-col items-center justify-center py-20 text-center space-y-4 max-w-md mx-auto">
                <h3 className="text-base font-display font-bold text-stone-900 dark:text-stone-100">No matching articles</h3>
                <p className="text-xs text-stone-500 leading-relaxed font-sans">We couldn't locate publications matching your filtering settings. Try clearing search keywords.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSortBy('newest');
                    setReadTimeFilter('all');
                  }}
                  className="px-4 py-2 bg-stone-950 text-white text-xs font-bold rounded-xl hover:bg-stone-850 cursor-pointer"
                >
                  Reset all Filters
                </button>
              </div>
            ) : (
              <div id="posts-grid-layout" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {sortedPosts.map((post) => (
                  <BlogPostCard 
                    key={post.id}
                    post={post}
                    onClick={() => {
                      setSelectedPost(post);
                      setCurrentView('detail');
                    }}
                    isLiked={user ? (post.likedBy || []).includes(user.uid) : false}
                    onLikeToggle={(e) => handleFeedLikeToggle(post, e)}
                    isBookmarked={user ? (post.bookmarkedBy || []).includes(user.uid) : false}
                    onBookmarkToggle={(e) => handleFeedBookmarkToggle(post, e)}
                  />
                ))}
              </div>
            )}

            {/* In-app SEO Diagnostics suite console (allows readers to review meta live) */}
            <SEOStructuredData activePost={selectedPost || (posts.length > 0 ? posts[0] : null)} />

          </div>
        )}

        {currentView === 'write' && (
          <BlogPostForm 
            post={editingPost}
            onCancel={() => {
              setEditingPost(null);
              setCurrentView('feed');
            }}
            onSave={handleSavePost}
          />
        )}

        {currentView === 'detail' && selectedPost && (
          <BlogPostDetail 
            post={selectedPost}
            user={user}
            onBack={() => {
              setSelectedPost(null);
              setCurrentView('feed');
            }}
            onEdit={(p) => {
              setEditingPost(p);
              setCurrentView('write');
            }}
            onDelete={handleDeletePost}
            onOpenAuth={() => setAuthModalOpen(true)}
            allPosts={posts}
          />
        )}

        {currentView === 'dashboard' && (
          <DashboardView 
            posts={posts}
            allComments={allComments}
            userId={user ? user.uid : 'system-seed'}
            onEditPost={(p) => {
              setEditingPost(p);
              setCurrentView('write');
            }}
            onDeletePost={handleDeletePost}
            onTogglePublish={async (postToToggle, status) => {
              try {
                const postRef = doc(db, 'posts', postToToggle.id);
                await updateDoc(postRef, { status });
              } catch (err) {
                console.error("Toggle publish failed:", err);
              }
            }}
            onNavigateToPost={(postId) => {
              const matched = posts.find(p => p.id === postId);
              if (matched) {
                setSelectedPost(matched);
                setCurrentView('detail');
              }
            }}
          />
        )}

        {currentView === 'admin' && (
          <AdminPanel 
            posts={posts}
            allComments={allComments}
            onDeletePost={handleDeletePost}
            onDeleteComment={handleDeleteComment}
          />
        )}

        {currentView === 'settings' && (
          <SettingsView 
            user={user}
            isDarkMode={isDarkMode}
            onThemeToggle={(darkVal) => setIsDarkMode(darkVal)}
            onLogout={async () => {
              await auth.signOut();
              setCurrentView('feed');
            }}
            onRefreshUser={() => {
              // Firebase auth state listener handles state updates automatically
            }}
          />
        )}

        {(['about', 'contact', 'privacy', 'terms'] as const).includes(currentView as any) && (
          <StaticPages pageType={currentView as any} />
        )}

        {currentView === 'profile' && selectedProfileId && (
          <UserProfileView 
            userId={selectedProfileId}
            posts={posts}
            allComments={allComments}
            onBack={() => setCurrentView('feed')}
            onNavigateToPost={(postId) => {
              const matched = posts.find(p => p.id === postId);
              if (matched) {
                setSelectedPost(matched);
                setCurrentView('detail');
              }
            }}
            currentUserId={user ? user.uid : null}
          />
        )}

        {currentView === 'tests' && (
          <div className="max-w-7xl mx-auto px-6 py-10">
            <EnterpriseTestSuite />
          </div>
        )}

        {currentView === 'emails' && (
          <div className="max-w-7xl mx-auto px-6 py-10">
            <EmailTemplatesView userEmail={user?.email || undefined} userName={user?.displayName || undefined} />
          </div>
        )}

      </main>

      {/* Structured Minimalist Footer with Static Navigators */}
      <footer className="border-t border-stone-200/65 dark:border-stone-800/80 bg-white dark:bg-stone-950 py-16 transition-colors">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 space-y-3">
              <span className="font-display font-black text-lg text-stone-950 dark:text-stone-50">Editorial Journal</span>
              <p className="text-xs text-stone-500 max-w-sm leading-relaxed">
                A premium editorial environment exploring computer architectures, design systems, and natural intelligence integrations.
              </p>
            </div>

            {/* Static pages links */}
            <div className="space-y-3">
              <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Intellectual Assets</span>
              <div className="flex flex-col gap-2 text-xs font-semibold text-stone-600 dark:text-stone-400">
                <button onClick={() => setCurrentView('about')} className="text-left hover:text-indigo-650 cursor-pointer">Manifesto</button>
                <button onClick={() => setCurrentView('contact')} className="text-left hover:text-indigo-650 cursor-pointer">Connect</button>
                <button onClick={() => setCurrentView('privacy')} className="text-left hover:text-indigo-650 cursor-pointer">Privacy policy</button>
                <button onClick={() => setCurrentView('terms')} className="text-left hover:text-indigo-650 cursor-pointer">Ethical guidelines</button>
              </div>
            </div>

            {/* Admin supervisor toggle */}
            <div className="space-y-3">
              <span className="text-[10px] font-mono font-bold text-indigo-500 uppercase tracking-widest block">Control Ingress</span>
              <div className="flex flex-col gap-2 text-xs font-semibold text-stone-600 dark:text-stone-400">
                <button onClick={() => setCurrentView('admin')} className="text-left hover:text-indigo-650 font-bold flex items-center gap-1 cursor-pointer">
                  <span>Supervisor Panel</span>
                </button>
                <button onClick={() => setCurrentView('dashboard')} className="text-left hover:text-indigo-650 cursor-pointer">Author Workspace</button>
                <button onClick={() => setCurrentView('settings')} className="text-left hover:text-indigo-650 cursor-pointer">Settings</button>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-100 dark:border-stone-850 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-stone-400">
            <div className="flex flex-col sm:items-start gap-1">
              <span>&copy; 2026 Editorial Journal. All rights reserved.</span>
              <span>Cloud persistency via Google Firestore database engine.</span>
            </div>

            <div className="flex items-center gap-1 text-[10px] font-mono text-stone-400 uppercase tracking-widest">
              <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
              <span>Gemini AI Engine Online</span>
            </div>
          </div>

        </div>
      </footer>

      {/* Auth overlay */}
      <AuthModal 
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

        </div>
      </OfflinePage>
    </ErrorBoundary>
  );
}
