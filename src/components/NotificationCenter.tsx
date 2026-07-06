/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Bell, BellOff, X, Check, CheckCircle2, Heart, MessageSquare, BookOpen, User, Sparkles } from 'lucide-react';
import { collection, query, where, onSnapshot, doc, updateDoc, writeBatch, deleteDoc, serverTimestamp, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { AppNotification } from '../types';

interface NotificationCenterProps {
  userId: string | null;
  onNavigateToPost?: (postId: string) => void;
}

// Global Toast state management for simple cross-component alerts
let globalToastHandler: (notification: Partial<AppNotification>) => void = () => {};

export function showToast(title: string, message: string, type: AppNotification['type']) {
  if (globalToastHandler) {
    globalToastHandler({
      id: Math.random().toString(),
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date()
    });
  }
}

export default function NotificationCenter({ userId, onNavigateToPost }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<Partial<AppNotification> | null>(null);

  // Setup global toast handler
  useEffect(() => {
    globalToastHandler = (notif) => {
      setActiveToast(notif);
      // Auto-dismiss toast
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    };
  }, []);

  // Fetch notifications in real-time
  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      return;
    }

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: AppNotification[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          userId: data.userId,
          title: data.title,
          message: data.message,
          type: data.type,
          isRead: data.isRead,
          createdAt: data.createdAt,
          link: data.link
        });
      });

      // Sort newest first
      list.sort((a, b) => {
        const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
        const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
        return timeB - timeA;
      });

      setNotifications(list);

      // Trigger standard audio/visual notification if a new unread notification arrives
      const unreadCount = list.filter(n => !n.isRead).length;
      if (unreadCount > 0 && snapshot.docChanges().some(change => change.type === 'added')) {
        const latest = list[0];
        if (latest && !latest.isRead) {
          showToast(latest.title, latest.message, latest.type);
        }
      }
    }, (error) => {
      console.error("Error reading notifications:", error);
    });

    return () => unsubscribe();
  }, [userId]);

  const markAllAsRead = async () => {
    if (!userId || notifications.length === 0) return;
    try {
      const batch = writeBatch(db);
      notifications.forEach((notif) => {
        if (!notif.isRead) {
          const ref = doc(db, 'notifications', notif.id);
          batch.update(ref, { isRead: true });
        }
      });
      await batch.commit();
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const ref = doc(db, 'notifications', id);
      await updateDoc(ref, { isRead: true });
    } catch (err) {
      console.error("Error marking notification read:", err);
    }
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  };

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-emerald-500" />;
      case 'like':
        return <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />;
      case 'publish':
        return <BookOpen className="w-4 h-4 text-indigo-500" />;
      case 'welcome':
        return <Sparkles className="w-4 h-4 text-amber-500" />;
      default:
        return <Bell className="w-4 h-4 text-stone-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <>
      {/* Toast Notification Container */}
      {activeToast && (
        <div 
          id={`toast-${activeToast.id}`}
          className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl p-4 flex items-start gap-3 animate-slide-up"
        >
          <div className="p-2 bg-stone-50 dark:bg-stone-800 rounded-xl mt-0.5">
            {getIcon(activeToast.type || 'system')}
          </div>
          <div className="flex-grow min-w-0 space-y-1">
            <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100">{activeToast.title}</h4>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-2">{activeToast.message}</p>
          </div>
          <button 
            onClick={() => setActiveToast(null)}
            className="p-1 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-950 dark:hover:text-stone-50 rounded-lg"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Trigger & Badge */}
      <div className="relative">
        <button
          id="notif-toggle-btn"
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 border border-stone-200 dark:border-stone-800 rounded-full hover:bg-stone-50 dark:hover:bg-stone-900 text-stone-500 hover:text-stone-800 dark:hover:text-stone-150 transition-colors relative"
          aria-label="Toggle notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span 
              id="notif-unread-badge"
              className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-indigo-600 text-[10px] font-bold text-white flex items-center justify-center rounded-full border border-white dark:border-stone-950"
            >
              {unreadCount}
            </span>
          )}
        </button>

        {/* Notifications Dropdown Panel */}
        {isOpen && (
          <div 
            id="notifications-panel"
            className="absolute right-0 mt-3.5 w-80 max-h-[480px] overflow-hidden flex flex-col bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-xl z-50 animate-fade-in"
          >
            {/* Panel Header */}
            <div className="p-4 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100">Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold rounded-md">
                    {unreadCount} new
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  id="notif-read-all-btn"
                  onClick={markAllAsRead}
                  className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>

            {/* List Body */}
            <div className="overflow-y-auto flex-grow divide-y divide-stone-50 dark:divide-stone-800/60 max-h-[320px]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center space-y-2">
                  <BellOff className="w-8 h-8 text-stone-300 dark:text-stone-700" />
                  <p className="text-xs text-stone-500 dark:text-stone-400">All caught up!</p>
                  <p className="text-[10px] text-stone-400">No new notifications received.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif.id}
                    id={`notif-item-${notif.id}`}
                    onClick={() => {
                      markAsRead(notif.id);
                      if (notif.link && onNavigateToPost) {
                        onNavigateToPost(notif.link);
                        setIsOpen(false);
                      }
                    }}
                    className={`p-3.5 flex items-start gap-3 hover:bg-stone-50 dark:hover:bg-stone-900/60 transition-colors cursor-pointer relative ${
                      !notif.isRead ? 'bg-indigo-50/20 dark:bg-indigo-950/10' : ''
                    }`}
                  >
                    {!notif.isRead && (
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-indigo-600 rounded-full" />
                    )}
                    <div className="p-2 bg-stone-100 dark:bg-stone-800/80 rounded-lg">
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-grow min-w-0 space-y-0.5">
                      <p className="text-xs font-bold text-stone-800 dark:text-stone-200">{notif.title}</p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">{notif.message}</p>
                      <span className="text-[9px] text-stone-400 font-mono">
                        {notif.createdAt?.toDate ? notif.createdAt.toDate().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Just now'}
                      </span>
                    </div>
                    <button
                      onClick={(e) => deleteNotification(notif.id, e)}
                      className="p-1 text-stone-400 hover:text-red-500 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-md shrink-0 self-center"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// Utility to create/dispatch Firestore notifications automatically
export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: AppNotification['type'],
  link?: string
) {
  try {
    await addDoc(collection(db, 'notifications'), {
      userId,
      title,
      message,
      type,
      link: link || '',
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.error("Failed to post notification structure:", err);
  }
}
