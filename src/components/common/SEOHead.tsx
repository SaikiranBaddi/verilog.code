import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { siteConfig } from '../../config/site';
import { buildCanonicalUrl } from '../../utils/seo';

export interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function formatDocumentTitle(rawTitle?: string): string {
  if (!rawTitle) {
    return `${siteConfig.name} — Free VLSI, Verilog, SystemVerilog & FPGA Learning`;
  }
  if (rawTitle.toLowerCase().includes(siteConfig.name.toLowerCase())) {
    return rawTitle;
  }
  return `${rawTitle} | ${siteConfig.name}`;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  keywords,
  canonicalPath,
  ogType = 'website',
  noindex = false,
  structuredData,
}) => {
  const { pathname } = useLocation();
  const fullTitle = formatDocumentTitle(title);
  const desc = description || siteConfig.description;
  const canonicalUrl = buildCanonicalUrl(canonicalPath ?? pathname);
  const imageUrl = `${siteConfig.url}${siteConfig.logo}`;
  const robotsContent = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const mergedKeywords =
    keywords && keywords.length > 0
      ? Array.from(new Set([...keywords, ...siteConfig.keywords.slice(0, 4)])).join(', ')
      : siteConfig.keywords.join(', ');

  const schemas = structuredData
    ? Array.isArray(structuredData)
      ? structuredData
      : [structuredData]
    : [];

  return (
    <Helmet>
      <html lang="en" />
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta name="keywords" content={mergedKeywords} />
      <meta name="author" content={siteConfig.name} />
      <meta name="robots" content={robotsContent} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:site_name" content={siteConfig.name} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content="verilog.code — Free VLSI, Verilog & FPGA Learning Platform" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={imageUrl} />

      {/* Structured Data (JSON-LD) */}
      {schemas.map((schema, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEOHead;
