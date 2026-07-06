/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Mail, Check, Copy, Edit2, Send, Eye, Code, FileText, CheckCircle2 } from 'lucide-react';
import { showToast } from './NotificationCenter';

type EmailType = 'welcome' | 'reset' | 'verify' | 'newsletter';

interface EmailTemplatesViewProps {
  userEmail?: string;
  userName?: string;
}

export default function EmailTemplatesView({ userEmail, userName }: EmailTemplatesViewProps) {
  const [activeTemplate, setActiveTemplate] = useState<EmailType>('welcome');
  const [recipientName, setRecipientName] = useState(userName || 'Valued Creator');
  const [recipientEmail, setRecipientEmail] = useState(userEmail || 'creator@editorial.com');
  const [customSubject, setCustomSubject] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile' | 'code'>('desktop');
  const [isSending, setIsSending] = useState(false);

  // Generate subjects based on template type
  const defaultSubjects: Record<EmailType, string> = {
    welcome: 'Welcome to Editorial — Distraction-free writing initialized.',
    reset: 'Password reset request for your Editorial Journal account',
    verify: 'Verify your email address to begin publishing on Editorial',
    newsletter: 'Weekly Insights: The Art of Typography, Modular Systems & Architecture'
  };

  const subject = customSubject || defaultSubjects[activeTemplate];

  // Raw HTML Email Templates
  const emailTemplates = useMemo(() => {
    return {
      welcome: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Welcome to Editorial</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fcfbf9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #fcfbf9; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border: 1px border-color: #eae8e5; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
          <!-- Header Banner -->
          <tr>
            <td style="background-color: #4f46e5; padding: 40px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">Editorial</h1>
              <p style="color: #c7d2fe; margin: 8px 0 0 0; font-size: 13px; font-family: monospace; letter-spacing: 1px; text-transform: uppercase;">distraction-free publishing</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding: 40px 50px;">
              <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 24px; color: #1c1917; font-weight: 700;">Welcome, ${recipientName},</p>
              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 24px; color: #44403c;">
                We are absolutely thrilled to welcome you to the Editorial community. We built this space for thinkers, architects, writers, and designers who believe that publishing should be as elegant and focused as the thoughts themselves.
              </p>
              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 24px; color: #44403c;">
                Your account under <strong>${recipientEmail}</strong> is now active. Here are three quick things you can do to kickstart your journey:
              </p>
              <!-- Numbered points -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                <tr>
                  <td width="30" valign="top" style="font-weight: bold; color: #4f46e5; font-size: 16px;">1.</td>
                  <td style="font-size: 13px; color: #44403c; padding-bottom: 15px;">
                    <strong>Initialize your Profile:</strong> Head to Settings, append your avatar, add a bio, and link your Twitter/GitHub handles.
                  </td>
                </tr>
                <tr>
                  <td width="30" valign="top" style="font-weight: bold; color: #4f46e5; font-size: 16px;">2.</td>
                  <td style="font-size: 13px; color: #44403c; padding-bottom: 15px;">
                    <strong>Compose a Publication:</strong> Use our markdown-enabled Rich Text editor with AI assistance to organize your ideas effortlessly.
                  </td>
                </tr>
                <tr>
                  <td width="30" valign="top" style="font-weight: bold; color: #4f46e5; font-size: 16px;">3.</td>
                  <td style="font-size: 13px; color: #44403c;">
                    <strong>Engage & Follow:</strong> Follow other publishers and leave thoughtful comments to participate in the intellectual discussion feed.
                  </td>
                </tr>
              </table>
              <!-- CTA Button -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <a href="https://ais-pre-4rcccs6dvfzt3q6spojcun-180987474170.asia-southeast1.run.app" style="background-color: #4f46e5; color: #ffffff; padding: 14px 28px; font-size: 13px; font-weight: bold; text-decoration: none; border-radius: 8px; display: inline-block;">Go to your Dashboard</a>
                  </td>
                </tr>
              </table>
              <p style="margin: 0; font-size: 13px; line-height: 22px; color: #78716c;">
                Sincerely,<br>
                <strong>The Editorial Engineering Team</strong>
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #f5f4f0; padding: 24px; text-align: center; border-top: 1px solid #eae8e5; font-size: 11px; color: #a8a29e; font-family: monospace;">
              &copy; 2026 Editorial, Inc. &bull; Silicon Valley &bull; Distributed systems
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
      reset: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Password Reset Request</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fcfbf9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #fcfbf9; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border: 1px solid #eae8e5; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
          <tr>
            <td style="background-color: #1c1917; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">Editorial Security</h1>
            </td>
          </tr>
          <tr>
            <td style="padding: 40px 50px;">
              <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 24px; color: #1c1917; font-weight: 700;">Hello ${recipientName},</p>
              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 24px; color: #44403c;">
                We received a request to reset the password for your Editorial account associated with <strong>${recipientEmail}</strong>. 
              </p>
              <p style="margin: 0 0 30px 0; font-size: 14px; line-height: 24px; color: #44403c;">
                To define a new password, click the button below. This recovery link is only active for the next <strong>30 minutes</strong>.
              </p>
              <!-- CTA Button -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <a href="#" style="background-color: #1c1917; color: #ffffff; padding: 14px 28px; font-size: 13px; font-weight: bold; text-decoration: none; border-radius: 8px; display: inline-block; border: 1px solid #292524;">Reset My Account Password</a>
                  </td>
                </tr>
              </table>
              <p style="margin: 0 0 20px 0; font-size: 12px; line-height: 20px; color: #78716c;">
                If you did not request this reset, you can safely ignore this email. Your current credentials will remain active, and your publications are completely secure.
              </p>
              <p style="margin: 0; font-size: 13px; line-height: 22px; color: #78716c;">
                Security Office,<br>
                <strong>Editorial IAM Sentinel</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f5f4f0; padding: 24px; text-align: center; border-top: 1px solid #eae8e5; font-size: 11px; color: #a8a29e; font-family: monospace;">
              Requested from IP: 198.51.100.42 &bull; SSL/TLS Active &bull; MFA enabled
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
      verify: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Verify Your Email</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fcfbf9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #fcfbf9; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border: 1px solid #eae8e5; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
          <tr>
            <td style="background-color: #4f46e5; padding: 30px; text-align: center;">
              <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">Verification Portal</h1>
            </td>
          </tr>
          <tr>
            <td style="padding: 40px 50px;">
              <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 24px; color: #1c1917; font-weight: 700;">Greetings,</p>
              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 24px; color: #44403c;">
                Thank you for registering on the Editorial Platform. To prevent unauthorized account creation, we must confirm that you have active ownership over the inbox of <strong>${recipientEmail}</strong>.
              </p>
              <!-- Verification Code Panel -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 30px 0;">
                <tr>
                  <td align="center" style="background-color: #f5f4f0; padding: 20px; border-radius: 12px; border: 1px dashed #eae8e5;">
                    <span style="font-size: 11px; color: #78716c; font-family: monospace; display: block; margin-bottom: 5px;">Your 6-Digit Code:</span>
                    <strong style="font-size: 32px; font-family: monospace; color: #4f46e5; letter-spacing: 6px;">894312</strong>
                  </td>
                </tr>
              </table>
              <p style="margin: 0 0 30px 0; font-size: 14px; line-height: 24px; color: #44403c;">
                Alternatively, you can verify your address directly by clicking the confirmation trigger below:
              </p>
              <!-- CTA Button -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <a href="#" style="background-color: #4f46e5; color: #ffffff; padding: 14px 28px; font-size: 13px; font-weight: bold; text-decoration: none; border-radius: 8px; display: inline-block;">Confirm Email Address</a>
                  </td>
                </tr>
              </table>
              <p style="margin: 0; font-size: 13px; line-height: 22px; color: #78716c;">
                Best regards,<br>
                <strong>Editorial Identity Management</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #f5f4f0; padding: 24px; text-align: center; border-top: 1px solid #eae8e5; font-size: 11px; color: #a8a29e; font-family: monospace;">
              Editorial Core Network Security &bull; Verification reference code: v-894
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
      newsletter: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Editorial Weekly Insights</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fcfbf9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #fcfbf9; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border: 1px solid #eae8e5; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
          <!-- Digest Header -->
          <tr>
            <td style="background-color: #4f46e5; padding: 30px 40px; text-align: left; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.5px;">Editorial Insights</h1>
                <span style="color: #c7d2fe; font-size: 11px; font-family: monospace;">WEEKLY INTELLIGENCE RECAP</span>
              </div>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding: 40px 40px;">
              <p style="margin: 0 0 15px 0; font-size: 14px; line-height: 22px; color: #78716c; font-family: monospace;">JULY 2026 &bull; VOLUME 18</p>
              <h2 style="margin: 0 0 20px 0; font-size: 22px; font-weight: 850; letter-spacing: -0.5px; color: #1c1917; line-height: 28px;">
                The Pursuit of Craft: Scaling Systems and Design Typography
              </h2>
              <p style="margin: 0 0 25px 0; font-size: 14px; line-height: 24px; color: #44403c;">
                Hello ${recipientName}, this week our publishing community explored advanced, production-grade optimization methodologies. We've curated three outstanding articles focusing on system simplicity, font rendering budgets, and secure Firestore modeling.
              </p>

              <!-- Curated Articles List -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px; border-top: 1px solid #eae8e5;">
                <!-- Article 1 -->
                <tr>
                  <td style="padding: 20px 0; border-bottom: 1px solid #eae8e5;">
                    <span style="font-size: 10px; font-family: monospace; color: #4f46e5; font-weight: bold; text-transform: uppercase; display: block; margin-bottom: 5px;">SOFTWARE ARCHITECTURE</span>
                    <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 750; color: #1c1917;">1. Designing The Anti-AI-Slop Interface</h3>
                    <p style="margin: 0 0 10px 0; font-size: 13px; line-height: 20px; color: #57534e;">
                      Why humble layout structures, purposeful typographic pairings, and visual boundaries outperform decorated dashboards in the long run.
                    </p>
                    <a href="#" style="font-size: 12px; font-weight: bold; color: #4f46e5; text-decoration: none;">Read Publication &rarr;</a>
                  </td>
                </tr>
                <!-- Article 2 -->
                <tr>
                  <td style="padding: 20px 0; border-bottom: 1px solid #eae8e5;">
                    <span style="font-size: 10px; font-family: monospace; color: #10b981; font-weight: bold; text-transform: uppercase; display: block; margin-bottom: 5px;">SECURITY & CLOUD</span>
                    <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 750; color: #1c1917;">2. Hardening Firestore Environments</h3>
                    <p style="margin: 0 0 10px 0; font-size: 13px; line-height: 20px; color: #57534e;">
                      A full breakdown of cell-level data validations, resource diff checks, and administrative security configurations in production database networks.
                    </p>
                    <a href="#" style="font-size: 12px; font-weight: bold; color: #4f46e5; text-decoration: none;">Read Publication &rarr;</a>
                  </td>
                </tr>
                <!-- Article 3 -->
                <tr>
                  <td style="padding: 20px 0;">
                    <span style="font-size: 10px; font-family: monospace; color: #f59e0b; font-weight: bold; text-transform: uppercase; display: block; margin-bottom: 5px;">DESIGN SYSTEMS</span>
                    <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 750; color: #1c1917;">3. Fluid Typographic Scaling Constraints</h3>
                    <p style="margin: 0 0 10px 0; font-size: 13px; line-height: 20px; color: #57534e;">
                      Implementing responsive viewports, touch-target safety guidelines, and space-grotesk tracking ratios for ultra-wide desktop layouts.
                    </p>
                    <a href="#" style="font-size: 12px; font-weight: bold; color: #4f46e5; text-decoration: none;">Read Publication &rarr;</a>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                <tr>
                  <td align="center">
                    <a href="#" style="background-color: #4f46e5; color: #ffffff; padding: 14px 28px; font-size: 13px; font-weight: bold; text-decoration: none; border-radius: 8px; display: inline-block;">Explore the Full Feed</a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 12px; color: #78716c; text-align: center; line-height: 18px;">
                You are receiving this because you subscribed to Editorial Insights.<br>
                <a href="#" style="color: #78716c; text-decoration: underline;">Unsubscribe</a> &bull; <a href="#" style="color: #78716c; text-decoration: underline;">Manage Preferences</a>
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #f5f4f0; padding: 24px; text-align: center; border-top: 1px solid #eae8e5; font-size: 11px; color: #a8a29e; font-family: monospace;">
              Sent to ${recipientEmail} &bull; Powered by Editorial Mailer daemon
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
    };
  }, [recipientName, recipientEmail]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(emailTemplates[activeTemplate]);
    setIsCopied(true);
    showToast("Template Copied", "The HTML source code has been written to your clipboard.", "welcome");
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSendTest = () => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      showToast("Mock Email Sent", `Successfully dispatched "${subject}" to ${recipientEmail}.`, "welcome");
    }, 1500);
  };

  return (
    <div id="email-templates-workspace" className="space-y-8 animate-fade-in">
      
      {/* Selection Tabs & Configuration Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left config card */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest block">Enterprise Communications</span>
            <h3 className="text-base font-bold text-stone-950 dark:text-stone-50">Email Template Manager</h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">Configure client notification builders and copy production ready, highly tested responsive HTML mailer codes.</p>
          </div>

          {/* Template select options */}
          <div className="space-y-2">
            <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Choose Notification Action:</span>
            
            {(['welcome', 'reset', 'verify', 'newsletter'] as const).map((type) => (
              <button
                key={type}
                onClick={() => {
                  setActiveTemplate(type);
                  setCustomSubject('');
                }}
                className={`w-full p-3 rounded-xl border text-xs font-semibold tracking-tight transition-all text-left flex items-center justify-between cursor-pointer ${
                  activeTemplate === type
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold dark:bg-indigo-950/20 dark:border-indigo-900 dark:text-indigo-400'
                    : 'bg-stone-50/50 hover:bg-stone-50 border-stone-150 text-stone-700 hover:text-stone-900 dark:bg-stone-950/50 dark:border-stone-850 dark:text-stone-400'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 shrink-0 text-stone-400 group-active:text-indigo-600" />
                  <span className="capitalize">{type === 'reset' ? 'Password Reset' : type === 'verify' ? 'Email Verification' : type === 'welcome' ? 'Welcome Email' : 'Weekly Digest'}</span>
                </div>
                <span className="text-[9px] font-mono text-stone-400 dark:text-stone-500 uppercase">Mailer</span>
              </button>
            ))}
          </div>

          {/* Form injection variables */}
          <div className="space-y-4 border-t border-stone-150 dark:border-stone-850 pt-5 text-xs">
            <span className="text-[9px] font-mono font-bold text-stone-400 uppercase tracking-widest block">Dynamic Variables Injection:</span>
            
            <div className="space-y-1.5">
              <label className="font-bold text-stone-700 dark:text-stone-300">Recipient Name</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 rounded-xl outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100"
                placeholder="Enter display name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-stone-700 dark:text-stone-300">Recipient Email Address</label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 rounded-xl outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100 font-mono"
                placeholder="Enter user email"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-stone-700 dark:text-stone-300">Custom Subject Line</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setCustomSubject(e.target.value)}
                className="w-full px-3.5 py-2 border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 rounded-xl outline-none focus:border-indigo-500 text-stone-900 dark:text-stone-100"
                placeholder="Subject override"
              />
            </div>
          </div>
        </div>

        {/* Right Preview Panel */}
        <div className="lg:col-span-2 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-150 dark:border-stone-850 pb-4">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono text-stone-400">Subject: {subject}</span>
              <h3 className="text-sm font-bold text-stone-950 dark:text-stone-50">Responsive Layout Sandbox</h3>
            </div>

            {/* Preview controls */}
            <div className="flex bg-stone-100 dark:bg-stone-950 p-1 rounded-xl text-[10px] font-bold">
              <button
                onClick={() => setPreviewMode('desktop')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                  previewMode === 'desktop' ? 'bg-white dark:bg-stone-900 text-indigo-600 dark:text-indigo-400' : 'text-stone-500'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                onClick={() => setPreviewMode('mobile')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                  previewMode === 'mobile' ? 'bg-white dark:bg-stone-900 text-indigo-600 dark:text-indigo-400' : 'text-stone-500'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
              <button
                onClick={() => setPreviewMode('code')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                  previewMode === 'code' ? 'bg-white dark:bg-stone-900 text-indigo-600 dark:text-indigo-400' : 'text-stone-500'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span>HTML Source</span>
              </button>
            </div>
          </div>

          {/* Active Preview Stage */}
          <div className="flex-1 bg-stone-50 dark:bg-stone-950 rounded-xl p-4 min-h-[420px] max-h-[500px] overflow-auto border border-stone-150 dark:border-stone-850 relative">
            {previewMode === 'desktop' && (
              <div className="w-full scale-95 origin-top transition-transform">
                <div dangerouslySetInnerHTML={{ __html: emailTemplates[activeTemplate] }} />
              </div>
            )}

            {previewMode === 'mobile' && (
              <div className="max-w-[360px] mx-auto bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-850 rounded-3xl overflow-hidden shadow-lg shadow-stone-150 dark:shadow-none min-h-[420px] relative">
                <div className="h-6 w-full bg-stone-100 dark:bg-stone-950 flex items-center justify-center border-b border-stone-150 dark:border-stone-850">
                  <div className="w-16 h-4 bg-stone-200 dark:bg-stone-800 rounded-full" />
                </div>
                <iframe
                  title="Mobile Email Preview"
                  srcDoc={emailTemplates[activeTemplate]}
                  className="w-full h-[400px] border-none"
                />
              </div>
            )}

            {previewMode === 'code' && (
              <pre className="text-[10px] font-mono text-stone-700 dark:text-stone-300 overflow-auto whitespace-pre-wrap p-2 select-all selection:bg-indigo-100">
                {emailTemplates[activeTemplate]}
              </pre>
            )}
          </div>

          {/* Action Row */}
          <div className="flex gap-4 border-t border-stone-150 dark:border-stone-850 pt-4 text-xs">
            <button
              onClick={handleCopyCode}
              className="flex-1 px-4 py-3 bg-indigo-650 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all"
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>HTML Source Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Renderable HTML Source Code</span>
                </>
              )}
            </button>

            <button
              onClick={handleSendTest}
              disabled={isSending}
              className="px-5 py-3 border border-stone-250 dark:border-stone-750 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 font-bold rounded-xl flex items-center gap-2 hover:border-stone-400 cursor-pointer"
            >
              {isSending ? (
                <>
                  <Send className="w-3.5 h-3.5 animate-spin" />
                  <span>Dispatching...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 text-stone-400" />
                  <span>Send Test Email</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
