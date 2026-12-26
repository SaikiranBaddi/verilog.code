import React, { useMemo } from 'react';
import { parseInlineMarkdown, splitMarkdownToBlocks } from '../../utils/markdown';
import CodeBlock from './CodeBlock';

export const MarkdownRenderer: React.FC<{ content: string; className?: string }> = ({
  content,
  className = '',
}) => {
  const blocks = useMemo(() => splitMarkdownToBlocks(content), [content]);

  return (
    <div className={`prose-verilog ${className}`}>
      {blocks.map((block, index) => {
        if (block.kind === 'code') {
          return (
            <CodeBlock
              key={index}
              code={block.code}
              language={block.language}
              filename={block.filename}
            />
          );
        }
        return (
          <div
            key={index}
            dangerouslySetInnerHTML={{ __html: block.html }}
          />
        );
      })}
    </div>
  );
};

export const InlineMarkdown: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const html = useMemo(() => parseInlineMarkdown(text), [text]);
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default MarkdownRenderer;
