import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { card, header, projects, escapeText } from './art.mjs';
import { collect, summarize, owner } from './github.mjs';
import { analytics, contributions, formatDate, projectName, releaseRow, stack, stackAlt } from './panels.mjs';
import { archive } from './archive/art.mjs';
import { recordFor } from './archive/calendar.mjs';
import { homelab, footer } from './homelab.mjs';

const root = new URL('../', import.meta.url);
const profile = `https://github.com/${owner}`;

export function render(readme, summary, archiveDate = new Date()) {
  const {stats, featured, days, recent, timeline} = summary;
  const files = new Map();
  function replaceBlock(id, body) {
    const start = `<!-- ${id} -->`, end = `<!-- /${id} -->`;
    if (readme.split(start).length !== 2 || readme.split(end).length !== 2 ||
        readme.indexOf(end) < readme.indexOf(start)) {
      throw new Error(`Missing or duplicate README markers for ${id}`);
    }
    readme = readme.slice(0,readme.indexOf(start)) + start + '\n' + body + '\n' + readme.slice(readme.indexOf(end));
  }
  // Embedded SVGs can see a different motion preference from the page.
  // Select motion at the picture level and use a static default in other clients.
  function picture(name, alt, draw, {responsive=true, full=true} = {}) {
    const sources = [];
    for (const mobile of responsive ? [true,false] : [false]) {
      const path = `assets/${name}${mobile ? '-mobile' : ''}`;
      const svg = draw(mobile);
      const small = '(max-width: 700px)';
      if (svg.includes('prefers-reduced-motion')) {
        files.set(`${path}-motion.svg`,svg.replace(/@media \(prefers-reduced-motion:\s*no-preference\)/g,'@media all'));
        sources.push(`  <source media="${mobile ? small+' and ' : ''}(prefers-reduced-motion: no-preference)" srcset="./${path}-motion.svg">`);
      }
      files.set(`${path}.svg`,svg.replace(/ *<style>[\s\S]*?<\/style>\n/g,''));
      if (mobile) sources.push(`  <source media="${small}" srcset="./${path}.svg">`);
    }
    return `<picture>
${sources.join('\n')}
  <img ${full ? 'width="100%" ' : ''}src="./assets/${name}.svg" alt="${escapeText(alt)}">
</picture>`;
  }
  const counts = Object.entries(stats).map(([key,value]) => `${value} ${key}`).join(', ');
  replaceBlock('terminal', picture('terminal',
    `Alex Phillips — Unraid plugins and self-hosted tools. Public GitHub stats — ${counts}.`, m => header(stats,m)));
  const record = recordFor(archiveDate);
  replaceBlock('about',picture('about',record.alt,m=>archive(record,m)));
  const cards = projects.map(project => {
    const [repo, name, , , line1, line2] = project;
    const data = featured.get(repo);
    const description = `${name} — ${line1} ${line2} ${data.language}, ${data.tag}. ${data.stars} stars, ${data.forks} forks. Build status — ${data.ci}. Updated ${data.updated}.`;
    return `  <a href="${profile}/${repo}">${picture(repo,description,()=>card(project,data),{responsive:false,full:false})}</a>`;
  });
  replaceBlock('projects', `<p align="center">\n${cards.join('\n')}\n</p>`);

  const rows = timeline.map((item,i) => {
    const url = `${profile}/${item.name}/releases/tag/${encodeURIComponent(item.tag)}`;
    const alt = `${projectName(item.name)} · ${item.tag} · ${formatDate(item.date)} — Release notes`;
    return `  <a href="${url}">${picture('release-'+(i+1),alt,m=>releaseRow(item,i,m))}</a>`;
  });
  replaceBlock('releases', `<p>\n${rows.join('<br>\n')}\n</p>`);
  replaceBlock('stack', picture('stack',stackAlt,stack));
  const desktop = analytics(summary,false);
  const heatmap = picture('contributions','Daily commit contributions to my public repositories over 26 weeks. Brighter squares mean more commits.',()=>contributions(days),{responsive:false});
  const graph = picture('analytics',desktop.caption,m=>m?analytics(summary,true).svg:desktop.svg);
  replaceBlock('activity', `${graph}

${heatmap}

<sub>Activity covers my public repositories. Release counts and asset downloads exclude prereleases. GitHub Actions checks for updates every three hours.</sub>`);
  const latest = recent.map(r=>`${projectName(r.name)} on ${formatDate(r.date)}`).join(', ');
  replaceBlock('homelab', picture('homelab',`Recent default-branch commits — ${latest}.`,m=>homelab(recent,m)));
  replaceBlock('footer',picture('footer','Thanks for visiting. Connection closed.',footer));
  files.set('README.md',readme);
  return files;
}

export async function refresh(data) {
  const readme = await readFile(new URL('README.md',root),'utf8');
  const summary = summarize(data);
  const files = render(readme,summary);
  await mkdir(new URL('assets/',root),{recursive:true});
  for (const [path,content] of files) await writeFile(new URL(path,root),content);
  console.log(summary.stats, {downloads:summary.downloads, files:files.size});
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await refresh(await collect());
}
