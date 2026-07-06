/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Send, Trash2, MessageSquare, Sparkles, Loader2, ThumbsUp, Edit3, 
  CornerDownRight, X, Check, Flag, AlertCircle, Smile
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Comment, CommentReply } from '../types';

interface CommentSectionProps {
  comments: Comment[];
  user: FirebaseUser | null;
  onAddComment: (content: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
  isPostAuthor: boolean;
  onOpenAuth: () => void;
  postTitle: string;
}

export default function CommentSection({
  comments,
  user,
  onAddComment,
  onDeleteComment,
  isPostAuthor,
  onOpenAuth,
  postTitle
}: CommentSectionProps) {
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // AI Comment Analyzer state
  const [analyzing, setAnalyzing] = useState(false);
  const [aiSummary, setAiSummary] = useState<{
    summary: string;
    sentiment: { positive: number; neutral: number; negative: number };
    recommendations: string[];
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Time formatting helper
  const getRelativeTime = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    let date: Date;
    if (timestamp.toDate) {
      date = timestamp.toDate();
    } else {
      date = new Date(timestamp);
    }
    if (isNaN(date.getTime())) return 'Recently';

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Submit main comment
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;

    setSubmitting(true);
    try {
      await onAddComment(commentText.trim());
      setCommentText('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Like comment
  const handleLikeComment = async (comment: Comment) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    const ref = doc(db, 'comments', comment.id);
    const likedBy = comment.likedBy || [];
    let updatedLikedBy: string[];
    let likesCount = comment.likesCount || 0;

    if (likedBy.includes(user.uid)) {
      updatedLikedBy = likedBy.filter(uid => uid !== user.uid);
      likesCount = Math.max(0, likesCount - 1);
    } else {
      updatedLikedBy = [...likedBy, user.uid];
      likesCount += 1;
    }

    try {
      await updateDoc(ref, { likedBy: updatedLikedBy, likesCount });
    } catch (err) {
      console.error("Error updating comment like:", err);
    }
  };

  // Edit comment
  const handleEditComment = async (commentId: string) => {
    if (!editText.trim()) return;
    const ref = doc(db, 'comments', commentId);
    try {
      await updateDoc(ref, { content: editText.trim() });
      setEditingId(null);
      setEditText('');
    } catch (err) {
      console.error(err);
    }
  };

  // Reply to comment
  const handleAddReply = async (comment: Comment) => {
    if (!replyText.trim() || !user) return;
    const ref = doc(db, 'comments', comment.id);
    const newReply: CommentReply = {
      id: Math.random().toString(36).substring(2, 9),
      content: replyText.trim(),
      authorId: user.uid,
      authorName: user.displayName || 'Anonymous Reader',
      authorAvatar: user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      createdAt: new Date().toISOString()
    };

    const updatedReplies = [...(comment.replies || []), newReply];

    try {
      await updateDoc(ref, { replies: updatedReplies });
      setReplyingId(null);
      setReplyText('');
    } catch (err) {
      console.error("Error adding nested reply:", err);
    }
  };

  // Delete reply
  const handleDeleteReply = async (comment: Comment, replyId: string) => {
    const ref = doc(db, 'comments', comment.id);
    const updatedReplies = (comment.replies || []).filter(r => r.id !== replyId);
    try {
      await updateDoc(ref, { replies: updatedReplies });
    } catch (err) {
      console.error("Error deleting nested reply:", err);
    }
  };

  // Flag/Report comment
  const handleFlagComment = async (comment: Comment) => {
    if (!user) {
      onOpenAuth();
      return;
    }
    const ref = doc(db, 'comments', comment.id);
    try {
      await updateDoc(ref, { isFlagged: true });
      alert("Comment has been flagged and submitted to administrator moderation review.");
    } catch (err) {
      console.error(err);
    }
  };

  // Gemini Comment Analysis
  const handleAiAnalyze = async () => {
    if (comments.length === 0) return;
    setAnalyzing(true);
    setAiError(null);
    try {
      const response = await fetch('/api/ai/summarize-comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postTitle, comments })
      });
      if (!response.ok) {
        throw new Error('AI analysis failed. Please verify API configurations.');
      }
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setAiSummary(data);
    } catch (err: any) {
      setAiError(err.message || 'Gemini API call failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <section id="discussion-board" className="space-y-8 mt-12 pt-12 border-t border-stone-200">
      
      {/* Discussion Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-indigo-600" />
          <h3 className="font-display font-bold text-xl text-stone-900">
            Discussion ({comments.length})
          </h3>
        </div>

        {comments.length > 0 && (
          <button
            id="comments-ai-analyze-btn"
            onClick={handleAiAnalyze}
            disabled={analyzing}
            className="flex items-center gap-2 px-3.5 py-2 border border-indigo-200 hover:border-indigo-500 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 text-xs font-semibold rounded-xl transition-all cursor-pointer disabled:bg-stone-50"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>AI Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Discussion Analysis</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* AI Sentiment analysis summary box */}
      {aiSummary && (
        <div id="ai-comment-insight-card" className="bg-gradient-to-br from-indigo-50/50 to-stone-50/50 border border-indigo-100 p-6 rounded-2xl space-y-4 animate-slide-down">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini AI Insights & Recommendations</span>
            </span>
            <button onClick={() => setAiSummary(null)} className="text-stone-400 hover:text-stone-900 text-xs font-mono">
              Close
            </button>
          </div>

          <p className="text-xs text-stone-700 leading-relaxed italic">
            "{aiSummary.summary}"
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-stone-500 block">
                Audience Sentiment
              </span>
              <div className="flex h-3.5 rounded-full overflow-hidden bg-stone-100">
                <div style={{ width: `${aiSummary.sentiment.positive}%` }} className="bg-emerald-500" title="Positive" />
                <div style={{ width: `${aiSummary.sentiment.neutral}%` }} className="bg-amber-400" title="Neutral" />
                <div style={{ width: `${aiSummary.sentiment.negative}%` }} className="bg-rose-500" title="Negative" />
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono text-stone-500">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"/>Pos {aiSummary.sentiment.positive}%</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400"/>Neu {aiSummary.sentiment.neutral}%</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500"/>Neg {aiSummary.sentiment.negative}%</span>
              </div>
            </div>

            {aiSummary.recommendations && aiSummary.recommendations.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-stone-500 block">Suggested Author Actionables</span>
                <ul className="list-disc pl-4 text-[11px] text-stone-600 space-y-1">
                  {aiSummary.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {aiError && (
        <div className="p-3 bg-red-50 border border-red-150 text-red-600 text-xs rounded-xl">
          {aiError}
        </div>
      )}

      {/* Input Form */}
      {user ? (
        <form onSubmit={handleSubmitComment} className="flex gap-4 items-start">
          <img 
            src={user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'} 
            alt="My Profile" 
            className="w-10 h-10 rounded-full object-cover border border-stone-200 mt-1"
          />
          <div className="flex-grow space-y-2.5">
            <textarea
              rows={3}
              required
              placeholder="Join the discussion... Type your thoughts..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm transition-all"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || !commentText.trim()}
                className="flex items-center gap-2 px-4.5 py-2 bg-stone-950 hover:bg-stone-850 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
              >
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Add Comment</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-stone-50 border border-stone-200/50 p-6 rounded-2xl text-center space-y-3">
          <p className="text-xs text-stone-500 font-sans">
            Have reflections or feedback on this publication? Join the dialogue space.
          </p>
          <button
            onClick={onOpenAuth}
            className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
          >
            Authenticate to Join Discussion
          </button>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="text-center py-8 text-stone-400 text-xs italic">
            No discussion responses published yet. Be the first to start the thread.
          </div>
        ) : (
          comments.map((comment) => {
            const isCommentAuthor = user && user.uid === comment.authorId;
            const hasLikedComment = user && (comment.likedBy || []).includes(user.uid);
            const canDeleteComment = user && (isCommentAuthor || isPostAuthor);

            return (
              <div 
                key={comment.id}
                className="p-5 bg-white border border-stone-200 rounded-2xl space-y-3 shadow-sm"
              >
                {/* Comment author profile info */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img 
                      src={comment.authorAvatar} 
                      alt={comment.authorName} 
                      className="w-8 h-8 rounded-full object-cover border border-stone-150"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-stone-800">{comment.authorName}</span>
                        {comment.isFlagged && (
                          <span className="px-1.5 py-0.5 bg-red-50 text-red-600 text-[8px] font-bold rounded-md uppercase">
                            Under Moderation Review
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-stone-400 font-mono block">
                        {getRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Actions panel */}
                  <div className="flex items-center gap-1.5">
                    {/* Like button */}
                    <button
                      onClick={() => handleLikeComment(comment)}
                      className={`p-1.5 hover:bg-stone-50 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                        hasLikedComment ? 'text-indigo-600' : 'text-stone-400 hover:text-stone-700'
                      }`}
                      title="Like response"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {comment.likesCount && comment.likesCount > 0 ? <span>{comment.likesCount}</span> : null}
                    </button>

                    {/* Reply triggers */}
                    {user && (
                      <button
                        onClick={() => {
                          setReplyingId(replyingId === comment.id ? null : comment.id);
                          setReplyText('');
                        }}
                        className="p-1.5 hover:bg-stone-50 rounded-lg text-stone-400 hover:text-indigo-600"
                        title="Reply"
                      >
                        <CornerDownRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Edit trigger */}
                    {isCommentAuthor && (
                      <button
                        onClick={() => {
                          setEditingId(editingId === comment.id ? null : comment.id);
                          setEditText(comment.content);
                        }}
                        className="p-1.5 hover:bg-stone-50 rounded-lg text-stone-400 hover:text-indigo-600"
                        title="Edit response"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Flag comments */}
                    {!isCommentAuthor && (
                      <button
                        onClick={() => handleFlagComment(comment)}
                        className="p-1.5 hover:bg-stone-50 rounded-lg text-stone-400 hover:text-amber-600"
                        title="Flag comment"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Delete Comments */}
                    {canDeleteComment && (
                      <button
                        onClick={() => onDeleteComment(comment.id)}
                        className="p-1.5 hover:bg-stone-50 rounded-lg text-stone-400 hover:text-red-600"
                        title="Delete comment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Comment text or editing box */}
                {editingId === comment.id ? (
                  <div className="space-y-2 animate-fade-in pl-11">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditComment(comment.id)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-600 text-[10px] font-bold rounded-lg cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-stone-700 leading-relaxed font-sans whitespace-pre-wrap pl-11">
                    {comment.content}
                  </p>
                )}

                {/* Sub-Replies Nested Panel */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="pl-11 pt-2 space-y-3.5 border-l-2 border-stone-100 ml-5">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex gap-3 items-start group">
                        <img 
                          src={reply.authorAvatar} 
                          alt={reply.authorName} 
                          className="w-6 h-6 rounded-full object-cover border border-stone-150 mt-0.5"
                        />
                        <div className="flex-grow space-y-0.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-stone-800">{reply.authorName}</span>
                              <span className="text-[9px] text-stone-400 font-mono">{getRelativeTime(reply.createdAt)}</span>
                            </div>
                            {user && (user.uid === reply.authorId || isPostAuthor) && (
                              <button
                                onClick={() => handleDeleteReply(comment, reply.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-stone-400 hover:text-red-500 rounded-md transition-opacity"
                                title="Delete response reply"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-600 leading-relaxed font-sans whitespace-pre-wrap">
                            {reply.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Write a Reply Inline Textbox */}
                {replyingId === comment.id && (
                  <div className="pl-11 pt-2.5 animate-slide-down">
                    <div className="flex gap-2 items-start">
                      <textarea
                        rows={2}
                        placeholder="Write an insightful nested reply..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        className="flex-grow px-3 py-2 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-indigo-400"
                      />
                      <button
                        onClick={() => handleAddReply(comment)}
                        disabled={!replyText.trim()}
                        className="px-3.5 py-2 bg-stone-900 hover:bg-stone-800 text-white font-bold text-[10px] rounded-xl self-end cursor-pointer disabled:bg-stone-100 disabled:text-stone-300"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
