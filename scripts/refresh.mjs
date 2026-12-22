import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { card, header, projects, escapeText } from './art.mjs';

const owner = 'alexphillips-dev';
const root = new URL('../', import.meta.url);

async function list(path) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const items = [];
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/${path}?per_page=100&page=${page}`,
      { headers, signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path}`);
    const batch = await response.json();
    if (!Array.isArray(batch)) throw new Error(`Invalid response from ${path}`);
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

export async function snapshot(get = list) {
  const repos = await get(`users/${owner}/repos`);
  const stats = { repos: 0, stars: 0, forks: 0, releases: 0 };
  const featured = new Map();
  for (const repo of repos) {
    if (repo.private !== false || repo.owner.login !== owner) continue;
    stats.repos++;
    stats.stars += repo.stargazers_count;
    stats.forks += repo.forks_count;
    const releases = (await get(`repos/${owner}/${repo.name}/releases`))
      .filter(r => !r.draft && !r.prerelease && r.published_at);
    stats.releases += releases.length;
    if (projects.some(([slug]) => slug === repo.name)) {
      const latest = releases.sort((a,b) => b.published_at.localeCompare(a.published_at))[0];
      if (!latest?.tag_name || !repo.language) throw new Error(`Missing project data for ${repo.name}`);
      featured.set(repo.name, { tag: latest.tag_name, language: repo.language });
    }
  }
  if (!Object.values(stats).every(Number.isSafeInteger) || featured.size !== projects.length) {
    throw new Error('Incomplete profile data. Keeping the previous snapshot.');
  }
  return { stats, featured };
}

export function render(readme, {stats, featured}) {
  const files = new Map();
  files.set('assets/terminal.svg', header(stats, false));
  files.set('assets/terminal-mobile.svg', header(stats, true));
  const counts = Object.entries(stats).map(([key,value]) => `${value} ${key}`).join(', ');
  const cards = projects.map(project => {
    const [repo, name, , , line1, line2] = project;
    const data = featured.get(repo);
    const path = `assets/${repo}.svg`;
    files.set(path, card(project, data));
    const description = escapeText(`${name} — ${line1} ${line2} ${data.language}, ${data.tag}`);
    return `  <a href="https://github.com/${owner}/${repo}"><img src="./${path}" alt="${description}"></a>`;
  });
  function replaceBlock(id, body) {
    const start = `<!-- ${id} -->`;
    const end = `<!-- /${id} -->`;
    if (!readme.includes(start) || readme.indexOf(end) < readme.indexOf(start)) {
      throw new Error(`Missing README markers for ${id}`);
    }
    readme = readme.slice(0, readme.indexOf(start)) + start + '\n' + body + '\n' + readme.slice(readme.indexOf(end));
  }
  replaceBlock('terminal', `<picture>
  <source media="(max-width: 700px)" srcset="./assets/terminal-mobile.svg">
  <img width="100%" src="./assets/terminal.svg" alt="Alex Phillips — Unraid plugins and self-hosted tools. Public GitHub stats — ${counts}.">
</picture>`);
  replaceBlock('projects', `<p align="center">
${cards.join('\n')}
</p>`);
  files.set('README.md', readme);
  return files;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const readme = await readFile(new URL('README.md', root), 'utf8');
  const data = await snapshot();
  const files = render(readme, data);
  await mkdir(new URL('assets/', root), { recursive: true });
  for (const [path, content] of files) await writeFile(new URL(path, root), content);
  console.log(data.stats, data.featured);
}
