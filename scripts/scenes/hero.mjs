// The eclipse and Chungus share a twenty-second timeline.
import { readFileSync } from 'node:fs';
import { esc } from '../lib/kit.mjs';
import { PROFILE } from '../profile.mjs';

const font = readFileSync(new URL('../../assets/fonts/valley.woff2', import.meta.url)).toString('base64');
let seed = 12345;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const repeat = (count, f) => Array.from({length:count}, (_,i) => f(i)).join('');
const int = Math.round;

// Subdivide a ridge into smaller rocky outcrops, then plant the nearer slopes.
function ridge(points, colour, depth, trees = 0) {
	const heights = [];
	function split(x,y,u,v,rough) {
		if (u - x < 3) {
			heights.push([x, int(y)]);
			return;
		}
		const mid = int((x+u)/2), h = (y+v)/2 + (rand()-.5)*rough;
		split(x,y,mid,h,rough*.62);
		split(mid,h,u,v,rough*.62);
	}
	for (let i=1; i<points.length; i++) split(...points[i-1], ...points[i], depth);
	heights.push(points.at(-1));
	const forest = trees ? heights.map(([x,y]) => {
		if (rand() < .42) return '';
		const h = int(trees*(rand() + .2));
		return `<use href="#fir" transform="translate(${x} ${y+3}) scale(${h/100})"/>`;
	}).join('') : '';
	return `<g fill="${colour}"><path d="M${heights.join(' ')}V360H0Z"/>${forest}</g>`;
}

function keep(x, y, w, h) {
	const top = y - h;
	const roof = top - w * 1.8;
	return `<g fill="#22142d"><path d="M${x} ${y}v-${h}h-3l${w/2+3} -${w*1.8}l${w/2+3} ${w*1.8}h-3v${h}Z"/>
	<path stroke="#281531" d="M${x+w/2} ${roof}v-13"/>
	<path fill="#db554e" d="M${x+w/2} ${roof-13}l15 3 -15 2Z"/>
	<path stroke="#ffb16e" fill="none" d="M${x} ${y}v-${h}h-3l${w/2+3} -${w*1.8}"/>
	${repeat(int(h/12), i=>`<path d="M${x+3} ${top+4+i*11}v4m4 -4v4" stroke="#ffbb67" opacity="${rand()>.4?1:.28}"/>`)}</g>`;
}

const sky = repeat(120, i => {
	const x=int(rand()*860),y=int(rand()*166);
	if(x<423 && y>42) return '';
	return `<circle cx="${x}" cy="${y}" r="${i%11===0?1.4:.7}" fill="#fff6d6"/>`;
});
const embers = repeat(42, i => `<circle class="ember" style="animation-delay:-${i*.8}s" cx="${int(rand()*860)}" cy="${int(285+rand()*120)}" r="${i%3===0?1.8:1}" fill="#ffba64"/>`);
const clouds = repeat(29, () => `<path d="M${int(408+rand()*455)} ${int(65+rand()*139)}l${int(rand()*130)} -4 30 2Z" fill="#ffd09a"/>`);
const castle = [[682,221,11,41],[698,215,18,70],[714,208,13,53],[730,209,22,99],[751,217,16,59],[773,202,12,46]].map(p=>keep(...p)).join('');
const far = ridge([[0,160],[90,230],[233,209],[364,246],[474,154],[531,226],[581,169],[630,230],[835,133],[860,188]],'#a94856',44);
const mid = ridge([[0,185],[192,208],[350,263],[443,210],[557,269],[647,233],[758,174],[860,201]],'#713151',32,10);
const coast = ridge([[0,180],[220,248],[290,237],[500,292],[608,261],[710,225],[753,200],[860,171]],'#402044',28,17);
const land = ridge([[0,221],[169,263],[246,262],[385,327],[488,351],[571,322],[652,268],[696,211],[761,199],[860,239]],'#21142e',18,10);
const close = ridge([[0,256],[106,268],[212,265],[291,290],[356,292],[433,354],[566,363],[680,319],[760,262],[860,204]],'#100f22',25,32);

// Each branch starts as the glowing line reaches its fork. The unanimated
// paths are complete so reduced motion shows the last stage of the eclipse.
const fissures = [
	[7, 28, 'M344 276L337 278L335 274L329 270L330 265'],
	[17, 34, 'M335 274L328 276L325 281L317 284'],
	[28, 48, 'M330 265L326 261L329 257L327 251L329 247'],
	[29, 44, 'M330 265L322 266L320 270L313 272L310 277'],
	[41, 56, 'M327 251L333 255L338 252'],
	[48, 67, 'M329 247L333 237L332 233L335 226L336 216'],
	[48, 71, 'M329 247L322 237L321 231L316 226L312 216'],
].map(([from,to,d], i) => {
	const path = `<path d="${d}" pathLength="1" stroke-dasharray="1 1" style="animation-name:grow${i}"/>`;
	return {path, css:`@keyframes grow${i}{0%,${from}%{stroke-dashoffset:1}${to}%,100%{stroke-dashoffset:0}}`};
});

const motion = `
.ember{animation:rise 8s linear infinite}
@keyframes rise{0%{opacity:0}25%{opacity:1}100%{transform:translate(34px,-118px);opacity:0}}
.stars{animation:pulse 4s ease-in-out infinite alternate}@keyframes pulse{to{opacity:.25}}
.clouds{animation:wind 24s linear infinite alternate}@keyframes wind{to{transform:translateX(-54px)}}
.curse,.veins path,.eclipse,.dusk,.gaze,.spark{animation:20s linear infinite}
.ear{transform-origin:327px 249px;animation:listen 20s ease-in-out infinite}
@keyframes listen{0%,8%,13%,100%{transform:none}10%{transform:rotate(-15deg)}}
.spark{animation-name:ignite}
@keyframes ignite{0%,100%{opacity:0}8%,84%{opacity:1}}
.curse{animation-name:spread}
@keyframes spread{0%,6%,100%{opacity:0}20%,84%{opacity:1}}
${fissures.map(f=>f.css).join('\n')}
.gaze{animation-name:awaken}
@keyframes awaken{0%,51%{opacity:0}58%,78%{opacity:1}68%,86%{opacity:.8}98%,100%{opacity:0}}
.dusk{animation-name:dim}
@keyframes dim{0%,12%,100%{opacity:0}65%,82%{opacity:1}}
.eclipse{animation-name:cross;animation-timing-function:ease-in-out}
@keyframes cross{0%,12%{transform:translateX(-180px)}65%,82%{transform:none}100%{transform:translateX(180px)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;

export const hero = (still = false) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 360" width="860" height="360" role="img" aria-label="Christopher van Rooyen. ${esc(PROFILE.headline)}. As the sun goes dark over the mountain fortress, red cracks creep from Chungus’s paw to his eye and ears.">
<style>
@font-face{font-family:Vale;src:url(data:font/woff2;base64,${font}) format('woff2')}
${still ? '' : motion}
</style>
<defs>
<radialGradient id="sky" cx=".73" cy=".57" r=".62" gradientTransform="translate(0 -.34) scale(1 1.6)">
<stop stop-color="#ffdc86"/><stop offset=".23" stop-color="#ed7857"/><stop offset=".46" stop-color="#8b3a58"/><stop offset=".75" stop-color="#341f42"/><stop offset="1" stop-color="#131329"/></radialGradient>
<linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff9d9"/><stop offset="1" stop-color="#f9b562"/></linearGradient>
<radialGradient id="night" cx=".72" cy=".43" r=".52"><stop stop-color="#f13a36"/><stop offset=".33" stop-color="#5c193e"/><stop offset=".65" stop-color="#211333"/><stop offset="1" stop-color="#100e23"/></radialGradient>
<radialGradient id="fire"><stop stop-color="#ff5521"/><stop offset=".35" stop-color="#fb162d" stop-opacity=".66"/><stop offset="1" stop-color="#ef0037" stop-opacity="0"/></radialGradient>
<clipPath id="sun"><circle cx="617" cy="155" r="88"/></clipPath>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.5"/></filter>
<g id="cracks" class="veins" fill="none" stroke-linejoin="round">${fissures.map(f=>f.path).join('')}</g>
<path id="fir" d="M0 -100L-9 -61L-5 -65L-15 -38L-9 -41L-21 -11L-16 -15L-23 0H23L13 -23L19 -18L8 -48L14 -43L4 -68L8 -65Z"/>
<clipPath id="view"><rect width="860" height="360" rx="14"/></clipPath>
</defs>
<g clip-path="url(#view)">
<rect width="860" height="360" fill="url(#sky)"/>
<rect class="dusk" width="860" height="360" fill="url(#night)"/>
<g class="stars">${sky}</g>
<circle cx="617" cy="155" r="88" fill="#fff2b4"/><circle cx="617" cy="155" r="96" fill="none" stroke="#ffc389" opacity=".7"/>
<circle class="dusk" cx="617" cy="155" r="89" fill="none" stroke="#ff592b" stroke-width="6" filter="url(#glow)"/>
<g clip-path="url(#sun)"><circle class="eclipse" cx="617" cy="155" r="86" fill="#1b1026"/></g>
<circle cx="617" cy="155" r="105" fill="none" stroke="#ffd38a" stroke-dasharray="1 6"/>
<g class="clouds" opacity=".55">${clouds}</g>
${far}${mid}${coast}${castle}
<path fill="#22142d" d="M680 223v-20h30v-26h39v12h36v35z"/>
<path fill="#ffba75" d="M719 220v-16q6 -14 12 0v16Z"/>
${land}
<path d="M726 218Q680 246 673 266T592 317L620 306Q705 249 688 250Z" fill="#c85a55" opacity=".42"/>
<g fill="#130e20"><path d="M499 137q10 -3 16 2q4 -8 15 -9q-11 4 -14 14q-6 -6 -17 -7M538 118q6 -2 11 1q3 -6 11 -6q-7 3 -10 10q-5 -4 -12 -5M565 144q6 -2 11 1q3 -6 11 -6q-7 3 -10 10q-5 -4 -12 -5"/></g>
${close}
<g fill="#100f22"><path d="M213 360V293L292 282L357 295L446 287L512 289L543 298L517 308L505 326L486 333L478 360Z"/>
<g transform="translate(462 292) scale(1.55) translate(-327 -290)">
<path class="ear" stroke="#fcb56f" stroke-width=".65" d="M325 251Q301 212 310 211Q318 206 330 251Z"/>
<path stroke="#fcb56f" stroke-width=".65" d="M329 253Q327 208 337 211Q344 213 333 254Z"/>
<path stroke="#fcb56f" stroke-width="1.4" d="M304 290Q302 265 321 256Q315 240 332 242Q341 242 344 253L350 257Q348 264 339 264Q345 273 341 285L351 290"/>
<circle cx="304" cy="277" r="7"/><circle cx="338" cy="252" r="1.4" fill="#ffe49a"/>
<path d="M338 278Q348 268 348 275Q348 280 341 282" stroke="#fcb56f" stroke-width="1"/>
<g class="spark"><circle cx="344" cy="276" r="12" fill="url(#fire)"/><path d="M344 273l2 3-2 3-2-3Z" fill="#ffe999"/></g>
<g class="curse">
<use href="#cracks" stroke="#ff0037" stroke-width="2.4" filter="url(#glow)"/>
<use href="#cracks" stroke="#ff714d" stroke-width=".8"/>
</g>
<g class="gaze">
<circle cx="338" cy="252" r="11" fill="url(#fire)"/>
<path d="M333 249L342 253Q335 256 333 249Z" fill="#fff5bc" stroke="#ff3012" stroke-width="1"/>
</g></g>
<use href="#fir" transform="translate(812 320) scale(1.5)"/><use href="#fir" transform="translate(855 300) scale(2.2)"/>
<use href="#fir" transform="translate(12 285) scale(1.3)"/></g>
${embers}
<text x="43" y="132" fill="url(#gold)" font-family="Vale,Georgia,serif" font-size="83">Christopher</text>
<path stroke="#d6996d" d="M47 160H192M221 160H366"/><path fill="#ffd67e" d="M206 152l5 8 -5 8 -5 -8Z"/>
<text x="46" y="199" fill="#fff3db" font-family="Georgia,serif" font-size="26" letter-spacing="1.5" stroke="#21142e" stroke-width="2" paint-order="stroke">${esc(PROFILE.headline)}</text>
</g></svg>\n`;
