// Builds every drawing on the profile and keeps the README's project grid in
// step with what is pinned. Runs in GitHub Actions (see
// .github/workflows/profile.yml). Nothing is installed first and no image
// service is called, so the profile cannot break when someone else's server
// goes away.
//
// Usage: GITHUB_TOKEN=... node scripts/build.mjs <login> <outDir>
//
// Useful while designing:
//   PROFILE_DATA=.cache/data.json   reuse one GitHub response
//   PROFILE_NOW=2026-06-21T07:00Z   build as of another moment (for the activity charts)
//   ONLY=hero,now                   build only some drawings

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadData } from './lib/data.mjs';
import { THEMES, esc } from './lib/kit.mjs';
import { previewHtml } from './lib/preview.mjs';
import { cardList } from './scenes/cards.mjs';
import { footer } from './scenes/footer.mjs';
import { hero } from './scenes/hero.mjs';
import { now } from './scenes/now.mjs';
import { ooxml } from './scenes/ooxml.mjs';
import { overview } from './scenes/overview.mjs';

const login = process.argv[2] ?? 'ChristopherVR';
const outDir = process.argv[3] ?? 'dist';
const RAW = `https://raw.githubusercontent.com/${login}/${login}/output`;

const data = await loadData(login, process.env.GITHUB_TOKEN);
const cards = cardList(data);

/** Every drawing, rendered once per theme. */
const scenes = {
	hero: () => hero(),
	now: (T) => now(data, T),
	'now-mobile': (T) => now(data, T, true),
	ooxml: (T) => ooxml(data, T),
	...Object.fromEntries(cards.map((c) => [c.id, c.render])),
	...Object.fromEntries(cards.filter(c => c.compact).map(c => [`compact-${c.id}`, c.compact])),
	overview: (T) => overview(data, T),
	'overview-mobile': (T) => overview(data, T, true),
	footer: (T) => footer(data, T),
};

await mkdir(outDir, { recursive: true });
const only = process.env.ONLY?.split(',');
if (!only || only.includes('hero')) await writeFile(join(outDir, 'hero-still.svg'), hero(true));
for (const [name, render] of Object.entries(scenes)) {
	if (only && !only.includes(name)) continue;
	for (const T of Object.values(THEMES)) {
		const out = render(T);
		if (!out.startsWith('<svg ') || !out.trimEnd().endsWith('</svg>') || /(?:NaN|Infinity)(?=[" ,])/.test(out)) {
			throw new Error(`Invalid output for ${name}-${T.name}`);
		}
		await writeFile(join(outDir, `${name}-${T.name}.svg`), out);
		if (T.name === 'dark') console.log(`${name.padEnd(24)} ${(out.length / 1024).toFixed(0).padStart(5)} KB`);
	}
}

/* ---- Keep the README's project grid in step with the pins -------------- */

const picture = ({ id, alt, compact }, width) => {
	const narrow = compact ? `<source media="(max-width: 650px)" srcset="${RAW}/compact-${id}-light.svg">` : '';
	return `<picture>${narrow}<source media="(prefers-color-scheme: dark)" srcset="${RAW}/${id}-dark.svg"><img alt="${esc(alt)}" src="${RAW}/${id}-light.svg" width="${width}"></picture>`;
};

const rows = [];
for (let i = 0; i < cards.length; i += 2) {
	const pair = cards.slice(i, i + 2).map((c) => `<a href="${esc(c.href)}">${picture(c, '49%')}</a>`);
	rows.push(`<p>\n${pair.join('\n')}\n</p>`);
}
const readmeUrl = new URL('../README.md', import.meta.url);
const readme = (await readFile(readmeUrl, 'utf8')).replaceAll('\r\n', '\n');
const START = '<!-- cards:start (written by scripts/build.mjs from the pinned repositories) -->';
const END = '<!-- cards:end -->';
const a = readme.indexOf(START);
const b = readme.indexOf(END);
if (a === -1 || b <= a || readme.lastIndexOf(START) !== a || readme.lastIndexOf(END) !== b) throw new Error('README.md has lost its cards:start / cards:end markers');
const next = `${readme.slice(0, a + START.length)}\n\n${rows.join('\n\n')}\n\n${readme.slice(b)}`;
// A renamed or removed scene must not leave a broken profile image.
if (!only) {
	const expected = new Set(Object.keys(scenes).flatMap(id => Object.keys(THEMES).map(t => `${id}-${t}.svg`)));
	expected.add('hero-still.svg');
	for (const [, url] of next.matchAll(/(?:src|srcset)="([^"]+)"/g)) {
		if (url.startsWith(RAW + '/') && !expected.has(url.slice(RAW.length + 1))) {
			throw new Error(`README references a missing drawing: ${url}`);
		}
	}
}
if (next !== readme && !only) {
	await writeFile(readmeUrl, next);
	console.log(`README.md: project grid updated (${cards.map((c) => c.repo).join(', ')})`);
}

await writeFile(join(outDir, 'preview.html'), previewHtml(next));
console.log(`Wrote ${Object.keys(scenes).length} drawings to ${outDir}`);
