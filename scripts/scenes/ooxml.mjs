// The five viewers orbit the shared OOXML engine, as on the project site.
import { fmt, svg, text } from '../lib/kit.mjs';
import { PROFILE } from '../profile.mjs';

export function ooxml(data, T) {
	const repos = [PROFILE.flagship, ...PROFILE.flagshipAlso].map(name => data.repos[name]);
	const sum = key => fmt(repos.reduce((total, r) => total + (r?.[key] ?? 0), 0));
	const apps = [
		['W', '#246cf4', -72, -68], ['X', '#0b9964', 79, -64], ['P', '#ed5d3c', 112, 45],
		['V', '#3879d6', 0, 85], ['T', '#7462d8', -112, 39],
	];
	const icons = apps.map(([label, color, x, y], i) => `
		<path d="M0 0L${x} ${y}" stroke="#91adff" stroke-opacity=".4" stroke-dasharray="3 5"/>
		<g transform="translate(${x} ${y})"><g class="float" style="animation-delay:-${i}s">
		<path d="M-14 -28H15L29 -14V26H-14Z" fill="#ebf6ff"/>
		<path d="M15 -28V-14H29" fill="#a9c7ff"/>
		<path d="M4 -6h19M4 2h19M4 10h19" stroke="${color}" opacity=".6" stroke-width="3"/>
		<rect x="-30" y="-16" width="36" height="36" rx="5" fill="${color}"/>
		${text(-12,11,label,{font:'display',size:32,fill:'white',anchor:'middle'})}</g></g>`).join('');
	return svg({
		w:860, h:260, fonts:['display','text','mono'],
		title:`OOXML Office. ${sum('stars')} stars and ${sum('forks')} forks across ooxml and pptx-viewer.`,
		css:`.float{animation:drift 4s ease-in-out infinite alternate}@keyframes drift{from{transform:translateY(-4px)}to{transform:translateY(4px)}}
		.track{transform-origin:0 0;animation:turn 70s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}`,
		defs:`<linearGradient id="bg" x2="1" y2=".3"><stop stop-color="#101731"/><stop offset="1" stop-color="#253b80"/></linearGradient>
		<pattern id="pin" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#aacdff" opacity=".22"/></pattern>`,
		body:`<rect width="860" height="260" rx="13" fill="url(#bg)"/>
		<rect x="440" width="420" height="260" rx="13" fill="url(#pin)"/>
		${text(32,76,'OOXML Office',{font:'display',size:68,fill:'#f9fbff'})}
		${text(34,119,'Open and edit Word documents, spreadsheets',{font:'text',size:18,fill:'#dbe9ff'})}
		${text(34,145,'and slides without leaving your browser.',{font:'text',size:18,fill:'#dbe9ff'})}
		${text(34,210,`${sum('stars')} stars   /   ${sum('forks')} forks`,{size:15,fill:'#9dd5ff'})}
		<g transform="translate(649 130)">
		<ellipse rx="145" ry="90" fill="none" stroke="#7193d5" opacity=".5"/>
		<circle class="track" r="109" fill="none" stroke="#91b3ff" stroke-dasharray="4 9" opacity=".7"/>
		${icons}<rect x="-35" y="-35" width="70" height="70" rx="15" fill="#1964e0" stroke="#72caff" stroke-width="2"/>
		${text(0,16,'O',{font:'display',size:62,fill:'white',anchor:'middle'})}</g>`,
	});
}
