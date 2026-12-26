import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { highlightCodeLine } from '../../utils/prismVerilog';

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showDownload?: boolean;
  highlightLines?: number[];
  buggyLines?: number[];
  selectedLine?: number | null;
  onLineClick?: (lineNumber: number) => void;
  interactiveHint?: string;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'verilog',
  filename,
  showDownload = false,
  highlightLines = [],
  buggyLines = [],
  selectedLine = null,
  onLineClick,
  interactiveHint,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => {
    const clean = code.replace(/\r\n/g, '\n').replace(/\n+$/, '');
    return clean.split('\n');
  }, [code]);

  const highlightedLines = useMemo(
    () => lines.map((line) => highlightCodeLine(line, language)),
    [lines, language]
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const downloadName = filename || `module.${language === 'systemverilog' ? 'sv' : language === 'xdc' ? 'xdc' : 'v'}`;
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = downloadName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={`verilog-code-card my-4 rounded-xl overflow-hidden border border-edge bg-codebg shadow-lg font-mono text-xs sm:text-sm ${className}`}
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[var(--bg-code-header)] border-b border-edge select-none">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 className="w-4 h-4 text-signal shrink-0" />
          <span className="text-xs font-semibold text-[#E4E6EE] truncate">
            {filename || `${language.toUpperCase()} SNIPPET`}
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-white/5 text-signal border border-white/10">
            {language}
          </span>
          {interactiveHint && (
            <span className="hidden sm:inline-block text-[11px] text-[#94A3B8] ml-1">
              · {interactiveHint}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {showDownload && (
            <button
              type="button"
              onClick={handleDownload}
              aria-label={`Download ${filename || 'code file'}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md bg-white/5 hover:bg-white/10 text-[#E4E6EE] border border-white/10 transition-colors duration-150 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-signal" />
              <span>Download</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${filename || 'code'} to clipboard`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md bg-white/5 hover:bg-white/10 text-[#E4E6EE] border border-white/10 transition-colors duration-150 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#A3FF12]" />
                <span className="text-[#A3FF12]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Body with Line Numbers */}
      <div className="overflow-x-auto py-3">
        <pre className="verilog-code-pre m-0 p-0 text-[var(--code-text)] leading-6">
          <code className="block min-w-full">
            {highlightedLines.map((htmlLine, idx) => {
              const lineNum = idx + 1;
              const isSelected = selectedLine === lineNum;
              const isBugLine = buggyLines.includes(lineNum);
              const isHighlight = highlightLines.includes(lineNum);

              let rowClass = 'flex items-start px-3';
              if (onLineClick) {
                rowClass += ' cursor-pointer hover:bg-white/5 transition-colors duration-150';
              }
              if (isBugLine) {
                rowClass += ' bg-rose-500/20 border-l-2 border-rose-400';
              } else if (isSelected) {
                rowClass += ' bg-amber-400/20 border-l-2 border-amber-400';
              } else if (isHighlight) {
                rowClass += ' bg-emerald-500/15 border-l-2 border-emerald-400';
              }

              return (
                <div
                  key={lineNum}
                  onClick={onLineClick ? () => onLineClick(lineNum) : undefined}
                  role={onLineClick ? 'button' : undefined}
                  tabIndex={onLineClick ? 0 : undefined}
                  onKeyDown={
                    onLineClick
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onLineClick(lineNum);
                          }
                        }
                      : undefined
                  }
                  aria-label={onLineClick ? `Inspect line ${lineNum}` : undefined}
                  className={rowClass}
                >
                  <span className="w-9 shrink-0 select-none text-right pr-4 text-[var(--code-line-num)] text-[11px] leading-6">
                    {lineNum}
                  </span>
                  <span
                    className="flex-1 whitespace-pre font-mono"
                    dangerouslySetInnerHTML={{ __html: htmlLine || '&nbsp;' }}
                  />
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default CodeBlock;
