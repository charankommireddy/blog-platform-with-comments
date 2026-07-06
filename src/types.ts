/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  category: string;
  tags: string[];
  imageUrl: string;
  createdAt: any; // Firestore Timestamp or ISO string
  likesCount: number;
  likedBy: string[];
  bookmarkedBy?: string[];
  viewsCount?: number;
  commentsCount?: number;
  status: 'draft' | 'published';
  readTime: number; // in minutes
  isFeatured?: boolean;
  isTrending?: boolean;
}

export interface CommentReply {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  createdAt: any;
}

export interface Comment {
  id: string;
  postId: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  createdAt: any;
  likesCount?: number;
  likedBy?: string[];
  replies?: CommentReply[];
  isFlagged?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  bio?: string;
  website?: string;
  twitter?: string;
  linkedin?: string;
  github?: string;
  joinedDate?: any;
  followersCount?: number;
  followingCount?: number;
  role?: 'user' | 'admin';
  isSuspended?: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'comment' | 'like' | 'publish' | 'welcome' | 'system';
  isRead: boolean;
  createdAt: any;
  link?: string;
}

export interface UserReport {
  id: string;
  postId?: string;
  commentId?: string;
  reason: string;
  reportedBy: string;
  reportedByName: string;
  createdAt: any;
  status: 'pending' | 'resolved';
}
