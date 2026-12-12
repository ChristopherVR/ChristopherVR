// Brisbane River at the time of the build. Each week sets the height of one
// building, with the oldest week on the left. Draw on a two-pixel grid.
import { fmt, measure, mix, random, svg, text } from '../lib/kit.mjs';
import { skyFor } from '../lib/sky.mjs';
import { PROFILE } from '../profile.mjs';

const W = 430, H = 180, river = 137;
const clamp = (v) => Math.min(1, Math.max(0, v));
const round = Math.round;

export function clock(date) {
	return date.toLocaleTimeString('en-AU', { timeZone: PROFILE.timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s/g, ' ');
}

// Batch all pixels of one colour into a single path per layer.
function layer() {
	const paths = new Map();
	function box(x, y, w, h, colour) {
		const key = paths.get(colour) ?? [];
		key.push(`M${round(x)} ${round(y)}h${round(w)}v${round(h)}h-${round(w)}Z`);
		paths.set(colour, key);
	}
	function line(x, y, u, v, colour, size = 1) {
		const len = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
		for (let i = 0; i <= len; i++) box(x + (u - x) * i / len, y + (v - y) * i / len, size, size, colour);
	}
	function disk(x, y, r, colour) {
		for (let i = -r; i <= r; i++) {
			const dx = round(Math.sqrt(r * r - i * i));
			box(x - dx, y + i, dx * 2 + 1, 1, colour);
		}
	}
	const draw = () => [...paths].map(([c, d]) => `<path fill="${c}" d="${d.join('')}"/>`).join('');
	return { box, line, disk, draw };
}

function bridge(night) {
	const steel = '#171c43', edge = night ? '#c199fa' : '#557497';
	const deck = layer(), lights = layer();
	const { box, line } = deck;
	for (const x of [214, 326]) {
		box(x - 4, 122, 10, 19, steel);
		box(x - 6, 136, 14, 5, steel);
		box(x - 4, 123, 2, 13, edge);
	}
	for (const [x, y, u, v] of [[128,119,181,112],[181,112,214,88],[214,88,249,111],
		[249,111,291,111],[291,111,326,88],[326,88,359,112],[359,112,430,119]]) {
		const count = Math.ceil((u - x) / 7);
		const top = (i) => round(y + (v - y) * i / count);
		for (let i = 0; i < count; i++) {
			const a = round(x + (u - x) * i / count), b = round(x + (u - x) * (i + 1) / count);
			line(a, top(i), a, 120, steel);
			line(a, i % 2 ? 120 : top(i), b, i % 2 ? top(i + 1) : 120, steel);
			lights.box(a, top(i), 1, 1, night ? '#ffedaf' : '#f1faff');
		}
		line(x, y, u, v, steel, 2);
		line(x, y, u, v, edge);
	}
	for (const x of [214, 326]) {
		box(x - 1, 88, 4, 35, steel);
		box(x, 84, 1, 34, edge);
		lights.box(x, 83, 1, 2, '#ff765d');
	}
	box(127, 119, W, 4, steel);
	for (let x = 130; x < W; x += 8) lights.box(x, 119, 2, 1, '#ffe59b');
	return deck.draw() + lights.draw();
}

function skyline(data, night) {
	const rand = random(153026);
	const blocks = data.weeks.map(w => w.reduce((sum, d) => sum + d.count, 0));
	const peak = Math.max(1, ...blocks);
	const buildings = layer(), facade = layer(), windows = layer(), glitter = layer();
	const width = W / blocks.length;
	blocks.forEach((count, i) => {
		const x = round(i * width), w = round((i + 1) * width) - x;
		const h = 6 + round((x < 219 ? 20 : 84) * Math.sqrt(count / peak));
		const y = river - h;
		const shade = mix(night ? '#1b1953' : '#1b4776', night ? '#413197' : '#589ed0', rand());
		buildings.box(x, y, w, h, shade);
		buildings.box(x + 1, y - 2, w - 3, 2, shade);
		if (rand() < 0.4) facade.box(x + 2, y - 7, 1, 6, shade);
		facade.box(x, y, 2, h, mix(shade, '#080e33', 0.5));
		facade.box(x + w - 1, y, 1, h, mix(shade, '#ffc799', 0.4));
		for (let j = y + 2; j < river - 2; j += 3) {
			for (let k = 2; k < w - 1; k += 2) {
				if (rand() > 0.55) continue;
				const lit = rand() > 0.65;
				windows.box(x + k, j, 1, 1, lit ? '#ffdb90' : night ? '#7371e8' : '#99ebff');
			}
		}
		for (let k = 0; k < 11; k++) {
			const depth = rand() * Math.min(h * 0.62, 40);
			glitter.box(x + rand() * 6 - 2, river + depth, 1 + rand() * 4, 1, rand() > 0.83 ? '#ffc683' : night ? '#925dff' : '#75e4fc');
		}
	});
	return { towers: buildings.draw() + facade.draw() + windows.draw(), reflections: glitter.draw() };
}

function foliage(night) {
	const rand = random(403);
	const colours = night ? ['#100e31','#251258','#552994','#903dc4','#e580e6'] : ['#121939','#34266e','#6742b4','#a86ceb','#ffb8fc'];
	let out = '';
	for (const [x, y, size] of [[0,130,26],[29,145,18],[50,163,16],[83,178,16],[426,154,24],[394,171,16],[367,180,9]]) {
		for (let i = 0; i < 32; i++) {
			const leaf = layer();
			const a = x + round((rand() - 0.5) * 2.6 * size), b = y + round((i / 32 - 0.4) * size);
			const r = round(3 + rand() * size * 0.4);
			leaf.disk(a, b, r, colours[1]);
			leaf.box(a - r, b, r * 2 + 1, H - b, colours[0]);
			for (let j = 0; j < r * 3; j++) {
				const dx = round((rand() * 2 - 1) * r);
				const dy = round(Math.sqrt(r ** 2 - dx ** 2) * rand());
				leaf.box(a + dx, b - dy, 1 + rand() * 2, 2, colours[2 + Math.floor(rand() * 2 + dy / r)]);
			}
			out += leaf.draw();
		}
	}
	return out;
}

export function hero(data, T) {
	const sky = skyFor(data.builtAt, PROFILE.lat, PROFILE.lon, PROFILE.utcOffset);
	const night = sky.sun.alt < -0.833;
	const day = clamp((sky.sun.alt + 6) / 16);
	const twilight = clamp(1 - Math.abs(sky.sun.alt) / 12);
	const tint = (a, b, c) => mix(mix(a, b, day), c, twilight);
	const zenith = tint('#101247', '#60c0ff', '#492771');
	const middle = tint('#4535ab', '#b5edff', '#ef7593');
	const horizon = tint('#ff91b5', '#fff3cb', '#ffcf79');
	const rand = random(27147);
	const view = skyline(data, night);
	const stars = layer(), orb = layer(), clouds = layer(), hills = layer(), water = layer();
	const body = night ? sky.moon : sky.sun;
	const cx = round(300 + 57 * Math.sin(body.az * Math.PI / 180));
	const cy = round(65 - clamp(body.alt / 70) * 42);
	if (night) {
		for (let i = 0; i < 120; i++) {
			const x = round(rand() * W), y = round(rand() * 97);
			if (x < 218 && y > 15) continue;
			stars.box(x, y, 1, 1, '#fff6ec');
			if (i % 9 === 0) {
				stars.box(x - 1, y, 3, 1, '#fff6ec');
				stars.box(x, y - 2, 1, 5, '#fff6ec');
			}
		}
		if (body.alt > 0) {
			for (let y = -12; y <= 12; y++) {
				const dx = round(Math.sqrt(144 - y * y));
				const w = round(dx * 2 * sky.phase.lit);
				if (w) orb.box(cx + (sky.phase.waxing ? -dx : dx - w), cy + y, w, 1, '#fff4c8');
			}
		}
	} else orb.disk(cx, cy, 16, '#fffce0');
	for (const [x,y,r] of [[5,11,5],[173,13,6],[235,62,9],[405,44,15],[306,80,5],[100,108,8]]) {
		for (let i = 0; i < 19; i++) {
			const dx = round((rand() - 0.5) * r * 5);
			const h = round(rand() * (r - Math.abs(dx) / 3));
			clouds.box(x + dx, y - h, rand() * r + 4, h + 1, '#fff8f1');
			clouds.box(x + dx - 6, y + round(rand() * 4), rand() * r + 1, 1, '#fff8f1');
		}
	}
	for (let x = 0; x < W; x++) {
		const h = round(19 + 6 * Math.sin(x / 23) + 3 * Math.cos(x / 7) + 3 * rand());
		hills.box(x, river - h, 1, h, night ? '#6750ab' : '#8ebad6');
	}
	for (let i = 0; i < 405; i++) water.box(rand() * W, river + rand() * 42, rand() * 10 + 1, 1, night ? '#655ac5' : '#68cdf5');

	const defs = `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="${zenith}"/><stop offset=".63" stop-color="${middle}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>
	<linearGradient id="water" x2="0" y2="1"><stop stop-color="${night ? '#55399d' : '#369fd4'}"/><stop offset="1" stop-color="${night ? '#111844' : '#145888'}"/></linearGradient>
	<clipPath id="scene"><rect width="860" height="360" rx="14"/></clipPath>`;
	const css = `
	.twinkle{animation:spark 3s ease-in-out infinite alternate}@keyframes spark{to{opacity:.42}}
	.cloud{animation:wind 32s linear infinite alternate}@keyframes wind{to{transform:translateX(23px)}}
	.glints{animation:ripple 1.6s steps(4) infinite alternate}@keyframes ripple{to{transform:translateX(4px);opacity:.42}}
	.ferry{animation:sail 38s linear infinite -18s}@keyframes sail{from{transform:translateX(-58px)}to{transform:translateX(452px)}}
	@media(prefers-reduced-motion:reduce){.ferry{transform:translateX(165px)}}`;
	const ferry = `<g class="ferry"><path fill="#c5f5ff" d="M-20 158h66v1h-66zM-8 161h39v1h-39zM4 155h7v-6h23v6h13l-4 4H8z"/>
	<path fill="#1e2458" d="M12 150h6v3h-6zM19 150h6v3h-6zM26 150h6v3h-6zM16 147h14v2H16zM22 144h1v4h-1zM8 158h36v2H8z"/>
	<path fill="#ff9a56" d="M6 155h40v2H6zM22 143h2v2h-2z"/></g>`;
	const title = ['Christopher','van Rooyen'].map((word, i) =>
		text(40, 91 + i * 65, word, {font:'display',size:94,fill: night ? '#fffbec' : '#101e49',style:night ? 'paint-order:stroke;stroke:#2d1759;stroke-width:5' : ''})).join('');
	const info = `${PROFILE.city} at last build  /  ${clock(data.builtAt)} ${PROFILE.timeZoneLabel}`;
	const skyNote = `Sunset ${clock(sky.sunset)}  /  ${sky.phase.name}`;
	return svg({
		w:860, h:407, fonts:['display','text','mono'], css, defs,
		title:`Christopher van Rooyen. ${PROFILE.headline} ${info}. ${skyNote}. ${fmt(data.totals.contributions)} contributions this past year.`,
		body:`<g clip-path="url(#scene)"><g transform="scale(2)" shape-rendering="crispEdges">
		<rect width="430" height="137" fill="url(#sky)"/><g class="twinkle">${stars.draw()}</g>${orb.draw()}
		<g class="cloud" opacity="${night ? '.15' : '.8'}">${clouds.draw()}</g>${hills.draw()}${view.towers}
		<rect y="137" width="430" height="43" fill="url(#water)"/><g opacity=".42">${water.draw()}</g>
		<g class="glints">${view.reflections}</g>${bridge(night)}${ferry}${foliage(night)}</g>
		${title}<rect x="40" y="179" width="${round(measure('text', PROFILE.headline, 18)) + 28}" height="34" rx="4" fill="#141937"/>
		${text(53,202,PROFILE.headline,{font:'text',size:18,fill:'#fff9eb'})}</g>
		${text(1,390, info,{size:14,fill:T.soft})}
		${text(859,390, skyNote,{size:14,fill:T.soft,anchor:'end'})}`,
	});
}
