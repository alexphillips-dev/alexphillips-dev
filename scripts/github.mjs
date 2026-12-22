import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { projects } from './art.mjs';

export const owner = 'alexphillips-dev';
const run = promisify(execFile);
const day = 86400000;
export const dateKey = time => new Date(time).toISOString().slice(0, 10);

async function api(...args) {
  const { stdout } = await run('gh', ['api', ...args], { maxBuffer: 32 * 1024 * 1024, timeout: 60000 })
    .catch(error => { throw new Error(`GitHub request failed for ${args[0]} (${error.code})`); });
  return JSON.parse(stdout);
}

const repositories = `query($login:String!, $endCursor:String) {
  user(login:$login) {
    repositories(first:100, after:$endCursor, privacy:PUBLIC, ownerAffiliations:OWNER) {
      pageInfo {hasNextPage endCursor}
      nodes {
        name isPrivate owner {login} stargazerCount forkCount primaryLanguage {name}
        defaultBranchRef {name target {... on Commit {oid committedDate}}}
        languages(first:100) {pageInfo {hasNextPage} edges {size node {name}}}
      }
    }
  }
}`;

const history = `query($login:String!, $from:DateTime!, $to:DateTime!) {
  user(login:$login) {
    contributionsCollection(from:$from, to:$to) {
      commitContributionsByRepository(maxRepositories:100) {
        repository {name isPrivate owner {login}}
        contributions(first:100) {pageInfo {hasNextPage} nodes {occurredAt commitCount}}
      }
    }
  }
}`;

const isOwnedPublic = repo => repo?.isPrivate === false && repo.owner.login === owner;
const query = q => ['graphql', '-f', `query=${q}`, '-f', `login=${owner}`];

export function buildState(runs, branch) {
  const run = runs.filter(r => r.head_sha === branch.target.oid && r.head_branch === branch.name &&
    /^\.github\/workflows\/(ci|validate)\.ya?ml$/.test(r.path))
    .sort((a,b) => b.id - a.id)[0];
  if (!run) return 'No CI';
  if (run.status !== 'completed') return 'Pending';
  return ({success:'Passing', failure:'Failed', cancelled:'Cancelled', timed_out:'Timeout',
    skipped:'Skipped', neutral:'Neutral', action_required:'Blocked'})[run.conclusion] ?? 'Unknown';
}

// Fetch two short intervals so even daily contributors fit in a single page per repository.
async function calendar(get, repos, now) {
  const today = Date.parse(dateKey(now));
  const start = today - (25 * 7 + new Date(today).getUTCDay()) * day;
  const days = {};
  for (let t = start; t <= today; t += day) days[dateKey(t)] = 0;
  for (let t = start; t <= now; t += 91 * day) {
    const end = Math.min(t + 91 * day - 1, now);
    const result = await get(...query(history), '-f', `from=${new Date(t).toISOString()}`,
      '-f', `to=${new Date(end).toISOString()}`);
    const groups = result.data.user.contributionsCollection.commitContributionsByRepository;
    if (groups.length === 100) throw new Error('Contribution repository limit reached');
    for (const {repository, contributions} of groups) {
      if (!isOwnedPublic(repository) || !repos.has(repository.name)) continue;
      if (contributions.pageInfo.hasNextPage) throw new Error('Incomplete commit data');
      for (const {occurredAt, commitCount} of contributions.nodes) {
        const date = dateKey(occurredAt);
        if (date in days) days[date] += commitCount;
      }
    }
  }
  return days;
}

export async function collect(get = api, now = Date.now()) {
  const pages = await get(...query(repositories), '--paginate', '--slurp');
  const repos = pages.flatMap(p => p.data.user.repositories.nodes).filter(isOwnedPublic);
  const days = await calendar(get, new Set(repos.map(r => r.name)), now);
  const records = [];
  for (const repo of repos) {
    const path = `repos/${owner}/${repo.name}`;
    const pages = await get(`${path}/releases?per_page=100`, '--paginate', '--slurp');
    const releases = pages.flat().filter(r => r.draft === false && r.prerelease === false && r.published_at)
      .map(r => ({tag:r.tag_name, date:r.published_at,
        downloads:r.assets.reduce((sum, asset) => sum + asset.download_count, 0)}));
    let ci;
    const branch = repo.defaultBranchRef;
    if (branch && projects.some(([slug]) => slug === repo.name)) {
      const runs = await get(`${path}/actions/runs?head_sha=${branch.target.oid}&per_page=100`, '--paginate', '--slurp');
      ci = buildState(runs.flatMap(page => page.workflow_runs), branch);
    }
    records.push({repo, releases, ci});
  }
  return { records, days };
}

export function summarize({records, days}) {
  const stats = {repos:0, stars:0, forks:0, releases:0};
  const featured = new Map();
  const languages = new Map();
  const releases = [], recent = [], timeline = [];
  let downloads = 0;
  for (const {repo, releases: published, ci} of records) {
    if (!isOwnedPublic(repo)) continue;
    const {name, defaultBranchRef: branch, stargazerCount: stars, forkCount: forks} = repo;
    if (repo.languages.pageInfo.hasNextPage) throw new Error('Incomplete language data');
    for (const {size, node} of repo.languages.edges) {
      languages.set(node.name, (languages.get(node.name) ?? 0) + size);
    }
    stats.repos++;
    stats.stars += stars;
    stats.forks += forks;
    stats.releases += published.length;
    for (const release of published) {
      downloads += release.downloads;
      releases.push(dateKey(release.date));
    }
    const latest = [...published].sort((a,b) => b.date.localeCompare(a.date))[0];
    if (latest) timeline.push({name, ...latest});
    if (branch && name !== owner) recent.push({name, date:branch.target.committedDate, sha:branch.target.oid});
    if (projects.some(([slug]) => slug === name)) {
      if (!latest?.tag || !branch || !ci || !repo.primaryLanguage?.name) throw new Error(`Missing project data for ${name}`);
      featured.set(name, {language:repo.primaryLanguage.name, tag:latest.tag, stars, forks, ci,
        updated:dateKey(branch.target.committedDate)});
    }
  }
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  if (featured.size !== projects.length || !Object.keys(days).length ||
      ![...Object.values(stats), ...Object.values(days), ...languages.values(), downloads].every(valid)) {
    throw new Error('Incomplete profile data. Keeping the previous snapshot.');
  }
  const newest = (a,b) => b.date.localeCompare(a.date);
  return {stats, featured, days, downloads, releases, languages: [...languages].sort((a,b) => b[1]-a[1]),
    timeline: timeline.sort(newest).slice(0,5), recent: recent.sort(newest).slice(0,3)};
}
