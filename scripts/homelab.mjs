import { red, paper, muted, tag, repeat, panel, escapeText } from './k17.mjs';
import { projectName, formatDate } from './panels.mjs';

const fan = `<g id="fan">
  <circle r="35" fill="#080303" stroke="#6b282b" stroke-width="4"/>
  <circle r="30" fill="#2c080c" stroke="${red}" stroke-width="2"/>
  <g class="rotor" fill="#a11925">
    ${repeat(7,i=>`<path transform="rotate(${i*360/7})" d="M-2-7Q-3-17 12-25Q21-21 23-15Q10-16 5-4Z"/>`)}
  </g>
  <circle r="9" stroke="#ff6066" stroke-width="2" fill="#4c0e19"/>
  <circle r="3" fill="#ffd5ce"/>
</g>`;
const bay = `<g id="bay">
  <rect width="51" height="51" fill="#130608" stroke="#995152" stroke-width="2"/>
  <path fill="#492023" d="M4 4h43v30H4z"/>
  <path stroke="#100204" stroke-width="3" d="M9 10h32M9 16h32M9 22h32M9 28h32"/>
  <path fill="#8c3e43" d="M5 39h22v6H5z"/>
</g>`;
const rack = `<defs>
  ${fan}
  ${bay}
  <pattern id="holes" width="10" height="10" patternUnits="userSpaceOnUse">
    <rect x="1" y="1" width="6" height="5" fill="#0f0104"/>
  </pattern>
  <linearGradient id="steel"><stop stop-color="#481014"/><stop offset=".45" stop-color="#221015"/><stop offset="1" stop-color="#3b191b"/></linearGradient>
  <radialGradient id="light"><stop stop-color="#ce0018" stop-opacity=".37"/><stop offset="1" stop-color="#940818" stop-opacity="0"/></radialGradient>
</defs>
<g>
  <ellipse cx="191" cy="164" rx="295" ry="260" fill="url(#light)"/>
  <path d="M-31 343H440M-19 351H429M8 359H389" stroke="#741321" stroke-width="3"/>
  <path d="M15 321h47v26H15zm308 0h47v26h-47z" fill="#3b151a" stroke="#100407" stroke-width="5"/>
  <path fill="#8b333c" d="M0 14L22 0h348l20 14z"/>
  <rect y="14" width="390" height="320" rx="6" fill="#1d0d10" stroke="#963c44" stroke-width="4"/>
  <path d="M7 23h376M7 327h376" stroke="#84272c" stroke-width="4"/>
  ${repeat(2,i=>`<g transform="translate(${i ? 373 : 5} 32)">
    <path fill="url(#holes)" d="M0 0h12v285H0z"/>
    ${repeat(5,j=>`<circle cx="6" cy="${j*67+8}" r="4" fill="#d88783"/>`)}
  </g>`)}
  <rect x="23" y="32" width="344" height="66" rx="3" fill="url(#steel)"/>
  <rect x="32" y="42" width="81" height="42" rx="4" fill="#0a0305" stroke="#974b49" stroke-width="2"/>
  <path stroke="#5d101b" d="M35 53h74M35 64h74M35 75h74M50 44v38M70 44v38M90 44v38"/>
  <path d="M36 67h13l4-10 5 19 9-28 6 22 4-7h11l3-9 6 14h11" fill="none" stroke="${red}" stroke-width="2.5"/>
  <path class="sweep" d="M37 46v34" stroke="#ffeade" stroke-width="3" opacity=".5"/>
  ${repeat(10,i=>`<g transform="translate(${124+i*23} 43)">
    <rect width="18" height="15" fill="#030203" stroke="#a0555a" stroke-width="2"/>
    <rect y="24" width="18" height="15" fill="#030203" stroke="#a0555a" stroke-width="2"/>
    <path d="M2 11h5m4 0h5M2 35h5" stroke="${i%3 ? red : '#ffbebc'}" stroke-width="3" class="led" style="animation-delay:-${i*.23}s"/>
  </g>`)}
  <rect x="23" y="105" width="344" height="64" rx="2" fill="url(#steel)"/>
  ${repeat(6,i=>`<g transform="translate(${31+i*55} 111)">
    <use href="#bay"/>
    <rect x="35" y="39" width="10" height="6" fill="${i===4 ? '#ffc4bf' : red}" class="led" style="animation-delay:-${i*.31}s"/>
  </g>`)}
  <rect x="23" y="176" width="344" height="93" rx="3" fill="url(#steel)"/>
  <path d="M31 184h327v77H31z" fill="url(#holes)"/>
  <use href="#fan" x="73" y="222"/><use href="#fan" x="156" y="222"/><use href="#fan" x="239" y="222"/>
  <path d="M288 189h62v66h-62z" fill="#190d0e" stroke="#924d51" stroke-width="3"/>
  <circle cx="319" cy="214" r="15" fill="#250910" stroke="${red}" stroke-width="3"/>
  <path d="M319 196v17" stroke="#250910" stroke-width="9"/><path d="M319 196v17" stroke="${red}" stroke-width="3"/>
  <path class="led" stroke="${red}" stroke-width="4" d="M307 242h24"/>
  <rect x="23" y="276" width="344" height="41" fill="#4b191d"/>
  <text x="36" y="303" font-size="18" letter-spacing="3" font-weight="bold" fill="#ffd9d4">K-17 NAS</text>
  <path fill="url(#holes)" d="M168 283h180v28H168z"/>
  ${[red,'#ff8a85','#b70e1e'].map((color,i)=>{
    const d = `M${133+i*23} 74v${6+i*2}q0 ${17+i*3} 24 ${17+i*3}h${87+i*11}q24 0 24-28V51`;
    return `<g fill="none"><path d="${d}" stroke="#120507" stroke-width="9"/>
    <path d="${d}" stroke="${color}" stroke-width="5"/>
    <path class="packet" d="${d}" stroke="${paper}" stroke-width="4" stroke-dasharray="9 260" style="animation-delay:-${i*.43}s"/></g>`;
  }).join('\n')}
</g>`;

export function homelab(recent, mobile) {
  const rows = recent.map(({name,date,sha},i) => {
    const label = projectName(name);
    return `<g transform="translate(0 ${78+89*i})">
      <text fill="${red}" font-size="21">0${i+1}</text>
      <text x="52" font-size="24" font-weight="bold">${escapeText(label.length > 27 ? label.slice(0,26)+'…' : label)}</text>
      <text x="52" y="32" font-size="20" fill="#d5b5ae">${formatDate(date)}  ·  ${sha.slice(0,7)}</text>
    </g>`;
  }).join('\n');
  return panel('Recent commits to public projects', mobile?520:1000, mobile?755:430,`
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .rotor {animation: spin 5s linear infinite}
      .led {animation: flash 2.3s steps(1) infinite}
      .sweep {animation: scan 2s linear infinite}
      .packet {animation: flow 2.4s linear infinite}
    }
    @keyframes spin {to {transform:rotate(360deg)}}
    @keyframes scan {to {transform:translateX(70px)}}
    @keyframes flash {12%,64% {opacity:.32} 23%,78% {opacity:1}}
    @keyframes flow {to {stroke-dashoffset:-269}}
  </style>
  <g transform="translate(${mobile?'65 32':'548 32'})">${rack}</g>
  <g transform="translate(${mobile?'32 444':'45 77'})">
    ${tag("RECENT COMMITS",0,0)}
    <path d="M0 31H448" stroke="#6b111c"/>
    ${rows}
  </g>`);
}

export function footer(mobile) {
  const w=mobile?540:1000, h=mobile?230:184;
  const trace=`M0 44H77l8-6 5 6h20l6 12 7-46 10 72 9-45 7 7h56l8-6 5 6h20l6 12 7-46 10 72 9-45 7 7H427`;
  return panel('End of transmission. Line 318 remains open.',w,h,`
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .cursor {animation: blink 1.3s step-end infinite}
      .trace {animation: travel 6s linear infinite}
      .status {animation: whisper 11s steps(1) infinite}
    }
    @keyframes blink {60% {opacity:0}}
    @keyframes travel {from {stroke-dashoffset:145} to {stroke-dashoffset:-750}}
    @keyframes whisper {0%,91%,94%,100% {opacity:1} 90%,93% {opacity:.35}}
  </style>
  ${tag('K-17  /  03:17:11Z',32,43)}
  <text x="31" y="94" font-size="${mobile?36:37}" font-weight="bold">END OF TRANSMISSION<tspan class="cursor" fill="${red}">_</tspan></text>
  <text class="status" x="32" y="132" font-size="22" fill="${muted}">Line 318 remains open.</text>
  <g transform="${mobile?'translate(32 145) scale(1.1 .8)':'translate(532 46)'}" fill="none">
    <path d="M0 13H427M0 74H427" stroke="#4e101b" stroke-dasharray="2 6"/>
    <path d="${trace}" stroke="#a60f20" stroke-width="2"/>
    <path class="trace" d="${trace}" stroke="${red}" stroke-width="3" stroke-dasharray="125 850"/>
  </g>`);
}
