import Prism from 'prismjs';

let initialized = false;

export function ensureVerilogPrism(): typeof Prism {
  if (initialized) return Prism;
  initialized = true;

  const verilogGrammar: Prism.Grammar = {
    comment: {
      pattern: /\/\/.*|\/\*[\s\S]*?\*\//,
      greedy: true,
    },
    string: {
      pattern: /"(?:\\(?:\r\n|[\s\S])|[^"\\\r\n])*"/,
      greedy: true,
    },
    'system-task': {
      pattern: /\B\$\w+\b/,
      alias: 'function',
    },
    macro: {
      pattern: /\B`\w+\b/,
      alias: 'property',
    },
    'sv-keyword': /\b(?:always_comb|always_ff|always_latch|logic|interface|modport|typedef|enum|struct|covergroup|coverpoint|property|sequence|assert|assume|cover|clocking|endclocking|endinterface|endgroup|endproperty|endsequence|package|endpackage|import|export|unique|priority|bit|byte|int|shortint|longint|rand|randc|constraint|class|endclass|virtual|extends|super|this|new)\b/,
    keyword: /\b(?:always|and|assign|automatic|begin|buf|case|casex|casez|deassign|default|defparam|disable|edge|else|end|endcase|endfunction|endgenerate|endmodule|endprimitive|endspecify|endtable|endtask|event|for|force|forever|fork|function|generate|genvar|highz0|highz1|if|initial|inout|input|integer|join|localparam|module|nand|negedge|nmos|nor|not|or|output|parameter|pmos|posedge|primitive|pull0|pull1|pulldown|pullup|real|realtime|reg|release|repeat|signed|specparam|supply0|supply1|table|task|time|tri|tri0|tri1|unsigned|vectored|wait|wand|while|wire|wor|xnor|xor)\b/,
    function: /\b[a-zA-Z_]\w*(?=\s*\()/,
    number: /\B##?\d+|(?:\b\d+)?'[sS]?[odbhODBH]\s*[\da-fA-FzZxX_?]+|\b(?:\d*[._])?\d+(?:e[-+]?\d+)?/,
    operator: /[-+{}^~%*\/?=!<>&|:@]+/,
    punctuation: /[[\];(),.:]/,
  };

  const xdcGrammar: Prism.Grammar = {
    comment: {
      pattern: /#.*/,
      greedy: true,
    },
    string: {
      pattern: /"(?:\\.|[^"\\])*"/,
      greedy: true,
    },
    keyword: /\b(?:create_clock|create_generated_clock|set_property|set_false_path|set_multicycle_path|set_input_delay|set_output_delay|set_max_delay|set_min_delay|get_ports|get_pins|get_clocks|get_nets|get_cells|set_clock_groups|derive_clock_uncertainty)\b/,
    property: /\B-[a-zA-Z_][\w-]*/,
    number: /\b\d+(?:\.\d+)?\b/,
    operator: /[{}[\]()]/,
    punctuation: /[;]/,
  };

  Prism.languages.verilog = verilogGrammar;
  Prism.languages.v = verilogGrammar;
  Prism.languages.systemverilog = verilogGrammar;
  Prism.languages.sv = verilogGrammar;
  Prism.languages.xdc = xdcGrammar;
  Prism.languages.tcl = xdcGrammar;

  return Prism;
}

export function highlightCodeLine(line: string, language: string = 'verilog'): string {
  const p = ensureVerilogPrism();
  const normalized = language.toLowerCase();
  const grammar = p.languages[normalized] || p.languages.verilog;
  if (!grammar) {
    return escapeHtml(line);
  }
  return p.highlight(line, grammar, normalized);
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
