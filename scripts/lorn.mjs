import { ink, red, repeat } from './k17.mjs';

// A fixed seed keeps the shoreline identical between refreshes, including in the still image.
export function lake() {
  let seed=317;
  const next = n => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*n);
  };
  const pines = (x,count,step,y,size,slope) => repeat(count,i=>{
    const h=Math.max(3,Math.round((size+next(size))*(1-i/count*.75)));
    return `<use href="#pine" transform="translate(${x+i*step} ${y+Math.floor(slope*i)}) scale(${h/60})"/>`;
  });
  const streaks = repeat(46,i=>{
    const long=i%4===0;
    const y=235+i*2;
    const len=long?next(110)+40:next(42)+5;
    const x=315-Math.floor(len/2)+next(64+i)-32-Math.floor(i/2);
    return `M${x} ${y}h${len}`;
  }).replaceAll('\n','');
  const dust = repeat(138,()=>`M${next(560)} ${next(196)}h${next(2)+1}`).replaceAll('\n','');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="330" viewBox="0 0 560 330" overflow="hidden">
    <defs>
      <radialGradient id="sky" cx=".57" cy=".48" r=".63">
        <stop stop-color="#ff2530"/><stop offset=".48" stop-color="#8a0417"/>
        <stop offset=".8" stop-color="#310008"/><stop offset="1" stop-color="${ink}"/>
      </radialGradient>
      <radialGradient id="corona">
        <stop offset=".62" stop-color="#ff151f"/><stop offset=".65" stop-color="#ff5250"/>
        <stop offset=".7" stop-color="#fb0011"/><stop offset="1" stop-color="#780000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="umbra" x2=".15" y2="1">
        <stop stop-color="#100205"/><stop offset=".5" stop-color="#4c020d"/><stop offset="1" stop-color="#c10a13"/>
      </linearGradient>
      <linearGradient id="lake" x2="0" y2="1"><stop stop-color="#a60917"/><stop offset=".26" stop-color="#52030e"/><stop offset="1" stop-color="${ink}"/></linearGradient>
      <linearGradient id="fade"><stop stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></linearGradient>
      <path id="pine" d="M0-60l4 16-2-1 6 12-5-3 8 15-6-3 8 13-8-3L16-3 2-6V0h-4v-6l-13 3 10-12-8 4 8-13-6 3 8-15-5 3 6-12-2 1z"/>
      <g id="pole">
        <path d="M-3 0h6v-105h-6zM-25-98h50v4h-50zM-17-82h34v4h-34z"/>
        <path stroke-width="2" d="M-18-104v9m11 0v-9m25 0v9m-10 0v-9M-13-87v6m26 0v-6M-19-95L0-76l19-19"/>
      </g>
    </defs>
    <rect width="560" height="238" fill="url(#sky)"/>
    <circle class="corona" cx="315" cy="140" r="160" fill="url(#corona)"/>
    <circle cx="315" cy="140" r="104" fill="url(#umbra)" stroke="#ff4a47" stroke-width="2"/>
    <circle cx="315" cy="140" r="113" fill="none" stroke="#dc1522" stroke-dasharray="1 6"/>
    <path d="${dust}" stroke="#ff857a" stroke-opacity=".55"/>
    <path d="M0 167L74 99 135 148 166 132 200 168 252 184 294 200 358 178 378 145 401 153 468 94 524 123 562 99V234H0Z" fill="#520512"/>
    <path d="M0 145L66 125 161 161 196 169 265 205 372 197 428 157 462 161 530 113 560 115V236H0Z" fill="#25030a"/>
    <g fill="#25030a">
      ${pines(35,53,4,116,28,1.65)}
      ${pines(560,49,-4,118,25,1.65)}
    </g>
    <path d="M0 166L80 126 180 188 257 211 350 203 455 181 560 150V234H0Z" fill="#0e0205"/>
    <g fill="#0e0205">
      ${pines(65,49,4,116,35,2.15)}
      ${pines(560,50,-4,144,27,1.32)}
    </g>
    <g fill="#090205">
      <path d="M202 216v-11l10-8 9 6 7-5 12 8v10M340 215v-9l18-10v-8h5v11l10 7v8M387 211v-22h8v-8l5-27 4 27v6h8v8l10 6v9"/>
      <path d="M388 210h34M400 158v-11m-4 4h8" stroke="#090205" stroke-width="1.5"/>
      <path d="M0 200l179-2 43 12 35 3 75-4 36-4 31 1 20-10 141-14v52H0z"/>
      <path fill="${red}" d="M210 205h3v3h-3zM351 205h4v2h-4zM399 184h2v5h-2z"/>
    </g>
    <g transform="translate(315 225)" fill="none" stroke="#030203">
      <path d="M-34 0L-4-157H4L34 0ZM0-157V-197M-14-145H14M-20-124H20M-27-96H27" stroke-width="4"/>
      <path d="M-32 0L26-32-21-65 16-94-10-124 5-155M32 0L-26-32 21-65-16-94 10-124-5-155M-29-32H29M-22-65H22M-14-96H14" stroke-width="2.5"/>
      <path d="M-132 0L0-143 132 0M-88 0L0-114 88 0M-116 0L0-175 116 0" stroke-width="1.4"/>
      <path d="M-5-168H5M-5-181H5" stroke-width="3"/>
      <circle class="lamp" cy="-196" r="8" fill="#ff1b2c" stroke="none" opacity=".5"/>
      <circle cy="-196" r="3.5" fill="#ffefe0" stroke="${red}"/>
    </g>
    <path fill="url(#lake)" d="M0 232H560V330H0z"/>
    <path d="M0 209H218L268 218 344 215 458 198H560V266L404 244 423 239 344 235H248L145 247 169 252 0 282Z" fill="#080204"/>
    <path d="M239 234H396M204 238H371M251 245H403M271 255H392" stroke="#e9262a"/>
    <path class="ripples" d="${streaks}" fill="none" stroke="#e91b28" stroke-width="1.5"/>
    <path d="M300 235h32l-8 8 6 5-15 65-9-38 3-4z" opacity=".83" fill="#140004"/>
    <path d="M264 246h91M268 249h53M309 259h59M292 275h35M302 288h24" stroke="#c80717"/>
    <g fill="${ink}" stroke="${ink}">
      <use href="#pole" transform="translate(121 275) rotate(-6) scale(1.55)"/>
      <use href="#pole" transform="translate(213 249) rotate(5) scale(.83)"/>
      <use href="#pole" transform="translate(256 241) scale(.46)"/>
      <use href="#pole" transform="translate(494 278) rotate(8) scale(1.8)"/>
      <path fill="none" d="M-5 48Q33 116 78 130Q141 177 206 171Q237 196 250 197L282 215M-5 54Q47 113 133 124Q172 171 234 171L263 197M133 124Q321 269 483 99Q524 142 570 81M234 171Q406 243 547 111" stroke-width="2"/>
      <path d="M0 260l105-25 60 26 23 23 34 8 29 38H0zM560 238l-44 8-13 24-61 9-21 16-24 6-27 29h190z"/>
      ${pines(551,10,-10,267,75,3)}
    </g>
    <path fill="url(#fade)" d="M0 0H207V330H0Z"/>
  </svg>`;
}
