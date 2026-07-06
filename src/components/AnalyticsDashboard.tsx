/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, Users, Eye, Heart, MessageSquare, 
  Calendar, Award, Grid, ArrowUpRight 
} from 'lucide-react';
import { BlogPost, Comment } from '../types';

interface AnalyticsDashboardProps {
  posts: BlogPost[];
  comments: Comment[];
}

export default function AnalyticsDashboard({ posts, comments }: AnalyticsDashboardProps) {
  // 1. Compute category distribution data
  const categoryData = useMemo(() => {
    const counts: Record<string, { name: string; value: number }> = {};
    posts.forEach((p) => {
      const cat = p.category || 'General';
      if (!counts[cat]) {
        counts[cat] = { name: cat, value: 0 };
      }
      counts[cat].value += p.viewsCount || 0;
    });
    return Object.values(counts);
  }, [posts]);

  // COLORS for pie chart segments
  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];

  // 2. Sort posts by engagement metrics (Views, Likes)
  const topViewedPosts = useMemo(() => {
    return [...posts]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5)
      .map((p) => ({
        name: p.title.length > 25 ? `${p.title.substring(0, 25)}...` : p.title,
        Views: p.viewsCount || 0,
        Likes: p.likesCount || 0
      }));
  }, [posts]);

  const topLikedPosts = useMemo(() => {
    return [...posts]
      .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
      .slice(0, 5)
      .map((p) => ({
        name: p.title.length > 20 ? `${p.title.substring(0, 20)}...` : p.title,
        Likes: p.likesCount || 0
      }));
  }, [posts]);

  // 3. Mock timeline data for growth trends (DAU, Visitors, Follower Growth, Post/Comment Growth)
  const growthTimelineData = useMemo(() => {
    return [
      { date: 'Mon', DAU: 120, Visitors: 340, Comments: 12, Posts: 1, Followers: 45 },
      { date: 'Tue', DAU: 145, Visitors: 410, Comments: 18, Posts: 3, Followers: 52 },
      { date: 'Wed', DAU: 160, Visitors: 480, Comments: 24, Posts: 2, Followers: 59 },
      { date: 'Thu', DAU: 190, Visitors: 590, Comments: 35, Posts: 4, Followers: 74 },
      { date: 'Fri', DAU: 240, Visitors: 720, Comments: 48, Posts: 5, Followers: 91 },
      { date: 'Sat', DAU: 280, Visitors: 850, Comments: 56, Posts: 2, Followers: 108 },
      { date: 'Sun', DAU: 320, Visitors: 980, Comments: 64, Posts: 3, Followers: 130 }
    ];
  }, []);

  // Summary tallies
  const totalViews = useMemo(() => posts.reduce((acc, p) => acc + (p.viewsCount || 0), 0), [posts]);
  const totalLikes = useMemo(() => posts.reduce((acc, p) => acc + (p.likesCount || 0), 0), [posts]);
  const averageReadTime = useMemo(() => {
    if (posts.length === 0) return 0;
    const sum = posts.reduce((acc, p) => acc + (p.readTime || 0), 0);
    return Math.round((sum / posts.length) * 10) / 10;
  }, [posts]);

  return (
    <div id="analytics-dashboard-panel" className="space-y-8 animate-fade-in">
      
      {/* Metrics Banner cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-5 space-y-3 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-950 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">System Traffic (DAU)</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-stone-950 dark:text-stone-50">320</span>
              <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                +14.2%
              </span>
            </div>
            <span className="text-[10px] text-stone-400 font-sans">Active readers logged today</span>
          </div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-5 space-y-3 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-950 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Accumulated Reads</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-600">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-stone-950 dark:text-stone-50">{totalViews}</span>
              <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                +20%
              </span>
            </div>
            <span className="text-[10px] text-stone-400 font-sans">Across all published files</span>
          </div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-5 space-y-3 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-950 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Registered Likes</span>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded-lg text-rose-600">
              <Heart className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-stone-950 dark:text-stone-50">{totalLikes}</span>
              <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                +8.4%
              </span>
            </div>
            <span className="text-[10px] text-stone-400 font-sans">Positive reactions logged</span>
          </div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-5 space-y-3 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-950 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Average read time</span>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-amber-600">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-display text-stone-950 dark:text-stone-50">{averageReadTime}m</span>
              <span className="text-[10px] font-mono text-stone-400 font-bold bg-stone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                Steady
              </span>
            </div>
            <span className="text-[10px] text-stone-400 font-sans">Est. engagement per reader</span>
          </div>
        </div>

      </div>

      {/* Main Charts Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Line chart: DAU & Visitors */}
        <div className="lg:col-span-2 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">Audience Trajectory</span>
              <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50">Daily Active Users & Visitors</h3>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-stone-400 font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-indigo-500 rounded-full" />
                <span>DAU</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span>Visitors</span>
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthTimelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f0ee" />
                <XAxis dataKey="date" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1c1917', 
                    borderRadius: '12px', 
                    border: 'none', 
                    fontSize: '11px',
                    color: '#fcfbf9' 
                  }} 
                />
                <Line type="monotone" dataKey="DAU" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="Visitors" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart: Views by Category */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <div>
            <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">Distribution</span>
            <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50">Views by Category</h3>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            {categoryData.length === 0 ? (
              <span className="text-xs text-stone-400 italic">No category data logged</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1c1917', 
                      borderRadius: '12px', 
                      border: 'none', 
                      fontSize: '11px',
                      color: '#fcfbf9' 
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Legend segments */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] font-mono">
            {categoryData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-stone-600 dark:text-stone-300 font-bold">{entry.name}</span>
                <span className="text-stone-400">({entry.value} reads)</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bar Chart: Most Popular Publications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Bar chart */}
        <div className="lg:col-span-2 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-6 space-y-4 shadow-sm">
          <div>
            <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">Leaderboard</span>
            <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50">Most Viewed Publications</h3>
          </div>

          <div className="h-72 w-full">
            {topViewedPosts.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-stone-400 italic">
                No active publications tracked
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topViewedPosts}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f0ee" />
                  <XAxis dataKey="name" stroke="#888888" fontSize={9} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1c1917', 
                      borderRadius: '12px', 
                      border: 'none', 
                      fontSize: '11px',
                      color: '#fcfbf9' 
                    }} 
                  />
                  <Legend verticalAlign="top" height={36} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace' }} />
                  <Bar dataKey="Views" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Likes" fill="#ec4899" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Growth Statistics Tracker */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-6 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">Metrics Summary</span>
              <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50">Audience Growth Ratios</h3>
            </div>

            <div className="space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <div className="flex justify-between font-semibold text-stone-700 dark:text-stone-300">
                  <span>Weekly Subscriber Increase</span>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400">+12%</span>
                </div>
                <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full rounded-full" style={{ width: '74%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-semibold text-stone-700 dark:text-stone-300">
                  <span>Author Discussion Traction</span>
                  <span className="font-mono text-emerald-600">+24%</span>
                </div>
                <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: '85%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between font-semibold text-stone-700 dark:text-stone-300">
                  <span>Session Depth (Read Time)</span>
                  <span className="font-mono text-amber-600">+4.5%</span>
                </div>
                <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: '62%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-stone-900 dark:text-stone-100 text-xs font-bold">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Curation Benchmark Passed!</span>
            </div>
            <p className="text-[10px] text-stone-400 leading-relaxed font-sans">
              Your overall read ratio exceeds 92% of general industry guidelines. Retaining readers for over 3 minutes on average correlates directly to long-term newsletter subscription value.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
