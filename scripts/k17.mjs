// Common artwork for the public profile and its nightly archive.
export const mono = "ui-monospace, 'SFMono-Regular', Consolas, 'Liberation Mono', monospace";
export const red = '#ff343e';
export const paper = '#f6e5df';
export const muted = '#cfaeaa';
export const ink = '#050304';
export const repeat = (n, f) => Array.from({length:n}, (_,i) => f(i)).join('\n');

export function escapeText(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function frameDefs() {
  return `<linearGradient id="edge"><stop stop-color="#5e0310"/><stop offset=".4" stop-color="#200207"/><stop offset="1" stop-color="#95091b"/></linearGradient>
    <pattern id="scan" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0H5" stroke="#000" stroke-opacity=".48"/></pattern>`;
}

export function brackets(w,h,arm=28,stroke=3) {
  return `<path d="M2 ${arm+2}V2H${arm+2}M${w-arm-2} 2h${arm}v${arm}M2 ${h-arm-2}v${arm}h${arm}M${w-arm-2} ${h-2}h${arm}v-${arm}" stroke="#f11b2c" stroke-width="${stroke}" fill="none"/>`;
}

export function panel(title,w,h,content,{arm=24,scan=.6}={}) {
  const stroke = w<500 || arm<18 ? 1.6 : 2.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="${mono}" fill="${paper}">
  <title>${escapeText(title)}</title>
  <defs>${frameDefs()}</defs>
  <rect width="100%" height="100%" rx="5" fill="${ink}"/>
  ${content.trim()}
  <rect width="100%" height="100%" fill="url(#scan)" opacity="${scan}"/>
  <rect x="2" y="2" width="${w-4}" height="${h-4}" rx="5" fill="none" stroke="url(#edge)" stroke-width="${stroke}"/>
  ${brackets(w,h,arm,stroke)}
</svg>
`;
}

export function tag(label,x,y) {
  return `<g transform="translate(${x} ${y})">
    <path d="M0-15h7V0H0zM11-15h4V0h-4zM20-15h3V0h-3z" fill="#d90920"/>
    <text x="37" font-size="19" letter-spacing="2.4" fill="${red}">${escapeText(label)}</text>
  </g>`;
}

export function section(index,label,mobile) {
  const w=mobile?540:1000;
  const start=152+label.length*19;
  return panel(label,w,68,`
    <text x="25" y="43" fill="${red}" font-size="22">[0${index}]</text>
    <text x="102" y="45" font-weight="bold" font-size="30" letter-spacing="1.3">${label.toUpperCase()}</text>
    <path d="M${start} 34H${w-104}" stroke="#821322" stroke-dasharray="3 4" stroke-width="2"/>
    <path d="M${w-84} 45l10-22m4 22 10-22m4 22 10-22m4 22 10-22" stroke="#b41225" stroke-width="6"/>`,{arm:11});
}

export function linkPanel(label,code,wide=false) {
  const w=wide?396:260;
  return panel(label,w,52,`
    <text x="16" y="32" font-size="15" fill="${red}">${code}</text>
    <text x="54" y="32" font-size="16" font-weight="bold">${escapeText(label)}</text>
    <path d="M${w-34} 32l13-13m-12 0h12v12" stroke="${red}" stroke-width="2" fill="none"/>`,{arm:8});
}
