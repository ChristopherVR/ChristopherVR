// Run with node --test scripts/profile.test.mjs. No account or network needed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const repo = name => ({
	name, description: 'Demo "A" & <B>', url: 'https://github.com/ChristopherVR/' + name,
	stargazerCount: 1, forkCount: 0, languages: {edges:[{size: 30,node:{name:'Rust'}}]},
	releases: {nodes:[]}, pushedAt:'2026-12-11T01:00:00Z',
});

test('full rebuilds track activity and pins, preserve hand-written text and produce both themes', t => {
	const cwd = mkdtempSync(join(tmpdir(), 'profile-'));
	t.after(() => rmSync(cwd, {recursive:true, force:true}));
	for (const entry of ['assets/fonts','scripts','README.md']) {
		cpSync(new URL('../' + entry, import.meta.url), join(cwd,entry), {recursive:true});
	}
	const featured = ['ts-to-rust', 'wsm-rs', 'vba-interpreter', 'vba-to-js'];
	const nodes = ['ooxml', 'AbioticEditor', 'emf-converter', 'new.repo', 'Drakan2PC',
		'kotor-mod-manager', 'mtx-decompressor', ...featured].map(repo);
	const pin = name => ({name, owner:{login:'ChristopherVR'}});
	const user = {
		login:'ChristopherVR', followers:{totalCount:1}, repositories:{totalCount:nodes.length,nodes},
		pinnedItems:{nodes:['ooxml','AbioticEditor','emf-converter','Drakan2PC','kotor-mod-manager','mtx-decompressor'].map(pin)},
		contributionsCollection:{
			totalCommitContributions:20, totalPullRequestContributions:3, totalIssueContributions:0,
			contributionCalendar:{totalContributions:23,weeks:Array.from({length:53},(_,i)=>({
				contributionDays:[{date:'2026-01-01',weekday:1,contributionCount:i%3}],
			}))},
		},
	};
	const fixture = {user, weekly:{}, builtAt:Date.parse('2026-12-12T02:00:00Z')};
	const read = file => readFileSync(join(cwd,file),'utf8');
	const run = () => {
		writeFileSync(join(cwd,'fixture.json'),JSON.stringify(fixture));
		execFileSync(process.execPath,['scripts/build.mjs','ChristopherVR','dist'],{
			cwd, env:{PROFILE_DATA:'fixture.json', SystemRoot:process.env.SystemRoot || ''},
		});
		const md = read('README.md');
		for (const [,file] of md.matchAll(/\/output\/([\w.-]+\.svg)/g)) {
			const svg = read('dist/' + file);
			if (file === 'hero-still.svg') assert.doesNotMatch(svg, /@keyframes/);
			else assert.match(svg, /prefers-reduced-motion/);
			assert.doesNotMatch(svg, /NaN|Infinity|undefined|<script/);
		}
		return md;
	};
	const first = run();
	assert.match(first,/card-abioticeditor-dark/);
	assert.doesNotMatch(first,/card-drakan|card-ooxml|kotor-mod-manager|mtx-decompressor|<h2>Activity|\/output\/now-/);
	assert.deepEqual([...first.matchAll(/compact-card-([\w-]+)-light\.svg/g)].map(m => m[1]),
		['abioticeditor', 'emf-converter', ...featured]);
	assert.match(read('dist/now-light.svg'),/quiet week/);
	assert.match(read('dist/overview-light.svg'), /Rust 100.0%/);
	const before = read('dist/hero-dark.svg');
	assert.equal(run(), first);
	assert.equal(read('dist/hero-dark.svg'), before);
	user.pinnedItems.nodes = [pin('new.repo'), pin('emf-converter')];
	fixture.builtAt += 12 * 3600000;
	fixture.weekly['new.repo'] = Array(12).fill(17);
	// Add equal shares of TypeScript and bytes outside the API's language list.
	const share = nodes.length * 10;
	nodes[0].languages.totalSize = 30 + 2 * share;
	nodes[0].languages.edges.push({size:share, node:{name:'TypeScript'}});
	const next = run();
	for (const variant of ['dark','light','mobile-dark','mobile-light']) {
		const chart = read(`dist/overview-${variant}.svg`);
		assert.match(chart, /Rust 60.0% · TypeScript 20.0% · Other 20.0%/);
		assert.match(chart, /SQL Server/);
	}
	assert.doesNotMatch(next,/card-abioticeditor/);
	assert.match(next,/card-new.repo-light/);
	assert.match(next,/&#34;A&#34; &#38; &#60;B&#62;/);
	assert.equal(next.replace(/<!-- cards:start[^]*?<!-- cards:end -->/,''),first.replace(/<!-- cards:start[^]*?<!-- cards:end -->/,''));
	assert.match(read('dist/now-dark.svg'),/17 commits/);
	assert.equal(read('dist/hero-dark.svg'), before);
	assert.match(next, /prefers-reduced-motion: reduce.*hero-still\.svg/);
	for (const variant of ['light', 'dark', 'still']) {
		const banner = read('dist/hero-' + variant + '.svg');
		assert.match(banner, />Azure AI Engineer<\/text>/);
		assert.match(banner, /Chungus/);
		if (variant !== 'still') assert.match(banner, /@keyframes awaken/);
	}
});
