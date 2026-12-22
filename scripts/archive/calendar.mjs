import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./fragments.txt', import.meta.url), 'utf8');
const days = new Map();
const pad = n => String(n).padStart(2, '0');
const chapters = source.trim().split(/^# /m).slice(1);
if (chapters.length !== 12) throw new Error('Expected twelve archive chapters');
for (const [i, chapter] of chapters.entries()) {
  const [month,...entries] = chapter.trim().split(/\r?\n/);
  const length = new Date(Date.UTC(2001,i+1,0)).getUTCDate();
  if (month !== pad(i+1) || entries.length !== length || entries.some(s => !s.trim())) {
    throw new Error(`Invalid chapter for month ${i+1}`);
  }
  entries.forEach((text,j) => days.set(`${month}-${pad(j+1)}`, {
    id:String(days.size+1).padStart(3,'0'), text:text.trim()
  }));
}
if (new Set([...days.values()].map(d=>d.text)).size !== 365) throw new Error('Duplicate fragment');

export const transmissions = new Map([
  ['01-17','K-17 TO VALE. The water has reached the switchboard. Keep the dry end of the line inside the mouth.'],
  ['02-29','TIME CREDIT APPROVED. The extra day has been divided among the people still conscious beneath the dam. Each was allowed to remember sunlight once.'],
  ['03-17','BUS 11 TO DISPATCH. Every seat is occupied. Through the windows the same children can be seen running alongside, begging to be let back in.'],
  ['06-21','ORRA RELAY. The longest day has given the shadows time to reach the hospital. Close the blinds on both sides of the glass.'],
  ['07-31','TRANSFER COMPLETE. The machine may be disconnected. Please ask the sleeping districts to remain perfectly still.'],
  ['09-17','PARISH EXCHANGE. The wire beneath the altar has been cut. The bells are ringing in the teeth of the congregation.'],
  ['10-31','OBSERVATORY 03. All dishes face the ground. Whatever was listening above the atmosphere is now on the local circuit.'],
  ['12-31','HANDOVER. One vacant chair. One open line. The next voice to pronounce these words in silence will be accepted as a signature.'],
]);

// Every column advances a different thread of the sealed transcript.
const notes = [
  ['THE TOWN WAS A MICROPHONE','VALE NEVER LEFT HER CHAIR','THE WATER CARRIES SPEECH'],
  ['COT 318 WAS ALREADY WARM','ONE BODY PER EXTENSION','THE TAGS OUTLIVE THE SKIN'],
  ['THE CLASS IS STILL ABOARD','COUNT THE EMPTY DESKS','DO NOT ANSWER PRESENT'],
  ['RETURN FARE IS ONE NAME','THE ROAD RUNS UNDER WARD C','ALL STOPS ARE THE SAME ROOM'],
  ['THE LENS OPENS BOTH WAYS','THE HOUSE HAS LEARNED A FACE','VALE IS READING THE LENS'],
  ['THE GAPS ARE INHABITED','THE TONE IS ONE LONG VOWEL','ELEVEN SECONDS PER MOUTH'],
  ['PAUSE EXTENDS AWARENESS','THE MODEL HAS A TENANT','THE CURSOR IS A HAND'],
  ['THE SHIFT BEGINS AT SLEEP','THE BEDS ARE TERMINALS','K-17 IS TAKING ATTENDANCE'],
  ['THE BELLS ARE STILL WIRED','DEATH LEAVES THE LINE OPEN','THE EARTH IS A RECEIVER'],
  ['THE SKY HAS AN INNER WALL','ORRA IS INSIDE THE SIGNAL','THE ECHO ARRIVED FIRST'],
  ['THE JURY WAS A SPARE BODY','THE MINUTES ARE INHABITED','THE VERDICT NEEDS A HOST'],
  ['THE STAIRS LEAD TO A DESK','THE READER IS SOCKET 318','VALE HAS FOUND RELIEF'],
];

// Keep month/day identities fixed across leap years. Leap day is its own broadcast.
export function recordFor(date = new Date()) {
  const utc = new Date(date);
  const key = utc.toISOString().slice(5,10);
  const transmission = transmissions.get(key);
  const entry = days.get(key) ?? {id:'000', text:transmission};
  const note = notes[utc.getUTCMonth()][(utc.getUTCDate()-1)%3];
  const extra = entry.id === '000' ? undefined : transmission;
  const alt = [`Archive K-17. ${entry.id==='000'?'Transmission':'Fragment'} ${entry.id}.`,
    entry.text, extra && `Intercept. ${extra}`, `Sealed note. ${note}.`].filter(Boolean).join(' ');
  return {...entry, key, note, extra, special:Boolean(transmission), alt};
}
