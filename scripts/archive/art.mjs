import { escapeText, mono } from '../art.mjs';

const red = '#ff343e';
const repeat = (count, f) => Array.from({length:count},(_,i)=>f(i)).join('\n');

export function wrap(text, width) {
  const lines = [];
  for (const word of text.split(/\s+/)) {
    if (!lines.length || lines.at(-1).length + word.length + 1 > width) lines.push(word);
    else lines[lines.length-1] += ' ' + word;
  }
  return lines;
}

function transmissionText(text, width, x, y, size, leading, seed) {
  const lines = wrap(text,width);
  const glyphs = '01XZ#%/9K7+:|?=V'.split('');
  function noise(line) {
    return [...line].map(c=>{
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return c===' ' ? c : glyphs[seed>>>28];
    }).join('');
  }
  const svg = lines.map((line,i)=>{
    const delay = Math.round(80+i*920/lines.length);
    const style = `style="--delay:${delay}ms"`;
    return `<g transform="translate(${x} ${y+i*leading})" font-size="${size}" ${style}>
    <text class="plain">${escapeText(line)}</text>
    <g display="none" class="cipher" fill="#e73340">
      <text class="first">${noise(line)}</text>
      <text class="second">${noise(line)}</text>
      <text class="third">${noise(line)}</text>
    </g>
  </g>`;
  }).join('\n  ');
  return {svg, bottom:y+(lines.length-1)*leading};
}

// A pin through a broken dial. The nested rings turn independently of the crosshairs.
function seal(x,y,scale) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="none" stroke="#c20f23">
    <circle r="185" fill="url(#aura)" stroke="none"/>
    <path d="M-155 0H155M0-155V155M-110-110L110 110M110-110L-110 110" stroke="#571019" stroke-dasharray="2 6"/>
    <circle r="130" stroke="#59101a"/>
    <circle r="115" stroke="#8c1120" stroke-dasharray="2 5"/>
    <g class="dial">
      ${repeat(60,i=>`<path transform="rotate(${i*6})" stroke-width="${i%5?1:2}" d="M0-125v${i%5?4:11}"/>`)}
      <circle r="138" stroke-dasharray="156 31 26 8 69 70" stroke-width="2"/>
      <path d="M-7-144L0-135L7-144ZM137-4h8v8h-8z" fill="${red}"/>
    </g>
    <g class="seal" stroke-width="2">
      <circle r="102" stroke="#ff2737" stroke-dasharray="130 17 42 8"/>
      <path d="M0-110 95 55H-95ZM0 110-95-55H95Z" stroke="#801321"/>
      <path d="M0-106 66-22 0 100-66-22ZM0-87 44-15 0 63-44-15Z" stroke="${red}"/>
      <path d="M-66-22 0 10 66-22M-82 33 0-10 82 33M0-105V102" stroke="#fa182b"/>
      <circle r="78" stroke-dasharray="1 5" stroke-width="5"/>
      ${repeat(3,i=>`<g transform="rotate(${120*i})"><circle cy="-102" r="6" fill="#080203"/><circle cy="-102" r="2" fill="#ff4050"/></g>`)}
    </g>
    <path d="M-58 0Q0-48 58 0Q0 48-58 0Z" fill="#090204" stroke="#ff2537" stroke-width="2.4"/>
    <circle r="20" stroke="#a81021" stroke-width="3"/>
    <circle r="12" fill="#de0b21"/>
    <path d="M0-14Q-7 0 0 14Q7 0 0-14" fill="#140003" stroke="none"/>
    <circle cx="-5" cy="-6" r="3" fill="#fff1e1" stroke="none"/>
  </g>`;
}

// Fictional mechanical register. Digits share a phase so the carry happens on one tick.
// The fast wheels advance while the SVG is visible, without polling or tracking visitors.
function register(id,x,y) {
  const start = 8294180317 + Number(id)*317;
  const digits = String(start);
  return `<g transform="translate(${x} ${y})" fill="#fd3645" font-size="23">
    <path fill="#a41120" d="M-25-8h7v7h-7z"/>
    ${repeat(digits.length,i=>{
      const period = 10**(digits.length-i-1);
      const first = Number(digits[i]);
      if (period>100000) return `<text x="${i*16}">${first}</text>`;
      return `<svg x="${i*16}" y="-21" width="16" height="26" overflow="hidden">
        <g class="wheel" style="animation-duration:${10*period}s;animation-delay:-${start%period}s">
          ${repeat(10,n=>`<text y="${21+26*n}">${(first+n)%10}</text>`)}
        </g>
      </svg>`;
    })}
  </g>`;
}

const style = `<style>
    @media (prefers-reduced-motion:no-preference) {
      .dial {animation:spin 87s infinite linear reverse}
      .seal {animation:spin 63s infinite linear}
      .plain {animation:resolve .63s steps(19) var(--delay) backwards}
      .cipher {display:inline;animation:remove .63s steps(19) var(--delay) both}
      .cipher text {opacity:0}
      .first {animation:phase .16s steps(1) var(--delay)}
      .second {animation:phase .16s steps(1) calc(var(--delay) + .16s)}
      .third {animation:phase .31s steps(1) calc(var(--delay) + .32s)}
      .wheel {animation:count steps(10,end) infinite}
      .shutter {display:inline;animation:open 13s steps(1) infinite}
      .sweep {animation:sweep 9s linear infinite}
      .tear {animation:tear 14s steps(1) infinite}
      .echo {animation:echo 14s steps(1) infinite}
    }
    @keyframes spin {to {transform:rotate(360deg)}}
    @keyframes resolve {from {clip-path:inset(0 100% 0 0) fill-box} to {clip-path:inset(0) fill-box}}
    @keyframes remove {from {clip-path:inset(0) fill-box} to {clip-path:inset(0 0 0 100%) fill-box}}
    @keyframes phase {from {opacity:1} to {opacity:0}}
    @keyframes count {to {transform:translateY(-260px)}}
    @keyframes open {0%,54%,74%,100% {opacity:1} 53%,55%,73% {opacity:.4} 56% {opacity:0}}
    @keyframes sweep {from {transform:translateY(-10%)} to {transform:translateY(110%)}}
    @keyframes tear {0%,35%,77%,100% {transform:none} 34% {transform:translateX(5px)} 76.5% {transform:translateX(-3px)}}
    @keyframes echo {0%,35%,77%,100% {opacity:0} 34%,76.5% {opacity:.6}}
  </style>`;

export function archive(record,mobile) {
  const {id,text,extra,note,special} = record;
  const w=mobile?540:1000, x=mobile?26:38;
  const label = id==='000' ? 'TRANSMISSION' : 'FRAGMENT';
  const body = transmissionText(text,mobile?34:49,x,mobile?221:172,mobile?23:21,mobile?34:31,Number(id)+317);
  const intercept = extra && transmissionText(extra,mobile?34:69,x,body.bottom+94,mobile?23:20,mobile?34:30,Number(id)+11);
  const bottom = intercept?.bottom ?? body.bottom;
  const footer = bottom+50;
  const h = footer+110;
  const line = w-x*2;
  const sealY = mobile?97:Math.round((body.bottom+55)/2);
  const profile = special ? 'K-17   /   PRIORITY' : 'K-17   /   ARCHIVE';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${mono}" fill="#f6e5df">
  <title>${escapeText(record.alt)}</title>
  ${style}
  <defs>
    <radialGradient id="aura"><stop stop-color="#76000e" stop-opacity=".54"/><stop offset="1" stop-color="#350109" stop-opacity="0"/></radialGradient>
    <linearGradient id="edge"><stop stop-color="#5e0310"/><stop offset=".4" stop-color="#200207"/><stop offset="1" stop-color="#95091b"/></linearGradient>
    <pattern id="scan" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0H5" stroke="#000" stroke-opacity=".48"/></pattern>
    <pattern id="stripe" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 9L9 0M8 10L10 8" stroke="#680913" stroke-width="3"/></pattern>
    <clipPath id="slice"><path d="M0 89h${w}v6H0zM0 ${body.bottom-12}h${w}v4H0zM0 144h${w}v2H0z"/></clipPath>
  </defs>
  <rect width="100%" height="100%" rx="7" fill="#050304"/>
  <rect x="2" y="2" width="${w-4}" height="${h-4}" rx="7" fill="none" stroke="url(#edge)" stroke-width="3"/>
  <path d="M2 30V2H30M${w-30} 2h28v28M2 ${h-30}v28h28M${w-30} ${h-2}h28v-28" stroke="#f11b2c" stroke-width="3" fill="none"/>
  <g id="signal" class="tear">
    ${seal(mobile?429:820,sealY,mobile ? .55 : Math.min(1.02,(body.bottom+18)/305))}
    <g transform="translate(${x} ${mobile?49:43})">
      <path d="M0-15h7V0H0zM11-15h4V0h-4zM20-15h3V0h-3z" fill="#d90920"/>
      <text x="37" font-size="19" letter-spacing="2.4" fill="${red}">${profile}</text>
      <text y="${mobile?49:55}" font-size="${mobile?(label==='FRAGMENT'?36:27):48}" font-weight="bold" letter-spacing="1">${label} <tspan fill="#ff2338">${id}</tspan></text>
      <text y="${mobile?87:82}" fill="#82202a" font-size="${mobile?17:16}" letter-spacing="1.5">03:17:11Z  //  ${record.key}  //  Ø</text>
    </g>
    <path d="M${x} ${mobile?171:139}h${mobile?line:618}" stroke="#6b111c"/>
    ${body.svg}
    ${extra ? `<path d="M${x} ${body.bottom+30}h${line}" stroke="#6b111c"/>
    <text x="${x}" y="${body.bottom+60}" font-size="20" letter-spacing="3" fill="${red}">/// INTERCEPT</text>
    ${intercept.svg}` : '<!-- carrier idle -->'}
  </g>
  <g class="echo" opacity="0" clip-path="url(#slice)"><use href="#signal" x="-16"/></g>
  <path d="M${x} ${footer-14}h${line}" stroke="#5e0d1a"/>
  <g transform="translate(${x} ${footer+21})">
    <text font-size="19" fill="#c5404b">[318]</text>
    <text font-size="20" x="80" fill="#ff7579">${escapeText(note)}</text>
    <g class="shutter" display="none">
      <rect x="76" y="-18" width="${note.length*12.5+8}" height="22" fill="#260005"/>
      <rect x="76" y="-18" width="${note.length*12.5+8}" height="22" fill="url(#stripe)"/>
    </g>
  </g>
  <text x="${x}" y="${h-33}" font-size="${mobile?16:17}" fill="#a12a36" letter-spacing="1.1">INTEGRITY / ${special?'BREACHED':'UNKNOWN'}</text>
  ${register(id,w-x-160,h-33)}
  <rect width="100%" height="100%" fill="url(#scan)"/>
  <rect class="sweep" y="-4" width="100%" height="4" fill="#f11b2c" opacity=".08"/>
</svg>
`;
}
