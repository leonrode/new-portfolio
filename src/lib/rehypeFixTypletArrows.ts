import type { Element, Root } from "hast";

const ARROW_PATHS: Record<string, string> = {
  // U+20D7 COMBINING RIGHT ARROW ABOVE
  "\u20D7": "M1.5 5H20M15.5 2L20.5 5L15.5 8",
  // U+20D6 COMBINING LEFT ARROW ABOVE
  "\u20D6": "M20.5 5H2M6.5 2L1.5 5L6.5 8",
  // U+20E1 COMBINING LEFT RIGHT ARROW ABOVE
  "\u20E1": "M2 5H20M6.5 2L1.5 5L6.5 8M15.5 2L20.5 5L15.5 8",
};

const ARROW_WIDTH_EM = 0.44;
const ARROW_HEIGHT_EM = 0.2;
// Typlet positions combining U+20D7 at its negative-bearing origin (~0.46em right of left edge).
const LEFT_OFFSET_EM = -0.46;
// Shift down from the 1em-tall `.g` baseline box to sit just above x-height / cap-height.
const TOP_OFFSET_EM = 0.28;

function getSingleText(element: Element): string | null {
  if (element.children.length !== 1) return null;
  const child = element.children[0];
  return child.type === "text" ? child.value : null;
}

function parseStyleDeclarations(style: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const part of style.split(";")) {
    const colon = part.indexOf(":");
    if (colon === -1) continue;
    const key = part.slice(0, colon).trim().toLowerCase();
    const val = part.slice(colon + 1).trim();
    if (key && val) result[key] = val;
  }
  return result;
}

function parseEmValue(value: string | undefined): number | null {
  if (!value || !value.endsWith("em")) return null;
  const num = Number.parseFloat(value.slice(0, -2));
  return Number.isFinite(num) ? num : null;
}

function transformNode(node: Root | Element): void {
  if (!("children" in node) || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i += 1) {
    const child = node.children[i];
    if (child.type !== "element") continue;

    const classes = Array.isArray(child.properties?.className)
      ? child.properties.className
      : [];
    const text = child.tagName === "span" && classes.includes("g")
      ? getSingleText(child)
      : null;

    if (text && text in ARROW_PATHS && typeof child.properties?.style === "string") {
      const styleMap = parseStyleDeclarations(child.properties.style);
      const left = parseEmValue(styleMap.left);
      const top = parseEmValue(styleMap.top);

      if (left !== null && top !== null) {
        const nextStyle: Record<string, string> = { ...styleMap };
        nextStyle.position = "absolute";
        nextStyle.left = `${(left + LEFT_OFFSET_EM).toFixed(4)}em`;
        nextStyle.top = `${(top + TOP_OFFSET_EM).toFixed(4)}em`;
        nextStyle.width = `${ARROW_WIDTH_EM}em`;
        nextStyle.height = `${ARROW_HEIGHT_EM}em`;
        nextStyle["pointer-events"] = "none";
        nextStyle.overflow = "visible";

        const styleString = Object.entries(nextStyle)
          .map(([k, v]) => `${k}:${v}`)
          .join(";");

        node.children[i] = {
          type: "element",
          tagName: "svg",
          properties: {
            viewBox: "0 0 22 10",
            fill: "none",
            style: styleString,
            "aria-hidden": "true",
          },
          children: [
            {
              type: "element",
              tagName: "path",
              properties: {
                d: ARROW_PATHS[text],
                stroke: "currentColor",
                strokeWidth: "1.6",
                strokeLinecap: "round",
                strokeLinejoin: "round",
              },
              children: [],
            },
          ],
        };
        continue;
      }
    }

    transformNode(child);
  }
}

/**
 * Replaces Typlet's standalone combining arrow marks (U+20D7/U+20D6/U+20E1) in `.typlet-html`
 * with positioned inline SVGs so iOS WebKit does not shift lone combining marks to the right.
 */
export default function rehypeFixTypletArrows() {
  return function (tree: Root) {
    transformNode(tree);
  };
}
