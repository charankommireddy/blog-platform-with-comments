/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, ThumbsUp, ChevronRight, Bookmark, Eye } from 'lucide-react';
import { BlogPost } from '../types';

interface BlogPostCardProps {
  key?: string;
  post: BlogPost;
  onClick: () => void;
  isLiked: boolean;
  onLikeToggle: (e: React.MouseEvent) => void;
  isBookmarked?: boolean;
  onBookmarkToggle?: (e: React.MouseEvent) => void;
}

export default function BlogPostCard({ 
  post, 
  onClick, 
  isLiked, 
  onLikeToggle,
  isBookmarked = false,
  onBookmarkToggle
}: BlogPostCardProps) {
  // Relative date formatter
  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }
    const d = new Date(timestamp);
    return isNaN(d.getTime()) ? 'Recently' : d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const coverImage = post.imageUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=600&auto=format&fit=crop&q=80';

  return (
    <article 
      id={`post-card-${post.id}`}
      onClick={onClick}
      className="editorial-card group flex flex-col bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/80 rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 h-full relative"
    >
      {/* Cover Image */}
      <div className="relative h-48 w-full overflow-hidden bg-stone-100 dark:bg-stone-950">
        <img 
          src={coverImage} 
          alt={post.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
          referrerPolicy="no-referrer"
        />
        
        {/* Category Label */}
        <div className="absolute top-4 left-4">
          <span className="px-2.5 py-1 bg-[#fcfbf9]/90 dark:bg-stone-900/95 backdrop-blur-md text-[10px] font-bold text-stone-800 dark:text-stone-200 tracking-wider uppercase rounded-lg border border-stone-200/50 dark:border-stone-800/80">
            {post.category || 'Technology'}
          </span>
        </div>

        {/* Action Toggle Bookmark Overlay */}
        {onBookmarkToggle && (
          <button
            onClick={onBookmarkToggle}
            className="absolute top-4 right-4 p-2 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border border-stone-200 dark:border-stone-800 rounded-full hover:scale-105 transition-all text-stone-500 dark:text-stone-400 cursor-pointer"
            title="Bookmark post"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'text-amber-500 fill-amber-500' : ''}`} />
          </button>
        )}
      </div>

      {/* Body Content */}
      <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* Tags list */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {post.tags.slice(0, 3).map((tag, idx) => (
                <span key={idx} className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Title Headline */}
          <h3 className="font-display font-extrabold text-base text-stone-900 dark:text-stone-50 tracking-tight leading-snug group-hover:text-indigo-650 transition-colors line-clamp-2">
            {post.title}
          </h3>

          {/* Excerpt Summary */}
          <p className="text-xs text-stone-500 dark:text-stone-450 line-clamp-2 leading-relaxed font-sans">
            {post.excerpt || 'Explore this comprehensive computational breakdown in the Editorial Journal.'}
          </p>
        </div>

        {/* Card Footer metadata block */}
        <div>
          <div className="h-px bg-stone-100 dark:bg-stone-800/80 w-full mb-4" />
          
          <div className="flex items-center justify-between">
            {/* Author details */}
            <div className="flex items-center gap-2.5">
              <img 
                src={post.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
                alt={post.authorName} 
                className="w-7 h-7 rounded-full object-cover border border-stone-200 dark:border-stone-800"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-stone-800 dark:text-stone-200">
                  {post.authorName || 'Anonymous'}
                </span>
                <span className="text-[9px] text-stone-450 font-mono">
                  {formatDate(post.createdAt)}
                </span>
              </div>
            </div>

            {/* Icons indicators */}
            <div className="flex items-center gap-3 text-stone-400">
              {/* Likes */}
              <button 
                onClick={onLikeToggle}
                className={`flex items-center gap-1 hover:text-indigo-650 transition-colors py-1 px-1.5 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-850 cursor-pointer ${
                  isLiked ? 'text-indigo-650 font-bold' : ''
                }`}
              >
                <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-indigo-600 text-indigo-650' : ''}`} />
                <span className="text-[10px] font-mono">{post.likesCount || 0}</span>
              </button>

              {/* Views */}
              <div className="flex items-center gap-1 font-mono text-[10px]" title="Total Views">
                <Eye className="w-3.5 h-3.5" />
                <span>{post.viewsCount || 20}</span>
              </div>
              
              {/* Reading time */}
              <div className="flex items-center gap-1 font-mono text-[10px]" title="Read Time">
                <Clock className="w-3.5 h-3.5" />
                <span>{post.readTime || 3}m</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </article>
  );
}
