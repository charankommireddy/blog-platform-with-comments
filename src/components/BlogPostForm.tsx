/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Loader2, Save, Send, Eye, Edit2, ArrowLeft, Image, 
  Bold, Italic, Heading, Quote, Code, List, Link, Check, AlertCircle, HelpCircle
} from 'lucide-react';
import { BlogPost } from '../types';

interface BlogPostFormProps {
  post: BlogPost | null;
  onCancel: () => void;
  onSave: (postData: Partial<BlogPost>, status: 'draft' | 'published') => Promise<void>;
}

// Curated high-resolution Unsplash covers for different categories
const COVER_PRESETS = [
  { name: 'Technology', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80' },
  { name: 'AI & Engineering', url: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Design / Creative', url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Productivity', url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Cyber Security', url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&auto=format&fit=crop&q=80' },
  { name: 'Cloud & DevOps', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80' }
];

export default function BlogPostForm({ post, onCancel, onSave }: BlogPostFormProps) {
  // Post States
  const [title, setTitle] = useState(post?.title || '');
  const [content, setContent] = useState(post?.content || '');
  const [excerpt, setExcerpt] = useState(post?.excerpt || '');
  const [category, setCategory] = useState(post?.category || 'Technology');
  const [tagsInput, setTagsInput] = useState('');
  const [tags, setTags] = useState<string[]>(post?.tags || []);
  const [imageUrl, setImageUrl] = useState(post?.imageUrl || COVER_PRESETS[0].url);

  // Editor UI states
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview' | 'split'>('edit');
  const [autoSaveMsg, setAutoSaveMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Gemini AI tools
  const [aiWorking, setAiWorking] = useState(false);
  const [aiTone, setAiTone] = useState<'Professional' | 'Conversational' | 'Academic'>('Conversational');
  const [aiError, setAiError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-Save Draft logic (localStorage fallback)
  useEffect(() => {
    if (!post) {
      const savedDraft = localStorage.getItem('editorial_draft_autosave');
      if (savedDraft) {
        try {
          const parsed = JSON.parse(savedDraft);
          setTitle(parsed.title || '');
          setContent(parsed.content || '');
          setExcerpt(parsed.excerpt || '');
          setCategory(parsed.category || 'Technology');
          setTags(parsed.tags || []);
          setImageUrl(parsed.imageUrl || COVER_PRESETS[0].url);
          setAutoSaveMsg('Loaded your last unsaved local draft backup');
        } catch (e) {
          console.error('Failed to parse saved draft from localStorage');
        }
      }
    }
  }, [post]);

  useEffect(() => {
    if (post) return; // don't auto-save edits of published posts in localStorage directly without prompt
    const timer = setTimeout(() => {
      const draftObj = { title, content, excerpt, category, tags, imageUrl };
      localStorage.setItem('editorial_draft_autosave', JSON.stringify(draftObj));
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setAutoSaveMsg(`Auto-saved backup locally at ${timeStr}`);
    }, 2500);

    return () => clearTimeout(timer);
  }, [title, content, excerpt, category, tags, imageUrl, post]);

  // Word & Read Time calculation
  const wordCount = content.trim() === '' ? 0 : content.trim().split(/\s+/).length;
  const readTime = Math.max(1, Math.ceil(wordCount / 220)); // average 220 words per min

  // Insert markdown tag helper at cursor position
  const insertMarkdown = (syntaxType: 'bold' | 'italic' | 'h2' | 'h3' | 'quote' | 'code' | 'list' | 'link' | 'image') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);

    let replacement = '';
    switch (syntaxType) {
      case 'bold':
        replacement = `**${selected || 'bold text'}**`;
        break;
      case 'italic':
        replacement = `*${selected || 'italicized text'}*`;
        break;
      case 'h2':
        replacement = `\n## ${selected || 'Subheading'}\n`;
        break;
      case 'h3':
        replacement = `\n### ${selected || 'Minor Heading'}\n`;
        break;
      case 'quote':
        replacement = `\n> ${selected || 'Insightful quote block'}\n`;
        break;
      case 'code':
        replacement = `\`\`\`javascript\n${selected || '// Insert code here'}\n\`\`\``;
        break;
      case 'list':
        replacement = `\n- ${selected || 'Item 1'}\n- Item 2`;
        break;
      case 'link':
        replacement = `[${selected || 'Display Text'}](https://example.com)`;
        break;
      case 'image':
        replacement = `![Alternative Description](${imageUrl || 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800'})`;
        break;
    }

    const newContent = text.substring(0, start) + replacement + text.substring(end);
    setContent(newContent);
    textarea.focus();
    // Re-adjust selection cursor
    setTimeout(() => {
      textarea.setSelectionRange(start + replacement.length, start + replacement.length);
    }, 50);
  };

  // Add tag
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const cleaned = tagsInput.trim().toLowerCase().replace(/#/g, '');
      if (cleaned && !tags.includes(cleaned)) {
        setTags([...tags, cleaned]);
      }
      setTagsInput('');
    }
  };

  const removeTag = (idx: number) => {
    setTags(tags.filter((_, i) => i !== idx));
  };

  // Form Submission
  const handleSubmit = async (statusType: 'draft' | 'published') => {
    setFormError(null);
    if (!title.trim()) {
      setFormError('Please enter a descriptive headline');
      return;
    }
    if (content.length < 50) {
      setFormError('Blog content is too short. Please compose at least 50 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: Partial<BlogPost> = {
        title: title.trim(),
        content,
        excerpt: excerpt.trim() || (content.length > 150 ? content.substring(0, 147) + '...' : content),
        category,
        tags,
        imageUrl,
        readTime
      };

      await onSave(payload, statusType);
      // Clean up localStorage backup
      if (!post) {
        localStorage.removeItem('editorial_draft_autosave');
      }
    } catch (err: any) {
      console.error(err);
      setFormError(err.message || 'Error occurred while saving blog post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // AI Prompting Suite
  const runAiDraftImprover = async (tool: 'improve' | 'tone' | 'excerpt') => {
    setAiWorking(true);
    setAiError(null);
    try {
      let prompt = '';
      if (tool === 'improve') {
        prompt = `You are an expert editorial editor. Improve the readability, flow, and grammatical accuracy of the following text while retaining its exact message and core meaning. Content to edit:\n\n${content}`;
      } else if (tool === 'tone') {
        prompt = `You are a professional blog writer. Rewrite the following text to have a strictly ${aiTone} tone of voice. Ensure it remains highly engaging, clear, and perfectly styled. Text:\n\n${content}`;
      } else if (tool === 'excerpt') {
        prompt = `Generate a single compelling, high-quality, 2-sentence marketing teaser or excerpt summarize of the following article. Do NOT wrap it in quotes. Text:\n\nTitle: ${title}\nContent: ${content}`;
      }

      const response = await fetch('/api/ai/improve-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, focus: tool === 'excerpt' ? 'shorten' : 'improve', customPrompt: prompt })
      });

      if (!response.ok) throw new Error('Gemini API response failed');
      const resData = await response.json();
      if (resData.error) throw new Error(resData.error);

      if (tool === 'excerpt') {
        setExcerpt(resData.improvedContent);
        setAutoSaveMsg('AI generated teaser excerpt inserted successfully!');
      } else {
        setContent(resData.improvedContent);
        setAutoSaveMsg(`AI tone adjustment completed successfully! (${aiTone})`);
      }
    } catch (err: any) {
      console.error('Gemini integration error:', err);
      setAiError(err.message || 'Failed to connect to the server-side Gemini AI model. Please verify your credentials.');
    } finally {
      setAiWorking(false);
    }
  };

  return (
    <div id="draft-composing-room" className="max-w-6xl mx-auto px-6 py-10 space-y-8 animate-fade-in">
      
      {/* Top Banner Control */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-stone-200/60">
        <div className="space-y-1">
          <button 
            onClick={onCancel}
            className="flex items-center gap-2 text-stone-500 hover:text-stone-900 text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel Editor</span>
          </button>
          <h2 className="text-3xl font-display font-extrabold text-stone-950 tracking-tight">
            {post ? 'Edit Blog Publication' : 'Create New Masterpiece'}
          </h2>
        </div>

        {/* Save/Publish Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Status badge */}
          {autoSaveMsg && (
            <span className="text-[10px] text-emerald-600 font-mono flex items-center gap-1 bg-emerald-50 px-2.5 py-1 border border-emerald-100 rounded-lg animate-fade-in">
              <Check className="w-3 h-3" />
              {autoSaveMsg}
            </span>
          )}

          <button
            id="editor-save-draft-btn"
            onClick={() => handleSubmit('draft')}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-4 py-2 border border-stone-200 hover:border-stone-400 text-stone-700 hover:text-stone-950 font-semibold text-xs rounded-xl bg-white transition-all cursor-pointer disabled:bg-stone-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>

          <button
            id="editor-publish-btn"
            onClick={() => handleSubmit('published')}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-md shadow-indigo-100 dark:shadow-none hover:shadow-lg transition-all cursor-pointer disabled:bg-stone-400"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish Entry</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className="p-4 bg-red-50 border border-red-150 text-red-900 text-xs rounded-2xl flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Main Editor Canvas */}
        <div className="lg:col-span-3 space-y-6">
          {/* Title Input */}
          <input
            id="editor-title-input"
            type="text"
            placeholder="An elegant headline starting with impact..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-3xl font-display font-extrabold text-stone-950 placeholder-stone-300 border-none bg-transparent focus:outline-none focus:ring-0 tracking-tight leading-snug"
          />

          {/* Editor Format Mode Options */}
          <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                onClick={() => insertMarkdown('bold')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 hover:text-stone-950"
                title="Bold"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertMarkdown('italic')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 hover:text-stone-950"
                title="Italic"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertMarkdown('h2')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-500 hover:text-stone-950 text-xs font-bold"
                title="Subheading"
              >
                H2
              </button>
              <button
                onClick={() => insertMarkdown('h3')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-500 hover:text-stone-950 text-xs font-bold"
                title="Minor Heading"
              >
                H3
              </button>
              <button
                onClick={() => insertMarkdown('quote')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 hover:text-stone-950"
                title="Blockquote"
              >
                <Quote className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertMarkdown('code')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 hover:text-stone-950"
                title="Code block"
              >
                <Code className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertMarkdown('list')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 hover:text-stone-950"
                title="Bullet list"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => insertMarkdown('link')}
                className="p-2 hover:bg-stone-100 rounded-lg text-stone-600 hover:text-stone-950"
                title="Insert link"
              >
                <Link className="w-4 h-4" />
              </button>
            </div>

            {/* Split View Tabs */}
            <div className="flex bg-stone-100 p-1 rounded-xl">
              <button
                onClick={() => setPreviewMode('edit')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-all ${
                  previewMode === 'edit' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Write</span>
              </button>
              <button
                onClick={() => setPreviewMode('preview')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-all ${
                  previewMode === 'preview' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Live Preview</span>
              </button>
              <button
                onClick={() => setPreviewMode('split')}
                className={`hidden md:flex px-3 py-1 text-xs font-semibold rounded-lg items-center gap-1 cursor-pointer transition-all ${
                  previewMode === 'split' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <span>Split Pane</span>
              </button>
            </div>
          </div>

          {/* Interactive Workspace Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[500px]">
            {/* Editing Pane */}
            {(previewMode === 'edit' || previewMode === 'split') && (
              <div className={`flex flex-col h-full border border-stone-200 rounded-2xl bg-white p-4 shadow-sm focus-within:border-indigo-400 transition-all ${
                previewMode === 'split' ? 'col-span-1' : 'col-span-2'
              }`}>
                <textarea
                  ref={textareaRef}
                  id="editor-body-textarea"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Begin writing your narrative. Use standard Markdown formats... e.g. **bold**, *italics*, # headers."
                  className="w-full flex-grow border-none focus:outline-none focus:ring-0 resize-none font-sans text-stone-800 text-sm leading-relaxed"
                />
                <div className="flex items-center justify-between border-t border-stone-100 pt-2.5 text-[11px] text-stone-400 font-mono">
                  <span>{wordCount} words</span>
                  <span>{readTime} min read</span>
                </div>
              </div>
            )}

            {/* Preview Pane */}
            {(previewMode === 'preview' || previewMode === 'split') && (
              <div className={`h-full border border-stone-150 rounded-2xl bg-[#fdfdfc] p-6 overflow-y-auto shadow-sm prose prose-stone max-w-none ${
                previewMode === 'split' ? 'col-span-1' : 'col-span-2'
              }`}>
                {content ? (
                  <div className="font-sans text-stone-800 leading-relaxed space-y-4 text-sm whitespace-pre-wrap">
                    <h1 className="text-2xl font-display font-extrabold text-stone-950 border-b border-stone-100 pb-2 mb-4">
                      {title || 'Untitled Publication'}
                    </h1>
                    {content}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center py-20">
                    <HelpCircle className="w-8 h-8 text-stone-300 mb-2" />
                    <p className="text-xs text-stone-400 font-sans">
                      Start typing in the writing pane to generate a live, real-time formatted preview.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Controls (Categories, Tags, Covers, AI suite) */}
        <div className="space-y-6">
          
          {/* Cover Image Settings */}
          <div className="bg-white border border-stone-200 rounded-2xl p-4.5 space-y-4 shadow-sm">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">Cover Image</span>
            
            {/* Live Preview of image */}
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-stone-50 border border-stone-100 relative group">
              <img 
                src={imageUrl} 
                alt="Post Cover Preview" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Image className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* Custom URL Input */}
            <input
              type="text"
              placeholder="Paste custom cover URL..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-3 py-1.5 border border-stone-200 rounded-lg text-xs focus:outline-none focus:border-indigo-500"
            />

            {/* Preset Covers Carousel */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-semibold text-stone-400 block">Preset Presets:</span>
              <div className="grid grid-cols-3 gap-1.5">
                {COVER_PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setImageUrl(p.url)}
                    className={`h-11 rounded-lg overflow-hidden border-2 relative transition-all ${
                      imageUrl === p.url ? 'border-indigo-600 scale-95' : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                    title={p.name}
                  >
                    <img src={p.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Categories Selector */}
          <div className="bg-white border border-stone-200 rounded-2xl p-4.5 space-y-3.5 shadow-sm">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">Category</span>
            <select
              id="editor-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 hover:border-stone-400 text-stone-800 text-xs font-semibold rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            >
              <option value="Technology">Technology</option>
              <option value="AI">AI</option>
              <option value="Programming">Programming</option>
              <option value="Web Development">Web Development</option>
              <option value="Cyber Security">Cyber Security</option>
              <option value="Cloud">Cloud</option>
              <option value="Career">Career</option>
              <option value="Education">Education</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Excerpt / Teaser Input */}
          <div className="bg-white border border-stone-200 rounded-2xl p-4.5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">Teaser/Excerpt</span>
              <button
                onClick={() => runAiDraftImprover('excerpt')}
                disabled={aiWorking}
                className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI Gen</span>
              </button>
            </div>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A brief, elegant teaser quote shown in feeds..."
              className="w-full h-20 px-3 py-2 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 font-sans resize-none text-stone-700 leading-relaxed"
            />
          </div>

          {/* Tags Control */}
          <div className="bg-white border border-stone-200 rounded-2xl p-4.5 space-y-3 shadow-sm">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest block">Tags (Hashtags)</span>
            <input
              type="text"
              placeholder="Type tag & press Enter..."
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="w-full px-3 py-2 border border-stone-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 font-mono"
            />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-50 border border-stone-200 text-stone-600 text-[10px] font-mono rounded-md"
                  >
                    <span>#{t}</span>
                    <button onClick={() => removeTag(idx)} className="text-stone-400 hover:text-stone-900 font-bold">
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Gemini Intelligent Co-Writer Suite */}
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4.5 space-y-4 shadow-sm">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold text-indigo-800">Gemini AI Authoring Assistant</span>
            </div>

            <div className="space-y-3 text-xs">
              
              {/* Improve Grammar */}
              <button
                onClick={() => runAiDraftImprover('improve')}
                disabled={aiWorking}
                className="w-full text-left p-2.5 bg-white hover:bg-indigo-50 border border-indigo-100/50 hover:border-indigo-300 rounded-xl font-semibold text-stone-700 hover:text-indigo-900 transition-all flex items-center justify-between cursor-pointer disabled:opacity-50"
              >
                <span>Polished Draft (Fix Grammar)</span>
                {aiWorking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5 text-indigo-400" />}
              </button>

              {/* Adjust Tone Selector */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Change Tone of voice:</span>
                <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200">
                  {['Conversational', 'Professional', 'Academic'].map((tone) => (
                    <button
                      key={tone}
                      onClick={() => setAiTone(tone as any)}
                      className={`flex-grow text-[9px] py-1 font-semibold rounded-md ${
                        aiTone === tone ? 'bg-white text-stone-950 shadow-sm font-bold' : 'text-stone-500 hover:text-stone-800'
                      }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => runAiDraftImprover('tone')}
                disabled={aiWorking}
                className="w-full p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>Apply Selected Tone Shift</span>
              </button>

              {aiError && (
                <div className="p-2.5 bg-red-100/40 border border-red-200 text-red-900 text-[10px] rounded-xl font-sans">
                  {aiError}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
