/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BlogPost } from '../types';

interface SEOStructuredDataProps {
  activePost: BlogPost | null;
}

export default function SEOStructuredData({ activePost }: SEOStructuredDataProps) {
  useEffect(() => {
    // 1. Title
    const title = activePost 
      ? `${activePost.title} | Editorial Journal` 
      : "Editorial Journal - Premium Blogging Platform";
    document.title = title;

    // 2. Slug & Canonical URL
    const generatedSlug = activePost
      ? activePost.title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '') // remove special characters
          .replace(/\s+/g, '-') // collapse spaces
          .trim()
      : 'how-to-write-impactful-code-329a1';
    
    const slugSuffix = activePost ? `-${activePost.id}` : '';
    const slug = `/publications/${generatedSlug}${slugSuffix}`;
    const canonicalUrl = `https://editorial-studio.run${slug}`;

    let canonicalLink = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    // Helper to set meta tags
    const setMetaTag = (propertyOrName: string, content: string, isProperty: boolean = true) => {
      const selector = isProperty 
        ? `meta[property="${propertyOrName}"]` 
        : `meta[name="${propertyOrName}"]`;
      let element = document.head.querySelector(selector) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        if (isProperty) {
          element.setAttribute('property', propertyOrName);
        } else {
          element.setAttribute('name', propertyOrName);
        }
        document.head.appendChild(element);
      }
      element.content = content;
    };

    // 3. Meta and OG/Twitter tags
    const description = activePost?.excerpt || "A deep-dive tutorial about visual rhythms, typography and server-side model integrations.";
    const ogTitle = activePost?.title || "Editorial Journal - Premium Blogging Platform";
    const ogImage = activePost?.imageUrl || "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200";

    setMetaTag('description', description, false);
    setMetaTag('og:title', ogTitle, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:image', ogImage, true);
    setMetaTag('og:type', 'article', true);
    setMetaTag('twitter:card', 'summary_large_image', false);
    setMetaTag('twitter:title', ogTitle, false);
    setMetaTag('twitter:description', description, false);
    setMetaTag('twitter:image', ogImage, false);

    // 4. JSON-LD Structured Data
    const jsonLdSchema = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": activePost?.title || "How to Write Impactful Software Craftsmanship",
      "image": [
        activePost?.imageUrl || "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200"
      ],
      "datePublished": activePost?.createdAt ? new Date().toISOString() : "2026-07-04T22:17:48-07:00",
      "author": [{
        "@type": "Person",
        "name": activePost?.authorName || "Principal Engineer",
        "jobTitle": "Lead Author"
      }],
      "publisher": {
        "@type": "Organization",
        "name": "Editorial Studio",
        "logo": {
          "@type": "ImageObject",
          "url": "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=300"
        }
      },
      "description": description
    };

    let jsonLdScript = document.head.querySelector('script[type="application/ld+json"]') as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(jsonLdSchema, null, 2);

    // 5. Sitemap & robots.txt configs generated & logged internally for search indexing
    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://editorial-studio.run/</loc>
    <lastmod>2026-07-04</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://editorial-studio.run/about</loc>
    <lastmod>2026-07-04</lastmod>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://editorial-studio.run${slug}</loc>
    <lastmod>2026-07-04</lastmod>
    <priority>0.9</priority>
  </url>
</urlset>`;

    const robotsTxt = `# https://editorial-studio.run/ robots.txt
User-agent: *
Allow: /
Disallow: /admin
Disallow: /dashboard

Sitemap: https://editorial-studio.run/sitemap.xml`;

    // Console logging
    console.log("SEO Meta Tags Configured:", {
      title,
      canonicalUrl,
      description,
      ogTitle,
      ogImage,
      schema: jsonLdSchema,
      sitemap: sitemapXml,
      robots: robotsTxt
    });
  }, [activePost]);

  return null;
}
