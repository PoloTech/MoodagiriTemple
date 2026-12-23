// Draws the site's temporary artwork: original illustrations in the flat
// ochre / vermilion / leaf-green language of Kerala temple murals. They stand
// in until real temple photography is supplied, and depict generic Kerala
// temple scenes, not this temple's actual buildings.
//
//   node scripts/generate-art.mjs [scene ...]
//
// Output: src/assets/art/<scene>.webp
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const OUT = new URL("../src/assets/art/", import.meta.url);
const C = {
  night: "#1d100e",
  brown: "#3a201a",
  maroon: "#6a2027",
  red: "#a5382b",
  orange: "#cf6b36",
  ochre: "#dc9b45",
  gold: "#e8bd6c",
  pale: "#f5dfae",
  ivory: "#f6ecd8",
  leaf: "#3f5a42",
  deep: "#20342e",
  teal: "#2c4a4a",
};

let seed = 1;
const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + (seed / 2147483647) * (b - a);
};
const n = (v) => Math.round(v * 10) / 10;
const range = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join("");
const at = (x, y, s, body, flip = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${(n(s * 100) / 100) * flip} ${n(s * 100) / 100})">${body}</g>`;

const defs = `<defs>
  <linearGradient id="brass"><stop offset="0" stop-color="#6d3d17"/><stop offset=".22" stop-color="#c98a35"/><stop offset=".42" stop-color="#fbe2a0"/><stop offset=".6" stop-color="#d59a42"/><stop offset="1" stop-color="#5b3013"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".85"/><stop offset=".35" stop-color="#f3a64a" stop-opacity=".32"/><stop offset="1" stop-color="#e8803a" stop-opacity="0"/></radialGradient>
  <linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b241f"/><stop offset="1" stop-color="#b04a30"/></linearGradient>
  <linearGradient id="roofNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#32161a"/><stop offset="1" stop-color="#74302a"/></linearGradient>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .42  0 0 0 0 .32  .9 .9 0 0 -.72"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>
</defs>`;

const sky = (w, h, stops) =>
  `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${stops
    .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
    .join(
      "",
    )}</linearGradient><rect width="${w}" height="${h}" fill="url(#sky)"/>`;

const glow = (x, y, r, o = 1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="url(#glow)" opacity="${o}"/>`;

/** Mural-style sun or moon: disc inside fine concentric rings. */
const disc = (x, y, r, fill, line) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>` +
  range(
    5,
    (i) =>
      `<circle cx="${x}" cy="${y}" r="${r + 18 + i * (15 + i * 5)}" fill="none" stroke="${line}" stroke-width="2.5" opacity="${0.5 - i * 0.09}"/>`,
  );

/** Scrolling cloud bands, drawn as stacked rounded strokes. */
const cloud = (x, y, s, c, o = 0.5) =>
  at(
    x,
    y,
    s,
    `<g fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" opacity="${o}"><path d="M-190 0H120M-120 -24H190M-60 24H230M-30 -48H100"/></g>`,
  );

const ridge = (w, h, y, amp, color, freq = 3) => {
  const p = rnd(0, 6);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return `${n(t * w)} ${n(y - amp * (0.55 * Math.sin(t * freq * 2 + p) + 0.3 * Math.sin(t * freq * 5 + p * 2) + 0.15))}`;
  });
  return `<path d="M0 ${h}L${pts.join("L")}L${w} ${h}Z" fill="${color}"/>`;
};

/** Coconut palm; origin at the foot. */
const palm = (
  x,
  y,
  s,
  { lean = 40, trunk = C.brown, leaf = C.leaf, light = "#6f8551" } = {},
) => {
  const [tx, ty] = [lean, -430];
  const fronds = [-172, -150, -122, -95, -68, -38, -14, 10, 188].map(
    (deg, i) => {
      const a = (deg * Math.PI) / 180;
      const len = 185 + (i % 3) * 18;
      const [ex, ey] = [
        tx + Math.cos(a) * len,
        ty + Math.sin(a) * len * 0.7 + 20 + 75 * Math.abs(Math.cos(a)),
      ];
      const [qx, qy] = [
        tx + Math.cos(a) * len * 0.62,
        ty + Math.sin(a) * len * 0.85 - 38,
      ];
      let leaves = "";
      for (let t = 0.1; t <= 1; t += 0.045) {
        const u = 1 - t;
        const px = u * u * tx + 2 * u * t * qx + t * t * ex;
        const py = u * u * ty + 2 * u * t * qy + t * t * ey;
        const l = 62 * Math.sin(Math.PI * (0.18 + t * 0.76));
        const dir = Math.cos(a) >= 0 ? 1 : -1;
        leaves += `M${n(px)} ${n(py)}l${n(dir * l * 0.5)} ${n(l)}M${n(px)} ${n(py)}l${n(dir * l * 0.75)} ${n(-l * 0.18)}`;
      }
      const c = i % 2 ? light : leaf;
      return `<path d="M${tx} ${ty}Q${n(qx)} ${n(qy)} ${n(ex)} ${n(ey)}${leaves}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    },
  );
  return at(
    x,
    y,
    s,
    `<path d="M-13 0Q${lean * 0.1 - 6} -240 ${tx - 7} ${ty}h14Q${lean * 0.1 + 14} -240 15 0Z" fill="${trunk}"/>` +
      fronds.join("") +
      `<g fill="${C.ochre}"><circle cx="${tx - 13}" cy="${ty + 15}" r="12"/><circle cx="${tx + 12}" cy="${ty + 18}" r="12"/><circle cx="${tx}" cy="${ty + 28}" r="12"/></g>`,
  );
};

const flame = (x, y, s = 1, halo = 70) =>
  glow(x, y - 14 * s, halo * s) +
  at(
    x,
    y,
    s,
    `<path d="M0 0C-13 -8 -11 -23 0 -42C11 -23 13 -8 0 0Z" fill="#ffb545"/><path d="M0 -2C-6 -7 -5 -15 0 -25C5 -15 6 -7 0 -2Z" fill="#fff3c9"/>`,
  );

/** Tiled Kerala roof with flared eaves. Origin: centre of the eave line. */
const roof = (w, h, rw, fill, line) => {
  const [e, r] = [w / 2, rw / 2];
  const tiles = range(Math.round(w / 15), (i) => {
    const t = (i + 0.5) / Math.round(w / 15) - 0.5;
    return `M${n(t * w * 0.96)} -3Q${n(t * (w * 0.4 + rw * 0.6))} ${n(-h * 0.36)} ${n(t * rw)} ${-h}`;
  });
  const courses = [0.25, 0.5, 0.75]
    .map((t) => {
      const half =
        (1 - t) * (1 - t) * e +
        2 * t * (1 - t) * (e * 0.45 + r * 0.55) +
        t * t * r;
      const y = -(2 * t * (1 - t) * h * 0.36 + t * t * h);
      return `M${n(-half)} ${n(y)}Q0 ${n(y + 7)} ${n(half)} ${n(y)}`;
    })
    .join("");
  return `<path d="M${-e - 12} -9Q${n(-(e * 0.45 + r * 0.55))} ${n(-h * 0.36)} ${-r} ${-h}H${r}Q${n(e * 0.45 + r * 0.55)} ${n(-h * 0.36)} ${e + 12} -9Q${e} 7 ${n(e * 0.8)} 7H${n(-e * 0.8)}Q${-e} 7 ${-e - 12} -9Z" fill="${fill}"/>
  <path d="${tiles}${courses}" fill="none" stroke="${line}" stroke-width="1.6" opacity=".5"/>
  <path d="M${-e - 12} -9Q${-e} 7 ${n(-e * 0.8)} 7H${n(e * 0.8)}Q${e} 7 ${e + 12} -9" fill="none" stroke="${C.ochre}" stroke-width="4"/>`;
};

const finial = `<path d="M-12 0H12L8 -7C17 -15 14 -28 4 -31L0 -56L-4 -31C-14 -28 -17 -15 -8 -7Z" fill="url(#brass)"/>`;

/** Carved front gable (mukhappu) that sits on a roof slope. */
const gable = (w, h, dark) =>
  `<path d="M${-w / 2 - 12} 6Q${-w * 0.2} ${-h * 0.45} 0 ${-h}Q${w * 0.2} ${-h * 0.45} ${w / 2 + 12} 6Z" fill="${dark}" stroke="${C.ochre}" stroke-width="4"/>
  ${range(7, (i) => {
    const t = (i - 3) / 4;
    return `<path d="M${n(t * w * 0.36)} 0V${n(-h * 0.62 * (1 - Math.abs(t)) - 5)}" stroke="${C.gold}" stroke-width="3" opacity=".75"/>`;
  })}
  <circle cy="${n(-h * 0.3)}" r="${n(h * 0.1)}" fill="${C.gold}"/>`;

/** Two-tier square sreekovil. Origin: centre of the ground line. */
const temple = (x, y, s, { night = false, lit = true, tiers = 2 } = {}) => {
  const rf = night ? "url(#roofNight)" : "url(#roof)";
  const line = night ? "#160b0b" : "#5a1c19";
  const wall = night ? "#53291f" : "#c98d55";
  const wood = night ? "#27120f" : "#59291d";
  const stone = night ? "#4b332c" : "#a87f5e";
  const col = (cx, h) =>
    `<path d="M${cx - 7} 0V${-h}h14V0Z" fill="${wood}"/><path d="M${cx - 12} ${-h}h24v8h-24ZM${cx - 11} -9h22v9h-22Z" fill="${C.ochre}"/>`;
  let b = `<path d="M-255 0V-20H255V0ZM-238 -20V-42H238V-20Z" fill="${stone}"/><path d="M-255 -20H255M-238 -42H238" stroke="${C.ochre}" stroke-width="3" opacity=".7"/>`;
  b += `<g transform="translate(0 -42)"><rect x="-190" y="-140" width="380" height="140" fill="${wall}"/>
    ${range(28, (i) => (Math.abs(i - 13.5) < 4 ? "" : `<path d="M${-183 + i * 13.5} -122V-22" stroke="${wood}" stroke-width="5" opacity=".75"/>`))}
    <path d="M-190 -72H-52M52 -72H190" stroke="${wood}" stroke-width="6"/>
    <rect x="-46" y="-126" width="92" height="126" fill="${wood}"/><rect x="-32" y="-114" width="64" height="114" fill="${lit ? "#f4b559" : "#140a09"}"/>
    ${lit ? `<path d="M-32 -114h64v28h-64Z" fill="#fbdc93"/>${glow(0, -55, 150)}` : ""}
    ${[-215, -140, -66, 66, 140, 215].map((c) => col(c, 140)).join("")}
    ${lit ? [-176, -103, 103, 176].map((c) => flame(c, -2, 0.42, 90)).join("") : ""}</g>`;
  b += `<path d="M-125 -262h250v-78h-250Z" fill="${wall}"/>${range(17, (i) => `<path d="M${-116 + i * 14.5} -335V-270" stroke="${wood}" stroke-width="5" opacity=".8"/>`)}`;
  b += `<g transform="translate(0 -180)">${roof(570, 122, 250, rf, line)}</g><g transform="translate(0 -188)">${gable(120, 86, wood)}</g>`;
  if (tiers > 1) {
    b += `<g transform="translate(0 -330)">${roof(370, 140, 96, rf, line)}</g><g transform="translate(0 -338)">${gable(100, 92, wood)}</g>`;
    b +=
      `<rect x="-55" y="-476" width="110" height="9" fill="${C.ochre}"/>` +
      [-36, 0, 36]
        .map((f) => `<g transform="translate(${f} -474)">${finial}</g>`)
        .join("");
  }
  return at(x, y, s, b);
};

/** Small single-roof shrine, used for the Balalayam and the hill shrine. */
const shrine = (x, y, s, { lit = true, night = false } = {}) => {
  const wood = night ? "#27120f" : "#59291d";
  return at(
    x,
    y,
    s,
    `<path d="M-165 0v-24h330V0ZM-148 -24v-20h296v20Z" fill="${night ? "#4b332c" : "#a87f5e"}"/><path d="M-165 -24h330M-148 -44h296" stroke="${C.ochre}" stroke-width="3"/>
    <rect x="-112" y="-190" width="224" height="146" fill="${night ? "#5a2d21" : "#d29a60"}"/>
    ${[-92, -72, 72, 92].map((c) => `<path d="M${c} -176V-62" stroke="${wood}" stroke-width="6" opacity=".7"/>`).join("")}
    <rect x="-52" y="-178" width="104" height="134" fill="${wood}"/><rect x="-37" y="-165" width="74" height="121" fill="${lit ? "#f4b559" : "#140a09"}"/>${lit ? glow(0, -100, 170) : ""}
    ${[-130, 130].map((c) => `<path d="M${c - 7} -44V-190h14V-44Z" fill="${wood}"/><path d="M${c - 12} -190h24v9h-24Z" fill="${C.ochre}"/>`).join("")}
    <g transform="translate(0 -190)">${roof(370, 142, 76, night ? "url(#roofNight)" : "url(#roof)", "#4a1816")}</g><g transform="translate(0 -198)">${gable(112, 92, wood)}</g>
    <g transform="translate(0 -332)">${finial}</g>`,
  );
};

/** Mirrors a right-hand profile into a lathe-turned brass form. */
const lathe = (pts) =>
  `<path d="M${pts.map(([r, y]) => `${r} ${y}`).join("L")}L${[...pts]
    .reverse()
    .map(([r, y]) => `${-r} ${y}`)
    .join("L")}Z" fill="url(#brass)"/>` +
  pts
    .filter((_, i) => i % 3 === 1)
    .map(
      ([r, y]) =>
        `<path d="M${-r} ${y}Q0 ${y + r * 0.1} ${r} ${y}" fill="none" stroke="#6d3d17" stroke-width="2" opacity=".55"/>`,
    )
    .join("");

/** Nilavilakku, the standing brass lamp. Origin: centre of its foot. */
const lamp = (x, y, s, halo = 120) =>
  at(
    x,
    y,
    s,
    glow(0, -372, halo * 2, 0.8) +
      lathe([
        [92, 0],
        [96, -10],
        [86, -20],
        [62, -30],
        [34, -46],
        [20, -66],
        [14, -90],
        [24, -98],
        [26, -108],
        [15, -118],
        [12, -170],
        [22, -180],
        [24, -192],
        [13, -202],
        [11, -262],
        [24, -272],
        [26, -284],
        [15, -294],
        [22, -306],
        [78, -322],
        [98, -344],
        [100, -354],
        [20, -352],
        [12, -368],
        [20, -380],
        [13, -394],
        [18, -410],
        [8, -428],
        [3, -462],
      ]) +
      `<ellipse cy="-354" rx="99" ry="12" fill="#7b4619"/><ellipse cy="-355" rx="80" ry="7" fill="#e3a94d"/><path d="M-12 -352L-10 -372L10 -372L12 -352Z" fill="url(#brass)"/>` +
      [-92, -48, 0, 48, 92]
        .map((f, i) => flame(f, -354 + (i % 2 ? 7 : i === 2 ? 11 : 0), 1, 34))
        .join(""),
  );

/** Hanging lamp on a chain that starts at the top edge of the picture. */
const hanging = (x, y, s = 1) =>
  `<path d="M${x} 0V${y - 62 * s}" stroke="${C.ochre}" stroke-width="${n(4 * s)}" stroke-dasharray="${n(9 * s)} ${n(4 * s)}"/>` +
  at(
    x,
    y,
    s,
    `<path d="M0 -66L-44 0M0 -66L44 0" stroke="${C.ochre}" stroke-width="3"/>${lathe(
      [
        [52, 0],
        [48, 10],
        [30, 22],
        [12, 30],
        [8, 40],
        [2, 52],
      ],
    )}<circle cy="-66" r="8" fill="${C.gold}"/>`,
  ) +
  flame(x, y + 2, s * 0.9, 130);

const person = (x, y, s, cloth = C.ivory, skin = "#5b3022", extra = "") =>
  at(
    x,
    y,
    s,
    `<path d="M-17 0L-20 -62Q0 -72 20 -62L17 0Z" fill="${cloth}"/><path d="M-20 -62Q-25 -104 -14 -112Q0 -118 14 -112Q25 -104 20 -62Q0 -70 -20 -62Z" fill="${skin}"/><circle cy="-130" r="14" fill="${skin}"/><path d="M-14 -133Q0 -156 14 -133Q6 -141 -14 -133Z" fill="#1d100e"/><path d="M-19 -58Q0 -66 19 -58" stroke="${C.ochre}" stroke-width="4" fill="none"/>${extra}`,
  );

/** Muthukkuda, the tasselled ceremonial umbrella. Origin: foot of the pole. */
const umbrella = (x, y, s, color) =>
  at(
    x,
    y,
    s,
    `<path d="M0 0V-330" stroke="${C.gold}" stroke-width="7"/><path d="M-112 -262Q-98 -352 0 -364Q98 -352 112 -262Q0 -238 -112 -262Z" fill="${color}"/>
  <path d="M-60 -253Q-50 -330 0 -364Q50 -330 60 -253M0 -364V-250" fill="none" stroke="${C.gold}" stroke-width="3" opacity=".8"/><path d="M-112 -262Q0 -238 112 -262" fill="none" stroke="${C.gold}" stroke-width="9"/>
  ${range(13, (i) => {
    const t = i / 6 - 1;
    return `<path d="M${n(t * 108)} ${n(-250 - 9 * t * t + 6)}v24" stroke="${C.pale}" stroke-width="5" stroke-linecap="round"/>`;
  })}<g transform="translate(0 -360) scale(.7)">${finial}</g>`,
  );

const stars = (w, h, count) =>
  range(
    count,
    () =>
      `<circle cx="${n(rnd(0, w))}" cy="${n(rnd(0, h))}" r="${n(rnd(1, 3.2))}" fill="${C.pale}" opacity="${n(rnd(0.3, 0.9))}"/>`,
  );

/** Row of small clay lamps. */
const diyas = (x0, x1, y, count, s = 0.5) =>
  range(count, (i) => {
    const x = x0 + ((x1 - x0) * i) / (count - 1);
    return (
      flame(x, y - 5 * s, s, 95) +
      at(
        x,
        y,
        s,
        `<path d="M-26 -8Q0 2 26 -8Q18 16 0 16Q-18 16 -26 -8Z" fill="#9a4a2a"/>`,
      )
    );
  });

const flower = (x, y, r, c, core = C.gold) =>
  at(
    x,
    y,
    r / 20,
    range(
      8,
      (i) =>
        `<ellipse cx="0" cy="-13" rx="7" ry="13" fill="${c}" transform="rotate(${i * 45})"/>`,
    ) + `<circle r="7" fill="${core}"/>`,
  );

const marigold = (x, y, r) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${C.orange}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.72)}" fill="${C.ochre}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.36)}" fill="${C.orange}"/>`;

const garland = (x0, y0, x1, y1, sag, count, r) =>
  range(count, (i) => {
    const t = i / (count - 1);
    return marigold(
      x0 + (x1 - x0) * t,
      y0 + (y1 - y0) * t + sag * 4 * t * (1 - t),
      r,
    );
  });

const banyan = (x, y, s) =>
  at(
    x,
    y,
    s,
    `<path d="M-60 0Q-30 -120 -80 -270L-40 -280Q-10 -200 0 -290L40 -290Q30 -200 80 -270L105 -250Q50 -130 75 0Z" fill="${C.brown}"/>
  ${[
    [-190, -330, 120],
    [-70, -410, 145],
    [90, -410, 140],
    [210, -320, 115],
    [10, -310, 140],
    [-120, -270, 90],
    [140, -265, 90],
  ]
    .map(
      ([cx, cy, r], i) =>
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 ? C.leaf : "#33503d"}"/>${range(
          16,
          () => {
            const a = rnd(0, 6.28),
              d = rnd(0, r * 0.85);
            return `<path d="M${n(cx + Math.cos(a) * d)} ${n(cy + Math.sin(a) * d)}q12 -13 26 0q-12 12 -26 0" fill="#7c8f56" opacity=".75"/>`;
          },
        )}`,
    )
    .join("")}
  ${[-170, -130, 130, 175].map((c) => `<path d="M${c} -250Q${c + 8} -150 ${c - 3} -60" stroke="${C.brown}" stroke-width="5" fill="none"/>`).join("")}
  <path d="M-170 34V0H170V34ZM-190 60V34H190V60Z" fill="#b0714b"/><path d="M-170 0H170M-190 34H190" stroke="${C.ochre}" stroke-width="4"/>`,
  );

const water = (w, y0, y1, c) =>
  range(46, () => {
    const y = rnd(y0, y1),
      l = rnd(30, 190),
      x = rnd(-40, w);
    return `<path d="M${n(x)} ${n(y)}h${n(l)}" stroke="${c}" stroke-width="${n(rnd(2, 5))}" stroke-linecap="round" opacity="${n(rnd(0.15, 0.6))}"/>`;
  });

const L = [2000, 1250];
const P = [1200, 1500];

/** Sree Venkata Chalapathi, drawn from traditional iconography: standing on a
 *  lotus, discus and conch in the raised hands, one palm open in blessing, one
 *  resting on the mace. Origin: centre of the pedestal's base. */
const venkatachalapathi = (x, y, s) => {
  const [skin, edge, gold] = ["#2b2428", "#55454a", "url(#brass)"];
  const limb = (d, w) =>
    `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${skin}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const band = (cx, cy, w, a = 0) =>
    `<g transform="translate(${cx} ${cy}) rotate(${a})"><rect x="${-w / 2}" y="-6" width="${w}" height="12" rx="5" fill="${gold}"/><circle r="5" fill="${C.red}"/></g>`;
  const petals = (count, half, py, h) =>
    range(count, (i) => {
      const t = (i / (count - 1)) * 2 - 1;
      return `<path d="M${n(t * half - 17)} ${py}Q${n(t * half * 1.07 - 15)} ${py - h * 0.7} ${n(t * half * 1.1)} ${py - h}Q${n(t * half * 1.07 + 15)} ${py - h * 0.7} ${n(t * half + 17)} ${py}Z" fill="${i % 2 ? "#c9503f" : "#dd7a5a"}" stroke="${C.gold}" stroke-width="2.5"/>`;
    });
  const wreath = (side) =>
    range(23, (i) => {
      const t = i / 22;
      const gx = side * (62 * (1 - t ** 5) + 4 * Math.sin(t * 9));
      return marigold(gx, -462 + t * 262, 12.5);
    });
  const discus = `<g transform="translate(-140 -478)"><circle r="33" fill="${C.maroon}" stroke="${C.gold}" stroke-width="7"/>${range(12, (i) => `<path d="M0 -30V-9" stroke="${C.gold}" stroke-width="4" transform="rotate(${i * 30})"/>`)}<circle r="9" fill="${C.gold}"/>${range(4, (i) => `<path d="M-9 -36Q0 -47 0 -60Q0 -47 9 -36Z" fill="#ffb545" transform="rotate(${i * 90})"/>`)}</g>`;
  const conch = `<g transform="translate(140 -478) scale(.36)"><path d="M-14 -138Q-22 -120 -34 -112Q-98 -78 -82 -8Q-68 56 6 134Q18 120 20 96Q90 44 84 -34Q78 -96 26 -112Q8 -120 2 -138Z" fill="${C.ivory}" stroke="${C.gold}" stroke-width="12"/><path d="M-34 -112Q0 -92 26 -112M-66 -84Q0 -50 62 -84M-84 -40Q-20 -4 34 -40" fill="none" stroke="#b98546" stroke-width="10"/></g>`;
  return at(
    x,
    y,
    s,
    // Prabhavali, the flame-edged arch of light behind the Lord
    `<path d="M-196 -40V-470Q-190 -700 0 -742Q190 -700 196 -470V-40" fill="#6b2520" opacity=".75"/><path d="M-196 -40V-470Q-190 -700 0 -742Q190 -700 196 -470V-40" fill="none" stroke="${gold}" stroke-width="16"/>` +
      range(25, (i) => {
        const a = Math.PI * (1 + i / 24);
        const [px, py] = [205 * Math.cos(a), -500 + 250 * Math.sin(a)];
        return `<path d="M-9 4Q-8 -14 0 -30Q8 -14 9 4Z" fill="${C.ochre}" transform="translate(${n(px)} ${n(py)}) rotate(${n((a * 180) / Math.PI + 90)})"/>`;
      }) +
      glow(0, -430, 300, 0.8) +
      `<path d="M-168 0H168L150 -24H-150Z" fill="${gold}"/>` +
      petals(11, 128, -22, 34) +
      `<ellipse cy="-54" rx="122" ry="13" fill="${gold}"/>` +
      // Raised arms, with their emblems
      limb("M-62 -432Q-120 -400 -140 -418", 27) +
      limb("M62 -432Q120 -400 140 -418", 27) +
      `<path d="M-151 -414Q-152 -438 -141 -446Q-129 -438 -128 -412Z" fill="${skin}" stroke="${edge}" stroke-width="2"/><path d="M151 -414Q152 -438 141 -446Q129 -438 128 -412Z" fill="${skin}" stroke="${edge}" stroke-width="2"/>` +
      band(-116, -411, 30, 100) +
      band(116, -411, 30, 80) +
      discus +
      conch +
      // Feet and the yellow silk
      `<path d="M-58 -58Q-56 -78 -34 -82H-12V-58ZM58 -58Q56 -78 34 -82H12V-58Z" fill="${skin}"/><path d="M-54 -80H-10M10 -80H54" stroke="${gold}" stroke-width="9"/>` +
      `<path d="M-56 -318Q-88 -200 -66 -88H-6L0 -130L6 -88H66Q88 -200 56 -318Z" fill="#dd9f36"/><path d="M-60 -280Q-20 -230 0 -130Q20 -230 60 -280M-70 -220Q-44 -170 -40 -90M70 -220Q44 -170 40 -90M-74 -170Q-60 -130 -58 -90M74 -170Q60 -130 58 -90" fill="none" stroke="#a5571f" stroke-width="4"/><path d="M-66 -90H-6M6 -90H66" stroke="${C.red}" stroke-width="10"/>` +
      `<path d="M-13 -300L-22 -120L0 -98L22 -120L13 -300Z" fill="${C.red}" stroke="${C.gold}" stroke-width="3"/>${range(5, (i) => `<path d="M-15 ${-268 + i * 34}L0 ${-256 + i * 34}L15 ${-268 + i * 34}" fill="none" stroke="${C.gold}" stroke-width="3"/>`)}` +
      // Body
      `<path d="M-84 -448Q-46 -470 0 -470Q46 -470 84 -448Q76 -376 56 -318H-56Q-76 -376 -84 -448Z" fill="${skin}" stroke="${edge}" stroke-width="2"/><path d="M-19 -500H19V-462H-19Z" fill="${skin}"/>` +
      `<path d="M-40 -462Q0 -418 40 -462M-34 -466Q0 -388 34 -466" fill="none" stroke="${C.gold}" stroke-width="6"/><path d="M0 -432L13 -416L0 -396L-13 -416Z" fill="${C.red}" stroke="${C.gold}" stroke-width="4"/><path d="M-30 -464Q-16 -370 0 -352Q16 -370 30 -464" fill="none" stroke="${C.pale}" stroke-width="3" stroke-dasharray="4 3"/>` +
      `<path d="M-62 -330Q0 -314 62 -330V-306Q0 -290 -62 -306Z" fill="${gold}"/><circle cy="-311" r="12" fill="${C.red}" stroke="${C.gold}" stroke-width="4"/>` +
      // Lowered arms: blessing palm, and the hand upon the mace
      `<rect x="100" y="-262" width="12" height="112" rx="4" fill="${gold}"/><path d="M106 -156Q78 -146 80 -110Q84 -76 106 -70Q128 -76 132 -110Q134 -146 106 -156Z" fill="${gold}"/><path d="M82 -122H130M84 -98H128" stroke="#7b4619" stroke-width="3"/>` +
      limb("M-78 -434Q-112 -370 -108 -286", 29) +
      limb("M78 -434Q112 -370 106 -286", 29) +
      band(-102, -382, 36, -12) +
      band(102, -382, 36, 12) +
      band(-109, -296, 34) +
      band(107, -296, 34) +
      `<path d="M-124 -290H-93L-92 -248H-125Z" fill="${skin}"/>${[-120, -112.5, -105, -97.5].map((fx, i) => `<path d="M${fx} -252V${[-226, -218, -219, -227][i]}" stroke="${edge}" stroke-width="8.5" stroke-linecap="round"/><path d="M${fx} -252V${[-226, -218, -219, -227][i]}" stroke="${skin}" stroke-width="6" stroke-linecap="round"/>`).join("")}<path d="M-92 -276Q-82 -266 -84 -250" fill="none" stroke="${skin}" stroke-width="8" stroke-linecap="round"/>${flower(-109, -262, 9, C.gold, C.red)}` +
      `<path d="M91 -290H122L124 -262Q108 -254 90 -262Z" fill="${skin}"/>${[0, 1, 2, 3].map((i) => `<path d="M93 ${-266 + i * 7}Q107 ${-259 + i * 7} 120 ${-266 + i * 7}" fill="none" stroke="${edge}" stroke-width="8.5" stroke-linecap="round"/><path d="M93 ${-266 + i * 7}Q107 ${-259 + i * 7} 120 ${-266 + i * 7}" fill="none" stroke="${skin}" stroke-width="6" stroke-linecap="round"/>`).join("")}` +
      wreath(-1) +
      wreath(1) +
      flower(0, -190, 19, C.ivory, C.red) +
      // Face, namam and makara earrings
      `<path d="M-37 -536Q-38 -492 -18 -478Q0 -468 18 -478Q38 -492 37 -536Z" fill="${skin}" stroke="${edge}" stroke-width="2"/><path d="M-26 -546H-6Q-8 -520 0 -508Q8 -520 6 -546H26Q28 -514 15 -503Q0 -496 -15 -503Q-28 -514 -26 -546Z" fill="${C.ivory}"/><path d="M-5 -548H5L2 -510H-2Z" fill="${C.red}"/><path d="M-10 -487Q0 -481 10 -487" fill="none" stroke="#c9836f" stroke-width="3.5" stroke-linecap="round"/><circle cy="-476" r="3.4" fill="${C.ivory}"/>` +
      [-1, 1]
        .map(
          (d) =>
            `<path d="M${d * 38} -532Q${d * 60} -528 ${d * 54} -506" fill="none" stroke="${C.gold}" stroke-width="6"/><circle cx="${d * 51}" cy="-497" r="13" fill="${gold}"/><circle cx="${d * 51}" cy="-497" r="5" fill="${C.red}"/>`,
        )
        .join("") +
      // Kiritam, the tall crown
      `<path d="M-46 -540Q0 -552 46 -540L42 -566Q36 -640 15 -668H-15Q-36 -640 -42 -566Z" fill="${gold}"/><path d="M-46 -540Q0 -552 46 -540L43 -560Q0 -572 -43 -560Z" fill="${C.red}" stroke="${C.gold}" stroke-width="3"/>${[-590, -616, -642].map((cy, i) => `<path d="M${-38 + i * 7} ${cy}Q0 ${cy - 10} ${38 - i * 7} ${cy}" fill="none" stroke="#7b4619" stroke-width="3"/>`).join("")}<path d="M0 -636L13 -604L0 -574L-13 -604Z" fill="${C.red}" stroke="${C.pale}" stroke-width="3"/><g transform="translate(0 -664) scale(.72)">${finial}</g>`,
  );
};

const poojaPlate =
  (shift) =>
  ([w, h]) =>
    sky(w, h, [
      [0, "#7b2526"],
      [1, "#a13a2b"],
    ]) +
    range(9, (r) =>
      range(15, (c) =>
        at(
          c * 145 + (r % 2 ? 72 : 0),
          r * 145 + 20,
          1,
          `<path d="M0 -26Q12 -12 26 0Q12 12 0 26Q-12 12 -26 0Q-12 -12 0 -26Z" fill="none" stroke="${C.ochre}" stroke-width="3" opacity=".28"/>`,
        ),
      ),
    ) +
    `<g transform="translate(${shift} 0)">` +
    `<ellipse cx="1000" cy="690" rx="655" ry="475" fill="#35110f" opacity=".5"/><ellipse cx="1000" cy="640" rx="640" ry="465" fill="url(#brass)"/><ellipse cx="1000" cy="640" rx="585" ry="418" fill="#8b5120"/><ellipse cx="1000" cy="652" rx="570" ry="402" fill="#d9a04b"/><ellipse cx="1000" cy="652" rx="430" ry="292" fill="none" stroke="#8b5120" stroke-width="4" opacity=".6"/>` +
    range(26, (i) =>
      marigold(
        1000 + 500 * Math.cos((i * Math.PI) / 13),
        652 + 345 * Math.sin((i * Math.PI) / 13),
        37,
      ),
    ) +
    range(12, (i) =>
      flower(
        690 + (i % 4) * 58 + rnd(-26, 26),
        480 + Math.floor(i / 4) * 62 + rnd(-20, 20),
        36,
        i % 3 ? C.ivory : C.red,
      ),
    ) +
    [
      [1190, 520],
      [1310, 590],
    ]
      .map(([x, y]) =>
        at(
          x,
          y,
          1.1,
          `<circle r="78" fill="#6b3a20"/><circle r="66" fill="${C.ivory}"/><circle r="42" fill="#d8c9a6"/>`,
        ),
      )
      .join("") +
    [
      [800, 800, C.red],
      [935, 850, C.ochre],
      [1070, 850, C.ivory],
    ]
      .map(([x, y, c]) =>
        at(
          x,
          y,
          1,
          `<ellipse rx="58" ry="46" fill="url(#brass)"/><ellipse cy="-5" rx="46" ry="33" fill="${c}"/>`,
        ),
      )
      .join("") +
    range(5, (i) =>
      at(
        1200 + i * 26,
        800 - i * 5,
        1,
        `<path d="M0 70Q-50 0 0 -80Q50 0 0 70Z" fill="${i % 2 ? C.leaf : "#5c7a4c"}" stroke="#26402f" stroke-width="3" transform="rotate(${-40 + i * 24})"/>`,
      ),
    ) +
    glow(1000, 610, 320) +
    at(
      1000,
      660,
      1.5,
      `<path d="M-60 -20Q0 10 60 -20Q48 34 0 38Q-48 34 -60 -20Z" fill="url(#brass)"/>`,
    ) +
    flame(1000, 645, 2.6, 110) +
    `</g>` +
    garland(-40, 90, 700, -40, 110, 26, 32) +
    garland(1300, -40, 2040, 90, 110, 26, 32);

const scenes = {
  "temple-dusk": [
    L,
    ([w, h]) =>
      sky(w, h, [
        [0, "#471b22"],
        [0.35, "#a03e2e"],
        [0.6, "#dc8a43"],
        [0.76, "#f0c57d"],
      ]) +
      disc(1420, 440, 190, "#f8d995", C.pale) +
      cloud(420, 250, 1.3, C.ochre, 0.4) +
      cloud(900, 420, 0.9, C.pale, 0.3) +
      cloud(1810, 260, 0.9, C.pale, 0.45) +
      ridge(w, h, 790, 90, "#a65238") +
      ridge(w, h, 860, 60, "#70302c", 4) +
      palm(1000, 960, 1, { lean: -40, leaf: "#29332a", light: "#46533a" }) +
      palm(1130, 960, 0.72, { leaf: "#29332a", light: "#46533a" }) +
      palm(1880, 970, 1.25, { lean: 30, leaf: "#29332a", light: "#46533a" }) +
      palm(1780, 960, 0.9, { lean: -45, leaf: "#29332a", light: "#46533a" }) +
      `<rect y="940" width="${w}" height="320" fill="#4a211f"/>` +
      temple(1430, 950, 1.12) +
      `<rect y="985" width="${w}" height="270" fill="#5d2927"/><g opacity=".28" transform="translate(0 1985) scale(1 -1)">${temple(1430, 990, 1.12)}</g>${glow(1430, 1110, 230, 0.8)}` +
      range(
        4,
        (i) =>
          `<rect x="${1070 - i * 25}" y="${948 + i * 13}" width="${720 + i * 50}" height="13" fill="${i % 2 ? "#7d4434" : "#965640"}"/>`,
      ) +
      water(w, 1010, 1240, C.ochre) +
      diyas(1090, 1770, 950, 13, 0.42),
  ],

  "sanctum-lamps": [
    L,
    ([w, h]) =>
      sky(w, h, [
        [0, "#170c0b"],
        [0.6, "#41191a"],
        [1, "#5f2822"],
      ]) +
      glow(1400, 640, 900, 0.75) +
      range(4, (i) => {
        const k = 1 - i * 0.18;
        return `<path d="M${n(1400 - 520 * k)} 1090V${n(760 - 500 * k)}h${n(1040 * k)}V1090Z" fill="${["#2b1311", "#4a201a", "#6b2b20", "#8b3b25"][i]}" stroke="${C.ochre}" stroke-width="5"/>`;
      }) +
      `<rect x="1230" y="540" width="340" height="550" fill="#c56a2c"/><rect x="1262" y="575" width="276" height="515" fill="#8d3c22"/>` +
      glow(1400, 800, 520) +
      lamp(1400, 1090, 0.92, 170) +
      garland(1230, 545, 1570, 545, 70, 19, 14) +
      range(
        3,
        (i) =>
          `<rect x="${860 - i * 70}" y="${1090 + i * 52}" width="${1080 + i * 140}" height="52" fill="${["#7c3b2a", "#64301f", "#4b241b"][i]}"/><path d="M${860 - i * 70} ${1090 + i * 52}h${1080 + i * 140}" stroke="${C.ochre}" stroke-width="4"/>`,
      ) +
      lamp(1010, 1140, 0.82) +
      lamp(1790, 1140, 0.82) +
      hanging(1130, 420, 1) +
      hanging(1670, 420, 1) +
      hanging(960, 270, 0.75) +
      hanging(1840, 270, 0.75) +
      hanging(700, 360, 0.62) +
      hanging(480, 230, 0.5) +
      diyas(850, 1950, 1200, 14, 0.55),
  ],

  "festival-night": [
    L,
    ([w, h]) =>
      sky(w, h, [
        [0, "#13191d"],
        [0.5, "#253a3b"],
        [0.8, "#6a3a2c"],
        [1, "#8c432b"],
      ]) +
      stars(w, 560, 90) +
      disc(1690, 260, 95, C.pale, C.gold) +
      ridge(w, h, 830, 70, "#1b2a29") +
      palm(860, 960, 0.95, {
        lean: -30,
        leaf: "#162622",
        light: "#26392f",
        trunk: "#1a1512",
      }) +
      palm(1930, 980, 1.2, {
        lean: -50,
        leaf: "#162622",
        light: "#26392f",
        trunk: "#1a1512",
      }) +
      temple(1370, 980, 0.95, { night: true }) +
      `<rect y="975" width="${w}" height="280" fill="#4b241b"/>` +
      glow(1370, 1000, 700, 0.6) +
      umbrella(980, 1090, 1, C.red) +
      umbrella(1180, 1060, 0.86, C.ochre) +
      umbrella(1560, 1060, 0.86, C.leaf) +
      umbrella(1770, 1090, 1, C.red) +
      [900, 980, 1060, 1180, 1270, 1480, 1560, 1665, 1770, 1850]
        .map((x, i) =>
          person(
            x,
            1130 - (i % 3) * 14,
            0.92,
            i % 3 === 1 ? C.red : C.ivory,
            "#8a5438",
          ),
        )
        .join("") +
      diyas(40, 1960, 1165, 24, 0.55) +
      diyas(0, 2000, 1225, 18, 0.75),
  ],

  journey: [
    P,
    ([w, h]) =>
      sky(w, h, [
        [0, "#d98c46"],
        [0.35, "#efc27a"],
        [0.55, "#f7e3b8"],
      ]) +
      disc(830, 380, 130, "#c9523a", C.red) +
      cloud(300, 260, 1, C.ivory, 0.7) +
      cloud(1000, 610, 0.7, C.ivory, 0.6) +
      ridge(w, h, 770, 130, "#c9824c", 2) +
      ridge(w, h, 880, 90, "#93794a", 3) +
      shrine(330, 795, 0.52) +
      palm(200, 850, 0.55) +
      palm(470, 850, 0.48, { lean: -30 }) +
      ridge(w, h, 1010, 60, "#5f7049", 3) +
      ridge(w, h, 1130, 50, C.leaf, 2) +
      `<path d="M320 800Q560 900 420 1010Q260 1130 720 1220Q1010 1290 820 1500H1200V1500H520Q800 1330 520 1240Q120 1130 330 1000Q470 900 320 800Z" fill="#e2b273"/>` +
      [
        [500, 1205, 0.75],
        [610, 1238, 0.88],
        [735, 1280, 1.02],
        [865, 1335, 1.18],
      ]
        .map(([x, y, s], i) =>
          person(
            x,
            y,
            s,
            i % 2 ? C.ochre : C.ivory,
            "#5b3022",
            i === 1 || i === 3
              ? `<path d="M22 -80V-190" stroke="${C.brown}" stroke-width="5"/><path d="M-42 -180Q22 -232 86 -180Z" fill="#a98443" stroke="${C.brown}" stroke-width="3"/>`
              : i === 2
                ? `<path d="M-26 -146h52l-7 -26h-38Z" fill="${C.red}"/>`
                : "",
          ),
        )
        .join("") +
      palm(1060, 1420, 1.5, { lean: -80 }) +
      ridge(w, h, 1465, 25, C.deep, 3),
  ],

  silence: [
    P,
    ([w, h]) =>
      sky(w, h, [
        [0, "#1c3033"],
        [0.5, "#3f6260"],
        [0.8, "#87967a"],
      ]) +
      disc(860, 300, 100, "#dfe0bd", "#dfe0bd") +
      stars(w, 480, 30) +
      ridge(w, h, 790, 100, "#335150") +
      ridge(w, h, 900, 70, "#264240", 4) +
      palm(140, 1150, 1.35, {
        lean: 60,
        trunk: "#1b2a28",
        leaf: "#1b3531",
        light: "#2c4a41",
      }) +
      `<g>${shrine(620, 1170, 1.75, { lit: false, night: true })}</g>` +
      `<path d="M812 700l70 46 -30 60 48 40 -62 -4 -52 -60ZM330 760l50 40 -32 34 -44 -20Z" fill="#203735"/>` +
      `<g fill="none" stroke="#24382d" stroke-linecap="round"><path stroke-width="24" d="M900 560Q850 700 870 850T840 1170"/><path stroke-width="15" d="M880 680Q780 740 790 900T740 1170M895 760Q980 900 960 1175"/><path stroke-width="9" d="M860 850Q800 960 815 1172M790 840Q690 850 700 780"/></g>` +
      range(80, () => {
        const x = rnd(760, 1050),
          y = rnd(470, 660);
        return `<path d="M${n(x)} ${n(y)}q20 -22 44 0q-20 20 -44 0" fill="${rnd() > 0.5 ? "#4f7352" : "#31543f"}"/>`;
      }) +
      `<path d="M0 1165H${w}V1500H0Z" fill="#1b302b"/><path d="M510 1170h220l40 66H470ZM470 1236h300l50 74H420Z" fill="#56665a"/><path d="M510 1170h220M470 1236h300" stroke="#9aa588" stroke-width="4"/>` +
      `<g transform="translate(612 1212) rotate(-14)" fill="none" stroke="${C.gold}" stroke-width="7"><circle r="13"/><path d="M13 0H66M52 0v15M64 0v15"/></g>${glow(640, 1206, 90, 0.5)}<rect x="596" y="1030" width="48" height="42" rx="4" fill="url(#brass)"/><path d="M606 1030v-15a14 14 0 0 1 28 0v15" fill="none" stroke="${C.ochre}" stroke-width="7"/>` +
      range(110, () => {
        const x = rnd(0, w),
          y = rnd(1200, 1490);
        return Math.abs(x - 620) < 215 && y < 1330
          ? ""
          : `<path d="M${n(x)} ${n(y)}q-8 -30 -22 -46M${n(x)} ${n(y)}q2 -36 4 -58M${n(x)} ${n(y)}q10 -28 26 -40" fill="none" stroke="${rnd() > 0.5 ? "#4f7352" : "#365a47"}" stroke-width="5" stroke-linecap="round"/>`;
      }),
  ],

  return: [
    P,
    ([w, h]) =>
      sky(w, h, [
        [0, "#b24a31"],
        [0.35, "#e09a4c"],
        [0.62, "#f8dfa8"],
      ]) +
      `<g opacity=".28">${range(24, (i) => `<path d="M600 700L${n(600 + 1300 * Math.cos((i * Math.PI) / 12))} ${n(700 + 1300 * Math.sin((i * Math.PI) / 12))}l70 70Z" fill="${C.ivory}"/>`)}</g>` +
      disc(600, 600, 260, "#fbe7b5", C.ivory) +
      ridge(w, h, 890, 70, "#a3623c") +
      palm(110, 1120, 1.45, { lean: 50 }) +
      palm(1090, 1120, 1.55, { lean: -55 }) +
      palm(270, 1080, 0.9, { lean: -20 }) +
      palm(950, 1080, 0.85) +
      `<path d="M0 1065H${w}V1500H0Z" fill="#c4794a"/><path d="M0 1065H${w}" stroke="${C.ochre}" stroke-width="5"/>` +
      shrine(600, 1110, 1.5) +
      garland(405, 838, 795, 838, 62, 23, 14) +
      lamp(300, 1180, 0.55) +
      lamp(900, 1180, 0.55) +
      range(
        4,
        (i) =>
          `<ellipse cx="600" cy="1250" rx="${210 - i * 50}" ry="${54 - i * 13}" fill="${[C.ivory, C.red, C.ochre, C.ivory][i]}"/>`,
      ) +
      range(14, (i) =>
        marigold(
          600 + 185 * Math.cos((i * Math.PI) / 7),
          1250 + 46 * Math.sin((i * Math.PI) / 7),
          11,
        ),
      ) +
      [
        [90, 1390],
        [230, 1430],
        [370, 1465],
        [830, 1465],
        [970, 1430],
        [1110, 1390],
        [160, 1300],
        [1040, 1300],
      ]
        .map(([x, y], i) =>
          person(
            x,
            y,
            1.45,
            [C.ivory, C.red, C.ivory, C.leaf][i % 4],
            "#5b3022",
          ),
        )
        .join(""),
  ],

  deity: [
    P,
    ([w, h]) => {
      return (
        sky(w, h, [
          [0, "#210f0e"],
          [1, "#4c1c1c"],
        ]) +
        glow(600, 760, 760, 0.9) +
        range(4, (i) => {
          const x = 90 + i * 42,
            y = 400 + i * 22,
            top = 60 + i * 52;
          return `<path d="M${x} 1260V${y}H${x - 45 + i * 8}Q${380 + i * 12} ${y - 70} 600 ${top}Q${820 - i * 12} ${y - 70} ${1245 - x - i * 8} ${y}H${1200 - x}V1260Z" fill="${["#3b1716", "#6a2027", "#4a1b19", "#8a3325"][i]}" stroke="${C.ochre}" stroke-width="${i % 2 ? 4 : 8}"/>`;
        }) +
        range(
          9,
          (i) =>
            `<path d="M${520 + i * 20} 400V${n(400 - 105 * (1 - Math.abs(i - 4) / 5))}" stroke="${C.gold}" stroke-width="5"/>`,
        ) +
        garland(232, 485, 968, 485, 26, 33, 13) +
        `<rect x="352" y="525" width="496" height="735" fill="#a9512a" stroke="${C.gold}" stroke-width="10"/><rect x="380" y="553" width="440" height="707" fill="#7a3020"/>` +
        glow(600, 900, 460) +
        venkatachalapathi(600, 1256, 0.93) +
        range(
          3,
          (i) =>
            `<rect x="${70 - i * 60}" y="${1255 + i * 82}" width="${1060 + i * 120}" height="84" fill="${["#83402b", "#693222", "#4e251b"][i]}"/><path d="M0 ${1255 + i * 82}H1200" stroke="${C.ochre}" stroke-width="4"/>`,
        ) +
        lamp(210, 1330, 0.85) +
        lamp(990, 1330, 0.85) +
        diyas(110, 1090, 1425, 11, 0.7)
      );
    },
  ],

  pooja: [L, poojaPlate(0)],

  // Same still life with the plate to the right, leaving room for a title.
  "pooja-header": [L, poojaPlate(480)],

  lamp: [
    P,
    ([w, h]) =>
      sky(w, h, [
        [0, "#1c0e0d"],
        [0.7, "#4a1b1b"],
        [1, "#6e2c22"],
      ]) +
      glow(600, 480, 720, 0.95) +
      range(
        5,
        (i) =>
          `<circle cx="600" cy="470" r="${280 + i * 62}" fill="none" stroke="${C.ochre}" stroke-width="3" opacity="${n((0.5 - i * 0.08) * 10) / 10}"/>`,
      ) +
      range(
        28,
        (i) =>
          `<path d="M600 145q-16 -30 0 -62q16 32 0 62Z" fill="${C.ochre}" opacity=".65" transform="rotate(${(i * 360) / 28} 600 470)"/>`,
      ) +
      `<rect y="1290" width="${w}" height="210" fill="#81402a"/><path d="M0 1290H1200" stroke="${C.ochre}" stroke-width="5"/>` +
      glow(600, 1310, 520, 0.55) +
      lamp(600, 1350, 2.35, 125) +
      range(20, (i) =>
        flower(
          330 + 270 * (1 + Math.cos((i * Math.PI) / 10)),
          1372 + 66 * Math.sin((i * Math.PI) / 10),
          28,
          i % 2 ? C.ivory : C.orange,
        ),
      ),
  ],

  grounds: [
    L,
    ([w, h]) =>
      sky(w, h, [
        [0, "#e7b568"],
        [0.6, "#f8e6bf"],
      ]) +
      disc(430, 270, 100, "#d2673c", C.orange) +
      cloud(870, 210, 1.2, C.ivory, 0.8) +
      cloud(1580, 300, 1, C.ivory, 0.8) +
      ridge(w, h, 640, 100, "#b48c57") +
      ridge(w, h, 730, 60, "#7d8a55", 4) +
      [90, 250, 760, 1720, 1900]
        .map((x, i) =>
          palm(x, 850, 0.8 + (i % 3) * 0.22, { lean: i % 2 ? 45 : -40 }),
        )
        .join("") +
      temple(1230, 850, 0.95, { lit: false }) +
      `<path d="M0 838H${w}V1250H0Z" fill="#d39a5c"/>` +
      banyan(420, 960, 1.05) +
      `<path d="M1090 850H1370L1640 1250H820Z" fill="#eac58c"/>${range(6, (i) => `<path d="M${n(1090 - i * i * 7.5)} ${n(850 + i * i * 11)}H${n(1370 + i * i * 7.5)}" stroke="#b67a49" stroke-width="4"/>`)}` +
      [
        [1140, 985, 0.62],
        [1290, 1035, 0.75],
        [1350, 1040, 0.75],
      ]
        .map(([x, y, s], i) => person(x, y, s, i === 1 ? C.red : C.ivory))
        .join("") +
      `<path d="M0 1110Q400 1060 860 1190L820 1250H0ZM2000 1080Q1750 1100 1620 1200L1650 1250H2000Z" fill="#7d8a55"/>` +
      range(90, () => {
        const left = rnd() > 0.35;
        const x = left ? rnd(0, 800) : rnd(1660, 2000);
        return `<path d="M${n(x)} ${n(rnd(1165, 1245))}q-5 -24 -14 -36m14 36q3 -26 12 -40" stroke="${C.leaf}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      }),
  ],
};

scenes.village = [
  P,
  ([w, h]) =>
    sky(w, h, [
      [0, "#e3a45a"],
      [0.45, "#f8e3b4"],
    ]) +
    disc(300, 330, 105, "#cf5b38", C.orange) +
    cloud(820, 240, 1.1, C.ivory, 0.8) +
    cloud(560, 470, 0.7, C.ivory, 0.6) +
    ridge(w, h, 690, 110, "#b98e5a", 2) +
    ridge(w, h, 780, 70, "#83895a", 3) +
    [80, 210, 930, 1060, 1160]
      .map((x, i) =>
        palm(x, 880, 0.85 + (i % 3) * 0.2, { lean: i % 2 ? 45 : -40 }),
      )
      .join("") +
    `<path d="M0 860H${w}V${h}H0Z" fill="#6f8551"/>` +
    range(
      7,
      (i) =>
        `<path d="M0 ${n(885 + i * i * 12)}Q600 ${n(865 + i * i * 13)} ${w} ${n(890 + i * i * 12)}V${n(885 + (i + 1) ** 2 * 12)}H0Z" fill="${i % 2 ? "#91a05c" : "#5d7a4a"}"/>`,
    ) +
    at(
      600,
      900,
      1,
      `<rect x="-150" y="-120" width="300" height="120" fill="#e2b27a"/><rect x="-28" y="-92" width="56" height="92" fill="#59291d"/>${[-100, 78].map((x) => `<rect x="${x}" y="-84" width="36" height="42" fill="#59291d"/>`).join("")}${[-138, -52, 52, 138].map((x) => `<path d="M${x} 0V-120" stroke="#59291d" stroke-width="8"/>`).join("")}<g transform="translate(0 -120)">${roof(400, 105, 210, "url(#roof)", "#5a1c19")}</g><path d="M-175 0H175V16H-175Z" fill="#a87f5e"/>`,
    ) +
    `<path d="M640 905Q760 1020 610 1130Q420 1270 640 1500H980Q640 1290 800 1130Q900 1010 690 905Z" fill="#4f8583"/>` +
    range(16, (i) => {
      const y = 960 + i * 34;
      const x = 660 + 60 * Math.sin(i * 0.7);
      return `<path d="M${n(x)} ${y}h${n(rnd(24, 80))}" stroke="${C.ivory}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
    }) +
    range(150, () => {
      const x = rnd(0, w),
        y = rnd(1080, 1490);
      return x > 440 && x < 980
        ? ""
        : `<path d="M${n(x)} ${n(y)}q-4 -22 -14 -34m14 34q0 -26 2 -42m-2 42q6 -20 16 -30" fill="none" stroke="${rnd() > 0.5 ? "#c3c06f" : "#3f5a42"}" stroke-width="4" stroke-linecap="round"/>`;
    }) +
    person(255, 1190, 0.95, C.red) +
    person(345, 1215, 1, C.ivory) +
    palm(1120, 1470, 1.75, { lean: -70 }),
];

const rebuildingSite =
  (dx, dy) =>
  ([cw, ch]) => {
    const [w, h] = L;
    const [x, y, s] = [1330, 1010, 1.2];
    const bamboo = (d, sw = 7) =>
      `<path d="${d}" stroke="#c99a56" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;
    // The tiers still to come, drawn as a gold outline over the finished walls.
    const outline = `<g fill="none" stroke="${C.maroon}" stroke-width="5" stroke-dasharray="15 9"><path d="M-297 -189Q-184 -224 -125 -302H125Q184 -224 297 -189Z"/><path d="M-125 -302V-339H125V-302"/><path d="M-197 -339Q-105 -380 -48 -470H48Q105 -380 197 -339Z"/><path d="M-60 -196L0 -274L60 -196M-50 -346L0 -430L50 -346M0 -470V-520"/></g>`;
    const scene =
      disc(1330, 500, 230, "#f6cf86", C.pale) +
      cloud(420, 260, 1.2, C.ochre, 0.45) +
      cloud(1840, 250, 0.9, C.pale, 0.5) +
      ridge(w, h, 830, 80, "#a5573a") +
      palm(840, 1000, 1, { lean: -40 }) +
      palm(1890, 1000, 1.25, { lean: 30 }) +
      palm(1770, 990, 0.85, { lean: -45 }) +
      `<path d="M0 990H${w}V${h}H0Z" fill="#8f4a31"/>` +
      at(
        x,
        y,
        s,
        `<path d="M-255 0V-20H255V0ZM-238 -20V-42H238V-20Z" fill="#a87f5e"/><path d="M-255 -20H255M-238 -42H238" stroke="${C.ochre}" stroke-width="3"/><path d="M-190 -42V-182H-120V-160H-60V-182H60V-160H120V-182H190V-42Z" fill="#c98d55"/>${range(4, (r) => `<path d="M-190 ${-70 - r * 28}H190" stroke="#8d5636" stroke-width="3"/>${range(8, (c) => `<path d="M${-170 + c * 48 + (r % 2) * 24} ${-70 - r * 28}v28" stroke="#8d5636" stroke-width="3"/>`)}`)}<rect x="-46" y="-168" width="92" height="126" fill="#59291d"/><rect x="-32" y="-156" width="64" height="114" fill="#f4b559"/>${glow(0, -95, 160)}${outline}
        ${[-270, -225, 225, 270].map((c) => bamboo(`M${c} 0V-380`)).join("")}${[-90, -190, -290].map((r) => bamboo(`M-285 ${r}H-205M205 ${r}H285`)).join("")}${bamboo("M-270 -10L-225 -90M-225 -100L-270 -190M270 -10L225 -90M225 -100L270 -190", 5)}`,
      ) +
      range(9, (i) => {
        const r = i < 4 ? 0 : i < 7 ? 1 : 2;
        const c = i < 4 ? i : i < 7 ? i - 4 : i - 7;
        return `<rect x="${900 + c * 62 + r * 31}" y="${1110 - r * 40}" width="58" height="37" fill="${i % 2 ? "#c9875a" : "#b8714a"}" stroke="#7c3f29" stroke-width="3"/>`;
      }) +
      person(1190, 1150, 1.05, C.ivory) +
      person(1290, 1175, 1.1, C.red) +
      person(1500, 1165, 1.05, C.ivory) +
      person(1590, 1185, 1.1, C.leaf) +
      person(1690, 1150, 1, C.ochre) +
      lamp(1400, 1180, 0.36) +
      diyas(1090, 1800, 1222, 12, 0.45);
    return (
      sky(cw, ch, [
        [0, "#6d2428"],
        [0.4, "#c5603a"],
        [0.75, "#f0bd72"],
      ]) +
      `<g transform="translate(${dx} ${dy})">${scene}<path d="M0 ${h - 2}H${w}V${h + 400}H0Z" fill="#8f4a31"/></g>`
    );
  };
scenes.rebuilding = [L, rebuildingSite(0, 0)];
scenes["rebuilding-tall"] = [P, rebuildingSite(-750, 190)];

/* ---- Seated deities (Durga Devi, Dharma Sastha) ---- */

const BRASS = "url(#brass)";
const tone = { skin: "#d9a06a", line: "#7a4022" };

/** A limb or fold of cloth: a thick rounded stroke with a fine outline. */
const limb = (d, w, fill = tone.skin, line = tone.line) =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${line}" stroke-width="${w + 5}"/><path d="${d}" stroke="${fill}" stroke-width="${w}"/></g>`;

const bangle = (x, y, w, a = 0) =>
  `<rect x="${-w / 2}" y="-5" width="${w}" height="10" rx="4" fill="${BRASS}" transform="translate(${x} ${y}) rotate(${a})"/>`;

const hand = (x, y, a = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${a})">${limb("M-7 -8V-24M0 -8V-28M7 -8V-24M11 0L17 -11", 5.5)}<ellipse rx="12" ry="13" fill="${tone.skin}"/><circle r="4" cy="-2" fill="${C.red}"/></g>`;

/** Mural-style face with long almond eyes. Origin: centre of the face. */
const face = ({ hair = "#1f1514", mark = "bindi" } = {}) =>
  `<path d="M-36 -22Q-50 30 -40 62L-26 50V-20ZM36 -22Q50 30 40 62L26 50V-20Z" fill="${hair}"/>
  <path d="M-32 -26Q-35 16 -15 34Q0 44 15 34Q35 16 32 -26Z" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>
  ${[-1, 1].map((d) => `<g transform="scale(${d} 1)"><path d="M4 -3Q14 -13 28 -5Q16 5 4 -3Z" fill="${C.ivory}" stroke="#2a1713" stroke-width="2.6"/><circle cx="15" cy="-4" r="4.6" fill="#2a1713"/><path d="M4 -15Q16 -24 29 -15" fill="none" stroke="#2a1713" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="17" r="8" fill="${BRASS}"/><circle cx="37" cy="17" r="3" fill="${C.red}"/></g>`).join("")}
  <path d="M0 -4Q-3 8 -5 12Q0 16 5 12" fill="none" stroke="${tone.line}" stroke-width="2.4" stroke-linecap="round"/><path d="M-10 22Q-4 18 0 20Q4 18 10 22Q0 31 -10 22Z" fill="#b5352f"/>
  ${mark === "bindi" ? `<circle cy="-19" r="4.5" fill="${C.red}"/>` : `<path d="M-5 -27Q0 -8 5 -27" fill="none" stroke="${C.ivory}" stroke-width="3.5"/><path d="M0 -27V-17" stroke="${C.red}" stroke-width="3"/>`}`;

/** Jewelled crown. Origin: middle of the brow. */
const crown = (h = 118) =>
  `<path d="M-38 6Q0 -8 38 6L35 -20Q32 ${-h * 0.72} 11 ${-h}H-11Q-32 ${-h * 0.72} -35 -20Z" fill="${BRASS}"/><path d="M-38 6Q0 -8 38 6L36 -11Q0 -24 -36 -11Z" fill="${C.red}" stroke="${C.gold}" stroke-width="2.5"/>${[0.36, 0.58, 0.78].map((t) => `<path d="M${n(-34 + t * 20)} ${n(-h * t)}Q0 ${n(-h * t - 8)} ${n(34 - t * 20)} ${n(-h * t)}" fill="none" stroke="#7b4619" stroke-width="2.6"/>`).join("")}<path d="M0 ${-h * 0.72}L10 ${-h * 0.46}L0 ${-h * 0.24}L-10 ${-h * 0.46}Z" fill="${C.red}" stroke="${C.pale}" stroke-width="2.5"/><g transform="translate(0 ${-h + 3}) scale(.55)">${finial}</g>`;

const necklaces = (w, y) =>
  `<path d="M${-w} ${y}Q0 ${y + 46} ${w} ${y}M${-w * 0.9} ${y - 2}Q0 ${y + 84} ${w * 0.9} ${y - 2}" fill="none" stroke="${C.gold}" stroke-width="6"/><circle cy="${y + 42}" r="8" fill="${C.red}" stroke="${C.gold}" stroke-width="3"/>`;

/** Figure seated at ease, one leg folded and one foot down. Origin: centre of
 *  the seat; the lower foot rests about 128 below it. */
const seated = ({
  cloth,
  hem = C.gold,
  blouse,
  sash = C.red,
  mark,
  crownHeight,
  back = "",
  front = "",
}) => {
  const dark = "#6b1f22";
  const wide = blouse ? 50 : 62;
  return (
    back +
    limb("M-34 -58Q-96 -52 -92 -6L-70 92", 60, cloth, dark) +
    `<path d="M-100 84L-42 80" stroke="${hem}" stroke-width="12"/><path d="M-94 94Q-104 122 -84 126H-44Q-38 108 -52 90Z" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>${bangle(-70, 95, 48, -5)}` +
    limb("M34 -58Q126 -66 132 -26Q92 6 6 6", 58, cloth, dark) +
    `<path d="M4 -22L-6 34" stroke="${hem}" stroke-width="11"/><path d="M-2 -14Q-46 -12 -54 8Q-50 24 -8 24Z" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>` +
    `<path d="M40 -76Q92 -72 116 -34M36 -56Q76 -48 96 -18M-60 -56Q-92 -30 -78 30M-44 -40Q-66 -10 -58 50" fill="none" stroke="${dark}" stroke-width="3" opacity=".65"/>` +
    `<path d="M${-wide} -252Q0 -276 ${wide} -252Q${wide - 6} -170 36 -84H-36Q${-wide + 6} -170 ${-wide} -252Z" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>` +
    (blouse
      ? `<path d="M${-wide} -250Q0 -226 ${wide} -250Q${wide} -200 42 -152H-42Q${-wide} -200 ${-wide} -250Z" fill="${blouse}"/><path d="M44 -252Q10 -180 -40 -118L-34 -84H8Q50 -160 62 -240Z" fill="${cloth}" stroke="${hem}" stroke-width="4"/>`
      : `<path d="M44 -252Q22 -160 -30 -96" fill="none" stroke="${C.ivory}" stroke-width="4"/>`) +
    `<path d="M-15 -300H15V-256H-15Z" fill="${tone.skin}"/>` +
    necklaces(blouse ? 34 : 42, -254) +
    `<path d="M-44 -100Q0 -84 44 -100V-74Q0 -58 -44 -74Z" fill="${BRASS}"/><circle cy="-80" r="10" fill="${C.red}" stroke="${C.gold}" stroke-width="3"/><path d="M-10 -66Q-14 -20 -24 8L6 -4Q14 -30 10 -66Z" fill="${sash}" stroke="${C.gold}" stroke-width="2.5"/>` +
    front +
    `<g transform="translate(0 -324)">${face({ mark })}<g transform="translate(0 -28)">${crown(crownHeight)}</g></g>`
  );
};

const discusEmblem = (x, y) =>
  `<g transform="translate(${x} ${y})"><circle r="25" fill="${C.maroon}" stroke="${C.gold}" stroke-width="6"/>${range(10, (i) => `<path d="M0 -23V-7" stroke="${C.gold}" stroke-width="3.5" transform="rotate(${i * 36})"/>`)}<circle r="7" fill="${C.gold}"/>${range(4, (i) => `<path d="M-7 -28Q0 -36 0 -46Q0 -36 7 -28Z" fill="#ffb545" transform="rotate(${i * 90})"/>`)}</g>`;

const conchEmblem = (x, y) =>
  `<g transform="translate(${x} ${y}) scale(.29)"><path d="M-14 -138Q-22 -120 -34 -112Q-98 -78 -82 -8Q-68 56 6 134Q18 120 20 96Q90 44 84 -34Q78 -96 26 -112Q8 -120 2 -138Z" fill="${C.ivory}" stroke="${C.gold}" stroke-width="14"/><path d="M-34 -112Q0 -92 26 -112M-66 -84Q0 -50 62 -84M-84 -40Q-20 -4 34 -40" fill="none" stroke="#b98546" stroke-width="11"/></g>`;

/** Devi's lion, body in profile and face to the viewer. Origin: under the rider. */
const lion = () => {
  const [coat, shade, mane] = ["#d99a48", "#8f4f22", "#9c4a24"];
  const paw = (x, y) =>
    `<path d="M${x - 26} ${y}Q${x - 28} ${y - 26} ${x} ${y - 26}Q${x + 28} ${y - 26} ${x + 26} ${y}Z" fill="${coat}" stroke="${shade}" stroke-width="3"/><path d="M${x - 8} ${y - 3}v-11M${x + 8} ${y - 3}v-11" stroke="${shade}" stroke-width="3"/>`;
  return (
    limb("M205 20Q300 10 282 -90Q270 -150 312 -170", 15, coat, shade) +
    `<path d="M300 -164Q296 -206 336 -212Q342 -176 318 -156Z" fill="${mane}"/>` +
    limb("M196 40L214 100L200 138", 46, shade, "#5e3015") +
    limb("M-120 50L-104 138", 42, shade, "#5e3015") +
    `<path d="M-190 -20Q-120 -70 40 -52Q200 -62 238 10Q246 84 180 92Q40 104 -120 92Q-200 80 -190 -20Z" fill="${coat}" stroke="${shade}" stroke-width="3"/>` +
    limb("M150 50Q196 70 160 142", 50, coat, shade) +
    limb("M-172 40L-178 142", 48, coat, shade) +
    paw(166, 162) +
    paw(-182, 162) +
    paw(-98, 154) +
    paw(208, 154) +
    `<g transform="translate(-206 -58)">${range(20, (i) => `<path d="M-20 -52Q0 -128 20 -52Z" fill="${i % 2 ? mane : "#7d3519"}" stroke="#5e2612" stroke-width="2" transform="rotate(${i * 18})"/>`)}${range(14, (i) => `<path d="M-15 -40Q0 -92 15 -40Z" fill="#c06d31" transform="rotate(${i * 25.7 + 9})"/>`)}
      <circle cx="-42" cy="-46" r="15" fill="${coat}" stroke="${shade}" stroke-width="3"/><circle cx="42" cy="-46" r="15" fill="${coat}" stroke="${shade}" stroke-width="3"/>
      <path d="M-48 -26Q0 -64 48 -26Q56 22 26 46Q0 60 -26 46Q-56 22 -48 -26Z" fill="${coat}" stroke="${shade}" stroke-width="3"/>
      ${[-1, 1].map((d) => `<g transform="scale(${d} 1)"><path d="M10 -12Q22 -24 36 -12Q22 -4 10 -12Z" fill="${C.pale}" stroke="#2a1713" stroke-width="3"/><circle cx="22" cy="-13" r="5" fill="#2a1713"/><path d="M8 -26Q24 -36 40 -24" fill="none" stroke="${shade}" stroke-width="4"/><path d="M14 27h30M14 33l28 8" stroke="${C.ivory}" stroke-width="2.4"/></g>`).join("")}
      <path d="M-22 14Q0 6 22 14Q30 34 0 44Q-30 34 -22 14Z" fill="${C.pale}"/><path d="M-12 8H12L0 22Z" fill="#4a1d14"/><path d="M0 22V30Q-8 38 -18 33M0 30Q8 38 18 33" fill="none" stroke="#4a1d14" stroke-width="3.4" stroke-linecap="round"/></g>`
  );
};

const pillar = (x, top, base) =>
  `<rect x="${x - 38}" y="${top}" width="76" height="${base - top}" fill="#7c2f2b"/><path d="M${x - 20} ${top}V${base}M${x} ${top}V${base}M${x + 20} ${top}V${base}" stroke="#54191c" stroke-width="5"/>${[top, top + 120, base - 150, base - 34].map((y, i) => `<rect x="${x - (i % 3 ? 48 : 60)}" y="${y}" width="${i % 3 ? 96 : 120}" height="${i % 3 ? 20 : 34}" rx="4" fill="${BRASS}"/>`).join("")}`;

scenes.durga = [
  L,
  ([w, h]) => {
    const front =
      // Sword and trident in the front hands
      `<g transform="translate(-52 0)"><path d="M-142 -160L-150 -330Q-142 -372 -134 -330L-130 -160Z" fill="#e8e2d2" stroke="#8a7f6c" stroke-width="2.5"/><path d="M-160 -160H-112" stroke="${C.gold}" stroke-width="11" stroke-linecap="round"/><path d="M-136 -154V-122" stroke="#7b4619" stroke-width="11" stroke-linecap="round"/></g>` +
      `<g transform="translate(52 0)"><path d="M140 -330V118" stroke="${C.gold}" stroke-width="8"/><path d="M112 -404Q104 -340 140 -334Q176 -340 168 -404M140 -334V-420" fill="none" stroke="${C.gold}" stroke-width="9" stroke-linecap="round"/><path d="M140 -444L150 -414H130ZM112 -424L120 -398H104ZM168 -424L176 -398H160Z" fill="${C.gold}"/></g>` +
      limb("M-46 -236Q-92 -196 -96 -150L-184 -140", 24) +
      limb("M46 -236Q92 -200 98 -158L186 -152", 24) +
      bangle(-80, -196, 32, -52) +
      bangle(80, -198, 32, 52) +
      bangle(-152, -144, 30, 83) +
      bangle(156, -154, 30, 92) +
      `<circle cx="-189" cy="-140" r="14" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/><circle cx="192" cy="-152" r="14" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>` +
      [-1, 1]
        .map((d) =>
          range(17, (i) => {
            const t = i / 16;
            return marigold(d * (46 * (1 - t ** 4) + 3), -246 + t * 176, 9.5);
          }),
        )
        .join("");
    const back =
      limb("M-44 -240Q-120 -220 -128 -262", 22) +
      limb("M44 -240Q120 -220 128 -262", 22) +
      hand(-128, -276) +
      hand(128, -276) +
      bangle(-126, -252, 28) +
      bangle(126, -252, 28) +
      discusEmblem(-128, -330) +
      conchEmblem(128, -340);
    return (
      sky(w, h, [
        [0, "#14302a"],
        [0.7, "#24493c"],
        [1, "#2f5a45"],
      ]) +
      glow(1000, 470, 700, 0.9) +
      range(
        7,
        (i) =>
          `<circle cx="1000" cy="440" r="${250 + i * 58}" fill="none" stroke="${C.gold}" stroke-width="2.5" opacity="${n(0.55 - i * 0.07)}"/>`,
      ) +
      `<path d="M0 0H${w}V150Q1700 150 1640 260Q1560 120 1000 96Q440 120 360 260Q300 150 0 150Z" fill="#6a2027" stroke="${C.ochre}" stroke-width="7"/>` +
      garland(380, 262, 1000, 110, -20, 32, 14) +
      garland(1000, 110, 1620, 262, -20, 32, 14) +
      [170, 330, 1670, 1830].map((x) => pillar(x, 170, 1060)).join("") +
      `<circle cx="1000" cy="345" r="178" fill="#f3c472" opacity=".9"/><circle cx="1000" cy="345" r="150" fill="${C.pale}"/>` +
      range(
        28,
        (i) =>
          `<path d="M-9 -182Q0 -214 9 -182Z" fill="${C.ochre}" transform="translate(1000 345) rotate(${n((i * 360) / 28)})"/>`,
      ) +
      range(
        3,
        (i) =>
          `<rect x="${330 - i * 110}" y="${1040 + i * 72}" width="${1340 + i * 220}" height="74" fill="${["#8b4a30", "#703724", "#52281c"][i]}"/><path d="M${330 - i * 110} ${1040 + i * 72}h${1340 + i * 220}" stroke="${C.ochre}" stroke-width="5"/>`,
      ) +
      at(
        1000,
        820,
        1.42,
        lion() +
          seated({
            cloth: "#c8324a",
            blouse: "#2b5f73",
            sash: "#2f6a4d",
            back,
            front,
          }),
      ) +
      lamp(470, 1105, 0.82) +
      lamp(1530, 1105, 0.82) +
      diyas(420, 1580, 1180, 13, 0.6)
    );
  },
];

/** White horse in profile, facing right. Origin: ground below the chest. */
const horse = () => {
  const [coat, shade] = ["#f3ead8", "#a8937a"];
  return (
    limb("M-300 -190Q-370 -150 -350 -40", 34, "#e2d3b8", shade) +
    limb("M-250 -110L-262 -50L-246 0", 26, "#d9c9ae", shade) +
    limb("M-24 -120L-2 -62L-14 0", 24, "#d9c9ae", shade) +
    `<path d="M-300 -230Q-200 -262 -90 -236Q-50 -300 -10 -352Q30 -372 52 -346L108 -290Q116 -268 92 -264L44 -286Q34 -210 14 -150Q-20 -100 -110 -116Q-200 -96 -270 -104Q-322 -150 -300 -230Z" fill="${coat}" stroke="${shade}" stroke-width="4"/>` +
    limb("M-272 -130L-290 -60L-280 0", 30, coat, shade) +
    limb("M-52 -130L-40 -60L-50 0", 28, coat, shade) +
    [-280, -246, -50, -14]
      .map(
        (x) =>
          `<path d="M${x - 18} 12L${x - 13} -12H${x + 13}L${x + 18} 12Z" fill="#5b3a26"/>`,
      )
      .join("") +
    `<path d="M-10 -352Q-70 -310 -96 -236Q-80 -222 -64 -236Q-60 -300 0 -340Z" fill="#cdbb9c" stroke="${shade}" stroke-width="3"/><path d="M-2 -350L6 -396L26 -354Z" fill="${coat}" stroke="${shade}" stroke-width="3"/><path d="M42 -322Q50 -330 60 -320Q50 -314 42 -322Z" fill="#2a1713" stroke="#2a1713" stroke-width="3"/><circle cx="97" cy="-280" r="4" fill="#5b3a26"/>` +
    `<path d="M22 -352L36 -284M34 -300L98 -300M-52 -262Q-6 -190 34 -224" fill="none" stroke="${C.red}" stroke-width="9"/><circle cx="35" cy="-300" r="8" fill="${C.gold}"/>${range(6, (i) => `<circle cx="${-46 + i * 15}" cy="${-244 + Math.round(26 * Math.sin((i + 1) / 2.4))}" r="7" fill="${C.gold}"/>`)}` +
    `<path d="M-232 -250Q-170 -262 -112 -246L-104 -140Q-170 -124 -236 -140Z" fill="${C.red}" stroke="${C.gold}" stroke-width="7"/><path d="M-222 -170Q-170 -158 -114 -170" fill="none" stroke="${C.gold}" stroke-width="5"/>`
  );
};

/** Caparisoned elephant seen from the front. Origin: ground, centre. */
const elephant = () => {
  const [hide, shade, line] = ["#5d5552", "#494240", "#2b2524"];
  return (
    `<path d="M-170 -150Q-180 -390 0 -400Q180 -390 170 -150L150 -50Q0 -20 -150 -50Z" fill="${shade}" stroke="${line}" stroke-width="4"/>` +
    [-1, 1]
      .map(
        (d) =>
          limb(`M${d * 104} -160V-24`, 76, hide, line) +
          range(
            3,
            (i) =>
              `<ellipse cx="${d * 104 - 22 + i * 22}" cy="6" rx="9" ry="7" fill="#cdbfae"/>`,
          ),
      )
      .join("") +
    [-1, 1]
      .map(
        (d) =>
          `<path d="M${d * 74} -396Q${d * 196} -430 ${d * 212} -330Q${d * 206} -236 ${d * 140} -206Q${d * 92} -230 ${d * 76} -290Z" fill="${hide}" stroke="${line}" stroke-width="4"/><path d="M${d * 104} -380Q${d * 178} -392 ${d * 184} -326Q${d * 180} -262 ${d * 138} -238" fill="none" stroke="#9c7a70" stroke-width="7" opacity=".7"/>`,
      )
      .join("") +
    `<path d="M-92 -390Q-60 -452 0 -432Q60 -452 92 -390Q104 -300 58 -246Q46 -170 42 -110Q40 -66 72 -72Q84 -62 74 -48Q20 -30 2 -78Q-14 -120 -40 -190Q-46 -230 -58 -246Q-104 -300 -92 -390Z" fill="${hide}" stroke="${line}" stroke-width="4"/>` +
    range(
      5,
      (i) =>
        `<path d="M${-34 + i * 7} ${-196 + i * 24}Q${8 + i * 3} ${-186 + i * 24} ${46 - i} ${-196 + i * 24}" fill="none" stroke="${line}" stroke-width="3" opacity=".6"/>`,
    ) +
    [-1, 1]
      .map(
        (d) =>
          `<path d="M${d * 50} -252Q${d * 66} -190 ${d * 96} -172Q${d * 82} -214 ${d * 74} -262Z" fill="${C.ivory}" stroke="#a8937a" stroke-width="3"/><path d="M${d * 54} -316Q${d * 66} -326 ${d * 78} -314Q${d * 66} -306 ${d * 54} -316Z" fill="${C.pale}" stroke="#1d1514" stroke-width="3"/><circle cx="${d * 66}" cy="-316" r="4.5" fill="#1d1514"/>`,
      )
      .join("") +
    // Nettipattam, the golden caparison
    `<path d="M-72 -412Q0 -446 72 -412Q60 -320 0 -212Q-60 -320 -72 -412Z" fill="${BRASS}" stroke="#7b4619" stroke-width="4"/>${range(4, (r) => range(5 - r, (c) => `<circle cx="${(c - (4 - r) / 2) * 25}" cy="${-396 + r * 38}" r="9" fill="${C.gold}" stroke="#8a5320" stroke-width="3"/>`))}<circle cy="-250" r="8" fill="${C.red}"/>`
  );
};

scenes.sastha = [
  L,
  ([w, h]) => {
    const tree = (x, s2, c) =>
      at(
        x,
        960,
        s2,
        `<path d="M-34 0Q-18 -260 -30 -700H26Q18 -260 40 0Z" fill="#2c2019"/>${[
          [-120, -640, 130],
          [20, -720, 160],
          [140, -630, 125],
        ]
          .map(
            ([cx, cy, r]) =>
              `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>${range(
                12,
                () => {
                  const a = rnd(0, 6.28),
                    d = rnd(0, r * 0.8);
                  return `<path d="M${n(cx + Math.cos(a) * d)} ${n(cy + Math.sin(a) * d)}q14 -15 30 0q-14 14 -30 0" fill="#6f8f56" opacity=".55"/>`;
                },
              )}`,
          )
          .join("")}`,
      );
    const lord = seated({
      cloth: "#2f6a4d",
      mark: "tilak",
      crownHeight: 126,
      front:
        limb("M-58 -236Q-108 -190 -100 -140L-118 -176", 25) +
        hand(-120, -190) +
        bangle(-92, -188, 34, -62) +
        bangle(-113, -166, 28, -20) +
        limb("M58 -236Q104 -190 100 -120L112 -56", 25) +
        `<circle cx="112" cy="-50" r="14" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>` +
        bangle(90, -190, 34, 60) +
        bangle(107, -80, 28, -10),
    });
    const devi = seated({
      cloth: "#b8303a",
      blouse: "#2b5f73",
      sash: C.ochre,
      crownHeight: 88,
      front:
        limb("M-46 -238Q-84 -190 -70 -130L-44 -86", 22) +
        `<circle cx="-42" cy="-82" r="12" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>` +
        bangle(-73, -186, 28, -70) +
        limb("M46 -238Q86 -190 74 -140L70 -170", 22) +
        bangle(76, -190, 28, 66) +
        hand(70, -184) +
        `<path d="M70 -204V-226" stroke="${C.leaf}" stroke-width="4"/>` +
        flower(70, -238, 17, "#e58aa0"),
    });
    const child = `<path d="M-28 -120L-34 -14H-6L0 -84L6 -14H34L28 -120Z" fill="${C.red}" stroke="#6b1f22" stroke-width="3"/><path d="M-34 -18H-6M6 -18H34" stroke="${C.gold}" stroke-width="8"/><path d="M-32 -8H-4V6H-38ZM32 -8H4V6H38Z" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2"/><path d="M-38 -216Q0 -230 38 -216L28 -116H-28Z" fill="${tone.skin}" stroke="${tone.line}" stroke-width="2.5"/>${limb("M-36 -206Q-58 -160 -46 -112", 17)}${limb("M36 -206Q58 -170 40 -140L8 -152", 17)}${limb("M-36 -206Q-58 -160 -46 -112", 17)}<g transform="translate(0 6) scale(.72)">${necklaces(38, -302)}</g><path d="M-32 -126Q0 -114 32 -126V-108Q0 -96 -32 -108Z" fill="${BRASS}"/><path d="M-10 -244H10V-214H-10Z" fill="${tone.skin}"/><g transform="translate(0 -266) scale(.84)">${face({ mark: "tilak" })}<g transform="translate(0 -28)">${crown(58)}</g></g>`;
    return (
      sky(w, h, [
        [0, "#173630"],
        [0.55, "#3d6b4c"],
        [1, "#5c7d4a"],
      ]) +
      glow(1000, 420, 760, 0.85) +
      [
        [90, 1, "#24483a"],
        [380, 0.9, "#2b5442"],
        [1620, 0.9, "#2b5442"],
        [1910, 1, "#24483a"],
      ]
        .map(([x, s2, c]) => tree(x, s2, c))
        .join("") +
      `<path d="M0 930Q1000 880 ${w} 930V${h}H0Z" fill="#4b6b3f"/><path d="M0 1040Q1000 980 ${w} 1040V${h}H0Z" fill="#3d5a38"/>` +
      `<path d="M640 860V430Q650 110 1000 90Q1350 110 1360 430V860Z" fill="#c4562f" stroke="${BRASS}" stroke-width="34"/><path d="M680 860V440Q690 156 1000 134Q1310 156 1320 440V860Z" fill="#dd8142"/>` +
      range(33, (i) => {
        const a = Math.PI * (1 + i / 32);
        return `<path d="M-13 4Q-10 -20 0 -40Q10 -20 13 4Z" fill="${C.ochre}" stroke="#7b4619" stroke-width="2" transform="translate(${n(1000 + 380 * Math.cos(a))} ${n(440 + 364 * Math.sin(a))}) rotate(${n((a * 180) / Math.PI + 90)})"/>`;
      }) +
      `<path d="M610 830H1390Q1410 850 1390 884H610Q590 850 610 830Z" fill="#7a2432" stroke="${C.gold}" stroke-width="7"/><path d="M650 884Q600 960 640 1040H684Q660 960 700 884ZM1350 884Q1400 960 1360 1040H1316Q1340 960 1300 884Z" fill="${BRASS}"/>` +
      at(330, 1060, 1.22, horse()) +
      at(1680, 1060, 1.18, elephant()) +
      at(1175, 850, 1.3, devi) +
      at(850, 846, 1.46, lord) +
      at(560, 1060, 1.3, child) +
      at(
        1010,
        1130,
        1,
        `<path d="M-130 -26Q0 6 130 -26Q110 34 0 38Q-110 34 -130 -26Z" fill="${BRASS}"/>${range(15, (i) => flower(-98 + i * 14, -34 - (i % 3) * 11, 17, i % 2 ? "#e58aa0" : C.ivory))}`,
      ) +
      range(16, () =>
        flower(
          rnd(720, 1330),
          rnd(1120, 1215),
          11,
          rnd() > 0.5 ? "#e58aa0" : C.ivory,
        ),
      ) +
      diyas(120, 1880, 1212, 15, 0.55)
    );
  },
];

// The Lord as pictured on the temple's January 2027 flyer, set in a redrawn
// frame. The source is only 168px wide, so it is kept modest in size.
const deityPhoto = (
  await sharp(
    await readFile(new URL("./source/deity-from-flyer.png", import.meta.url)),
  )
    .resize({ width: 840, kernel: "lanczos3" })
    .blur(1.1)
    .sharpen({ sigma: 2.2, m1: 0.6, m2: 1.6 })
    .png()
    .toBuffer()
).toString("base64");

scenes["deity-photo"] = [
  L,
  ([w, h]) => {
    // Frame: 530 x 750, centred on x = 1420.
    const arch = (g) =>
      `M${1155 - g} ${1000 + g}V${495}A${265 + g} ${265 + g} 0 0 1 ${1685 + g} 495V${1000 + g}Z`;
    return (
      `<rect width="${w}" height="${h}" fill="#3a0d0d"/>` +
      glow(1420, 600, 900, 0.75) +
      range(
        9,
        (i) =>
          `<circle cx="1420" cy="600" r="${430 + i * 62}" fill="none" stroke="${C.gold}" stroke-width="1.5" opacity="${n(0.3 - i * 0.028)}"/>`,
      ) +
      `<path d="M0 1080H${w}V${h}H0Z" fill="#2a0a0a"/><path d="M1000 1040H1840V1080H1000Z" fill="#6d2a1c"/><path d="M1000 1040H1840" stroke="${C.gold}" stroke-width="4"/>` +
      `<clipPath id="arch"><path d="${arch(0)}"/></clipPath>` +
      `<path d="${arch(30)}" fill="url(#brass)"/><path d="${arch(16)}" fill="#4a0f10"/>` +
      `<g clip-path="url(#arch)"><rect x="1155" y="220" width="530" height="790" fill="#5a0a10"/><image x="1155" y="222" width="530" height="782" preserveAspectRatio="xMidYMid slice" href="data:image/png;base64,${deityPhoto}"/></g>` +
      `<path d="${arch(0)}" fill="none" stroke="${C.gold}" stroke-width="4"/>` +
      lamp(1020, 1040, 0.95) +
      lamp(1820, 1040, 0.95) +
      diyas(1060, 1780, 1112, 9, 0.6)
    );
  },
];

const only = process.argv.slice(2);
await mkdir(OUT, { recursive: true });
// Built one after another because the drawing helpers share a seeded random
// sequence; only the rasterising runs in parallel.
const jobs = Object.entries(scenes)
  .filter(([name]) => !only.length || only.includes(name))
  .map(([name, [size, draw]], i) => {
    seed = 97 + name.length * 31 + name.charCodeAt(0);
    const [w, h] = size;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${draw(size)}<rect width="${w}" height="${h}" filter="url(#grain)" opacity=".3"/></svg>`;
    return sharp(Buffer.from(svg), { unlimited: true })
      .webp({ quality: 84 })
      .toFile(new URL(`${name}.webp`, OUT).pathname);
  });
await Promise.all(jobs);
console.log(`Rendered ${jobs.length} illustrations`);
