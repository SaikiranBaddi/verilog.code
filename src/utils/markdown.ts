import { Marked, type TokenizerAndRendererExtension, type Tokens } from 'marked';
import katex from 'katex';

export type ContentBlock =
  | { kind: 'html'; html: string }
  | { kind: 'code'; code: string; language: string; filename?: string };

export interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/`/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

const blockMathExtension: TokenizerAndRendererExtension = {
  name: 'blockMath',
  level: 'block',
  start(src: string) {
    return src.indexOf('$$');
  },
  tokenizer(src: string) {
    const match = /^\$\$([\s\S]+?)\$\$/.exec(src);
    if (!match) return undefined;
    return {
      type: 'blockMath',
      raw: match[0],
      text: match[1].trim(),
    };
  },
  renderer(token) {
    const expr = (token as { text?: string }).text || '';
    try {
      const rendered = katex.renderToString(expr, { displayMode: true, throwOnError: false });
      return `<div class="my-4 overflow-x-auto py-2 px-3 rounded-lg bg-elevated border border-edge">${rendered}</div>`;
    } catch {
      return `<div class="my-4 font-mono text-sm">${expr}</div>`;
    }
  },
};

const inlineMathExtension: TokenizerAndRendererExtension = {
  name: 'inlineMath',
  level: 'inline',
  start(src: string) {
    const idx = src.indexOf('$');
    return idx >= 0 ? idx : -1;
  },
  tokenizer(src: string) {
    // Only treat $...$ as LaTeX when it is a math expression containing LaTeX/operators/subscripts,
    // never Verilog system tasks like $display, $monitor, $clog2, $finish.
    if (!src.startsWith('$') || src.startsWith('$$')) return undefined;
    const match = /^\$([^\n$`\\]*(?:\\.[^\n$`]*)*)\$/.exec(src);
    if (!match) return undefined;
    const inner = match[1];
    if (!inner || /^\s|\s$/.test(inner)) return undefined;
    // Allow numbers ($0$), single letters ($N$, $Q$), LaTeX expressions, or numeric sequences ($1, 2, 4, 8$)
    // while avoiding false matches on dollar prices with multi-word prose.
    if (/^\d+(?:\.\d+)?[MBK]?\s+[a-z]{3,}/.test(inner)) return undefined;
    if (
      !/^[A-Za-z0-9]$/.test(inner) &&
      !/^[\d\s,.-]+$/.test(inner) &&
      !/[\\_{}^=<>+\-*/()|]/.test(inner)
    ) {
      return undefined;
    }
    return {
      type: 'inlineMath',
      raw: match[0],
      text: inner.trim(),
    };
  },
  renderer(token) {
    const expr = (token as { text?: string }).text || '';
    try {
      return katex.renderToString(expr, { displayMode: false, throwOnError: false });
    } catch {
      return `<span class="font-mono">${expr}</span>`;
    }
  },
};

const parserInstance = new Marked({
  gfm: true,
  breaks: false,
});

parserInstance.use({
  extensions: [blockMathExtension, inlineMathExtension],
  renderer: {
    heading(token: Tokens.Heading) {
      const innerHtml = this.parser.parseInline(token.tokens);
      const plainText = token.text.replace(/`/g, '');
      const id = slugifyHeading(plainText);
      // Reserve <h1> for the page's primary hero heading so there is strictly one <h1> per document.
      if (token.depth === 1) {
        return `<h2 class="prose-article-title" id="${id}">${innerHtml}</h2>\n`;
      }
      const tagLevel = Math.min(6, token.depth);
      return `<h${tagLevel} id="${id}">${innerHtml}</h${tagLevel}>\n`;
    },
  },
});

export function extractHeadings(markdown: string): HeadingItem[] {
  const tokens = parserInstance.lexer(markdown);
  const headings: HeadingItem[] = [];
  for (const token of tokens) {
    if (token.type === 'heading' && token.depth >= 1 && token.depth <= 3) {
      const plain = token.text.replace(/`/g, '').trim();
      headings.push({
        id: slugifyHeading(plain),
        text: plain,
        level: token.depth,
      });
    }
  }
  return headings;
}

export function splitMarkdownToBlocks(markdown: string): ContentBlock[] {
  const tokens = parserInstance.lexer(markdown);
  const blocks: ContentBlock[] = [];
  let htmlBufferTokens: Tokens.Generic[] = [];

  const flushHtml = () => {
    if (htmlBufferTokens.length === 0) return;
    const tokenList = Object.assign([...htmlBufferTokens], { links: tokens.links });
    const html = parserInstance.parser(tokenList);
    if (html.trim()) {
      blocks.push({ kind: 'html', html });
    }
    htmlBufferTokens = [];
  };

  for (const token of tokens) {
    if (token.type === 'code') {
      flushHtml();
      const rawLang = (token.lang || 'verilog').trim();
      // Support optional lang:filename metadata e.g. ```verilog:dff.v
      const [langPart, filePart] = rawLang.split(':');
      blocks.push({
        kind: 'code',
        language: (langPart || 'verilog').toLowerCase(),
        filename: filePart?.trim(),
        code: token.text,
      });
    } else {
      htmlBufferTokens.push(token as Tokens.Generic);
    }
  }

  flushHtml();
  return blocks;
}

export function parseInlineMarkdown(markdown: string): string {
  return parserInstance.parseInline(markdown) as string;
}
