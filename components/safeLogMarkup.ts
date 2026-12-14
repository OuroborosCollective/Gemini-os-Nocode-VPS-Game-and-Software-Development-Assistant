/**
 * Parses the limited HTML-like formatting used by Architect chat logs into
 * React-safe text and allow-listed elements. Attributes are never retained.
 */
export type SafeLogTag =
  | "b"
  | "strong"
  | "i"
  | "em"
  | "code"
  | "br"
  | "ul"
  | "ol"
  | "li"
  | "div"
  | "p"
  | "span"
  | "pre";

export type SafeLogNode = string | {
  tag: SafeLogTag;
  children: SafeLogNode[];
};

const ALLOWED_TAGS = new Set<SafeLogTag>([
  "b",
  "strong",
  "i",
  "em",
  "code",
  "br",
  "ul",
  "ol",
  "li",
  "div",
  "p",
  "span",
  "pre",
]);

const SUPPRESSED_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "svg",
  "math",
  "template",
  "noscript",
  "textarea",
  "title",
]);

const decodeTextEntities = (text: string): string =>
  text.replace(/&(amp|lt|gt|quot|#39|#x27);/gi, (entity) => {
    switch (entity.toLowerCase()) {
      case "&amp;":
        return "&";
      case "&lt;":
        return "<";
      case "&gt;":
        return ">";
      case "&quot;":
        return '"';
      case "&#39;":
      case "&#x27;":
        return "'";
      default:
        return entity;
    }
  });

/**
 * Only safe formatting tags are represented as elements. All attributes,
 * unknown tags, SVG/MathML, scripts, styles and embedded content are omitted.
 * Text is returned as strings and React renders it without HTML interpretation.
 */
export function parseSafeLogMarkup(input: string): SafeLogNode[] {
  const root: SafeLogNode[] = [];
  const stack: Array<{ tag: SafeLogTag | null; children: SafeLogNode[] }> = [
    { tag: null, children: root },
  ];
  const tokens = input.match(/<!--[\\s\\S]*?-->|<[^>]*>|[^<]+|</g) ?? [];
  const appendText = (rawText: string): void => {
    const children = stack[stack.length - 1].children;
    const decoded = decodeTextEntities(rawText);
    const previous = children[children.length - 1];

    if (typeof previous === "string") {
      children[children.length - 1] = previous + decoded;
    } else {
      children.push(decoded);
    }
  };
  let suppressedTags: string[] = [];

  for (const token of tokens) {
    if (token.startsWith("<!--")) {
      continue;
    }

    // Consume everything inside active or embedded elements as inertly discarded content.
    if (suppressedTags.length > 0) {
      if (token.startsWith("<")) {
        const suppressedMatch = token.match(/^<\\s*(\\/?)\\s*([a-z][a-z0-9-]*)\\b[^>]*>$/i);
        if (suppressedMatch) {
          const suppressedName = suppressedMatch[2].toLowerCase();
          if (suppressedMatch[1]) {
            for (let index = suppressedTags.length - 1; index >= 0; index -= 1) {
              if (suppressedTags[index] === suppressedName) {
                suppressedTags.length = index;
                break;
              }
            }
          } else if (SUPPRESSED_TAGS.has(suppressedName) && !/\\/\\s*>$/.test(token)) {
            suppressedTags.push(suppressedName);
          }
        }
      }
      continue;
    }

    if (!token.startsWith("<")) {
      appendText(token);
      continue;
    }

    const match = token.match(/^<\\s*(\\/?)\\s*([a-z][a-z0-9-]*)\\b[^>]*>$/i);
    if (!match) {
      // Malformed angle-bracket text is still inert React text.
      appendText(token);
      continue;
    }

    const tagName = match[2].toLowerCase();
    if (!ALLOWED_TAGS.has(tagName as SafeLogTag)) {
      if (SUPPRESSED_TAGS.has(tagName) && !match[1] && !/\\/\\s*>$/.test(token)) {
        suppressedTags.push(tagName);
      }
      // Never retain unknown tags or any attributes.
      continue;
    }

    if (match[1]) {
      // Close the matching open element and implicitly close malformed children.
      for (let index = stack.length - 1; index > 0; index -= 1) {
        if (stack[index].tag === tagName) {
          stack.length = index;
          break;
        }
      }
      continue;
    }

    const node: SafeLogNode & { tag: SafeLogTag; children: SafeLogNode[] } = {
      tag: tagName as SafeLogTag,
      children: [],
    };
    stack[stack.length - 1].children.push(node);

    const isVoid = tagName === "br" || /\\/\\s*>$/.test(token);
    if (!isVoid) {
      stack.push(node);
    }
  }

  return root;
}
