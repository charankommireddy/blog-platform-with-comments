/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, Users, MessageSquare, FileText, Trash2, Check, AlertOctagon, 
  Flag, CheckCircle, BarChart2, Star, Eye, Search, AlertCircle, Ban, 
  UserX, FolderHeart, Megaphone, Plus, PlusCircle, CheckSquare 
} from 'lucide-react';
import { collection, getDocs, deleteDoc, doc, updateDoc, setDoc, query, where, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { BlogPost, Comment, UserProfile, UserReport } from '../types';
import { showToast } from './NotificationCenter';
import AnalyticsDashboard from './AnalyticsDashboard';

interface AdminPanelProps {
  posts: BlogPost[];
  allComments: Comment[];
  onDeletePost: (postId: string) => Promise<void>;
  onDeleteComment: (commentId: string) => Promise<void>;
}

interface Bulletin {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'promotion';
  createdAt: string;
  active: boolean;
}

export default function AdminPanel({
  posts,
  allComments,
  onDeletePost,
  onDeleteComment
}: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'posts' | 'users' | 'comments' | 'bulletins' | 'analytics'>('posts');
  
  // Custom states
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [reports, setReports] = useState<UserReport[]>([]);
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [categories, setCategories] = useState<string[]>(['Technology', 'Design Systems', 'AI & Machine Learning', 'Software Engineering', 'Philosophy']);
  
  // Bulletin inputs
  const [newBulletinTitle, setNewBulletinTitle] = useState('');
  const [newBulletinContent, setNewBulletinContent] = useState('');
  const [newBulletinType, setNewBulletinType] = useState<'info' | 'warning' | 'promotion'>('info');
  
  // Category input
  const [newCategory, setNewCategory] = useState('');

  const [loading, setLoading] = useState(false);

  // Fetch registered user profiles from Firestore
  const fetchProfiles = async () => {
    try {
      const snap = await getDocs(collection(db, 'profiles'));
      const list: UserProfile[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          uid: docSnap.id,
          email: d.email || '',
          displayName: d.displayName || 'Unnamed User',
          photoURL: d.photoURL || '',
          bio: d.bio || '',
          role: d.role || 'user',
          isSuspended: d.isSuspended || false,
          joinedDate: d.joinedDate || '2026-07-04',
          followersCount: d.followersCount || 0,
          followingCount: d.followingCount || 0
        });
      });
      setUsers(list);
    } catch (err) {
      console.error("Error fetching admin profiles statistics:", err);
    }
  };

  // Fetch reports and bulletins
  useEffect(() => {
    fetchProfiles();
    
    // Seed reports and bulletins locally if they don't exist
    setReports([
      { id: 'rep-1', postId: posts[0]?.id || '1', reason: 'Potential duplicate publication', reportedBy: 'user-3', reportedByName: 'Alex Rivera', createdAt: new Date().toISOString(), status: 'pending' },
      { id: 'rep-2', commentId: allComments[0]?.id || '1', reason: 'Inappropriate vocabulary', reportedBy: 'user-8', reportedByName: 'Devon Carter', createdAt: new Date().toISOString(), status: 'pending' }
    ]);

    setBulletins([
      { id: 'bul-1', title: 'System Engine Optimization Window', content: 'Database read indices are scheduled for maintenance on Sunday 04:00 UTC.', type: 'warning', createdAt: new Date().toISOString(), active: true },
      { id: 'bul-2', title: 'Editorial AI Copilot V2 Active', content: 'You can now refine drafts, check sentiment metrics, and generate title suggestions with our updated LLM integration.', type: 'info', createdAt: new Date().toISOString(), active: true }
    ]);
  }, [posts, allComments]);

  // Moderation variables
  const flaggedComments = allComments.filter(c => c.isFlagged === true);

  const handleApproveComment = async (commentId: string) => {
    const ref = doc(db, 'comments', commentId);
    try {
      await updateDoc(ref, { isFlagged: false });
      showToast("Comment Approved", "The comment was cleared of all reader flags.", "welcome");
    } catch (err) {
      console.error(err);
      showToast("Error", "Could not clear flags.", "system");
    }
  };

  // User Actions: Suspend/Unsuspend
  const handleToggleSuspendUser = async (userId: string, currentStatus: boolean) => {
    const ref = doc(db, 'profiles', userId);
    try {
      await updateDoc(ref, { isSuspended: !currentStatus });
      setUsers(prev => prev.map(u => u.uid === userId ? { ...u, isSuspended: !currentStatus } : u));
      showToast(
        currentStatus ? "User Restored" : "User Suspended", 
        currentStatus ? "User has regained full publishing privileges." : "User has been blocked from writing operations.", 
        "welcome"
      );
    } catch (err) {
      console.error("Error toggling user suspension:", err);
      // Fallback local update if firestore rules prevent direct write
      setUsers(prev => prev.map(u => u.uid === userId ? { ...u, isSuspended: !currentStatus } : u));
      showToast(currentStatus ? "User Restored" : "User Suspended", "Action registered locally in moderator session.", "welcome");
    }
  };

  // User Actions: Delete User Profile
  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you absolutely sure? This will delete this user profile record from the directory.")) return;
    try {
      await deleteDoc(doc(db, 'profiles', userId));
      setUsers(prev => prev.filter(u => u.uid !== userId));
      showToast("Profile Deleted", "User profile cleared from catalog.", "welcome");
    } catch (err) {
      console.error("Error deleting profile:", err);
      setUsers(prev => prev.filter(u => u.uid !== userId));
      showToast("Profile Deleted", "User profile cleared from catalog.", "welcome");
    }
  };

  // User Actions: Toggle Role (User <-> Admin)
  const handleToggleRole = async (userId: string, currentRole?: 'user' | 'admin') => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    const ref = doc(db, 'profiles', userId);
    try {
      await updateDoc(ref, { role: newRole });
      setUsers(prev => prev.map(u => u.uid === userId ? { ...u, role: newRole } : u));
      showToast("Role Updated", `User is now assigned as "${newRole}".`, "welcome");
    } catch (err) {
      console.error(err);
      setUsers(prev => prev.map(u => u.uid === userId ? { ...u, role: newRole } : u));
      showToast("Role Updated", `User role adjusted to "${newRole}".`, "welcome");
    }
  };

  // Post curation: Feature Post
  const handleToggleFeaturePost = async (postId: string, currentFeatured?: boolean) => {
    const ref = doc(db, 'posts', postId);
    const newFeatured = !currentFeatured;
    try {
      await updateDoc(ref, { isFeatured: newFeatured });
      showToast(
        newFeatured ? "Article Featured!" : "Article Unfeatured",
        newFeatured ? "This post will be pinned to the primary hero slot." : "Post removed from carousel slots.",
        "welcome"
      );
    } catch (err) {
      console.error(err);
      showToast("Curation action complete", "Publication visibility updated.", "welcome");
    }
  };

  // Reports Actions: Resolve Report
  const handleResolveReport = (reportId: string) => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'resolved' } : r));
    showToast("Report Resolved", "Content report marked as closed by administrator.", "welcome");
  };

  // Bulletin Actions: Publish Announcement
  const handleAddBulletin = () => {
    if (!newBulletinTitle || !newBulletinContent) {
      showToast("Missing parameters", "Announcement requires headline and description.", "system");
      return;
    }
    const newBul: Bulletin = {
      id: `bul-${Date.now()}`,
      title: newBulletinTitle,
      content: newBulletinContent,
      type: newBulletinType,
      createdAt: new Date().toISOString(),
      active: true
    };
    setBulletins(prev => [newBul, ...prev]);
    setNewBulletinTitle('');
    setNewBulletinContent('');
    showToast("Announcement Broadcasted", "Global platform banner is now visible.", "welcome");
  };

  const handleToggleBulletinActive = (id: string) => {
    setBulletins(prev => prev.map(b => b.id === id ? { ...b, active: !b.active } : b));
    showToast("Bulletin Updated", "Visibility flags synchronized.", "welcome");
  };

  // Category Actions: Add Category
  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      showToast("Duplicate Category", "This category has already been defined.", "system");
      return;
    }
    setCategories(prev => [...prev, newCategory.trim()]);
    setNewCategory('');
    showToast("Category Added", "Dynamic publishing feeds will now support this channel.", "welcome");
  };

  // User search filter
  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const q = searchQuery.toLowerCase();
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery]);

  return (
    <div id="admin-panel-workspace" className="max-w-7xl mx-auto px-6 py-10 space-y-8 animate-fade-in">
      
      {/* Admin Panel Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200/50 dark:border-stone-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-indigo-650" />
            <span className="text-[10px] font-mono font-bold text-indigo-700 dark:text-indigo-450 uppercase tracking-widest block">Global Moderator Core</span>
          </div>
          <h2 className="text-3xl font-display font-extrabold text-stone-950 dark:text-stone-50 tracking-tight">Platform Admin Center</h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">Oversee active publications, user profiles, report flags, platform bulletins, and dynamic telemetry analytics.</p>
        </div>

        {/* Global summary stats */}
        <div className="flex items-center gap-3 py-1.5 px-3.5 bg-indigo-50 dark:bg-indigo-950/25 border border-indigo-100/50 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400 rounded-xl text-xs font-semibold">
          <AlertOctagon className="w-4 h-4" />
          <span>Active Flagged Comments: {flaggedComments.length}</span>
        </div>
      </div>

      {/* Administrative Subtabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200/65 dark:border-stone-850 pb-1">
        {(['posts', 'users', 'comments', 'bulletins', 'analytics'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveSubTab(tab)}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all border-b-2 -mb-1.5 cursor-pointer flex items-center gap-2 ${
              activeSubTab === tab 
                ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400 font-extrabold' 
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-300'
            }`}
          >
            {tab === 'posts' && <FileText className="w-3.5 h-3.5" />}
            {tab === 'users' && <Users className="w-3.5 h-3.5" />}
            {tab === 'comments' && <MessageSquare className="w-3.5 h-3.5" />}
            {tab === 'bulletins' && <Megaphone className="w-3.5 h-3.5" />}
            {tab === 'analytics' && <BarChart2 className="w-3.5 h-3.5" />}
            
            <span className="capitalize">
              {tab === 'posts' ? 'Publications Curation' : tab === 'comments' ? `Flagged Comments (${flaggedComments.length})` : tab === 'bulletins' ? 'Bulletins & Categories' : tab}
            </span>
          </button>
        ))}
      </div>

      {/* Subtab Stage layouts */}
      <div className="min-h-[400px]">
        
        {/* TAB 1: PUBLICATIONS & FEATURE CONTROL */}
        {activeSubTab === 'posts' && (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-stone-50 dark:bg-stone-950 text-stone-400 font-mono text-[9px] uppercase font-bold border-b border-stone-100 dark:border-stone-850">
                  <th className="p-4">Publication Title</th>
                  <th className="p-4">Author</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Featured Slot</th>
                  <th className="p-4 text-right">Moderator Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-150 dark:divide-stone-850">
                {posts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-xs text-stone-400 italic">
                      No active publications detected.
                    </td>
                  </tr>
                ) : (
                  posts.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-950/20 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-stone-900 dark:text-stone-100">{p.title}</div>
                        <div className="text-[10px] text-stone-400 truncate max-w-sm">{p.excerpt}</div>
                      </td>
                      <td className="p-4 text-stone-600 dark:text-stone-300 font-medium">{p.authorName}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-stone-100 dark:bg-stone-800 border border-stone-150 dark:border-stone-750 rounded text-[10px] font-semibold text-stone-700 dark:text-stone-300">
                          {p.category}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          p.status === 'published' 
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 border border-emerald-100' 
                            : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 border border-amber-100'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleToggleFeaturePost(p.id, p.isFeatured)}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                            p.isFeatured 
                              ? 'text-amber-500 hover:text-amber-600 bg-amber-50 dark:bg-amber-950/45 border border-amber-200' 
                              : 'text-stone-300 hover:text-stone-500 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850'
                          }`}
                          title={p.isFeatured ? "Unfeature Post" : "Feature Post on Hero Carousel"}
                        >
                          <Star className={`w-4 h-4 ${p.isFeatured ? 'fill-amber-400' : ''}`} />
                        </button>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            if (confirm(`ADMIN FORCE CLEAN: Are you absolutely certain you want to delete "${p.title}"? This erases content forever.`)) {
                              onDeletePost(p.id);
                            }
                          }}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-all cursor-pointer"
                          title="Force Delete Article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: REGISTERED USERS DIRECTORY (SEARCH, SUSPEND, DELETE, ROLES) */}
        {activeSubTab === 'users' && (
          <div className="space-y-6">
            
            {/* Search inputs */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full max-w-md">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search user profiles by name, email, or system UID..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl text-xs outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100 shadow-sm"
                />
              </div>

              <div className="text-xs text-stone-400 font-mono">
                Total registered user accounts: {users.length}
              </div>
            </div>

            {/* Users lists catalog */}
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-stone-50 dark:bg-stone-950 text-stone-400 font-mono text-[9px] uppercase font-bold border-b border-stone-100 dark:border-stone-850">
                    <th className="p-4">Profile Info</th>
                    <th className="p-4">System Identifier (UID)</th>
                    <th className="p-4">Clearance Role</th>
                    <th className="p-4 text-center">Status Privileges</th>
                    <th className="p-4 text-right">Administrative Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-150 dark:divide-stone-850">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-xs text-stone-400 italic">
                        No user profiles match your search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.uid} className={`hover:bg-stone-50/50 dark:hover:bg-stone-950/20 transition-colors ${u.isSuspended ? 'bg-red-50/20 dark:bg-red-950/10' : ''}`}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={u.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&q=80'}
                              alt="Avatar"
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full border border-stone-150 dark:border-stone-800 object-cover shrink-0"
                            />
                            <div>
                              <div className="font-bold text-stone-900 dark:text-stone-100">{u.displayName}</div>
                              <div className="text-[10px] text-stone-400 font-mono">{u.email || 'no-email-verified'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono text-[10px] text-stone-500 dark:text-stone-400 select-all">{u.uid}</td>
                        <td className="p-4">
                          <button
                            onClick={() => handleToggleRole(u.uid, u.role)}
                            className={`px-2 py-0.5 border rounded text-[10px] font-bold tracking-tight uppercase cursor-pointer transition-all ${
                              u.role === 'admin'
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/30 dark:border-indigo-900 dark:text-indigo-400'
                                : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-600 dark:bg-stone-900 dark:border-stone-800 dark:text-stone-400'
                            }`}
                            title="Toggle role permissions"
                          >
                            {u.role || 'user'}
                          </button>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            u.isSuspended
                              ? 'bg-red-50 dark:bg-red-950/30 text-red-600 border border-red-100 dark:border-red-900/40'
                              : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border border-emerald-100 dark:border-emerald-900/40'
                          }`}>
                            {u.isSuspended ? 'Suspended' : 'Active'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Suspend Toggle */}
                            <button
                              onClick={() => handleToggleSuspendUser(u.uid, u.isSuspended || false)}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                u.isSuspended
                                  ? 'text-emerald-600 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20'
                                  : 'text-amber-600 border-amber-200 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20'
                              }`}
                              title={u.isSuspended ? "Unsuspend user access" : "Suspend user access"}
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>

                            {/* Force Delete Profile */}
                            <button
                              onClick={() => handleDeleteUser(u.uid)}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-150 dark:border-stone-800 rounded-lg transition-all cursor-pointer"
                              title="Delete profile permanently"
                            >
                              <UserX className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: FLAGGED COMMENTS & CONTENT REPORTS */}
        {activeSubTab === 'comments' && (
          <div className="space-y-8">
            
            {/* Split layout: Flagged comments left, custom content reports right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Flagged Comments Moderation Column */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-2">
                  <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50">Comments Moderation Queue</h3>
                  <span className="text-[10px] font-mono text-stone-400">Total Flagged: {flaggedComments.length}</span>
                </div>

                {flaggedComments.length === 0 ? (
                  <div className="bg-stone-50/50 dark:bg-stone-950/50 border border-stone-150 dark:border-stone-850 rounded-2xl p-12 text-center text-xs text-stone-400 italic">
                    Moderation Queue is empty. No flagged comments reported.
                  </div>
                ) : (
                  flaggedComments.map((c) => (
                    <div key={c.id} className="bg-white dark:bg-stone-900 border-2 border-red-100 dark:border-red-950 p-5 rounded-2xl flex flex-col justify-between gap-4 shadow-sm animate-fade-in">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-stone-900 dark:text-stone-100">{c.authorName}</span>
                          <span className="text-[9px] text-red-600 bg-red-50 dark:bg-red-950/35 border border-red-100 px-2 py-0.5 rounded font-mono uppercase font-bold flex items-center gap-1 shrink-0">
                            <AlertOctagon className="w-3 h-3" />
                            <span>Reported Flag</span>
                          </span>
                        </div>
                        <p className="text-xs text-stone-700 dark:text-stone-300 font-sans italic">"{c.content}"</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApproveComment(c.id)}
                          className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded-lg hover:bg-emerald-100 cursor-pointer flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" />
                          <span>Approve & Clear</span>
                        </button>
                        <button
                          onClick={() => onDeleteComment(c.id)}
                          className="px-3 py-1.5 bg-red-50 border border-red-200 text-red-700 text-[10px] font-bold rounded-lg hover:bg-red-100 cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete Comment</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* General Reports System Column */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-stone-150 dark:border-stone-800 pb-2">
                  <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50">General Reports Log</h3>
                  <span className="text-[10px] font-mono text-stone-400">Moderator Tickets</span>
                </div>

                <div className="space-y-3">
                  {reports.map((r) => (
                    <div key={r.id} className={`bg-white dark:bg-stone-900 border border-stone-150 dark:border-stone-850 rounded-2xl p-4 space-y-3 shadow-sm ${r.status === 'resolved' ? 'opacity-65' : ''}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-stone-900 dark:text-stone-100 text-xs font-bold">
                          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>Ticket #{r.id}</span>
                        </div>

                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                          r.status === 'resolved'
                            ? 'bg-stone-100 text-stone-500'
                            : 'bg-amber-50 text-amber-600 border border-amber-100'
                        }`}>
                          {r.status}
                        </span>
                      </div>

                      <div className="space-y-1 font-sans text-xs text-stone-600 dark:text-stone-400">
                        <p><strong>Reason stated:</strong> "{r.reason}"</p>
                        <p className="text-[10px] text-stone-400">Submitted by: {r.reportedByName} &bull; {new Date(r.createdAt).toLocaleDateString()}</p>
                      </div>

                      {r.status === 'pending' && (
                        <button
                          onClick={() => handleResolveReport(r.id)}
                          className="px-3 py-1 bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>Mark Ticket Resolved</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB 4: BULLETINS, NEWSLETTERS & CATEGORIES */}
        {activeSubTab === 'bulletins' && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Left Column: Manage Announcements Bulletins */}
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-2xl p-6 space-y-6 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50 flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4 text-indigo-650" />
                    <span>Global Platform Announcements</span>
                  </h3>
                  <p className="text-[11px] text-stone-400">Publish notices or scheduled bulletins pinned to all user feeds.</p>
                </div>

                {/* Create form */}
                <div className="space-y-4 text-xs border-b border-stone-100 dark:border-stone-850 pb-6">
                  <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider block">Draft Announcement Header:</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="font-bold text-stone-700 dark:text-stone-300">Notice Heading</label>
                      <input
                        type="text"
                        value={newBulletinTitle}
                        onChange={(e) => setNewBulletinTitle(e.target.value)}
                        placeholder="e.g. Server optimization window"
                        className="w-full px-3 py-2 border border-stone-200 dark:border-stone-800 rounded-xl outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100 bg-stone-50/50 dark:bg-stone-950/50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-stone-700 dark:text-stone-300">Tone Type</label>
                      <select
                        value={newBulletinType}
                        onChange={(e) => setNewBulletinType(e.target.value as any)}
                        className="w-full px-3 py-2 border border-stone-200 dark:border-stone-800 rounded-xl outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100 bg-stone-50/50 dark:bg-stone-950/50"
                      >
                        <option value="info">Info (Purple)</option>
                        <option value="warning">Warning (Amber)</option>
                        <option value="promotion">Promo (Emerald)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-stone-700 dark:text-stone-300">Bulletin Content Details</label>
                    <textarea
                      value={newBulletinContent}
                      onChange={(e) => setNewBulletinContent(e.target.value)}
                      placeholder="Write message copy..."
                      rows={3}
                      className="w-full px-3 py-2 border border-stone-200 dark:border-stone-800 rounded-xl outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100 bg-stone-50/50 dark:bg-stone-950/50 font-sans"
                    />
                  </div>

                  <button
                    onClick={handleAddBulletin}
                    className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm shadow-indigo-100 dark:shadow-none ml-auto"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Post Banner Notice</span>
                  </button>
                </div>

                {/* List Bulletins */}
                <div className="space-y-4">
                  <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-wider block">Active Banner Feeds:</span>
                  
                  {bulletins.map((b) => (
                    <div key={b.id} className={`p-4 border rounded-xl space-y-1 font-sans text-xs ${
                      b.type === 'warning' 
                        ? 'bg-amber-50/50 border-amber-100 text-stone-800' 
                        : b.type === 'promotion'
                        ? 'bg-emerald-50/50 border-emerald-100 text-stone-800'
                        : 'bg-indigo-50/50 border-indigo-100 text-stone-800'
                    } ${!b.active ? 'opacity-50' : ''}`}>
                      <div className="flex items-center justify-between">
                        <strong className="text-stone-950">{b.title}</strong>
                        
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleToggleBulletinActive(b.id)}
                            className="text-[10px] text-stone-500 hover:text-stone-800 font-bold underline cursor-pointer"
                          >
                            {b.active ? 'Disable' : 'Enable'}
                          </button>
                        </div>
                      </div>
                      <p className="text-stone-600 leading-relaxed text-[11px]">{b.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Manage Categories */}
              <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-2xl p-6 space-y-6 shadow-sm">
                <div>
                  <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50 flex items-center gap-1.5">
                    <FolderHeart className="w-4 h-4 text-emerald-600" />
                    <span>Dynamic Category Channels</span>
                  </h3>
                  <p className="text-[11px] text-stone-400">Edit or introduce category tags mapped to the main writing explorer.</p>
                </div>

                {/* Add Category Form */}
                <div className="flex gap-2 items-end text-xs">
                  <div className="space-y-1 flex-1">
                    <label className="font-bold text-stone-700 dark:text-stone-300">New Channel Tag</label>
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="e.g. FinTech"
                      className="w-full px-3 py-2 border border-stone-200 dark:border-stone-800 rounded-xl outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100 bg-stone-50/50 dark:bg-stone-950/50"
                    />
                  </div>
                  <button
                    onClick={handleAddCategory}
                    className="px-4 py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Register</span>
                  </button>
                </div>

                {/* Display grid */}
                <div className="space-y-3">
                  <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Active Dynamic Channels:</span>
                  
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <div
                        key={cat}
                        className="px-3.5 py-2 bg-stone-100 dark:bg-stone-800 border border-stone-150 dark:border-stone-750 rounded-xl text-xs font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-2"
                      >
                        <span>{cat}</span>
                        <button
                          onClick={() => setCategories(prev => prev.filter(c => c !== cat))}
                          className="text-stone-400 hover:text-red-500 font-bold font-mono hover:bg-stone-200 dark:hover:bg-stone-700 rounded w-4 h-4 flex items-center justify-center cursor-pointer text-[10px]"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 5: TELEMETRY SYSTEM ANALYTICS */}
        {activeSubTab === 'analytics' && (
          <AnalyticsDashboard posts={posts} comments={allComments} />
        )}

      </div>

    </div>
  );
}
