import { measure, n, svg, text } from '../lib/kit.mjs';
import { PROFILE } from '../profile.mjs';
import { motion, workspace } from './workspace.mjs';

const colours = ['#5c9aff','#ffcf56','#c29aff','#ff885f','#50e4cc','#f38cbf','#a8df7a','#8b99b9'];
const percent = share => share < .0005 ? '<0.1%' : (share*100).toFixed(1) + '%';

// Show seven languages and combine the remaining bytes into one final segment.
function distribution(langs) {
	const shown = langs.slice(0, 7);
	const rest = 1 - shown.reduce((sum,l) => sum + l.share, 0);
	if (shown.length && rest > 1e-8) shown.push({ name:'Other', share:rest });
	return shown;
}

function chart(shown, width) {
	let x = 0;
	const gap = 24;
	const column = (width-gap)/2;
	let body = text(0,32,'Public code by language',{font:'display',size:36,fill:'#fff9ed'});
	body += text(0,57,'Share of total bytes across public repositories',{font:'text',size:15,fill:'#c6d4f3'});
	if (!shown.length) return body + text(0,112,'No language data yet',{font:'text',size:17,fill:'#fff9ed'});
	shown.forEach(({name,share},i) => {
		const length = share*width;
		const colour = colours[i];
		body += `<rect x="${n(x,3)}" y="76" width="${n(length,3)}" height="14" fill="${colour}"/>`;
		x += length;
		const half = Math.ceil(shown.length/2);
		const left = i < half ? 0 : column + gap;
		const y = 122 + i % half * 31;
		const pct = percent(share);
		const room = column - measure('mono',pct,14) - 26;
		const size = Math.min(16,room/measure('text',name,1));
		const label = size < 12 ? name.slice(0,Math.floor(room/8))+'…' : name;
		body += `<rect x="${left}" y="${y-11}" width="11" height="11" rx="2" fill="${colour}"/>`;
		body += text(left+18,y,label,{font:'text',size:Math.max(12,size),fill:'#fff'});
		body += text(left+column,y,pct,{size:14,fill:'#d5e1ff',anchor:'end'});
	});
	return body;
}

// A code prompt, a browser window and a cloud at the head of each row.
const symbols = [
	'M3 5l7 7-7 7M12 19h10',
	'M2 4h20v16H2zM2 9h20M6 6.5h1m2 0h1',
	'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13-1 5.5 5.5 0 0 1 0 11Z',
];

function tools(T, mobile, width, top) {
	let y = top;
	let body = '';
	PROFILE.stack.forEach(({group,items},i) => {
		const colour = T.hues[[4,3,2][i]];
		body += `<path transform="translate(2 ${y+16})" d="${symbols[i]}" stroke="${colour}" stroke-width="2" fill="none" stroke-linejoin="round"/>`;
		body += text(38,y+36,group,{size:27,font:'display',fill:T.ink});
		const x = mobile ? 38 : 238;
		const size = mobile ? 16 : 17;
		let base = y + (mobile ? 62 : 34);
		// Wrap at tool boundaries so multi-word names stay together.
		const lines = [];
		for (const item of items) {
			const combined = [lines.at(-1), item].filter(Boolean).join(', ');
			if (!lines.length || measure('text',combined,size) > width-x-6) lines.push(item);
			else lines[lines.length-1] = combined;
		}
		for (const [index,line] of lines.entries()) {
			body += text(x,base,index === lines.length-1 ? line : line+',',{size,font:'text',fill:T.soft});
			base += 23;
		}
		y = base + (mobile ? 2 : 0);
		if (i+1 < PROFILE.stack.length) body += `<path stroke="${T.rule}" d="M0 ${y}h${width}"/>`;
	});
	return { body, height:y };
}

export function overview(data, T, mobile = false) {
	const w = mobile ? 384 : 860;
	const h = mobile ? 480 : 240;
	const shown = distribution(data.langs);
	const list = tools(T,mobile,w,h+6);
	const title = [
		'Public code by bytes',
		...shown.map(l => l.name+' '+percent(l.share)),
		...PROFILE.stack.map(g => g.items.join(', ')),
	].join(' · ');
	return svg({
		w,h:list.height,title,fonts:['display','text','mono'],css:motion,
		defs:`<clipPath id="panel"><rect width="${w}" height="${h}" rx="14"/></clipPath>`,
		body:`<g clip-path="url(#panel)">
		<rect width="${w}" height="${h}" fill="#121a3a"/>
		<g transform="translate(${mobile ? '0 -8' : '500 0'}) scale(${mobile ? 384/180 : 2})">${workspace()}</g>
		<g transform="translate(${mobile ? '18 248' : '26 6'})">${chart(shown,mobile ? 348 : 446)}</g>
		</g>${list.body}`,
	});
}
