import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshot, render } from './refresh.mjs';
import { projects } from './art.mjs';
import { readFileSync } from 'node:fs';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const repos = projects.map(([name]) => ({
  name, private: false, owner: {login: 'alexphillips-dev'},
  language: 'Go', stargazers_count: 4, forks_count: 2,
}));
const releases = [
  {tag_name:'v3', published_at:'2026-09-12', prerelease:true},
  {tag_name:'v4', published_at:'2026-09-13', draft:true},
  {tag_name:'v1', published_at:'2026-09-01'},
  {tag_name:'v2', published_at:'2026-09-10'},
];
const fixture = async path => path.startsWith('users/') ? repos : releases;

test('count only owned public repositories and published stable releases', async () => {
  const other = [
    {...repos[0], private:true, name:'hidden'},
    {...repos[0], owner:{login:'elsewhere'}, name:'external'},
  ];
  const data = await snapshot(async path => {
    if (path.startsWith('users/')) return [...repos, ...other];
    assert.doesNotMatch(path, /hidden|external/);
    return releases;
  });
  assert.deepEqual(data.stats, {repos:6, stars:24, forks:12, releases:12});
  for (const project of data.featured.values()) assert.equal(project.tag, 'v2');
});

test('abort refresh on incomplete data and API errors', async () => {
  await assert.rejects(snapshot(async () => []), /Incomplete/);
  await assert.rejects(snapshot(async path => path.startsWith('users/') ? repos : []), /Missing project/);
  await assert.rejects(snapshot(async () => { throw new Error('API failed'); }), /API failed/);
});

test('regeneration preserves custom text, escapes tags and updates both layouts', async () => {
  const data = await snapshot(fixture);
  data.featured.get('GearBeacon').tag = 'v2<&"';
  const files = render(readme + '\nPersonal text\n', data);
  const result = files.get('README.md');
  assert.match(result, /Personal text/);
  assert.match(result, /v2&lt;&amp;&quot;/);
  assert.match(files.get('assets/GearBeacon.svg'), /v2&lt;&amp;&quot;/);
  for (const variant of ['terminal', 'terminal-mobile']) {
    assert.match(files.get(`assets/${variant}.svg`), />24<\/text>/);
  }
  assert.deepEqual(render(result, data), files);
  assert.throws(() => render('', data), /Missing README markers/);
});
