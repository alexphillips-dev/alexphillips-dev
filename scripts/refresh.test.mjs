import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildState, collect, owner, summarize } from './github.mjs';
import { render } from './refresh.mjs';
import { projects } from './art.mjs';

const readme = readFileSync(new URL('../README.md', import.meta.url),'utf8');
const now = Date.parse('2026-12-22T15:00:00Z');
const branch = {name:'main',target:{oid:'abc1234',committedDate:'2026-12-21T12:00:00Z'}};
const repos = projects.map(([name]) => ({
  name, isPrivate:false, owner:{login:owner}, primaryLanguage:{name:'Go'},
  stargazerCount:4, forkCount:2, defaultBranchRef:branch,
  languages:{pageInfo:{hasNextPage:false},edges:[{size:400,node:{name:'Go'}}]},
}));
const hidden = [{...repos[0],name:'secret',isPrivate:true},
  {...repos[0],name:'external',owner:{login:'someone-else'}}];
const run = {id:1,head_sha:branch.target.oid,head_branch:'main',path:'.github/workflows/ci.yml',
  status:'completed',conclusion:'success'};
const stable = {tag_name:'v2',published_at:'2026-12-19T08:01:00Z',draft:false,prerelease:false,
  assets:[{download_count:10},{download_count:3}]};

async function fixture(path,...args) {
  if (path === 'graphql') {
    if (args[1].includes('repositories(first:')) {
      return [repos,hidden].map(nodes => ({data:{user:{repositories:{nodes}}}}));
    }
    const occurredAt = args.find(a => a.startsWith('from=')).slice(5);
    const groups = [repos[0], ...hidden].map(repository=>({repository,contributions:{
      pageInfo:{hasNextPage:false},nodes:[{occurredAt,commitCount:3}]}}));
    return {data:{user:{contributionsCollection:{commitContributionsByRepository:groups}}}};
  }
  assert.doesNotMatch(path,/secret|external/);
  if (path.includes('/actions/runs')) return [{workflow_runs:[run]}];
  return [[{...stable,tag_name:'v4',draft:true},{...stable,tag_name:'v3',prerelease:true}],
    [stable,{...stable,tag_name:'v1',published_at:'2025-03-01T00:00:00Z'}]];
}

test('aggregate only owned public activity across pages and stable assets',async()=>{
  const data = summarize(await collect(fixture,now));
  assert.deepEqual(data.stats,{repos:6,stars:24,forks:12,releases:12});
  assert.equal(data.downloads,156);
  assert.deepEqual(data.languages,[['Go',2400]]);
  assert.equal(data.timeline.length,5);
  assert.equal(data.recent.length,3);
  assert.equal(Object.values(data.days).reduce((a,b)=>a+b),6);
  assert.equal(Object.keys(data.days)[0],'2026-06-28');
  assert.equal(Object.keys(data.days).at(-1),'2026-12-22');
  for (const {tag} of data.featured.values()) assert.equal(tag,'v2');
});

test('build status uses only a matching workflow at the current default branch commit',()=>{
  assert.equal(buildState([{...run,head_sha:'old'},{...run,head_branch:'dev'},
    {...run,path:'.github/workflows/audit.yml'}],branch),'No CI');
  assert.equal(buildState([run,{...run,id:2,conclusion:'failure'}],branch),'Failed');
  assert.equal(buildState([{...run,path:'.github/workflows/validate.yml'}],branch),'Passing');
  assert.equal(buildState([{...run,status:'queued'}],branch),'Pending');
});

test('abort before generating files if data or README sections are missing',async()=>{
  await assert.rejects(collect(async()=>{throw new Error('API failed')},now),/API failed/);
  const raw = await collect(fixture,now);
  const summary = summarize(raw);
  assert.throws(()=>render('',summary),/README markers/);
  assert.throws(()=>render(readme + '<!-- projects -->',summary),/README markers/);
  raw.records.pop();
  assert.throws(()=>summarize(raw),/Incomplete/);
  raw.records[0].releases = [];
  assert.throws(()=>summarize(raw),/Missing project/);
});

test('About keeps the full introduction in every size and motion preference',async()=>{
  const files = render(readme,summarize(await collect(fixture,now)));
  const block = files.get('README.md').split('<!-- about -->')[1].split('<!-- /about -->')[0];
  const text = block.match(/alt="([^"]+)"/)[1];
  assert.match(text,/^I’m Alex\..*Delete.*home here\.$/);
  for (const suffix of ['', '-motion', '-mobile', '-mobile-motion']) {
    const path = `assets/about${suffix}.svg`;
    assert.ok(block.includes(path));
    const svg = files.get(path);
    const lines = [...svg.matchAll(/<text class="line"[^>]*>(.*?)<\/text>/g)];
    const visible = lines.map(([,line]) => line.replace(/<[^>]*>/g,'').replace(' ▌','')).join(' ');
    assert.equal(visible,text);
    assert.equal(svg.includes('@keyframes float'),suffix.endsWith('-motion'));
  }
});

test('render accessible cards, escaped release links, responsive variants and a static default',async()=>{
  const data = summarize(await collect(fixture,now));
  data.featured.get('GearBeacon').tag = 'v2<&"';
  data.timeline[0].tag = 'v2/<&"';
  const files = render(readme+'\nPersonal text\n',data);
  const result = files.get('README.md');
  assert.match(result,/Personal text/);
  assert.match(result,/v2&lt;&amp;&quot;/);
  assert.match(result,/releases\/tag\/v2%2F%3C%26%22/);
  assert.doesNotMatch(result,/secret|external/);
  assert.match(files.get('assets/analytics.svg'),/>6 RELEASES</);
  assert.match(files.get('assets/contributions.svg'),/6 COMMIT CONTRIBUTIONS/);
  assert.match(files.get('assets/GearBeacon.svg'),/v2&lt;&amp;&quot;/);
  for (const [,path] of result.matchAll(/(?:src|srcset)="\.\/(assets\/[^"]+)"/g)) assert.ok(files.has(path),path);
  for (const [path,svg] of files) {
    if (!path.endsWith('.svg')) continue;
    assert.equal(svg.includes('@keyframes'),path.endsWith('-motion.svg'),path);
    assert.doesNotMatch(svg,/<script|<foreignObject|href="https?:/);
  }
  assert.deepEqual(render(result,data),files);
});
