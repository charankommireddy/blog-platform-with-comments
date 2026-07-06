/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, ThumbsUp, Clock, Calendar, Edit3, Trash2, 
  Sparkles, Loader2, Bookmark, Share2, Facebook, Linkedin, 
  Twitter, Copy, Link2, Eye, Compass
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { 
  collection, query, where, onSnapshot, addDoc, 
  deleteDoc, doc, updateDoc, serverTimestamp, getDocs, limit 
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BlogPost, Comment } from '../types';
import CommentSection from './CommentSection';
import { showToast, createNotification } from './NotificationCenter';

interface BlogPostDetailProps {
  post: BlogPost;
  user: FirebaseUser | null;
  onBack: () => void;
  onEdit: (post: BlogPost) => void;
  onDelete: (postId: string) => Promise<void>;
  onOpenAuth: () => void;
  allPosts?: BlogPost[]; // optional posts to compute Related Articles
}

export default function BlogPostDetail({
  post,
  user,
  onBack,
  onEdit,
  onDelete,
  onOpenAuth,
  allPosts = []
}: BlogPostDetailProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Share overlay states
  const [shareOpen, setShareOpen] = useState(false);

  // AI Summary States
  const [summarizing, setSummarizing] = useState(false);
  const [postSummary, setPostSummary] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Increment view counter in Firestore once upon active read
  useEffect(() => {
    if (post.id) {
      const postRef = doc(db, 'posts', post.id);
      const currentViews = post.viewsCount || 0;
      updateDoc(postRef, {
        viewsCount: currentViews + 1
      }).catch(err => {
        console.warn("Could not increment Firestore view count:", err);
      });
    }
  }, [post.id]);

  // Load comments for this post
  useEffect(() => {
    setCommentsLoading(true);
    const commentsRef = collection(db, 'comments');
    const q = query(
      commentsRef,
      where('postId', '==', post.id)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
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
      
      list.sort((a, b) => {
        const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
        return timeA - timeB; // ascending discussions flow
      });
      setComments(list);
      setCommentsLoading(false);
    }, (error) => {
      setCommentsLoading(false);
      handleFirestoreError(error, OperationType.LIST, 'comments');
    });

    return () => unsubscribe();
  }, [post.id]);

  // Set initial liked & bookmark states
  useEffect(() => {
    if (user) {
      setLiked((post.likedBy || []).includes(user.uid));
      setIsBookmarked((post.bookmarkedBy || []).includes(user.uid));
    } else {
      setLiked(false);
      setIsBookmarked(false);
    }
    setLikesCount(post.likesCount || 0);
  }, [user, post]);

  // Handle Like Toggle
  const handleLikeToggle = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }

    const postDocRef = doc(db, 'posts', post.id);
    let updatedLikedBy = [...(post.likedBy || [])];
    let newLikesCount = likesCount;

    if (liked) {
      updatedLikedBy = updatedLikedBy.filter(uid => uid !== user.uid);
      newLikesCount = Math.max(0, newLikesCount - 1);
      setLiked(false);
      setLikesCount(newLikesCount);
    } else {
      updatedLikedBy.push(user.uid);
      newLikesCount += 1;
      setLiked(true);
      setLikesCount(newLikesCount);
      showToast("Article Liked", "Your preference was logged.", "like");
      
      // Dispatch notification to author
      if (post.authorId && post.authorId !== user.uid) {
        createNotification(
          post.authorId,
          "New Like on your post!",
          `${user.displayName || 'Someone'} liked your post: "${post.title}"`,
          "like",
          post.id
        );
      }
    }

    try {
      await updateDoc(postDocRef, {
        likedBy: updatedLikedBy,
        likesCount: newLikesCount
      });
    } catch (err) {
      setLiked(!liked);
      setLikesCount(likesCount);
      handleFirestoreError(err, OperationType.UPDATE, `posts/${post.id}`);
    }
  };

  // Handle Bookmark Toggle
  const handleBookmarkToggle = async () => {
    if (!user) {
      onOpenAuth();
      return;
    }

    const postDocRef = doc(db, 'posts', post.id);
    let updatedBookmarks = [...(post.bookmarkedBy || [])];

    if (isBookmarked) {
      updatedBookmarks = updatedBookmarks.filter(uid => uid !== user.uid);
      setIsBookmarked(false);
      showToast("Removed Bookmark", "Article removed from your reading library.", "system");
    } else {
      updatedBookmarks.push(user.uid);
      setIsBookmarked(true);
      showToast("Bookmarked!", "Saved to your reading library for offline reference.", "system");
    }

    try {
      await updateDoc(postDocRef, {
        bookmarkedBy: updatedBookmarks
      });
    } catch (err) {
      setIsBookmarked(!isBookmarked);
      console.error(err);
    }
  };

  // Add Comment to Firestore
  const handleAddComment = async (contentStr: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'comments'), {
        postId: post.id,
        content: contentStr,
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous Writer',
        authorAvatar: user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        createdAt: serverTimestamp(),
        isFlagged: false
      });
      showToast("Comment published", "Your thoughts were synchronized with the feed.", "welcome");

      // Dispatch notification to author
      if (post.authorId && post.authorId !== user.uid) {
        createNotification(
          post.authorId,
          "New Comment!",
          `${user.displayName || 'Someone'} commented on: "${post.title}"`,
          "comment",
          post.id
        );
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'comments');
    }
  };

  // Delete Comment from Firestore
  const handleDeleteComment = async (commentId: string) => {
    try {
      await deleteDoc(doc(db, 'comments', commentId));
      showToast("Response Erased", "Your comment was removed from the database.", "system");
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `comments/${commentId}`);
    }
  };

  // Copy article link to clipboard
  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/publications/${post.id}`;
    navigator.clipboard.writeText(shareUrl)
      .then(() => {
        showToast("Link Copied!", "Copied article URL to your clipboard.", "welcome");
        setShareOpen(false);
      })
      .catch(err => {
        console.error("Could not copy url:", err);
      });
  };

  // AI Post Summarization
  const handleAiSummarize = async () => {
    setSummarizing(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/improve-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: post.title, 
          content: post.content, 
          focus: 'shorten' 
        })
      });
      if (!response.ok) throw new Error('AI summary failed');
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setPostSummary(data.improvedContent);
    } catch (err: any) {
      console.error('AI summary error:', err);
      setAiError(err.message || 'Gemini API summary failed.');
    } finally {
      setSummarizing(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
    const d = new Date(timestamp);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isAuthor = user && user.uid === post.authorId;
  const coverImage = post.imageUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200';

  // Compute Related Articles (Articles in the same category, excluding the active post)
  const relatedArticles = allPosts
    .filter(p => p.category === post.category && p.id !== post.id && p.status === 'published')
    .slice(0, 3);

  return (
    <div id={`blog-detail-${post.id}`} className="max-w-4xl mx-auto px-6 py-10 space-y-10 animate-fade-in text-stone-850 dark:text-stone-300">
      
      {/* Detail Header / Navigation */}
      <div className="flex items-center justify-between">
        <button
          id="detail-back-btn"
          onClick={onBack}
          className="flex items-center gap-2 text-stone-500 hover:text-stone-900 dark:hover:text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Feed</span>
        </button>

        <div className="flex items-center gap-2">
          {/* AI Quick Summary Trigger */}
          <button
            onClick={handleAiSummarize}
            disabled={summarizing}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 text-indigo-650 dark:text-indigo-400 hover:text-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 text-xs font-semibold rounded-xl transition-all cursor-pointer disabled:bg-stone-50"
          >
            {summarizing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Summarizing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI TL;DR</span>
              </>
            )}
          </button>

          {/* Social Share Trigger */}
          <div className="relative">
            <button
              onClick={() => setShareOpen(!shareOpen)}
              className="p-2 border border-stone-200 dark:border-stone-800 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-500 dark:text-stone-400 cursor-pointer"
              title="Share Publication"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Share dropdown options */}
            {shareOpen && (
              <div className="absolute right-0 mt-2.5 w-44 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl py-2 z-50 text-xs font-semibold text-stone-700 dark:text-stone-300 space-y-1">
                <button 
                  onClick={handleCopyLink}
                  className="w-full text-left px-3 py-2 hover:bg-stone-50 dark:hover:bg-stone-850 flex items-center gap-2"
                >
                  <Copy className="w-3.5 h-3.5 text-stone-400" />
                  <span>Copy Article URL</span>
                </button>
                <a 
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-full text-left px-3 py-2 hover:bg-stone-50 dark:hover:bg-stone-850 flex items-center gap-2"
                >
                  <Twitter className="w-3.5 h-3.5 text-sky-500" />
                  <span>X (Twitter)</span>
                </a>
                <a 
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-full text-left px-3 py-2 hover:bg-stone-50 dark:hover:bg-stone-850 flex items-center gap-2"
                >
                  <Facebook className="w-3.5 h-3.5 text-blue-600" />
                  <span>Facebook</span>
                </a>
                <a 
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-full text-left px-3 py-2 hover:bg-stone-50 dark:hover:bg-stone-850 flex items-center gap-2"
                >
                  <Linkedin className="w-3.5 h-3.5 text-indigo-650" />
                  <span>LinkedIn</span>
                </a>
              </div>
            )}
          </div>

          {/* Bookmark Trigger */}
          <button
            onClick={handleBookmarkToggle}
            className={`p-2 border rounded-xl cursor-pointer ${
              isBookmarked 
                ? 'border-amber-300 bg-amber-50 text-amber-600' 
                : 'border-stone-200 dark:border-stone-800 text-stone-500 hover:text-stone-900 dark:hover:text-white'
            }`}
            title="Bookmark this post"
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-500' : ''}`} />
          </button>

          {/* Edit / Delete exclusively for Author */}
          {isAuthor && (
            <div className="flex items-center gap-1.5 border-l border-stone-200 dark:border-stone-800 pl-3">
              <button
                onClick={() => onEdit(post)}
                className="p-2 text-stone-500 hover:text-indigo-600 hover:bg-stone-50 dark:hover:bg-stone-900 rounded-xl cursor-pointer"
                title="Edit draft details"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm('Permanently delete this article? This is completely irreversible.')) {
                    onDelete(post.id);
                  }
                }}
                className="p-2 text-stone-500 hover:text-red-600 hover:bg-stone-50 dark:hover:bg-stone-900 rounded-xl cursor-pointer"
                title="Delete article"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {aiError && (
        <div className="p-3 bg-red-50 border border-red-150 text-red-800 text-xs rounded-xl">
          {aiError}
        </div>
      )}

      {/* AI Summary result block */}
      {postSummary && (
        <div className="bg-indigo-50/40 border border-indigo-100/50 p-6 rounded-2xl space-y-2 animate-slide-down">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-indigo-700 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI TL;DR Summary</span>
            </span>
            <button onClick={() => setPostSummary(null)} className="text-xs text-stone-400 hover:text-stone-900">Close</button>
          </div>
          <p className="text-xs text-stone-700 leading-relaxed font-sans italic">"{postSummary}"</p>
        </div>
      )}

      {/* Master Article Box */}
      <article className="bg-white dark:bg-stone-900 border border-stone-200/85 dark:border-stone-800/85 rounded-3xl p-8 sm:p-12 space-y-8 shadow-sm">
        
        {/* Headline details */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-[10px] font-bold uppercase tracking-wider rounded-md">
              {post.category || 'Technology'}
            </span>
            {post.status === 'draft' && (
              <span className="px-2 py-0.5 bg-yellow-100 border border-yellow-200 text-yellow-800 text-[10px] font-bold uppercase tracking-wider rounded-md">
                Draft Status
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4.5xl font-display font-extrabold text-stone-950 dark:text-stone-50 tracking-tight leading-tight">
            {post.title}
          </h1>

          {/* Author info & metrics */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 dark:border-stone-850 pt-4">
            <div className="flex items-center gap-3">
              <img 
                src={post.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                alt={post.authorName} 
                className="w-10 h-10 rounded-full object-cover border border-stone-250"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{post.authorName}</span>
                <div className="flex items-center gap-3 text-[10px] text-stone-400 font-mono mt-0.5">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(post.createdAt)}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime || 3} min read</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.viewsCount || 20} views</span>
                </div>
              </div>
            </div>

            {/* Large likes bar */}
            <button
              onClick={handleLikeToggle}
              className={`px-4.5 py-2 border rounded-xl text-xs font-bold tracking-tight transition-colors flex items-center gap-2 cursor-pointer ${
                liked 
                  ? 'bg-rose-50 border-rose-100 text-rose-600' 
                  : 'border-stone-200 dark:border-stone-800 text-stone-500 hover:text-stone-950 dark:hover:text-white'
              }`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-rose-500 text-rose-600' : ''}`} />
              <span>{liked ? 'Liked' : 'Like'} ({likesCount})</span>
            </button>
          </div>
        </div>

        {/* Cover Image banner */}
        {post.imageUrl && (
          <div className="h-96 w-full overflow-hidden rounded-2xl bg-stone-100 dark:bg-stone-950 shadow-inner">
            <img 
              src={coverImage} 
              alt={post.title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        )}

        {/* Highlight quote */}
        {post.excerpt && (
          <p className="text-base text-stone-600 dark:text-stone-400 font-sans italic leading-relaxed border-l-4 border-indigo-500 pl-5 my-6">
            "{post.excerpt}"
          </p>
        )}

        <div className="h-px bg-stone-100 dark:bg-stone-850 w-full" />

        {/* Custom Body parser with raw margins */}
        <div className="font-sans text-stone-800 dark:text-stone-200 space-y-6 leading-relaxed text-sm sm:text-base whitespace-pre-wrap">
          {post.content}
        </div>

        {/* Footer tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-6">
            {post.tags.map((tag, idx) => (
              <span 
                key={idx}
                className="px-3 py-1 bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-stone-600 dark:text-stone-400 text-xs rounded-full font-mono font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>

      {/* Related Articles Segment */}
      {relatedArticles.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center gap-2 text-stone-800 dark:text-stone-100">
            <Compass className="w-4.5 h-4.5 text-indigo-500" />
            <h3 className="text-base font-display font-extrabold tracking-tight">Related Articles</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((article) => (
              <div 
                key={article.id}
                onClick={() => {
                  post.id = article.id;
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800/80 p-4.5 rounded-2xl cursor-pointer hover:border-stone-400 dark:hover:border-stone-600 transition-all space-y-2.5"
              >
                <span className="text-[8px] font-bold text-stone-400 uppercase tracking-widest block">{article.category}</span>
                <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 line-clamp-2">{article.title}</h4>
                <p className="text-[11px] text-stone-500 dark:text-stone-450 line-clamp-2 leading-relaxed">{article.excerpt}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Discussion board */}
      <CommentSection 
        comments={comments}
        user={user}
        onAddComment={handleAddComment}
        onDeleteComment={handleDeleteComment}
        isPostAuthor={isAuthor || false}
        onOpenAuth={onOpenAuth}
        postTitle={post.title}
      />
    </div>
  );
}
