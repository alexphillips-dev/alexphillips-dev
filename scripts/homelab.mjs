import { mint, blue, violet, pink, escapeText } from './art.mjs';
import { repeat, panel, projectName, formatDate } from './panels.mjs';

const fan = `<g id="fan">
  <circle r="35" fill="#050b1b" stroke="#44537a" stroke-width="4"/>
  <circle r="30" fill="#171636" stroke="${violet}" stroke-width="2"/>
  <g class="rotor" fill="#8467cd">
    ${repeat(7,i=>`<path transform="rotate(${i*360/7})" d="M-2-7Q-3-17 12-25Q21-21 23-15Q10-16 5-4Z"/>`)}
  </g>
  <circle r="9" stroke="#51d9ff" stroke-width="2" fill="#263653"/>
  <circle r="3" fill="#aebeff"/>
</g>`;
const bay = `<g id="bay">
  <rect width="51" height="51" fill="#071020" stroke="#6572a4" stroke-width="2"/>
  <path fill="#2b3a59" d="M4 4h43v30H4z"/>
  <path stroke="#0b142c" stroke-width="3" d="M9 10h32M9 16h32M9 22h32M9 28h32"/>
  <path fill="#596389" d="M5 39h22v6H5z"/>
</g>`;
const rack = `<defs>
  ${fan}
  ${bay}
  <pattern id="holes" width="10" height="10" patternUnits="userSpaceOnUse">
    <rect x="1" y="1" width="6" height="5" fill="#080f20"/>
  </pattern>
  <linearGradient id="steel"><stop stop-color="#313e61"/><stop offset=".45" stop-color="#1d2b4d"/><stop offset="1" stop-color="#3a365e"/></linearGradient>
  <radialGradient id="light"><stop stop-color="#713feb" stop-opacity=".37"/><stop offset="1" stop-color="#562590" stop-opacity="0"/></radialGradient>
</defs>
<g>
  <ellipse cx="191" cy="164" rx="295" ry="260" fill="url(#light)"/>
  <path d="M-31 343H440M-19 351H429M8 359H389" stroke="#473379" stroke-width="3"/>
  <path d="M15 321h47v26H15zm308 0h47v26h-47z" fill="#3c496c" stroke="#080d1d" stroke-width="5"/>
  <path fill="#53598f" d="M0 14L22 0h348l20 14z"/>
  <rect y="14" width="390" height="320" rx="6" fill="#111b36" stroke="#596398" stroke-width="4"/>
  <path d="M7 23h376M7 327h376" stroke="#424d76" stroke-width="4"/>
  ${repeat(2,i=>`<g transform="translate(${i ? 373 : 5} 32)">
    <path fill="url(#holes)" d="M0 0h12v285H0z"/>
    ${repeat(5,j=>`<circle cx="6" cy="${j*67+8}" r="4" fill="#7c87aa"/>`)}
  </g>`)}
  <rect x="23" y="32" width="344" height="66" rx="3" fill="url(#steel)"/>
  <rect x="32" y="42" width="81" height="42" rx="4" fill="#051520" stroke="#52718a" stroke-width="2"/>
  <path stroke="#153b49" d="M35 53h74M35 64h74M35 75h74M50 44v38M70 44v38M90 44v38"/>
  <path d="M36 67h13l4-10 5 19 9-28 6 22 4-7h11l3-9 6 14h11" fill="none" stroke="${mint}" stroke-width="2.5"/>
  <path class="sweep" d="M37 46v34" stroke="#bdffef" stroke-width="3" opacity=".5"/>
  ${repeat(10,i=>`<g transform="translate(${124+i*23} 43)">
    <rect width="18" height="15" fill="#091024" stroke="#67779c" stroke-width="2"/>
    <rect y="24" width="18" height="15" fill="#091024" stroke="#67779c" stroke-width="2"/>
    <path d="M2 11h5m4 0h5M2 35h5" stroke="${i%3 ? mint : '#ffd377'}" stroke-width="3" class="led" style="animation-delay:-${i*.23}s"/>
  </g>`)}
  <rect x="23" y="105" width="344" height="64" rx="2" fill="url(#steel)"/>
  ${repeat(6,i=>`<g transform="translate(${31+i*55} 111)">
    <use href="#bay"/>
    <rect x="35" y="39" width="10" height="6" fill="${i===4 ? '#ffc878' : mint}" class="led" style="animation-delay:-${i*.31}s"/>
  </g>`)}
  <rect x="23" y="176" width="344" height="93" rx="3" fill="url(#steel)"/>
  <path d="M31 184h327v77H31z" fill="url(#holes)"/>
  <use href="#fan" x="73" y="222"/><use href="#fan" x="156" y="222"/><use href="#fan" x="239" y="222"/>
  <path d="M288 189h62v66h-62z" fill="#111930" stroke="#596084" stroke-width="3"/>
  <circle cx="319" cy="214" r="15" fill="#172642" stroke="${mint}" stroke-width="3"/>
  <path d="M319 196v17" stroke="#172642" stroke-width="9"/><path d="M319 196v17" stroke="${mint}" stroke-width="3"/>
  <path class="led" stroke="${pink}" stroke-width="4" d="M307 242h24"/>
  <rect x="23" y="276" width="344" height="41" fill="#303f62"/>
  <text x="36" y="303" font-size="18" letter-spacing="3" font-weight="bold" fill="#d8e5ff">AP / NAS</text>
  <path fill="url(#holes)" d="M168 283h180v28H168z"/>
  ${[mint,pink,blue].map((color,i)=>{
    const d = `M${133+i*23} 74v${6+i*2}q0 ${17+i*3} 24 ${17+i*3}h${87+i*11}q24 0 24-28V51`;
    return `<g fill="none"><path d="${d}" stroke="#0b1122" stroke-width="9"/>
    <path d="${d}" stroke="${color}" stroke-width="5"/>
    <path class="packet" d="${d}" stroke="white" stroke-width="4" stroke-dasharray="9 260" style="animation-delay:-${i*.43}s"/></g>`;
  }).join('\n')}
</g>`;

export function homelab(recent, mobile) {
  const rows = recent.map(({name,date,sha},i) => {
    const label = projectName(name);
    return `<g transform="translate(0 ${78+89*i})">
      <text fill="${[mint,violet,pink][i]}" font-size="21">0${i+1}</text>
      <text x="52" font-size="24" font-weight="bold">${escapeText(label.length > 27 ? label.slice(0,26)+'…' : label)}</text>
      <text x="52" y="32" font-size="20" fill="#acbcd8">${formatDate(date)}  ·  ${sha.slice(0,7)}</text>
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
    <text font-size="24" fill="${mint}">❯ <tspan fill="#f7f8ff">git log</tspan><tspan fill="${violet}"> --oneline</tspan></text>
    <path d="M0 31H448" stroke="#364462"/>
    ${rows}
  </g>`);
}

export function footer(mobile) {
  const w = mobile ? 560 : 1000;
  return panel('Thanks for visiting.',w,171,`
  <defs>
    <linearGradient id="night" x2="0" y2="1"><stop stop-color="#0b1122"/><stop offset="1" stop-color="#422453"/></linearGradient>
    <clipPath id="bounds"><rect x="2" y="2" width="${w-4}" height="167" rx="14"/></clipPath>
  </defs>
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .cursor {animation: blink 1.3s step-end infinite}
      .ridge {animation: shimmer 4s alternate infinite ease-in-out}
    }
    @keyframes blink {60% {opacity:0}}
    @keyframes shimmer {to {opacity:.54}}
  </style>
  <g clip-path="url(#bounds)">
    <rect width="100%" height="100%" fill="url(#night)"/>
    <g transform="translate(${w-164} 46)">
      <circle r="22" fill="#fec9a3"/><circle cx="-8" cy="-7" r="21" fill="#15152c"/>
      ${repeat(34,i=>`<circle cx="${(i*83)%310-157}" cy="${(i*37)%104-41}" r="${i%4===0 ? 1.6 : 1}" fill="#dbcaff"/>`)}
    </g>
    <g class="ridge" transform="translate(${w-550} 0)">
      ${repeat(10,i=>`<path d="M-460 171H110L215 ${153+i*3} 266 ${131+i*4} 301 ${141+i*3} 375 ${96+i*7} 412 ${120+i*6} 471 ${72+i*10} 538 ${114+i*5} 580 93" fill="none" stroke="${i===0?pink:'#9059ef'}" stroke-width="1.5"/>`)}
    </g>
  </g>
  <text x="32" y="43" fill="${mint}" font-size="21">alex@homelab ~ ❯ <tspan fill="white">exit</tspan></text>
  <text x="32" y="91" font-size="29" font-weight="bold">Thanks for visiting.</text>
  <text x="32" y="132" fill="#d9cdf9" font-size="18">Connection closed.<tspan fill="${mint}" class="cursor"> █</tspan></text>`);
}
