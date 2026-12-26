import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Cpu, FileCode2 } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';
import CodeBlock from '../components/common/CodeBlock';
import MarkdownRenderer, { InlineMarkdown } from '../components/common/MarkdownRenderer';
import { projectsData } from '../data/projectsData';
import { siteConfig } from '../config/site';
import { getCategoryLabel, getDifficultyLabel } from '../data/taxonomy';
import { buildBreadcrumbSchema, stripMarkdownForSchema } from '../utils/seo';
import { useLearningProgress } from '../hooks/useLearningProgress';

type CodeTab = 'rtl' | 'tb' | 'xdc';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { completedProjects, toggleProject } = useLearningProgress();
  const [activeTab, setActiveTab] = useState<CodeTab>('rtl');

  const project = useMemo(
    () => projectsData.find((p) => p.slug === slug) || projectsData[0],
    [slug]
  );

  const isCompleted = completedProjects.includes(project.slug);

  const tabMeta: Record<CodeTab, { label: string; filename: string; code: string; lang: string }> = {
    rtl: {
      label: `RTL (${project.rtlFilename})`,
      filename: project.rtlFilename,
      code: project.rtlCode,
      lang: project.rtlFilename.endsWith('.sv') ? 'systemverilog' : 'verilog',
    },
    tb: {
      label: `Testbench (${project.tbFilename})`,
      filename: project.tbFilename,
      code: project.tbCode,
      lang: project.tbFilename.endsWith('.sv') ? 'systemverilog' : 'verilog',
    },
    xdc: {
      label: `Constraints (${project.xdcFilename})`,
      filename: project.xdcFilename,
      code: project.xdcCode,
      lang: 'xdc',
    },
  };

  const currentTab = tabMeta[activeTab];

  return (
    <>
      <SEOHead
        title={`${project.title} — Verilog RTL Project`}
        description={stripMarkdownForSchema(project.summary)}
        ogType="article"
        keywords={[project.title, project.board, ...project.technologies, 'Verilog project', 'RTL testbench', 'XDC constraints']}
        structuredData={[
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
        ]}
      />

      <section className="py-10 bg-surface border-b border-edge">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-ink-muted hover:text-accent transition-colors duration-150"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Projects</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-signal-soft text-signal border border-signal-edge">
                  {getCategoryLabel(project.category)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-elevated text-ink-secondary border border-edge">
                  {getDifficultyLabel(project.difficulty)}
                </span>
                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-primary text-ink-muted border border-edge">
                  Target: {project.board}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{project.title}</h1>
              <p className="text-sm sm:text-base text-ink-secondary">
                <InlineMarkdown text={project.summary} />
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleProject(project.slug)}
              aria-label={isCompleted ? 'Unmark project as completed' : 'Mark project as completed'}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors duration-150 shrink-0 whitespace-nowrap ${
                isCompleted
                  ? 'bg-accent text-accent-ink border-accent'
                  : 'bg-elevated hover:bg-primary text-ink border-edge'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCompleted ? 'Project Built ✓' : 'Mark as Built'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="py-10 bg-primary min-h-screen">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Architecture Overview & Skills */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 sm:p-8 rounded-2xl border border-edge bg-surface">
              <h2 className="text-lg font-bold text-ink mb-4 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-accent" />
                <span>Architecture &amp; Block Overview</span>
              </h2>
              <MarkdownRenderer content={project.architectureOverview} />
            </div>

            <div className="p-6 rounded-2xl border border-edge bg-surface space-y-4">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-ink-muted">
                Skills Covered
              </h3>
              <ul className="space-y-2.5 text-sm text-ink-secondary">
                {project.skills.map((skill) => (
                  <li key={skill} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Hardware Port Table */}
          <div className="p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-4">
            <h2 className="text-lg font-bold text-ink">Module Pin &amp; Port Interface Table</h2>
            <div className="overflow-x-auto rounded-xl border border-edge">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-elevated border-b border-edge text-ink font-mono">
                  <tr>
                    <th className="p-3.5">Signal</th>
                    <th className="p-3.5">Direction</th>
                    <th className="p-3.5">Width</th>
                    <th className="p-3.5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-edge">
                  {project.ports.map((port) => (
                    <tr key={port.signal} className="hover:bg-primary/60">
                      <td className="p-3.5 font-mono font-semibold text-accent">{port.signal}</td>
                      <td className="p-3.5 font-mono">
                        <span className="px-2 py-0.5 rounded bg-elevated border border-edge text-ink-secondary text-[11px]">
                          {port.direction}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-signal">{port.width}</td>
                      <td className="p-3.5 text-ink-secondary">{port.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tabbed RTL / Testbench / Constraints Code Viewer */}
          <div className="p-6 sm:p-8 rounded-2xl border border-edge bg-surface space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-edge">
              <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                <FileCode2 className="w-5 h-5 text-signal" />
                <span>Source Files &amp; Constraints</span>
              </h2>

              <div className="flex flex-wrap gap-2">
                {(['rtl', 'tb', 'xdc'] as CodeTab[]).map((tabKey) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    aria-label={`View ${tabMeta[tabKey].label}`}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors duration-150 ${
                      activeTab === tabKey
                        ? 'bg-accent text-accent-ink border-accent'
                        : 'bg-elevated text-ink-secondary hover:text-ink border-edge'
                    }`}
                  >
                    {tabMeta[tabKey].label}
                  </button>
                ))}
              </div>
            </div>

            <CodeBlock
              code={currentTab.code}
              language={currentTab.lang}
              filename={currentTab.filename}
              showDownload
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default ProjectDetailPage;
