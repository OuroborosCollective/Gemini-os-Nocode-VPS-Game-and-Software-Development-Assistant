import React from "react";
import { parseSafeLogMarkup, type SafeLogNode } from "./safeLogMarkup";

function renderNode(node: SafeLogNode, key: string): React.ReactNode {
  if (typeof node === "string") {
    return node;
  }

  return React.createElement(
    node.tag,
    { key },
    ...node.children.map((child, index) => renderNode(child, `${key}.${index}`)),
  );
}

export function SafeLogContent({ value }: { value: string }): React.ReactElement {
  return (
    <>
      {parseSafeLogMarkup(value).map((node, index) => renderNode(node, `log.${index}`))}
    </>
  );
}
