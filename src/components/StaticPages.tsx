/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Compass, Shield, Scale, MapPin, Send, HelpCircle, CheckCircle } from 'lucide-react';
import { showToast } from './NotificationCenter';

interface StaticPagesProps {
  pageType: 'about' | 'contact' | 'privacy' | 'terms';
}

export default function StaticPages({ pageType }: StaticPagesProps) {
  // Contact States
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSentSuccess(true);
      showToast("Message Sent", "Thank you! Our editorial staff will review your submission.", "welcome");
      setEmail('');
      setSubject('');
      setMessage('');
    }, 1200);
  };

  return (
    <div id={`static-page-${pageType}`} className="max-w-4xl mx-auto px-6 py-12 space-y-10 animate-fade-in font-sans text-stone-850">
      
      {/* Page Title & Icons */}
      <div className="border-b border-stone-200/50 pb-6 text-center space-y-2">
        {pageType === 'about' && (
          <div className="flex flex-col items-center space-y-3">
            <Compass className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-display font-extrabold text-stone-950 tracking-tight">Our Editorial Manifesto</h1>
            <p className="text-xs text-stone-500 uppercase tracking-widest font-mono">Exploring software craftsmanship, systems thinking, and elegant code designs.</p>
          </div>
        )}
        {pageType === 'contact' && (
          <div className="flex flex-col items-center space-y-3">
            <Mail className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-display font-extrabold text-stone-950 tracking-tight">Connect with the Staff</h1>
            <p className="text-xs text-stone-500 uppercase tracking-widest font-mono">Submit editorial inquiries, article pitches, or support logs.</p>
          </div>
        )}
        {pageType === 'privacy' && (
          <div className="flex flex-col items-center space-y-3">
            <Shield className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-display font-extrabold text-stone-950 tracking-tight">Data Integrity & Privacy Policy</h1>
            <p className="text-xs text-stone-500 uppercase tracking-widest font-mono">How we secure your writer identity and bookmarks data structure.</p>
          </div>
        )}
        {pageType === 'terms' && (
          <div className="flex flex-col items-center space-y-3">
            <Scale className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-display font-extrabold text-stone-950 tracking-tight">Terms of Publishing Services</h1>
            <p className="text-xs text-stone-500 uppercase tracking-widest font-mono">Publishing guidelines and ethical authorship directives.</p>
          </div>
        )}
      </div>

      {/* Page content */}
      <div className="prose prose-stone max-w-none text-sm leading-relaxed space-y-6">
        
        {pageType === 'about' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <p className="text-base text-stone-700 leading-relaxed font-serif italic text-center">
              "We believe that writing code is a form of literature. Every file is a canvas; every variable naming, a deliberate word; and every systems choice, a structure of expression."
            </p>

            <h2 className="text-xl font-display font-bold text-stone-950 pt-4">Who We Are</h2>
            <p>
              Founded in 2026, this editorial platform is dedicated to deep-dive technology insights, computer architecture breakdowns, web craftsmanship tutorials, and explorations into the future of Gemini Artificial Intelligence and cloud distributed database setups.
            </p>

            <h2 className="text-xl font-display font-bold text-stone-950 pt-4">The Platform Architecture</h2>
            <p>
              This environment runs on a full-stack runtime utilizing **Vite**, **TypeScript**, and **Express**, paired with a **Google Firestore** cloud storage database for near-instant synchronization, user auth pipelines, and responsive notifications.
            </p>

            <div className="bg-stone-50 border border-stone-150 p-6 rounded-2xl space-y-2 mt-8">
              <span className="text-[10px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Core Design Philosophy</span>
              <p className="text-xs text-stone-600 font-sans leading-relaxed">
                Our application implements strict Swiss-style minimalism, generous grid layouts, light paper visual cues, and custom dark modes that reduce cognitive noise so authors and developers can focus on reading and composing masterpieces.
              </p>
            </div>
          </div>
        )}

        {pageType === 'contact' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            {/* Contact details */}
            <div className="space-y-6 pt-2">
              <h2 className="text-xl font-display font-bold text-stone-950">Reach Out Direct</h2>
              <p className="text-xs text-stone-600 leading-relaxed">
                Have a draft suggestion or want to publish on our platform? Our editorial staff responses usually arrive within 24 business hours. Let us build a premium experience together.
              </p>

              <div className="space-y-4 pt-4 text-xs">
                <div className="flex items-center gap-3 text-stone-600">
                  <Mail className="w-4 h-4 text-indigo-650" />
                  <span>staff@editorial-studio.run</span>
                </div>
                <div className="flex items-center gap-3 text-stone-600">
                  <MapPin className="w-4 h-4 text-indigo-650" />
                  <span>Google AI Studio Build Labs, Cloud Ingress Terminal 3000</span>
                </div>
              </div>

              <div className="bg-indigo-50/40 border border-indigo-100 p-5 rounded-2xl space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-indigo-700 uppercase tracking-widest block">Open Source Submissions</span>
                <p className="text-[11px] text-indigo-900">All submissions are reviewed by high-contrast checkers to ensure absolute type-safety compliance.</p>
              </div>
            </div>

            {/* Interactive feedback form */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
              {sentSuccess ? (
                <div className="text-center py-10 space-y-4 animate-scale-up">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                  <h3 className="text-lg font-bold text-stone-900">Manifesto Received</h3>
                  <p className="text-xs text-stone-500">Your communication log has been synchronized successfully. Thank you for connecting.</p>
                  <button 
                    onClick={() => setSentSuccess(false)}
                    className="px-4 py-2 border border-stone-200 text-stone-700 text-xs font-semibold rounded-xl hover:border-stone-400 transition-all cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="w-full px-3.5 py-2.5 bg-stone-50/50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700">Subject Topic</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Pitches, Support, Security flags..."
                      className="w-full px-3.5 py-2.5 bg-stone-50/50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-700">Detailed Message</label>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Express your suggestions or editorial pitch outlines in detail..."
                      className="w-full px-3.5 py-2.5 bg-stone-50/50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 bg-stone-950 hover:bg-stone-850 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all disabled:bg-stone-300"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Sending Log...' : 'Transmit Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {pageType === 'privacy' && (
          <div className="space-y-6 max-w-3xl mx-auto text-stone-700">
            <p className="text-xs text-stone-400 font-mono">Effective: July 4, 2026</p>
            
            <p>
              Your privacy is of foundational importance to us. This Data Integrity Policy outlines what information is processed in this application context to ensure smooth reading and blogging interactions.
            </p>

            <h3 className="text-base font-bold text-stone-950 pt-2">1. Collected User Credentials</h3>
            <p>
              When subscribing or completing registration, Firebase Authentication securely handles credential validation. The application only accesses standard identifier fields (UID, Display pen name, Profile cover avatar) to verify author permissions.
            </p>

            <h3 className="text-base font-bold text-stone-950 pt-2">2. Article & Bookmark Structures</h3>
            <p>
              Custom documents compiled inside the workspace (such as drafts, comments, and post likes) are stored permanently within Google Firestore database models. These structures can be updated or requested for erasure by the user at any point inside the settings workspace.
            </p>

            <h3 className="text-base font-bold text-stone-950 pt-2">3. Gemini AI Analysis Privacy</h3>
            <p>
              When utilizing AI-assisted features (e.g., tone generation, grammar checking, comment summaries), drafts are processed server-side with zero storage exposure. No public API keys or credentials are leaked client-side.
            </p>
          </div>
        )}

        {pageType === 'terms' && (
          <div className="space-y-6 max-w-3xl mx-auto text-stone-700">
            <p className="text-xs text-stone-400 font-mono">Last updated: July 4, 2026</p>

            <p>
              By accessing, writing, or subscribing to our editorial platform, you agree to abide by these simple authorship guidelines.
            </p>

            <h3 className="text-base font-bold text-stone-950 pt-2">1. Authorship Ethical Conduct</h3>
            <p>
              You maintain ownership of your intellectual creations. However, any entry published containing plagiarized materials, malicious computer instructions, or offensive comments is subject to immediate erasure by platform supervisors.
            </p>

            <h3 className="text-base font-bold text-stone-950 pt-2">2. Respectful Discussion Spaces</h3>
            <p>
              Comments are curated to ensure constructive feedback loops. Users are encouraged to utilize the "Flag" triggers on replies violating ethical terms.
            </p>

            <h3 className="text-base font-bold text-stone-950 pt-2">3. Account Safekeeping</h3>
            <p>
              You are responsible for the confidentiality of your authenticated passwords. The development team is not liable for data structures updated through unauthorized sessions.
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
