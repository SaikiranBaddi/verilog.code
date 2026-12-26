import React from 'react';
import { Helmet } from 'react-helmet-async';
import { siteConfig } from '../../config/site';

interface SEOHeadProps {
  title?: string;
  description?: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({ title, description }) => {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : `${siteConfig.name} — Free VLSI & Verilog Learning`;
  const desc = description || siteConfig.description;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={`https://verilogcode.saikiranrbaddi.workers.dev${siteConfig.logo}`} />
    </Helmet>
  );
};

export default SEOHead;
