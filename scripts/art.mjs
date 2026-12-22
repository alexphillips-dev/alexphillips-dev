import { readFileSync } from 'node:fs';

const sky = readFileSync(new URL('./sky.svg', import.meta.url), 'utf8');
export const mono = "ui-monospace, 'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
export const mint = '#50ffcd', violet = '#b192ff', pink = '#ff72b6', blue = '#60dfff';

export function escapeText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const icons = {
  repos: 'M5 18V5a2 2 0 012-2h12v18H7a2 2 0 010-4h12M9 7h6',
  stars: 'M12 2l3.1 6.4 7 1-5 4.9 1.2 7-6.3-3.4-6.3 3.4 1.2-7-5-4.9 7-1z',
  forks: 'M8 5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0M21 5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0M14.5 19a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0M5.5 8v2q0 2 2 2h9q2 0 2-2V8M12 12v4',
  releases: 'M3 3h9l10 10-9 9L3 12zM9 7.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0',
  folder: 'M2 7V5a1 1 0 011-1h6l3 3h9a1 1 0 011 1v11a1 1 0 01-1 1H3a1 1 0 01-1-1V7zM2 10h20m-7 5h4m-2-2v4',
  beacon: 'M5.5 4a10 10 0 000 15M18.5 4a10 10 0 010 15M8.5 7.5a5 5 0 000 8M15.5 7.5a5 5 0 010 8M14 11.5a2 2 0 11-4 0 2 2 0 014 0M12 14v7',
  box: 'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10M7 4.5l10 5v4',
  shield: 'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM6 12h3l2-4 2 8 2-4h3',
  disk: 'M18 4a10 10 0 104 8M15 12a3 3 0 11-6 0 3 3 0 016 0M14 10l7-7m-1 5l1-5-5 1',
  traffic: 'M2 6h12m-4-4 4 4-4 4M22 18H10m4-4-4 4 4 4M3 20v-8m4 8v-5M21 4v8m-4-8v5',
};

export function icon(name, color, x, y, scale = 1) {
  return `<path transform="translate(${x} ${y}) scale(${scale})" d="${icons[name]}" stroke="${color}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// A hand-lettered bitmap wordmark keeps the terminal type identical across platforms.
const letters = {
  A: 'M0 9V1h1V0h5v1h1v8H5V6H2v3zM2 2v2h3V2z',
  l: 'M0 0h3v7h1v2H1V2H0z',
  e: 'M0 8V3h1V2h5v1h1v4H2v1h4v1H1V8zM2 4v1h3V4z',
  x: 'M0 2h2v1h1v1h1V3h1V2h2v2H6v1H5v1h1v1h1v2H5V8H4V7H3v1H2v1H0V7h1V6h1V5H1V4H0z',
  P: 'M0 0h6v1h1v4H6v1H2v3H0zM2 2v2h3V2z',
  h: 'M0 0h2v3h1V2h3v1h1v6H5V4H3v1H2v4H0z',
  i: 'M1 0h2v2H1zM0 3h3v4h1v2H0V7h1V5H0z',
  p: 'M0 2h6v1h1v5H6v1H2v2H0zM2 4v3h3V4z',
  s: 'M1 2h6v2H2v1h4v1h1v2H6v1H0V7h5V6H1V5H0V3h1z',
};

function wordmark() {
  let x = 0;
  return Array.from('Alex Phillips', letter => {
    const glyph = letter === ' ' ? '' : `<path transform="translate(${x})" d="${letters[letter]}"/>`;
    x += 'il '.includes(letter) ? 5 : 8;
    return glyph;
  }).join('');
}

export function header(stats, mobile) {
  const width = mobile ? 620 : 1000;
  const base = mobile ? 458 : 360;
  const height = base + (mobile ? 138 : 110);
  const cell = width / 4;
  const values = Object.entries(stats).map(([key, count], i) => {
    const color = [mint, '#ffcc70', violet, pink][i];
    const x = cell * (i + .5);
    return `<g transform="translate(${x} 0)">
      ${icon(key, color, mobile ? -12 : -67, mobile ? 16 : 26, mobile ? 1 : 1.18)}
      <text x="${mobile ? 0 : 18}" y="${mobile ? 84 : 54}" font-weight="bold" font-size="40" fill="#f4f8ff">${count.toLocaleString('en-US')}</text>
      <text y="${mobile ? 116 : 84}" font-size="${mobile ? 20 : 17}" letter-spacing="1.5" fill="${color}">${key.toUpperCase()}</text>
    </g>`;
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="${mono}">
  <title>Alex Phillips — Unraid plugins and self-hosted tools</title>
  <style>
    @media (prefers-reduced-motion: no-preference) {
      .cursor {animation: blink 1.25s steps(1,end) infinite}
      .boot {animation: boot 2.1s step-end}
      .boot text {animation: type .46s steps(22) backwards}
      .identity {animation: reveal 2.45s both}
      .glitch {animation: split .22s 2.1s}
    }
    @keyframes type {from {clip-path:inset(0 100% 0 0) fill-box} to {clip-path:inset(0) fill-box}}
    @keyframes boot {from {opacity:1} to {opacity:0}}
    @keyframes reveal {0%,85% {opacity:0} 86%,100% {opacity:1}}
    @keyframes split {0%,60% {transform:translateX(-1px);fill:${pink}} 35%,100% {transform:translateX(0);fill:${mint}}}
    @keyframes blink {65% {opacity:0}}
  </style>
  <defs>
    <clipPath id="window"><rect width="100%" height="100%" rx="18"/></clipPath>
    <g id="name" fill-rule="evenodd">${wordmark()}</g>
    <linearGradient id="fade" x2="0" y2="1">
      <stop stop-color="#080d1c" stop-opacity="0"/><stop offset="1" stop-color="#080d1c"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#window)">
    <rect width="100%" height="100%" fill="#080d1c"/>
    <g transform="${mobile ? 'translate(-380 24)' : 'translate(0 40)'}">
      ${sky.replace('<svg ', '<svg width="1000" height="320" ')}
    </g>
${mobile ? '    <rect y="210" width="620" height="85" fill="url(#fade)"/><rect y="295" width="620" height="52" fill="#080d1c"/>' : ''}
    <path fill="#101729" d="M0 0H${width}V48H0z"/>
    <path stroke="#26334c" d="M0 48H${width}"/>
    <circle cx="28" cy="24" r="6" fill="#ff6485"/><circle cx="49" cy="24" r="6" fill="#ffd076"/>
    <circle cx="70" cy="24" r="6" fill="${mint}"/>
    <text x="50%" y="31" text-anchor="middle" font-size="${mobile ? 21 : 18}" fill="#b9c5de">alexphillips-dev ~ zsh</text>
    <path transform="translate(${width - 60} 15)" d="M0 18v-5m8 5v-9m8 9V5m8 13V1" stroke="${mint}" stroke-width="5"/>
    <g transform="translate(${mobile ? '32 288' : '48 122'})" class="boot" opacity="0" fill="#dce7ff" font-size="${mobile ? 23 : 21}">
      <text fill="${mint}">alex@homelab ~ ❯ ./initialize.sh</text>
      ${['Loading Unraid plugins', 'Reading GitHub stats', 'Indexing releases', 'Welcome back, Alex.'].map((line,i) =>
        `<text y="${(i+1)*35}" style="animation-delay:${(i+1)*.36}s"><tspan fill="${mint}">[ OK ] </tspan>${line}</text>`).join('\n      ')}
    </g>
    <g class="identity" transform="translate(${mobile ? '32 288' : '48 122'})">
      <text font-size="${mobile ? 26 : 22}" fill="${mint}">alex@homelab<tspan fill="${violet}"> ~ </tspan>❯ <tspan fill="#e8f0ff">whoami</tspan></text>
      <g transform="translate(0 32) scale(5.9)" shape-rendering="crispEdges">
        <use href="#name" y=".55" fill="#49467b"/>
        <use class="glitch" href="#name" fill="#f2f7ff"/>
        <path class="cursor" fill="${mint}" d="M86 7.5h6V9h-6z"/>
      </g>
      <text y="142" font-size="${mobile ? 25 : 23}" fill="#c9d4ec">Unraid plugins <tspan fill="${mint}">/</tspan> Self-hosted tools</text>
    </g>
    <g transform="translate(0 ${base})" text-anchor="middle">
      <rect width="100%" height="140" fill="#0e1426"/>
      <path stroke="#344363" d="M0 0H${width}M${cell} 24v${height-base-48}M${cell*2} 24v${height-base-48}M${cell*3} 24v${height-base-48}"/>
      ${values}
    </g>
  </g>
  <rect x="1" y="1" width="${width-2}" height="${height-2}" rx="17" fill="none" stroke="#353e5d" stroke-width="2"/>
</svg>
`;
}

export const projects = [
  ['FolderView-Plus', 'FolderView Plus', 'folder', mint, 'Group Docker containers and VMs into', 'folders that update as you add services.'],
  ['GearBeacon', 'GearBeacon', 'beacon', pink, 'Watch Ubiquiti stock and prices across', 'regions. Get an alert when gear returns.'],
  ['Appdata-Cleanup-Plus', 'Appdata Cleanup Plus', 'box', violet, 'Find leftover Docker appdata and move', 'it to quarantine before deleting it.'],
  ['ImpactGuard', 'ImpactGuard', 'shield', blue, 'See which services depend on a disk,', 'share or network before taking it down.'],
  ['Parity-Check-Tuning-Plus', 'Parity Check Tuning Plus', 'disk', '#ffbf73', 'Split parity checks into shorter runs', 'and pause when disks get too hot.'],
  ['Data-Volume-Monitor', 'Data Volume Monitor', 'traffic', '#9bdc7e', 'Track network usage and pause selected', 'containers when you reach a data cap.'],
];

export function card([, name, symbol, color, line1, line2], {language, tag, stars, forks, updated, ci}) {
  const version = tag.length > 20 ? tag.slice(0,19) + '…' : tag;
  const light = ci === 'Passing' ? mint : ci === 'No CI' ? '#a2aecb' : ci === 'Pending' ? '#ffbf73' : pink;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="396" height="194" viewBox="0 0 396 194" font-family="Arial, Helvetica, sans-serif">
  <title>${name}</title>
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .mark {animation: pulse 4s ease-in-out infinite}
    }
    @keyframes pulse {50% {transform:translateY(-2px);filter:drop-shadow(0 0 4px ${color})}}
  </style>
  <defs>
    <radialGradient id="tint" cx="0" cy="0" r=".8">
      <stop stop-color="${color}" stop-opacity=".1"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect x=".75" y=".75" width="394.5" height="192.5" rx="14" fill="#0d1324" stroke="#343d58" stroke-width="1.5"/>
  <rect x="1" y="1" width="394" height="192" rx="14" fill="url(#tint)"/>
  <rect x="18" y="16" width="36" height="36" rx="9" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-opacity=".32"/>
  <g class="mark">${icon(symbol, color, 24, 22)}</g>
  <text x="66" y="41" fill="#f4f7ff" font-size="20" font-weight="bold">${name}</text>
  <path d="M360 40l13-13m-12 0h12v12" stroke="${color}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <g font-size="16.5" fill="#c4cfe2">
    <text x="20" y="78">${line1}</text>
    <text x="20" y="100">${line2}</text>
  </g>
  <circle cx="25" cy="130" r="4.5" fill="${color}"/>
  <g font-family="${mono}" font-size="14">
    <text x="38" y="135" fill="#b6c4da">${escapeText(language)}</text>
    ${icon('releases', color, 355 - version.length * 8.5, 122, .67)}
    <text x="376" y="135" text-anchor="end" fill="${color}">${escapeText(version)}</text>
    <path stroke="#29354f" d="M20 148H376"/>
    ${icon('stars','#ffca6e',19,160,.78)}
    ${icon('forks','#c4cfe2',82,160,.78)}
    <text x="43" y="175" fill="#dae6ff">${stars}</text>
    <text x="105" y="175" fill="#dae6ff">${forks}</text>
    <circle cx="153" cy="170" r="4" fill="${light}"/>
    <text x="164" y="175" fill="${light}">${ci === 'No CI' ? ci : 'CI ' + ci}</text>
    <text x="376" y="175" fill="#b6c4da" text-anchor="end">${updated}</text>
  </g>
</svg>
`;
}
