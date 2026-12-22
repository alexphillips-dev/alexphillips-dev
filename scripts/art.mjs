import { ink, muted, paper, red, escapeText, tag, panel, repeat } from './k17.mjs';
import { lake } from './lorn.mjs';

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

function icon(name, color, x, y, scale = 1) {
  return `<path transform="translate(${x} ${y}) scale(${scale})" d="${icons[name]}" stroke="${color}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// The condensed letters are paths so the wordmark keeps its proportions on any client.
const letters = {
  A: 'M0 14 2.2 0H6L8 14H5.4L5 11H3L2.6 14ZM3.2 8.5H4.8L4 2.8Z',
  L: 'M0 0H2.8V11.5H7V14H0Z',
  E: 'M0 0H7V2.5H2.8V5.6H6.2V8H2.8V11.5H7V14H0Z',
  X: 'M0 0H3L4.2 4.8 5.5 0H8.5L6 6.8 8.6 14H5.6L4.2 8.9 2.9 14H0L2.4 6.8Z',
  P: 'M0 0H6L7.5 1.5V7.3L6 8.8H2.8V14H0ZM2.8 2.5V6.4H4.8V2.5Z',
  H: 'M0 0H2.8V5.5H5.1V0H8V14H5.1V8.1H2.8V14H0Z',
  I: 'M0 0H2.8V14H0Z',
  S: 'M0 1.5L1.5 0H6.3L7.8 1.5V4.5H5V2.4H2.8V5.1L7.8 7.3V12.5L6.3 14H1.5L0 12.5V9.3H2.8V11.6H5V8.9L0 6.7Z',
};

function wordmark() {
  let x = 0;
  return Array.from('ALEX PHILLIPS', letter => {
    const path = letter === ' ' ? '' : `<path transform="translate(${x})" d="${letters[letter]}"/>`;
    x += ({I:4.2, L:8, E:8.3, ' ':3.4, X:10})[letter] ?? 9.4;
    return path;
  }).join('');
}

export function header(stats,mobile) {
  const w=mobile?600:1000, base=mobile?487:330, h=base+(mobile?128:115);
  const cell=w/4;
  const values = Object.entries(stats).map(([key,n],i)=>`<g transform="translate(${cell*(i+.5)} 0)">
    ${icon(key,red,mobile?-12:-68,mobile?13:23,mobile?1:1.22)}
    <text x="${mobile?0:17}" y="${mobile?81:54}" font-size="41" font-weight="bold">${n.toLocaleString('en-US')}</text>
    <text y="${mobile?108:84}" font-size="${mobile?19:18}" letter-spacing="2" fill="${red}">${key.toUpperCase()}</text>
  </g>`).join('\n');
  return panel('Alex Phillips — Unraid plugins and self-hosted tools',w,h,`
  <defs>
    <clipPath id="tear"><path d="M-2 3h110v1H-2zM-2 11h110v.45H-2z"/></clipPath>
    <g id="name" fill-rule="evenodd">${wordmark()}</g>
    <linearGradient id="mist" x2="0" y2="1"><stop stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}"/></linearGradient>
  </defs>
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .boot {animation:boot 1.55s step-end}
      .boot text {animation:type .42s steps(20) backwards}
      .operator {animation:decode 1.8s both}
      .ghost {animation:slip 11s steps(1) infinite}
      .lamp {animation:flash 3s ease-in-out infinite}
      .corona {animation:glow 9s ease-in-out infinite alternate}
      .ripples {animation:flow 3.3s ease-in-out infinite alternate}
    }
    @keyframes type {from {clip-path:inset(0 100% 0 0) fill-box} to {clip-path:inset(0) fill-box}}
    @keyframes boot {from {opacity:1} to {opacity:0}}
    @keyframes decode {0%,85% {opacity:0} 86% {opacity:1;transform:translateX(5px)} 90% {transform:translateX(-2px)} 100% {transform:none}}
    @keyframes slip {0%,16%,79%,100% {opacity:0} 15%,78% {opacity:.9}}
    @keyframes flash {0%,22%,100% {opacity:.08} 10% {opacity:1}}
    @keyframes glow {to {opacity:.63}}
    @keyframes flow {to {transform:translateX(7px) scaleX(.98);opacity:.57}}
  </style>
  <g transform="${mobile?'translate(-9 4) scale(1.08 .89)':'translate(438 0)'}">${lake()}</g>
  ${mobile?'<path d="M0 221H600V299H0Z" fill="url(#mist)"/>':'<path d="M29 66H496" stroke="#6b111c"/>'}
  ${mobile ? '<rect x="16" y="16" width="182" height="44" fill="#050304" opacity=".9"/>' : '<!-- operator -->'}
  ${tag(mobile?'K-17 / 318':'K-17 / OPERATOR 318',mobile?26:38,44)}
  <g transform="translate(${mobile?'28 285':'38 99'})">
    <g class="boot" opacity="0" font-size="23" fill="${red}">
      <text>❯ CONNECT  /  LORN</text>
      <text y="44" style="animation-delay:.36s">[ 01 ] TUNING RECEIVER</text>
      <text y="88" style="animation-delay:.72s">[ 02 ] READING INDEX</text>
      <text y="132" fill="${paper}" style="animation-delay:1.08s">[ 03 ] CARRIER FOUND</text>
    </g>
    <g class="operator">
      <text font-size="22" fill="${muted}">@alexphillips-dev</text>
      <g transform="translate(0 20) scale(5.32 6.2)">
        <use href="#name" y=".32" x=".2" fill="#720417"/>
        <use href="#name"/>
        <g class="ghost" clip-path="url(#tear)" opacity="0"><use href="#name" x="1.4" fill="${red}"/></g>
      </g>
      <text y="149" font-size="${mobile?25:23}" fill="${paper}">Unraid plugins <tspan fill="${red}">//</tspan> Self-hosted tools</text>
    </g>
  </g>
${mobile?'':`  <g transform="translate(39 279)" fill="#ad1a29">
    ${repeat(42,i=>`<rect x="${i*4}" width="${1+(i*7%5)%3}" height="20"/>`)}
    <text x="184" y="16" font-size="16" letter-spacing="2">LORN / EXCHANGE</text>
  </g>`}
  <g transform="translate(0 ${base})" text-anchor="middle">
    <path fill="#100306" d="M0 0H${w}V${h-base}H0Z"/>
    <path stroke="#68101c" d="M0 0H${w}M${cell} 22v${h-base-44}M${cell*2} 22v${h-base-44}M${cell*3} 22v${h-base-44}"/>
    ${values}
  </g>`,{arm:28,scan:.87});
}

export const projects = [
  ['FolderView-Plus','FolderView Plus','folder','Group Docker containers and VMs into','folders that update as you add services.'],
  ['GearBeacon','GearBeacon','beacon','Watch Ubiquiti stock and prices across','regions. Get an alert when gear returns.'],
  ['Appdata-Cleanup-Plus','Appdata Cleanup Plus','box','Find leftover Docker appdata and move','it to quarantine before deleting it.'],
  ['ImpactGuard','ImpactGuard','shield','See which services depend on a disk,','share or network before taking it down.'],
  ['Parity-Check-Tuning-Plus','Parity Check Tuning Plus','disk','Split parity checks into shorter runs','and pause when disks get too hot.'],
  ['Data-Volume-Monitor','Data Volume Monitor','traffic','Track network usage and pause selected','containers when you reach a data cap.'],
];

export function card([,name,symbol,line1,line2],{language,tag,stars,forks,updated,ci},index) {
  const version = tag.length>20 ? tag.slice(0,19)+'…' : tag;
  const light = ci==='Passing' ? paper : ci==='No CI' ? muted : red;
  return panel(name,406,210,`
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .mark {animation: pulse 4s ease-in-out infinite}
    }
    @keyframes pulse {50% {filter:drop-shadow(0 0 4px #ee081c)}}
  </style>
  <path d="M4 4H402V43H4Z" fill="#1c0307"/>
  <g class="mark">${icon(symbol,red,16,11,.98)}</g>
  <text x="50" y="28" letter-spacing="1.5" font-size="14" fill="${red}">K-17 / P.0${index+1}</text>
  <path d="M370 29l13-13m-12 0h12v12" stroke="${red}" stroke-width="2" fill="none"/>
  <text x="18" y="72" font-size="21" font-weight="bold">${name}</text>
  <g font-size="15" fill="#e3cbc5">
    <text x="18" y="101">${line1}</text>
    <text x="18" y="122">${line2}</text>
  </g>
  <g font-size="14">
    <text x="18" y="152" fill="#ff777c">${escapeText(language)}</text>
    ${icon('releases',red,368-version.length*8.6,139,.67)}
    <text x="388" y="152" text-anchor="end">${escapeText(version)}</text>
    <path stroke="#64101d" d="M18 166H388"/>
    ${icon('stars',red,17,177,.78)}
    ${icon('forks',red,81,177,.78)}
    <text x="42" y="192">${stars}</text>
    <text x="105" y="192">${forks}</text>
    <path d="M151 182h8v8h-8z" fill="${light}"/>
    <text x="168" y="192" fill="${light}">${ci==='No CI' ? ci : 'CI '+ci}</text>
    <text x="388" y="192" fill="${muted}" text-anchor="end">${updated}</text>
  </g>`,{arm:12,scan:.44});
}
