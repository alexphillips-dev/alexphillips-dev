import {mono, mint, violet, pink, blue, projects, escapeText} from './art.mjs';

const gold = '#ffbf73';
const colors = [mint, violet, pink, blue, gold, '#9bdc7e'];
export const projectName = slug => projects.find(([name]) => name === slug)?.[1] ?? slug.replaceAll('-', ' ');
export const formatDate = date => new Date(date).toLocaleDateString('en-US',
  {timeZone:'UTC', month:'short', day:'numeric', year:'numeric'});
const fmt = n => n.toLocaleString('en-US');
export const repeat = (n, f) => Array.from({length:n}, (_,i) => f(i)).join('\n');

export function panel(title, w, h, content, radius=16) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${mono}" fill="#ebf2ff">
  <title>${escapeText(title)}</title>
  <rect x="1" y="1" width="${w-2}" height="${h-2}" rx="${radius}" fill="#0b1122" stroke="#323d59" stroke-width="2"/>
  ${content.trim()}
</svg>
`;
}

export function releaseRow({name, tag, date}, index, mobile) {
  const color = projects.find(([slug]) => name === slug)?.[3] ?? gold;
  const w = mobile ? 540 : 1000, h = mobile ? 97 : 64;
  const trim = (str, n) => escapeText(str.length > n ? str.slice(0,n-1) + '…' : str);
  return panel(`${projectName(name)} · ${tag}`,w,h,`
  <path d="M32 0V${h}" stroke="${color}" stroke-width="2" opacity=".48"/>
  <circle cx="32" cy="${h/2}" r="14" fill="${color}" opacity=".12"/>
  <circle cx="32" cy="${h/2}" r="6" fill="${color}"/>
  <text x="62" y="${mobile ? 38 : 40}" font-size="${mobile ? 26 : 23}" font-weight="bold">${trim(projectName(name),26)}</text>
  <text x="${mobile ? 62 : 489}" y="${mobile ? 74 : 40}" fill="${color}" font-size="${mobile ? 22 : 21}">${trim(tag,18)}</text>
  <text x="${w-66}" y="${mobile ? 74 : 40}" text-anchor="end" fill="#c2d1ee" font-size="21">${formatDate(date)}</text>
  <path d="M${w-45} ${h/2+7}l16-16m-15 0h15v15" stroke="${color}" stroke-width="2.5" fill="none"/>`,9);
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
    const color = colors[(i + Math.floor(i/6)*2)%6];
    const mark = glyph.startsWith('M')
      ? `<path transform="translate(-19 0) scale(1.6)" fill="none" d="${glyph}" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<text font-size="29" y="30" font-weight="bold" fill="${color}">${escapeText(glyph)}</text>`;
    return `<g transform="translate(${96+i%columns*160} ${32+Math.floor(i/columns)*106})">
      <rect x="-72" y="-13" rx="12" width="144" height="92" fill="${color}" fill-opacity=".04" stroke="${color}" stroke-opacity=".24"/>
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
    return `<rect x="${i*17}" y="${194-h}" width="12" height="${h || 2}" rx="2" fill="${h ? 'url(#volume)' : '#424e6a'}"><title>Week of ${samples[i]} • ${n} releases</title></rect>`;
  }).join('\n');
  const langs = top.map(([label,bytes],i) => {
    const pct = 100 * bytes / total;
    return `<g transform="translate(0 ${i*38+68})">
      <text>${escapeText(label)}</text>
      <rect x="155" y="-14" width="197" height="13" rx="5" fill="#222c46"/>
      <rect x="155" y="-14" width="${(197*pct/100).toFixed(1)}" height="13" rx="5" fill="${colors[i]}"/>
      <text x="443" text-anchor="end">${pct.toFixed(1)}%</text>
    </g>`;
  }).join('\n');
  const caption = `${fmt(commits)} public commit contributions and ${fmt(count)} stable releases from ${dates[0]} to ${dates.at(-1)}. ${fmt(downloads)} all-time stable asset downloads. Language shares by bytes — ${top.map(([name,size]) => name + ' ' + (100*size/total).toFixed(1) + '%').join(', ')}.`;
  const content = `<defs>
    <linearGradient id="volume" x2="0" y2="1"><stop stop-color="${mint}"/><stop offset="1" stop-color="#6753ed"/></linearGradient>
  </defs>
  <g transform="translate(32 48)" font-size="21">
    <text font-weight="bold" fill="${mint}">${fmt(count)} RELEASES</text>
    <text x="443" text-anchor="end" fill="#b5c5df">26 weeks</text>
    <text y="44" fill="#b5c5df">${fmt(downloads)} asset downloads · all time</text>
    ${bars}
    <text y="226" fill="#b5c5df">${formatDate(dates[0])}</text>
    <text x="443" y="226" fill="#b5c5df" text-anchor="end">${formatDate(dates.at(-1))}</text>
  </g>
  <g transform="translate(${mobile ? '32 346' : '525 48'})" font-size="21">
    <text font-weight="bold" fill="${violet}">LANGUAGES</text>
    <text x="443" text-anchor="end" fill="#b5c5df">by code size</text>
    ${langs}
  </g>`;
  return {caption, svg:panel(caption,mobile?508:1000,mobile?604:310,content)};
}

export function contributions(days) {
  const entries = Object.entries(days);
  const count = Object.values(days).reduce((sum,n) => sum+n,0);
  const shades = ['#202c47','#57459b','#9971f6','#41bce6',mint];
  const grid = entries.map(([date,n],i) => {
    const color = shades[n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 10 ? 3 : 4];
    return `<rect x="${Math.floor(i/7)*24}" y="${i%7*24}" width="20" height="20" rx="4" fill="${color}"><title>${date} · ${n}</title></rect>`;
  }).join('\n');
  // Follow the calendar one column at a time. Never replace the source counts.
  const path = Array.from({length:26},(_,i) => `${i ? 'H'+(i*24+10) : 'M10 10'}V${i%2 ? 10 : 154}`).join('');
  const title = `${fmt(count)} public commit contributions over 26 weeks`;
  return panel(title,674,292,`
  <style>
    @media (prefers-reduced-motion:no-preference) {
      .snake {display:inline;animation: crawl 28s linear infinite}
    }
    @keyframes crawl {from {stroke-dashoffset:160} to {stroke-dashoffset:-4450}}
  </style>
  <text x="26" y="39" font-size="23" fill="${mint}" font-weight="bold">${fmt(count)} COMMIT CONTRIBUTIONS</text>
  <text x="648" y="39" text-anchor="end" font-size="21" fill="#bbcae6">26 weeks</text>
  <g transform="translate(26 64)">
    ${grid}
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${['#9355ff','#e85eee','#ff8ab7','#fff9d7'].map((color,i) =>
        `<path class="snake" display="none" d="${path}" stroke="${color}" stroke-width="${8+2*i}" stroke-dasharray="${[125,78,37,4][i]} 5000" style="animation-delay:-${[0,.28,.53,.73][i]}s"/>`).join('\n')}
    </g>
  </g>
  <g font-size="19" fill="#bbcae6">
    <text x="26" y="269">${formatDate(entries[0][0])} – ${formatDate(entries.at(-1)[0])}</text>
    <text x="415" y="269">Less</text>
    ${repeat(5,i=>`<rect x="${472+i*23}" y="253" width="18" height="18" rx="4" fill="${shades[i]}"/>`)}
    <text x="598" y="269">More</text>
  </g>`);
}
