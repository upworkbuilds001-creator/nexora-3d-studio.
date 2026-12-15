// Generates placeholder SVG artwork for the studio site.
// Run with: node scripts/gen-images.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");

const palettes = [
  ["#7c3aed", "#3b82f6"],
  ["#a855f7", "#1e1b4b"],
  ["#3b82f6", "#6d28d9"],
  ["#c084fc", "#0f172a"],
];

function art(title, index, w = 1200, h = 800) {
  const [a, b] = palettes[index % palettes.length];
  const cx = 200 + ((index * 137) % (w - 400));
  const cy = 180 + ((index * 91) % (h - 360));
  const safe = title.replace(/&/g, "and").replace(/</g, "").replace(/>/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${safe}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#050507"/>
      <stop offset="1" stop-color="#1b1b22"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${a}" stop-opacity="0.9"/>
      <stop offset="1" stop-color="${b}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="shape" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${a}"/>
      <stop offset="1" stop-color="${b}"/>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <g stroke="rgba(255,255,255,0.05)" stroke-width="1">
    ${Array.from({ length: 20 }, (_, i) => `<line x1="${i * 64}" y1="0" x2="${i * 64}" y2="${h}"/>`).join("")}
    ${Array.from({ length: 13 }, (_, i) => `<line x1="0" y1="${i * 64}" x2="${w}" y2="${i * 64}"/>`).join("")}
  </g>
  <circle cx="${cx}" cy="${cy}" r="320" fill="url(#glow)"/>
  <path d="M${cx - 160} ${cy + 180} L${cx} ${cy - 200} L${cx + 160} ${cy + 180} Z" fill="url(#shape)" opacity="0.85"/>
  <ellipse cx="${cx}" cy="${cy + 200}" rx="260" ry="40" fill="#000" opacity="0.45"/>
  <text x="48" y="${h - 48}" fill="#ffffff" font-family="Arial, sans-serif" font-size="34" font-weight="700" opacity="0.9">${safe}</text>
  <text x="48" y="${h - 18}" fill="#a1a1aa" font-family="Arial, sans-serif" font-size="18">NEXORA 3D STUDIO · placeholder artwork</text>
</svg>
`;
}

const files = {
  "services/characters.svg": "3D Character Design",
  "services/products.svg": "3D Product Visualization",
  "services/modelling.svg": "3D Modelling",
  "services/animation.svg": "3D Animation",
  "services/environments.svg": "Environment Design",
  "services/game-assets.svg": "Game Asset Creation",
  "projects/aurelia-guardian.svg": "Aurelia Guardian",
  "projects/aurelia-guardian-2.svg": "Aurelia Guardian detail",
  "projects/halo-serum.svg": "Halo Serum Launch",
  "projects/halo-serum-2.svg": "Halo Serum detail",
  "projects/orbit-film.svg": "Orbit Brand Film",
  "projects/orbit-film-2.svg": "Orbit Brand Film still",
  "projects/ashfall.svg": "Ashfall Highlands",
  "projects/ashfall-2.svg": "Ashfall Highlands dusk",
  "projects/neon-drift.svg": "Neon Drift Vehicles",
  "projects/neon-drift-2.svg": "Neon Drift Vehicles detail",
  "projects/kinetic-sneaker.svg": "Kinetic Sneaker",
  "projects/kinetic-sneaker-2.svg": "Kinetic Sneaker macro",
  "projects/sentinel-rig.svg": "Sentinel Character Rig",
  "projects/sentinel-rig-2.svg": "Sentinel Rig pose",
  "projects/canopy.svg": "Canopy Observatory",
  "projects/canopy-2.svg": "Canopy Observatory interior",
  "blog/silhouette.svg": "Silhouette study",
  "blog/renderer.svg": "Renderer comparison",
  "blog/modular.svg": "Modular kit",
  "hero-fallback.svg": "NEXORA 3D STUDIO",
};

let i = 0;
for (const [path, title] of Object.entries(files)) {
  const full = join(root, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, art(title, i++));
}
console.log(`Wrote ${Object.keys(files).length} placeholder SVGs to ${root}`);
