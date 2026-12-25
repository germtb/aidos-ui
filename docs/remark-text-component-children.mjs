const plainTextControls = new Set(["Button", "Link"]);
const inlineTextComponents = new Set([
  "Badge",
  "H1",
  "H2",
  "H3",
  "H4",
  "Kbd",
  "Label",
  "P",
  "Span",
  "Text",
]);

function normalizeTextComponent(node, file) {
  if (node.type !== "mdxJsxFlowElement") {
    return;
  }

  const isControl = plainTextControls.has(node.name);
  if (!isControl && !inlineTextComponents.has(node.name)) {
    return;
  }

  const paragraphs = node.children.filter((child) => child.type === "paragraph");
  if (paragraphs.length === 0) {
    return;
  }

  if (node.children.length !== 1) {
    if (isControl) {
      file.fail(`${node.name} must have a single text label`, node);
    }
    return;
  }

  const [paragraph] = node.children;
  if (isControl && paragraph.children.some((child) => child.type !== "text")) {
    file.fail(`${node.name} labels cannot contain Markdown formatting`, node);
  }

  node.children = paragraph.children;
}

function visit(node, file) {
  normalizeTextComponent(node, file);
  node.children?.forEach((child) => visit(child, file));
}

export default function remarkTextComponentChildren() {
  return (tree, file) => visit(tree, file);
}
