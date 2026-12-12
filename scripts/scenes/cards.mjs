// One card per project. Each has a small looping demonstration of what the
// project does, above its name and a sentence about it. Cards are separate
// images because a README image is clickable only as a whole, and each one
// should open its own project.
//
// Which cards exist is decided by the pipeline, not here: one for every
// repository pinned on the profile (see cardList at the bottom). A project
// with a hand-made demonstration below uses it; any other gets a card drawn
// from its own data, so pinning something new is all it takes.

import { cycle, esc, fmt, measure, n, outline, svg, text, timeline, wrap } from '../lib/kit.mjs';
import { bake, dragon } from '../lib/wire.mjs';
import { PROFILE } from '../profile.mjs';

const W = 424;
const VH = 184; // the demonstration's viewport
const H = 296;

const BLURBS = {
	'ts-to-rust': 'TypeScript to Rust compiles TypeScript into native Rust modules.',
	'wsm-rs': 'Orchard runs macOS apps in their own windows on Windows and Linux.',
	'vba-interpreter': 'VBA Interpreter runs macros in a browser, Node.js or Bun without Office.',
	'vba-to-js': 'VBA to JS compiles VBA macros to standalone JavaScript.',
	'emf-converter': 'Replays Windows metafiles (EMF, EMF+ and WMF) record by record into PNG, WebP, SVG or PDF, checked pixel for pixel against Windows itself.',
	'mtx-decompressor': 'Unpacks MicroType Express fonts from the EOT containers buried in old Office documents, back into plain TrueType.',
	Drakan2PC: 'Drakan: The Ancients’ Gates (PS2, 2002), statically recompiled from MIPS to C++ and built for Windows, Linux and the browser.',
	AbioticEditor: 'A save editor for Abiotic Factor, in the browser or on the desktop: characters, worlds and your base in 3D, with a backup kept on every save.',
	'kotor-coop': 'Drop-in co-op for Knights of the Old Republic. One player hosts and friends join the same world from their own copies of the game.',
	'kotor-mod-manager': 'Installs the community mod builds for KOTOR 1 and 2 in one click: downloads every mod, runs TSLPatcher and applies them in build order.',
};

/** A repository's own description, cut to card length at a word. */
function trim(str, max = 150) {
	if (str.length <= max) return str;
	const cutAt = str.lastIndexOf(' ', max);
	return `${str.slice(0, cutAt).replace(/[,;:.\s]+$/, '')}…`;
}
const blurbFor = (data, repo) => BLURBS[repo] ?? (trim(data.repos[repo]?.description ?? '') || 'No description yet.');

/** The shared frame: viewport, name, star count and blurb. */
function card(T, data, { repo, demo, css, fonts = [] }) {
	const r = data.repos[repo] ?? { stars: 0 };
	const blurb = blurbFor(data, repo);
	let body = `<rect x=".5" y=".5" width="${W - 1}" height="${VH - 1}" rx="7" fill="${T.wash}" stroke="${T.rule}"/>${demo}`;
	body += text(0, VH + 37, repo, { font: 'display', size: Math.min(32, 320 / measure('display',repo,1)), fill: T.ink });
	if (r.stars) body += text(W, VH + 37, `${fmt(r.stars)} ${r.stars === 1 ? 'star' : 'stars'}`, { size: 11.5, fill: T.muted, anchor: 'end' });
	wrap('text', blurb, 13.5, W - 2)
		.slice(0, 3)
		.forEach((l, i) => {
			body += text(0, VH + 62 + i * 19.5, l, { font: 'text', size: 13.5, fill: T.soft });
		});
	return svg({ w: W, h: H, title: `${repo}: ${blurb}`, fonts: [...new Set(['display', 'text', 'mono', ...fonts])], css, body });
}

/** A list row that is dim until its turn, with a tinted bar while it runs. */
function stepCss(T, P, slot) {
	return [
		`.st{fill:${T.ink};animation:st ${P}s linear infinite both}`,
		cycle('st', P, { from: `fill:${T.muted}`, to: `fill:${T.ink}`, enter: 0.1 }),
		`.sb{opacity:0;animation:sb ${P}s linear infinite both}`,
		timeline('sb', P, [[0, 'opacity:0'], [0.04, 'opacity:.18'], [slot, 'opacity:.18'], [slot + 0.12, 'opacity:0'], [P, 'opacity:0']]),
	].join('');
}
const delay = (t) => `style="animation-delay:${n(t, 2)}s"`;



// Illustrated covers take their cues from the project sites. Keep the title
// and the short description visible throughout each animation.
function cover(data, mobile, repo, name, lines, palette, art, css) {
	const [bg, end, ink, accent] = palette;
	const stars = data.repos[repo].stars;
	return svg({
		w: mobile ? 220 : W, h: mobile ? 282 : 192, fonts: ['display', 'text', 'mono'], title: `${repo}. ${blurbFor(data,repo)}`, css,
		defs: `<linearGradient id="bg" x2="1" y2=".4"><stop stop-color="${bg}"/><stop offset="1" stop-color="${end}"/></linearGradient>
		<clipPath id="frame"><rect width="${mobile ? 220 : W}" height="${mobile ? 282 : 192}" rx="12"/></clipPath>`,
		body: mobile ? `<g clip-path="url(#frame)"><rect width="220" height="282" fill="url(#bg)"/>
		<g transform="translate(-178 -9) scale(.86)">${art}</g>
		${text(12,186,name,{font:'display',size:Math.min(32,196/measure('display',name,1)),fill:ink})}
		${lines.map((line,i) => text(12,214+i*19,line,{font:'text',size:Math.min(16,196/measure('text',line,1)),fill:ink})).join('')}
		${text(12,264,`${fmt(stars)} ${stars === 1 ? 'star' : 'stars'}`,{size:14,fill:accent})}</g>`
		: `<g clip-path="url(#frame)"><rect width="424" height="192" fill="url(#bg)"/>${art}
		${text(20,54,name,{font:'display',size:Math.min(38,238/measure('display',name,1)),fill:ink})}
		${lines.map((line,i) => text(21,90+i*22,line,{font:'text',size:16,fill:ink})).join('')}
		${text(21,162,`${fmt(stars)} ${stars === 1 ? 'star' : 'stars'}`,{size:14,fill:accent})}</g>`,
	});
}

export function abioticCard(data, T, mobile = false) {
	return cover(data, mobile, 'AbioticEditor', 'Abiotic Editor', ['Edit characters and worlds','in Abiotic Factor.'],
		['#06152d','#09454a','#ebfffa','#6bffcf'],
		`<g transform="translate(259 38)" shape-rendering="crispEdges">
		<path fill="#061024" d="M-8 0H111V96H-8zM-19 101H123V117H-19z"/>
		<path fill="#d5cbac" d="M-4 4H107V89H-4zM-13 102H117V111H-13z"/>
		<path fill="#92796d" d="M-4 79H107V89H-4zM-13 111H117V115H-13z"/>
		<path fill="#15283c" d="M4 11H99V72H4zM1 105H91V108H1z"/>
		<path fill="#07454a" d="M9 16H94V67H9z"/>
		<path fill="#47f9b1" d="M34 23H62L69 30V59H34ZM85 82H96V86H85Z"/>
		<path fill="#07525a" d="M41 23H58V37H41zM40 44H63V56H40Z"/>
		<path fill="#afffd8" d="M52 25H56V34H52ZM43 47H59V49H43Z"/>
		<path class="scan" fill="#aaffdf" opacity=".5" d="M9 16H94V19H9Z"/>
		<path fill="#ffe79b" d="M119 59H136V64H119ZM122 64H126V86L110 111H143L132 86V64H136V86L149 115H104L122 85Z"/>
		<path fill="#ff9738" d="M119 95H136L143 111H110Z"/></g>`,
		'.scan{animation:scan 4s linear infinite}@keyframes scan{to{transform:translateY(48px)}}');
}

export function emfCard(data, T, mobile = false) {
	return cover(data, mobile, 'emf-converter','EMF Converter',['Convert Windows metafiles','to images, SVG or PDF.'],
		['#eef6ff','#c5dcff','#132554','#2849bc'],
		`<g transform="translate(253 23)">
		<g fill="none" stroke="#799dec" stroke-dasharray="2 4"><path d="M-10 42H180M-10 84H180M68 -20V180M120 -20V180"/></g>
		<g class="bird">
		<path fill="#2448bd" d="M-5 149L68 65L103 43L125 51L159 40L126 57L84 96Z"/>
		<path fill="#121f64" d="M121 51L164 39L124 57L89 65Z"/>
		<path fill="#009bbe" d="M70 64L104 42L125 51L112 64L88 84Z"/>
		<path fill="#4138ad" d="M-5 149L69 68L82 86Z"/>
		<path fill="#8368ef" d="M82 86L89 63L113 64L84 96L43 119Z"/>
		<path fill="#41e0ed" d="M76 62L103 43L97 55Z"/>
		<circle fill="#061348" cx="110" cy="51" r="2"/>
		<g class="wing" stroke="#567ff4" stroke-linejoin="round">
		<path d="M83 79L-13 2L48 21L76 51L90 66L104 -8L110 21Z" fill="#86bcff"/>
		<path d="M-13 2L55 53L29 50ZM29 50L83 79L44 75Z" fill="#f2faff"/>
		<path d="M-13 2L48 21L83 79Z" fill="#bed8ff"/>
		<path d="M83 79L104 -8L110 21Z" fill="#3850e9"/></g></g></g>`,
		'.bird{animation:hover 2.3s ease-in-out infinite alternate}.wing{transform-origin:83px 79px;animation:flap .65s ease-in-out infinite alternate}@keyframes hover{to{transform:translateY(6px)}}@keyframes flap{to{transform:scaleY(.66) skewX(-7deg)}}');
}

export function modsCard(data, T, mobile = false) {
	return cover(data, mobile, 'kotor-mod-manager','KOTOR Mod Manager',['Install community mod','builds for KOTOR I and II.'],
		['#090f1c','#57332d','#fff4dc','#ffcd73'],
		`<defs><radialGradient id="sunset" cx=".84" cy=".64" r=".38"><stop stop-color="#ffd276"/><stop offset="1" stop-color="#ff6b2c" stop-opacity="0"/></radialGradient></defs>
		<rect width="424" height="192" fill="url(#sunset)"/>
		<g class="planet"><circle cx="350" cy="76" r="50" fill="#ffe4a2"/>
		<circle cx="345" cy="71" r="53" fill="#27202d"/>
		<path fill="none" stroke="#ffcf83" d="M298 87Q220 136 350 86T399 58"/></g>
		<path fill="#8f4436" d="M245 192L310 121L328 143L355 126L368 140L405 89L432 141V192Z"/>
		<path fill="#3e2531" d="M246 192L304 143L333 164L377 131L381 118L395 120L408 99L427 118V192Z"/>
		<path fill="#090f1c" d="M189 192L261 162L275 164L298 174L340 178L391 151L396 124L401 124L404 87L408 124H411L413 142L424 135V192Z"/>
		<g fill="#ffe49d" class="stars"><circle cx="270" cy="27" r="1.6"/><circle cx="295" cy="65" r="1"/><circle cx="404" cy="20" r="1.4"/><circle cx="284" cy="134" r="1.5"/></g>`,
		'.planet{animation:rise 12s ease-in-out infinite alternate}.stars{animation:glow 3s ease-in-out infinite alternate}@keyframes rise{to{transform:translateY(-9px)}}@keyframes glow{to{opacity:.25}}');
}

export function mtxCard(data, T, mobile = false) {
	const glyph = outline('display', 'a', 226, 270, 151);
	const layers = Array.from({length:6}, (_,i) => `<path class="type" style="--to:translate(${(6-i)*6}px,${(i-6)*3}px)" fill="${i%2 ? '#1b1c21' : '#fffcf7'}" stroke="#17171b" d="${glyph.d}"/>`);
	return cover(data,mobile,'mtx-decompressor','MTX Decompressor',['Recover TrueType fonts','from embedded EOT files.'],
		['#fff9ec','#ffdfbc','#24192b','#a9360f'],
		`<path fill="none" stroke="#c98c66" stroke-dasharray="3 3" d="M255 53H415M255 151H415M270 22V172M365 22V172"/>
		${layers.join('')}<path fill="#ff551a" d="${glyph.d}"/>`,
		'.type{animation:unpack 6s ease-in-out infinite alternate;transform:var(--to)}@keyframes unpack{0%,15%{transform:none}60%,100%{transform:var(--to)}}');
}

export function drakanCard(data, T) {
	const P = 15;
	const slot = 1.05;
	const rows = [
		['lui   v0, 0x0034', 'v0 = 0x00340000;'],
		['lw    a0, 16(sp)', 'a0 = MEM32(sp + 16);'],
		['addiu a0, a0, 1', 'a0 += 1;'],
		['mtc1  a0, f12', 'f12 = bits(a0);'],
		['jal   0x1A3F40', 'fn_001A3F40(ctx);'],
		['beqz  v0, .L8', 'if (!v0) goto L8;'],
		['sw    v0, 0(a1)', 'MEM32(a1) = v0;'],
	];
	const at = (i) => 0.8 + i * slot;
	let code =
		text(12, 22, 'SCES-500.06 · MIPS', { size: 9, fill: T.muted }) +
		text(134, 22, 'recompiled C++', { size: 9, fill: T.muted }) +
		`<line x1="12" x2="272" y1="29" y2="29" stroke="${T.rule}"/>`;
	rows.forEach(([mips, cpp], i) => {
		const y = 48 + i * 18.4;
		code += `<rect class="sb" ${delay(at(i))} x="8" y="${n(y - 12)}" width="266" height="16.5" rx="3" fill="${T.hues[2]}"/>`;
		code += `<text class="m st" ${delay(at(i))} x="12" y="${n(y)}" font-size="9.3">${esc(mips)}</text>`;
		code += `<g class="out" ${delay(at(i) + 0.3)}>${text(134, y, cpp, { size: 9.3, fill: T.hues[2] })}</g>`;
	});

	// Native PC/browser viewport with Arokh (3D wireframe winged dragon).
	const spin = bake(dragon(), { frames: 40, cx: 348, cy: 90, scale: 32, tilt: 0.42, dist: 4.8 });
	const model =
		`<rect x="282" y="12" width="132" height="134" rx="5" fill="${T.page}" stroke="${T.rule}"/>` +
		text(290, 25, 'Surdana', { size: 8.5, fill: T.muted }) +
		text(406, 25, '60 FPS', { size: 8.5, fill: T.hues[5], anchor: 'end' }) +
		`<path d="${spin.first}" fill="${T.fills[0]}" fill-opacity=".08" stroke="${T.fills[0]}" stroke-width="1" stroke-linejoin="round"><animate attributeName="d" dur="14s" repeatCount="indefinite" values="${spin.values}"/></path>` +
		text(348, 165, 'Win · Linux · WASM', { size: 9, fill: T.muted, anchor: 'middle' });

	const css = [
		stepCss(T, P, slot),
		`.out{animation:out ${P}s linear infinite both}`,
		cycle('out', P, { from: 'opacity:0;transform:translateX(-6px)', to: 'opacity:1;transform:none', enter: 0.3 }),
	].join('');

	return card(T, data, {
		repo: 'Drakan2PC',
		demo: code + model,
		css,
	});
}

export function coopCard(data, T) {
	const P = 11;
	// Jedi Enclave courtyard layout: outer walls + central pillars.
	const walls = 'M12 28h156v84h-156z M56 46h20v16h-20z M104 46h20v16h-20z M56 78h20v16h-20z M104 78h20v16h-20z';
	const routeA = 'M30 42C52 34 86 36 90 68S136 102 150 76 138 36 92 42 32 98 30 78 22 48 30 42';
	const routeB = 'M148 96C124 102 92 94 88 68S46 36 32 64 48 100 92 94 148 44 150 64 156 90 148 96';

	const view = (x, title, hpColor, lagA, lagB) => {
		const who = (route, color, lag) =>
			`<g><circle r="7" fill="${color}" fill-opacity=".22"/><circle r="3.8" fill="${color}"/><animateMotion dur="${P}s" begin="${lag ? n(lag - P, 2) : 0}s" repeatCount="indefinite" path="${route}"/></g>`;
		return (
			`<g transform="translate(${x} 10)">` +
			`<rect width="180" height="142" rx="5" fill="${T.page}" stroke="${T.rule}"/>` +
			// Mini KOTOR HUD top bar
			`<path d="M0 5a5 5 0 0 1 5-5h170a5 5 0 0 1 5 5v15H0z" fill="${T.wash}"/>` +
			`<line x1="0" x2="180" y1="20" y2="20" stroke="${T.rule}"/>` +
			`<rect x="7" y="7" width="18" height="5" rx="2.5" fill="${hpColor}"/>` +
			text(30, 13, title, { size: 8.5, fill: T.ink }) +
			// Courtyard arena & synced players
			`<path d="${walls}" fill="none" stroke="${T.faint}" stroke-width="1.1" stroke-linejoin="round"/>` +
			who(routeA, T.fills[4], lagA) +
			who(routeB, T.fills[0], lagB) +
			// Synced in-game chat strip
			`<line x1="0" x2="180" y1="120" y2="120" stroke="${T.rule}"/>` +
			`<g class="c1">${text(8, 134, 'P2: Ready to explore?', { size: 8.2, fill: T.hues[0] })}</g>` +
			`<g class="c2">${text(8, 134, 'P1: Let’s go!', { size: 8.2, fill: T.hues[4] })}</g>` +
			`</g>`
		);
	};

	// Live state packets on the wire between Host and Friend.
	const packet = (from, to, y, color, begin) =>
		`<rect width="6" height="2.4" rx="1.2" fill="${color}"><animateMotion dur="1.2s" begin="${begin ? n(begin - 1.2, 2) : 0}s" repeatCount="indefinite" path="M${from} ${y}H${to}"/></rect>`;
	const wire =
		`<path d="M193 68H231M193 84H231" stroke="${T.rule}"/>` +
		text(212, 61, 'sync', { size: 8, fill: T.muted, anchor: 'middle' }) +
		packet(192, 226, 66.8, T.fills[4], 0) +
		packet(192, 226, 66.8, T.fills[4], 0.6) +
		packet(226, 192, 82.8, T.fills[0], 0.3) +
		packet(226, 192, 82.8, T.fills[0], 0.9);

	const footer =
		text(12, 169, 'Co-op → Host · Dantooine', { size: 9, fill: T.muted }) +
		`<circle cx="${W - 104}" cy="166" r="3.2" fill="${T.fills[4]}"/>` +
		text(W - 97, 169, 'host', { size: 9, fill: T.muted }) +
		`<circle cx="${W - 58}" cy="166" r="3.2" fill="${T.fills[0]}"/>` +
		text(W - 51, 169, 'friend', { size: 9, fill: T.muted });

	const css = [
		`.c1{animation:c1 ${P}s linear infinite}`,
		timeline('c1', P, [[0, 'opacity:0'], [1.0, 'opacity:0'], [1.4, 'opacity:1'], [5.2, 'opacity:1'], [5.6, 'opacity:0'], [P, 'opacity:0']]),
		`.c2{animation:c2 ${P}s linear infinite}`,
		timeline('c2', P, [[0, 'opacity:0'], [5.6, 'opacity:0'], [6.0, 'opacity:1'], [10.0, 'opacity:1'], [10.4, 'opacity:0'], [P, 'opacity:0']]),
	].join('');

	return card(T, data, {
		repo: 'kotor-coop',
		demo: view(12, 'Host · Enclave', T.fills[4], 0, 0.35) + view(232, 'Friend · Joined', T.fills[0], 0.35, 0) + wire + footer,
		css,
	});
}



/* ---- Any other repository: drawn from its own data --------------------- */

export function genericCard(data, T, repo) {
	const P = 14;
	const r = data.repos[repo];
	const peak = Math.max(1, ...r.weeks);
	const sum = r.weeks.reduce((acc, c) => acc + c, 0);
	const pitch = (W - 28) / r.weeks.length;
	let demo = text(14, 26, r.release ? r.release.tag.slice(0, 30) : 'No release yet', { size: 10.5, fill: T.ink });
	demo += text(W - 14, 26, `${fmt(sum)} commits in twelve weeks`, { size: 9.5, fill: T.muted, anchor: 'end' });
	r.weeks.forEach((c, k) => {
		const h = c ? Math.max(2, (c / peak) * 84) : 1.5;
		const last = k === r.weeks.length - 1;
		demo += `<rect class="grow" ${delay(0.5 + k * 0.09)} x="${n(14 + k * pitch)}" y="${n(126 - h)}" width="${n(pitch - 5)}" height="${n(h)}" rx="2" fill="${last ? T.fills[0] : T.fills[2]}"${c ? '' : ' fill-opacity=".35"'}/>`;
	});
	demo += text(14, 141, 'twelve weeks ago', { size: 9.5, fill: T.muted }) + text(W - 14, 141, 'this week', { size: 9.5, fill: T.muted, anchor: 'end' });
	// What it is written in.
	let x = 14;
	let names = '';
	r.languages.slice(0, 5).forEach((l, i) => {
		const w = Math.max(2, l.share * (W - 28));
		demo += `<rect x="${n(x)}" y="152" width="${n(Math.max(1, w - 1.5))}" height="5" rx="1.5" fill="${T.fills[i]}"/>`;
		if (i < 3 && l.share > 0.08) names += text(x, 171, l.name, { size: 9.5, fill: T.muted });
		x += w;
	});
	const css = [
		`.grow{transform-box:fill-box;transform-origin:50% 100%;animation:grow ${P}s linear infinite both}`,
		cycle('grow', P, { from: 'transform:scaleY(0)', to: 'transform:scaleY(1)', enter: 0.6 }),
	].join('');
	return card(T, data, { repo, demo: demo + names, css });
}

function rustCard(data, T, mobile = false) {
	const teeth = Array.from({length: 16}, (_, i) =>
		`<path transform="rotate(${i * 22.5})" d="M-6-36L-3-43H3L6-36Z"/>`).join('');
	return cover(data, mobile, 'ts-to-rust', 'TypeScript to Rust', ['Compile TypeScript into', 'native Rust modules.'],
		['#101a35','#173c60','#f3faff','#89d5ff'],
		`<g transform="translate(8 0)"><g fill="none" stroke="#75cfff" stroke-width="2">
			<path opacity=".25" d="M296 67H365V116M296 67V116H365"/>
			<path class="flow" stroke-dasharray="6 12" d="M296 67H365V116M296 67V116H365"/>
		</g>
		<rect x="263" y="34" width="66" height="66" rx="9" fill="#3486ed"/>
		${text(322,92,'TS',{font:'display',size:48,fill:'#fff',anchor:'end'})}
		<g transform="translate(365 116)" fill="#ff9969">
			<g class="gear">${teeth}</g>
			<circle r="38"/><circle r="30" fill="#162a43"/>
			${text(0,17,'R',{font:'display',size:58,fill:'#ff9969',anchor:'middle'})}
		</g></g>`,
		'.gear{animation:turn 24s linear infinite}.flow{animation:flow 1s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}@keyframes flow{to{stroke-dashoffset:-18}}');
}

function orchardCard(data, T, mobile = false) {
	return cover(data, mobile, 'wsm-rs', 'Orchard', ['Run macOS apps on', 'Windows and Linux.'],
		['#ffece4','#ffb99f','#412039','#8a3451'],
		`<g transform="translate(253 39)">
			<rect x="5" y="8" width="150" height="110" rx="9" fill="#aa4560" opacity=".3"/>
			<rect width="150" height="110" rx="9" fill="#fff7ed"/>
			<g transform="translate(11 9)"><circle r="3" fill="#ff5e51"/><circle cx="10" r="3" fill="#ffb623"/><circle cx="20" r="3" fill="#34bc61"/></g>
			<path fill="#fe876d" d="M3 18H147V101Q147 107 141 107H9Q3 107 3 101Z"/>
			<circle class="sun" cx="100" cy="57" r="22" fill="#ffeb99"/>
			<path fill="#da4761" d="M3 42L47 69L63 60L89 79L147 43V98H3Z"/>
			<path fill="#8a3864" d="M3 58Q50 68 82 90L147 63V100H3Z"/>
			<path fill="#412348" d="M3 77Q67 105 147 74V101Q147 107 141 107H9Q3 107 3 101Z"/>
			<path fill="white" stroke="#412348" stroke-width="2.5" stroke-linejoin="round" d="M111 80L140 101L126 102L135 118L126 123L118 106L109 116Z"/>
		</g>`, '.sun{animation:rise 7s ease-in-out infinite alternate}@keyframes rise{to{transform:translateY(-11px)}}');
}

function interpreterCard(data, T, mobile = false) {
	return cover(data, mobile, 'vba-interpreter', 'VBA Interpreter', ['Run VBA macros without', 'installing Office.'],
		['#dcf9eb','#90e3c1','#073a34','#045d4c'],
		`<g transform="translate(263 38)">
			<rect x="6" y="6" width="120" height="109" rx="8" fill="#459e88"/>
			<rect width="120" height="109" rx="8" fill="#fff"/>
			<path fill="#09775a" d="M0 8Q0 0 8 0H112Q120 0 120 8V24H0Z"/>
			<path stroke="#98d4be" fill="none" d="M0 45H120M0 66H120M0 87H120M40 24V109M80 24V109"/>
			<path class="row" fill="#82f1ad" stroke="#078859" stroke-width="2" d="M1 25H79V44H1Z"/>
			<circle cx="108" cy="82" r="36" fill="#083d35" stroke="#9affc4" stroke-width="4"/>
			<path fill="#9affc4" d="M98 64L125 82L98 100Z"/>
		</g>`, '.row{animation:run 4s steps(4) infinite}@keyframes run{to{transform:translateY(84px)}}');
}

function jsCard(data, T, mobile = false) {
	return cover(data, mobile, 'vba-to-js', 'VBA to JS', ['Compile VBA macros to', 'standalone JavaScript.'],
		['#271e44','#59448a','#fff9ed','#ffdf67'],
		`<g transform="translate(260 34)">
			<rect width="100" height="114" rx="8" fill="#bda8ff"/>
			${text(12,31,'VBA',{font:'display',size:32,fill:'#322351'})}
			<path stroke="#594181" stroke-width="5" d="M13 45H81M24 58H57M24 71H70M13 84H50"/>
			<g class="output">
				<rect x="55" y="37" width="90" height="90" rx="8" fill="#ffdd51" stroke="#45336c" stroke-width="4"/>
				${text(135,116,'JS',{font:'display',size:63,fill:'#241d35',anchor:'end'})}
			</g>
		</g>`, '.output{animation:slide 3s ease-in-out infinite alternate}@keyframes slide{to{transform:translate(5px,-7px)}}');
}

const COVERS = {
	'ts-to-rust': rustCard,
	'wsm-rs': orchardCard,
	'vba-interpreter': interpreterCard,
	'vba-to-js': jsCard,
	'emf-converter': emfCard,
	'mtx-decompressor': mtxCard,
	AbioticEditor: abioticCard,
	'kotor-mod-manager': modsCard,
};

const BESPOKE = {...COVERS, Drakan2PC: drakanCard, 'kotor-coop': coopCard};

/**
 * The cards to draw, in order: every pinned repository, then PROFILE.extras,
 * leaving out the flagship (it has its own wide drawing). If that leaves an
 * odd number, the most-starred repository not already shown fills the gap.
 */
export function cardList(data) {
	const skip = new Set([PROFILE.flagship, ...(PROFILE.flagshipAlso ?? [])]);
	const names = [...new Set([...data.pinned, ...(PROFILE.extras ?? [])])].filter((name) => data.repos[name] && !skip.has(name));
	if (names.length % 2) {
		const spare = Object.values(data.repos)
			.filter((r) => !r.archived && !skip.has(r.name) && !names.includes(r.name) && r.name !== data.login)
			.sort((a, b) => b.stars - a.stars || b.pushedAt - a.pushedAt)[0];
		if (spare) names.push(spare.name);
	}
	return names.map((repo) => ({
		id: `card-${repo.toLowerCase().replace(/[^a-z0-9._-]/g, '-')}`,
		repo,
		href: /^https?:\/\//i.test(data.repos[repo].homepage) ? data.repos[repo].homepage : data.repos[repo].url,
		alt: `${repo}: ${blurbFor(data, repo)}`,
		render: (T) => (Object.hasOwn(BESPOKE, repo) ? BESPOKE[repo](data, T) : genericCard(data, T, repo)),
		compact: Object.hasOwn(COVERS, repo) ? (T) => COVERS[repo](data, T, true) : null,
	}));
}
