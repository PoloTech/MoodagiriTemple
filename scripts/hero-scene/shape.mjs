// Turns the Malayalam lines below into outlines for scene.py (name.json).
// Only needed when the words change:
//   npm install --no-save harfbuzzjs
//   node scripts/hero-scene/shape.mjs <Manjari-Bold.ttf>
import * as hb from "harfbuzzjs";
import { readFileSync, writeFileSync } from "node:fs";

const lines = {
  name: "മൂഡഗിരി",
  title: "ശ്രീ വെങ്കിടാചലപതി ക്ഷേത്രം",
  narayana: "ഓം നമോ നാരായണായഃ",
  venkitesa: "ഓം നമോ വെങ്കിടേശായ നമഃ",
};

const font = new hb.Font(
  new hb.Face(new hb.Blob(readFileSync(process.argv[2]))),
);

const shape = (text) => {
  const buffer = new hb.Buffer();
  buffer.addText(text);
  buffer.guessSegmentProperties();
  hb.shape(font, buffer);
  let x = 0;
  const c = [];
  for (const glyph of buffer.getGlyphInfosAndPositions()) {
    if (!glyph.codepoint) throw new Error(`Missing letter in: ${text}`);
    const at = [x + (glyph.xOffset || 0), glyph.yOffset || 0];
    const path = font.glyphToPath(glyph.codepoint);
    for (const [, command, rest] of path.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
      const points = (rest.match(/-?[\d.]+/g) || []).map(Number);
      c.push([
        glyph.codepoint,
        x,
        command,
        ...points.map((n, i) => n + at[i % 2]),
      ]);
    }
    x += glyph.xAdvance;
  }
  return { w: x, c };
};

const shaped = Object.fromEntries(
  Object.entries(lines).map(([key, text]) => [key, shape(text)]),
);
writeFileSync(new URL("name.json", import.meta.url), JSON.stringify(shaped));
