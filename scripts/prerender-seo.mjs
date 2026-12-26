import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const TODAY = new Date().toISOString().slice(0, 10);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function loadProjectModules() {
  const tmpFile = path.join(os.tmpdir(), `verilog_seo_bundle_${process.pid}.mjs`);
  const virtualEntry = `
    export { siteConfig } from './src/config/site.ts';
    export { CATEGORIES, getCategoryLabel, getDifficultyLabel } from './src/data/taxonomy.ts';
    export { coursesData } from './src/data/coursesData.ts';
    export { notesData } from './src/data/notesData.ts';
    export { projectsData } from './src/data/projectsData.ts';
    export { interviewData } from './src/data/interviewData.ts';
    export { mcqsData } from './src/data/mcqsData.ts';
    export { bugHuntsData } from './src/data/bugHunts.ts';
    export {
      buildCanonicalUrl,
      buildOrganizationSchema,
      buildWebsiteSchema,
      buildBreadcrumbSchema,
      stripMarkdownForSchema,
    } from './src/utils/seo.ts';
  `;

  await esbuild.build({
    stdin: {
      contents: virtualEntry,
      resolveDir: ROOT_DIR,
      loader: 'ts',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: tmpFile,
    logLevel: 'silent',
  });

  try {
    return await import(pathToFileURL(tmpFile).href);
  } finally {
    fs.rmSync(tmpFile, { force: true });
  }
}

function renderSeoHeadBlock({ title, description, keywords, canonicalUrl, ogType = 'website', imageUrl, schemas = [] }) {
  const ldJsonTags = schemas
    .map((schema) => `<script data-rh="true" type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n    ');

  return `<title>${escapeHtml(title)}</title>
    <meta data-rh="true" name="description" content="${escapeHtml(description)}" />
    <meta data-rh="true" name="keywords" content="${escapeHtml(keywords.join(', '))}" />
    <meta data-rh="true" name="author" content="verilog.code" />
    <meta data-rh="true" name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link data-rh="true" rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta data-rh="true" property="og:site_name" content="verilog.code" />
    <meta data-rh="true" property="og:locale" content="en_US" />
    <meta data-rh="true" property="og:type" content="${ogType}" />
    <meta data-rh="true" property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta data-rh="true" property="og:title" content="${escapeHtml(title)}" />
    <meta data-rh="true" property="og:description" content="${escapeHtml(description)}" />
    <meta data-rh="true" property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta data-rh="true" property="og:image:alt" content="verilog.code — Free VLSI, Verilog &amp; FPGA Learning Platform" />
    <meta data-rh="true" name="twitter:card" content="summary_large_image" />
    <meta data-rh="true" name="twitter:title" content="${escapeHtml(title)}" />
    <meta data-rh="true" name="twitter:description" content="${escapeHtml(description)}" />
    <meta data-rh="true" name="twitter:image" content="${escapeHtml(imageUrl)}" />
    ${ldJsonTags}`;
}

function renderNoscriptBlock({ h1, description, links }) {
  const linkItems = links
    .map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join('');

  return `<noscript><main><h1>${escapeHtml(h1)}</h1><p>${escapeHtml(description)}</p><nav aria-label="Primary links"><ul>${linkItems}</ul></nav></main></noscript>`;
}

async function main() {
  const templateHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templateHtmlPath)) {
    throw new Error('dist/index.html not found; run vite build first.');
  }
  const templateHtml = fs.readFileSync(templateHtmlPath, 'utf8');

  const data = await loadProjectModules();
  const {
    siteConfig,
    CATEGORIES,
    getCategoryLabel,
    getDifficultyLabel,
    coursesData,
    notesData,
    projectsData,
    interviewData,
    mcqsData,
    bugHuntsData,
    buildCanonicalUrl,
    buildOrganizationSchema,
    buildWebsiteSchema,
    buildBreadcrumbSchema,
    stripMarkdownForSchema,
  } = data;

  const imageUrl = `${siteConfig.url}${siteConfig.logo}`;
  const defaultNavLinks = [
    { href: '/', label: 'Home' },
    { href: '/courses', label: 'All VLSI & Verilog Courses' },
    { href: '/bug-hunt', label: 'The RTL Bug Hunt' },
    { href: '/notes', label: 'Study Notes & Cheat Sheets' },
    { href: '/mcqs', label: 'Interactive MCQs' },
    { href: '/projects', label: 'RTL & FPGA Projects' },
    { href: '/interview', label: 'Semiconductor Interview Prep' },
    { href: '/about', label: 'About verilog.code' },
    { href: '/contact', label: 'Contact' },
  ];

  const routes = [
    {
      routePath: '/',
      outFile: 'index.html',
      changefreq: 'daily',
      priority: '1.0',
      title: 'verilog.code — Free VLSI, Verilog, SystemVerilog & FPGA Learning',
      h1: 'Master VLSI, Verilog, SystemVerilog & FPGA Engineering — 100% Free',
      description: siteConfig.description,
      keywords: siteConfig.keywords,
      schemas: [
        buildOrganizationSchema(),
        buildWebsiteSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'verilog.code Core Learning Tracks',
          itemListElement: CATEGORIES.map((cat, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: cat.label,
            url: `${siteConfig.url}/courses?category=${cat.slug}`,
          })),
        },
      ],
      links: [
        ...defaultNavLinks,
        ...coursesData.map((c) => ({ href: `/courses/${c.slug}`, label: c.title })),
      ],
    },
    {
      routePath: '/courses',
      outFile: 'courses.html',
      changefreq: 'weekly',
      priority: '0.9',
      title: 'All Engineering Courses — VLSI, Verilog, SV/UVM & FPGA | verilog.code',
      h1: `All ${coursesData.length} Free VLSI & RTL Courses`,
      description:
        'Structured curriculum across VLSI, Verilog HDL, SystemVerilog/UVM, Static Timing Analysis, and FPGA design.',
      keywords: ['Verilog course', 'VLSI fundamentals course', 'SystemVerilog UVM tutorial', 'FPGA Vivado', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Courses', path: '/courses' }]),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Free VLSI & RTL Engineering Courses',
          url: `${siteConfig.url}/courses`,
        },
      ],
      links: [...defaultNavLinks, ...coursesData.map((c) => ({ href: `/courses/${c.slug}`, label: c.title }))],
    },
    {
      routePath: '/bug-hunt',
      outFile: 'bug-hunt.html',
      changefreq: 'weekly',
      priority: '0.9',
      title: 'The RTL Bug Hunt — Interactive Verilog & SV Debugging Lab | verilog.code',
      h1: `The RTL Bug Hunt (${bugHuntsData.length} Interactive Verilog & SV Bugs)`,
      description:
        'Interactive @verilog.code RTL debugging challenges: spot X-optimism, inferred latches, blocking race conditions, width mismatches, and CDC hazards.',
      keywords: ['Verilog debugging', 'X-optimism SystemVerilog', 'inferred latch Verilog', 'CDC synchronizer bug', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'RTL Bug Hunt', path: '/bug-hunt' }]),
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: 'The RTL Bug Hunt',
          url: `${siteConfig.url}/bug-hunt`,
          isAccessibleForFree: true,
        },
      ],
      links: defaultNavLinks,
    },
    {
      routePath: '/notes',
      outFile: 'notes.html',
      changefreq: 'weekly',
      priority: '0.9',
      title: 'VLSI & Verilog Technical Study Notes & Cheat Sheets | verilog.code',
      h1: 'Engineering Study Notes & Cheat Sheets',
      description:
        'Printable cheat sheets and technical notes covering blocking vs non-blocking, Setup/Hold STA formulas, Async FIFO CDC, CMOS VTC, SVA, and Vivado XDC.',
      keywords: ['Verilog cheat sheet', 'Setup Hold STA formula', 'Async FIFO CDC notes', 'CMOS inverter VTC', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Study Notes', path: '/notes' }]),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'VLSI & Verilog Study Notes',
          url: `${siteConfig.url}/notes`,
        },
      ],
      links: [...defaultNavLinks, ...notesData.map((n) => ({ href: `/notes/${n.slug}`, label: n.title }))],
    },
    {
      routePath: '/mcqs',
      outFile: 'mcqs.html',
      changefreq: 'weekly',
      priority: '0.8',
      title: `Interactive Verilog & VLSI MCQs (${mcqsData.length} Questions) | verilog.code`,
      h1: `VLSI & Verilog MCQs (${mcqsData.length} Questions)`,
      description:
        'Practice conceptual & output-prediction MCQs across Verilog, SystemVerilog, STA/CDC, Digital Electronics, VLSI, and FPGA with timed Mock Tests.',
      keywords: ['Verilog MCQs', 'VLSI objective questions', 'SystemVerilog quiz', 'GATE ECE digital electronics MCQs', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'MCQs', path: '/mcqs' }]),
        {
          '@context': 'https://schema.org',
          '@type': 'Quiz',
          name: `VLSI & Verilog MCQs (${mcqsData.length} Questions)`,
          url: `${siteConfig.url}/mcqs`,
          isAccessibleForFree: true,
        },
      ],
      links: defaultNavLinks,
    },
    {
      routePath: '/projects',
      outFile: 'projects.html',
      changefreq: 'weekly',
      priority: '0.9',
      title: 'RTL & FPGA Hardware Engineering Projects (Verilog + TB) | verilog.code',
      h1: `RTL & FPGA Hardware Projects (${projectsData.length})`,
      description:
        'Complete Verilog & SystemVerilog portfolios with RTL modules, self-checking testbenches, port tables, and Vivado XDC constraints.',
      keywords: ['Verilog projects', 'FPGA Vivado projects', 'Async FIFO Verilog', 'AXI4 Lite Verilog', 'RISC-V RV32I Verilog', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }]),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'RTL & FPGA Hardware Projects',
          url: `${siteConfig.url}/projects`,
        },
      ],
      links: [...defaultNavLinks, ...projectsData.map((p) => ({ href: `/projects/${p.slug}`, label: p.title }))],
    },
    {
      routePath: '/interview',
      outFile: 'interview.html',
      changefreq: 'weekly',
      priority: '0.9',
      title: `Semiconductor Interview Prep (${interviewData.length} Deep Q&As) | verilog.code`,
      h1: 'VLSI & RTL Interview Question Bank',
      description:
        'Crack hardware & DV interviews with deep explanations on Setup/Hold timing, CDC synchronizers, Async FIFOs, SVA, UVM, wire vs reg, and RISC-V pipelines.',
      keywords: ['VLSI interview questions', 'Verilog RTL interview Q&A', 'Design Verification SystemVerilog UVM interview', 'Setup Hold STA interview questions', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Interview Prep', path: '/interview' }]),
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          name: 'VLSI, RTL Design & Verification Interview Questions',
          url: `${siteConfig.url}/interview`,
          mainEntity: interviewData.slice(0, 12).map((item) => ({
            '@type': 'Question',
            name: stripMarkdownForSchema(item.question),
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${stripMarkdownForSchema(item.shortAnswer)} ${stripMarkdownForSchema(item.detailedExplanation)}`.slice(0, 500),
            },
          })),
        },
      ],
      links: defaultNavLinks,
    },
    {
      routePath: '/about',
      outFile: 'about.html',
      changefreq: 'monthly',
      priority: '0.6',
      title: 'About verilog.code — Free VLSI & RTL Education',
      h1: 'Built to Turn Syllabus Theory Into Production Silicon Intuition',
      description:
        'Learn about the @verilog.code mission: high-retention, 100% free semiconductor, Verilog HDL, SystemVerilog, and FPGA learning resources.',
      keywords: ['verilog.code mission', 'free VLSI learning', '@verilog.code Instagram', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]),
        { '@context': 'https://schema.org', '@type': 'AboutPage', name: 'About verilog.code', url: `${siteConfig.url}/about`, mainEntity: buildOrganizationSchema() },
      ],
      links: defaultNavLinks,
    },
    {
      routePath: '/contact',
      outFile: 'contact.html',
      changefreq: 'monthly',
      priority: '0.5',
      title: 'Contact verilog.code',
      h1: 'Contact verilog.code',
      description: 'Send bug reports, Verilog/VLSI topic requests, or educational collaborations to @verilog.code.',
      keywords: ['contact verilog.code', 'VLSI topic request', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
        { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact verilog.code', url: `${siteConfig.url}/contact` },
      ],
      links: defaultNavLinks,
    },
    {
      routePath: '/legal',
      outFile: 'legal.html',
      changefreq: 'monthly',
      priority: '0.4',
      title: 'Privacy Policy, Terms of Use & Disclaimer | verilog.code',
      h1: 'Legal, Privacy & Usage Guidelines',
      description: 'Privacy commitment, open educational usage terms, and technical disclaimer for verilog.code.',
      keywords: ['verilog.code privacy', 'terms of use', ...siteConfig.keywords.slice(0, 4)],
      schemas: [
        buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Legal & Privacy', path: '/legal' }]),
      ],
      links: defaultNavLinks,
    },
    ...coursesData.map((course) => ({
      routePath: `/courses/${course.slug}`,
      outFile: path.join('courses', `${course.slug}.html`),
      changefreq: 'weekly',
      priority: '0.8',
      title: `${course.title} | verilog.code`,
      h1: course.title,
      description: stripMarkdownForSchema(course.description),
      keywords: [course.title, getCategoryLabel(course.category), getDifficultyLabel(course.level), 'Verilog', 'VLSI', ...siteConfig.keywords.slice(0, 3)],
      schemas: [
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Courses', path: '/courses' },
          { name: course.title, path: `/courses/${course.slug}` },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: course.title,
          description: stripMarkdownForSchema(course.description),
          url: `${siteConfig.url}/courses/${course.slug}`,
          isAccessibleForFree: true,
          educationalLevel: getDifficultyLabel(course.level),
          provider: { '@type': 'EducationalOrganization', name: siteConfig.name, url: siteConfig.url },
          teaches: course.learningOutcomes,
        },
      ],
      links: defaultNavLinks,
    })),
    ...notesData.map((note) => ({
      routePath: `/notes/${note.slug}`,
      outFile: path.join('notes', `${note.slug}.html`),
      changefreq: 'weekly',
      priority: '0.8',
      ogType: 'article',
      title: `${note.title} — Study Note | verilog.code`,
      h1: note.title,
      description: stripMarkdownForSchema(note.summary),
      keywords: [note.title, getCategoryLabel(note.category), 'VLSI cheat sheet', 'Verilog study note', ...siteConfig.keywords.slice(0, 3)],
      schemas: [
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Study Notes', path: '/notes' },
          { name: note.title, path: `/notes/${note.slug}` },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: note.title,
          description: stripMarkdownForSchema(note.summary),
          url: `${siteConfig.url}/notes/${note.slug}`,
          isAccessibleForFree: true,
          author: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
          publisher: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
          about: getCategoryLabel(note.category),
        },
      ],
      links: defaultNavLinks,
    })),
    ...projectsData.map((project) => ({
      routePath: `/projects/${project.slug}`,
      outFile: path.join('projects', `${project.slug}.html`),
      changefreq: 'weekly',
      priority: '0.8',
      ogType: 'article',
      title: `${project.title} — Verilog RTL Project | verilog.code`,
      h1: project.title,
      description: stripMarkdownForSchema(project.summary),
      keywords: [project.title, project.board, ...project.technologies, 'Verilog project', 'RTL testbench', 'XDC constraints'],
      schemas: [
        buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' },
          { name: project.title, path: `/projects/${project.slug}` },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: project.title,
          description: stripMarkdownForSchema(project.summary),
          url: `${siteConfig.url}/projects/${project.slug}`,
          programmingLanguage: ['Verilog', 'SystemVerilog'],
          runtimePlatform: project.board,
          isAccessibleForFree: true,
          author: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
        },
      ],
      links: defaultNavLinks,
    })),
  ];

  for (const route of routes) {
    const canonicalUrl = buildCanonicalUrl(route.routePath);
    const seoHead = renderSeoHeadBlock({
      title: route.title,
      description: route.description,
      keywords: route.keywords,
      canonicalUrl,
      ogType: route.ogType || 'website',
      imageUrl,
      schemas: route.schemas,
    });
    const noscriptHtml = renderNoscriptBlock({
      h1: route.h1,
      description: route.description,
      links: route.links,
    });

    const html = templateHtml
      .replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<!-- SEO:START -->\n    ${seoHead}\n    <!-- SEO:END -->`)
      .replace(/<!-- NOSCRIPT:START -->[\s\S]*?<!-- NOSCRIPT:END -->/, noscriptHtml);

    const outPath = path.join(DIST_DIR, route.outFile);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, html, 'utf8');
  }

  // Keep sitemaps in both public/ and dist/ synchronized with priority, changefreq, and lastmod
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${escapeHtml(buildCanonicalUrl(r.routePath))}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  const sitemapTxt = routes.map((r) => buildCanonicalUrl(r.routePath)).join('\n') + '\n';

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.txt'), sitemapTxt, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.txt'), sitemapTxt, 'utf8');

  console.log(`SEO prerender complete: generated ${routes.length} static route HTML files and updated sitemaps.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
