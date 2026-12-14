import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSafeLogMarkup } from "../components/safeLogMarkup.ts";

test("preserves the limited formatting used by system messages", () => {
  assert.deepEqual(parseSafeLogMarkup("<b>Hello <code>world</code></b><br><i>again</i>"), [
    {
      tag: "b",
      children: ["Hello ", { tag: "code", children: ["world"] }],
    },
    { tag: "br", children: [] },
    { tag: "i", children: ["again"] },
  ]);
});

test("drops every attribute, including event handlers and style attributes", () => {
  assert.deepEqual(
    parseSafeLogMarkup('<div class="message" onclick="alert(1)" style="background:url(javascript:1)">safe</div>'),
    [{ tag: "div", children: ["safe"] }],
  );
});

test("discards active and embedded element contents while retaining safe text", () => {
  const parsed = parseSafeLogMarkup(
    '<script>alert(1)</script><svg onload="alert(2)"><circle /></svg><img src=x onerror=alert(3)><iframe>frame payload</iframe><style>body{display:none}</style><a href="javascript:alert(4)">link</a>',
  );

  assert.deepEqual(parsed, ["link"]);
  assert.equal(JSON.stringify(parsed).includes("onerror"), false);
  assert.equal(JSON.stringify(parsed).includes("javascript:"), false);
  assert.equal(JSON.stringify(parsed).includes("alert("), false);
});

test("handles malformed and mismatched tags without exposing attributes", () => {
  assert.deepEqual(
    parseSafeLogMarkup('<b>bold</i><div onmouseover="alert(1)">tail</b>'),
    [{ tag: "b", children: ["bold", { tag: "div", children: ["tail"] }] }],
  );
});

test("decodes escaped characters only into inert text nodes", () => {
  assert.deepEqual(
    parseSafeLogMarkup("<code>&lt;img src=x onerror=alert(1)&gt; &amp; text</code>"),
    [{ tag: "code", children: ["<img src=x onerror=alert(1)> & text"] }],
  );
});

test("keeps ordinary less-than comparisons as text", () => {
  assert.deepEqual(parseSafeLogMarkup("1 < 2 and 3 > 2"), ["1 < 2 and 3 > 2"]);
});
