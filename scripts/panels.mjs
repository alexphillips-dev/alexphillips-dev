import { projects } from './art.mjs';
import { red, paper, muted, panel, repeat, escapeText } from './k17.mjs';

export const projectName = slug => projects.find(([name]) => name === slug)?.[1] ?? slug.replaceAll('-', ' ');
export const formatDate = date => new Date(date).toLocaleDateString('en-US',
  {timeZone:'UTC', month:'short', day:'numeric', year:'numeric'});
const fmt = n => n.toLocaleString('en-US');
export function releaseRow({name,tag,date},index,mobile) {
  const w=mobile?540:1000, h=mobile?96:66;
  const trim = (str,n) => escapeText(str.length>n ? str.slice(0,n-1)+'…' : str);
  return panel(`${projectName(name)} · ${tag}`,w,h,`
  <path d="M31 0V${h}" stroke="#811226" stroke-width="2"/>
  <path d="M31 ${h/2-10}l10 10-10 10-10-10z" fill="#170108" stroke="${red}" stroke-width="2"/>
  <circle cx="31" cy="${h/2}" r="4" fill="${index===0 ? paper : red}"/>
  <text x="62" y="${mobile ? 38 : 41}" font-size="${mobile ? 26 : 23}" font-weight="bold">${trim(projectName(name),26)}</text>
  <text x="${mobile ? 62 : 479}" y="${mobile ? 74 : 41}" fill="#ff5f67" font-size="${mobile ? 22 : 21}">${trim(tag,18)}</text>
  <text x="${w-66}" y="${mobile ? 74 : 41}" text-anchor="end" fill="${muted}" font-size="21">${formatDate(date)}</text>
  <path d="M${w-45} ${h/2+7}l16-16m-15 0h15v15" stroke="${red}" stroke-width="2.5" fill="none"/>`,{arm:10});
}

const tools = [
  ['JavaScript','JS'], ['Python','Py'], ['PHP','php'], ['Go','Go'], ['C++','C++'], ['Bash','>_'],
  ['Unraid','M4 10v4m4-8v12m4-14v16m4-14v12m4-8v4'],
  ['Docker','M2 13h16l3-3 1 3-3 2q-2 6-10 5-6 0-7-7zM5 12V9h12v3M8 9V6h6v6M11 12V3h3v4'],
  ['Linux','M7 10V7a5 5 0 0110 0v3l4 7-4 4-5-1-5 1-4-4zM10 7h.1M14 7h.1M10 10l2 1 2-1M7 17l2-4m8 4-2-4'],
  ['KVM','M2 4h20v13H2zM8 21h8m-4-4v4M6 8l3 2-3 2m6 0h5'],
  ['ZFS','M3 6a9 3.5 0 1018 0 9 3.5 0 10-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0'],
  ['Git','M12 2l10 10-10 10L2 12zM8 6l8 8M12 10v6m1 0a1 1 0 11-2 0 1 1 0 012 0m4-2a1 1 0 11-2 0 1 1 0 012 0'],
  ['Actions','M8 6a3 3 0 11-6 0 3 3 0 016 0M8 6h8l-2-2m2 2-2 2M5 9v6q0 2 2 2h4m11 0a5 5 0 11-10 0 5 5 0 0110 0m-7 0 1.5 1.5 3-3'],
  ['PowerShell','M5 4h17l-3 16H2zM9 8l4 4-6 4m6 0h3'],
  ['Playwright','M3 4q7 4 15 0v6q0 8-7.5 11Q3 18 3 10zM6 10h2m5 0h2m-7 4q3 4 6 0m7-6v5l-2 4'],
  ['UniFi','M3 9q9-10 18 0M6 12q6-7 12 0M9 15q3-4 6 0M13 19a1 1 0 11-2 0 1 1 0 012 0'],
  ['vnStat','M2 19h20M5 15V9m5 6V4m5 11V7m5 8v-4'],
  ['Testing','M9 2h6m-5 0v7L4 19q-1 3 2 3h12q3 0 2-3L14 9V2M8 14h8'],
];

export const stackAlt = tools.map(([name]) => name === 'Actions' ? 'GitHub Actions' : name).join(', ');
export function stack(mobile) {
  const columns = mobile ? 3 : 6;
  const cells = tools.map(([name, glyph],i) => {
    const color = i<6 ? paper : '#ff5059';
    const mark = glyph.startsWith('M')
      ? `<path transform="translate(-19 0) scale(1.6)" fill="none" d="${glyph}" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<text font-size="29" y="30" font-weight="bold" fill="${color}">${escapeText(glyph)}</text>`;
    return `<g transform="translate(${96+i%columns*160} ${32+Math.floor(i/columns)*106})">
      <rect x="-72" y="-13" width="144" height="92" fill="#110406" stroke="#521018"/>
      <path stroke="${red}" fill="none" d="M-72 0v-13h13M59 79h13V66"/>
      ${mark}
      <text y="64" font-size="${mobile ? 21 : 19}">${name}</text>
    </g>`;
  }).join('\n');
  return panel('Languages, infrastructure and tools',columns*160+32,tools.length/columns*106+24,
    `<g text-anchor="middle">${cells}</g>`);
}

export function analytics({days,languages,downloads,releases}, mobile) {
  const dates = Object.keys(days);
  const total = languages.reduce((n,[,size]) => n+size,0);
  const top = languages.slice(0,4);
  if (languages.length > 4) top.push(['Other',languages.slice(4).reduce((n,[,size]) => n+size,0)]);
  const samples = dates.filter((_,i) => i%7 === 0);
  const weeks = samples.map((date,i) => releases.filter(d => d >= date && d < (samples[i+1] ?? '9999')).length);
  const max = Math.max(1,...weeks);
  const count = weeks.reduce((sum,n) => sum+n,0);
  const commits = Object.values(days).reduce((sum,n) => sum+n,0);
  const bars = weeks.map((n,i) => {
    const h = Math.round(115*n/max);
    return `<rect x="${i*17}" y="${194-h}" width="12" height="${h || 2}" rx="2" fill="${h ? 'url(#volume)' : '#72111b'}"><title>Week of ${samples[i]} • ${n} releases</title></rect>`;
  }).join('\n');
  const langs = top.map(([label,bytes],i) => {
    const pct = 100 * bytes / total;
    return `<g transform="translate(0 ${i*38+68})">
      <text>${escapeText(label)}</text>
      <rect x="155" y="-14" width="197" height="13" rx="1" fill="#36090e"/>
      <rect x="155" y="-14" width="${(197*pct/100).toFixed(1)}" height="13" rx="1" fill="${i===0?red:"#ee777a"}"/>
      <text x="443" text-anchor="end">${pct.toFixed(1)}%</text>
    </g>`;
  }).join('\n');
  const caption = `${fmt(commits)} public commit contributions and ${fmt(count)} stable releases from ${dates[0]} to ${dates.at(-1)}. ${fmt(downloads)} all-time stable asset downloads. Language shares by bytes — ${top.map(([name,size]) => name + ' ' + (100*size/total).toFixed(1) + '%').join(', ')}.`;
  const content = `<defs>
    <linearGradient id="volume" x2="0" y2="1"><stop stop-color="${red}"/><stop offset="1" stop-color="#630815"/></linearGradient>
  </defs>
  <g transform="translate(32 48)" font-size="21">
    <text font-weight="bold" fill="${red}">${fmt(count)} RELEASES</text>
    <text x="443" text-anchor="end" fill="${muted}">26 weeks</text>
    <path d="M0 78H438M0 117H438M0 155H438" stroke="#491019" stroke-dasharray="4 5"/>
    <text y="44" fill="${muted}">${fmt(downloads)} asset downloads · all time</text>
    ${bars}
    <text y="226" fill="${muted}">${formatDate(dates[0])}</text>
    <text x="443" y="226" fill="${muted}" text-anchor="end">${formatDate(dates.at(-1))}</text>
  </g>
  <g transform="translate(${mobile ? '32 346' : '525 48'})" font-size="21">
    <text font-weight="bold" fill="${red}">LANGUAGES</text>
    <text x="443" text-anchor="end" fill="${muted}">by code size</text>
    ${langs}
  </g>`;
  return {caption, svg:panel(caption,mobile?508:1000,mobile?604:310,content)};
}

export function contributions(days) {
  const entries = Object.entries(days);
  const count = Object.values(days).reduce((sum,n) => sum+n,0);
  const shades = ['#281015','#67101b','#ad1426','#f1293a','#ff9395'];
  const grid = entries.map(([date,n],i) => {
    const color = shades[n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4];
    return `<rect x="${Math.floor(i/7)*24}" y="${i%7*24}" width="20" height="20" rx="1" fill="${color}"><title>${date} · ${n}</title></rect>`;
  }).join('\n');
  // Follow the calendar one column at a time. Never replace the source counts.
  const path = Array.from({length:26},(_,i) => `${i ? 'H'+(i*24+10) : 'M10 10'}V${i%2 ? 10 : 154}`).join('');
  const title = `${fmt(count)} public commit contributions over 26 weeks`;
  return panel(title,674,356,`
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .snake {display:inline;animation: crawl 28s linear infinite}
    }
    @keyframes crawl {from {stroke-dashoffset:160} to {stroke-dashoffset:-4450}}
  </style>
  <text x="26" y="39" font-size="23" fill="${red}" font-weight="bold">${fmt(count)} COMMIT CONTRIBUTIONS</text>
  <text x="648" y="39" text-anchor="end" font-size="21" fill="${muted}">26 weeks</text>
  <g transform="translate(26 64)">
    ${grid}
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${['#750613','#ff001a','#ff757b',paper].map((color,i) =>
        `<path class="snake" display="none" d="${path}" stroke="${color}" stroke-width="${8+2*i}" stroke-dasharray="${[125,78,37,4][i]} 5000" style="animation-delay:-${[0,.28,.53,.73][i]}s"/>`).join('\n')}
    </g>
  </g>
  <g font-size="19" fill="${muted}">
    <text x="26" y="269">${formatDate(entries[0][0])} – ${formatDate(entries.at(-1)[0])}</text>
    <text x="415" y="269">Less</text>
    ${repeat(5,i=>`<rect x="${472+i*23}" y="253" width="18" height="18" rx="1" fill="${shades[i]}"/>`)}
    <text x="598" y="269">More</text>
    <path d="M26 289H648" stroke="#64101d"/>
    <text x="26" y="326">Public repos · Stable releases only</text>
    <text x="648" y="326" text-anchor="end" fill="#ff747a">Every 3 hours</text>
  </g>`);
}
