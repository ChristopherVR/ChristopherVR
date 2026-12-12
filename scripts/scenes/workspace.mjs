// The workstation fits a 180 by 120 pixel grid. The editor uses the same
// colours as the language chart. Its cursor and the steam move independently.
import { random } from '../lib/kit.mjs';

export const motion = `
.cursor{animation:blink 1.35s steps(1) infinite}
@keyframes blink{65%{opacity:0}}
.steam{animation:steam 3s ease-out infinite}
@keyframes steam{0%{opacity:0}40%{opacity:.8}100%{opacity:0;transform:translate(2px,-9px)}}
.glow{animation:glow 3.5s ease-in-out infinite alternate}
@keyframes glow{to{opacity:.35}}`;

export function workspace() {
	const rand = random(123);
	const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');
	const city = repeat(20, i => {
		const h = Math.floor(6 + rand() * 37);
		const x = i * 9;
		return `<path fill="#29245c" d="M${x} 87v-${h}h8v${h}Z"/>
		<path stroke="#ffb285" d="${repeat(4, () => `M${x + (rand() < .5 ? 2 : 5)} ${86 - Math.floor(rand() * h)}h1`)}"/>`;
	});
	const stars = repeat(44, () => `M${Math.floor(rand()*180)} ${Math.floor(rand()*48)}h1`);
	const code = [
		[0,14,11,19], [0,8,22], [6,15,12,16], [6,6,20], [12,12,21],
		[12,24,16], [6,5], [6,13,14,7], [0,4],
	].map(([indent,...words], row) => {
		let x = 70 + indent;
		return words.map((length, i) => {
			const colour = ['#799dff','#ff99bd','#51f8da','#ffca76'][(i+row)%4];
			const word = `<path stroke="${colour}" stroke-width="2" d="M${x} ${39+row*4}h${length}"/>`;
			x += length+3;
			return word;
		}).join('');
	}).join('');
	const keys = repeat(3, row => repeat(13, i =>
		`<path fill="${i===0 ? '#fc888d' : '#b8abe8'}" d="M${56+i*4-row} ${99+3*row}h3v2h-3Z"/>`));
	return `<g shape-rendering="crispEdges">
	<defs><linearGradient id="evening" x2="0" y2="1">
	<stop stop-color="#161b4e"/><stop offset=".6" stop-color="#6245b8"/><stop offset="1" stop-color="#ff848e"/>
	</linearGradient></defs>
	<path fill="url(#evening)" d="M0 0H180V86H0Z"/>
	<path class="glow" stroke="#ffefdc" d="${stars}M115 13h5m-3 -2v5M30 28h3m-2 -1v3"/>
	<path fill="#fff4cf" d="M150 9h4v2h-3v3h-1v5h2v2h3v1h5v-2h2v3h-2v2h-10v-2h-3v-3h-1v-7h2v-2h2Z"/>
	${city}
	<path fill="#10132e" d="M0 0h6v84H0zM37 0h4v83h-4zM128 0h4v83h-4zM175 0h5v83h-5zM0 32h180v3H0zM0 80h180v9H0Z"/>
	<path fill="#573865" d="M0 87H180V120H0Z"/>
	<path fill="#885070" d="M0 87h180v2H0zM0 99h180v1H0zM0 114h180v2H0z"/>
	<path fill="#291d46" d="M6 94h34v4H6zM43 91h92v5H43zM130 101h40v4h-40zM45 105h83v7H45Z"/>
	<path fill="#141428" d="M45 24h86v2h2v50h-2v3H97v11h11v4H65v-4h13V79H45v-3h-2V26h2Z"/>
	<path fill="#7168b4" d="M45 24h86v2H45zM43 26h2v50h-2zM81 79h12v9H81zM66 90h40v2H66Z"/>
	<path fill="#171e40" d="M48 30h80v43H48Z"/>
	<path fill="#363665" d="M48 30h80v4H48zM48 34h16v39H48Z"/>
	<path stroke="#b196ff" stroke-width="2" d="M51 39h8m-6 4h9m-9 4h6m-8 5h8m-6 4h7m-7 4h6"/>
	<path fill="#63f5dd" d="M124 75h3v1h-3Z"/>${code}
	<path class="cursor" stroke="#fff3dc" d="M76 69v4"/>
	<path fill="#14142d" d="M54 97h56l4 13H49Z"/>${keys}
	<path fill="#e1c5ee" d="M119 98h6v2h2v6h-10v-6h2z"/>
	<path fill="#413266" d="M121 98h2v4h-2z"/>
	<path fill="#ffb167" d="M14 75h21v5h-2v14H16V80h-2Z"/>
	<path fill="#bd5255" d="M16 80h17v2H16zM26 82h7v12h-7Z"/>
	<path fill="#126973" d="M21 75V62H11v-4H8v-7h8v3h4v5h2V43h4v-4h4v13h-3v13h3v-6h4v-4h7v11h-4v3h-8v6Z"/>
	<path fill="#4dd7a1" d="M23 43h3v-4h4v5h-4v13h-3zM8 51h8v3H8zM16 54h4v4h-4zM34 55h7v3h-7zM30 59h5v4h-5zM16 65h5v4h-5zM10 62h6v6h-6Z"/>
	<path fill="#ffe5b0" d="M137 82h20v3h7v11h-7v5h-20Zm20 6v5h4v-5Z" fill-rule="evenodd"/>
	<path fill="#b86061" d="M138 83h18v3h-18zM150 87h7v14h-7zM137 99h20v2h-20Z"/>
	<path fill="none" class="steam" stroke="#fff7ed" d="M144 78v-4h-2v-5h2v-3M151 79v-4h2v-4h-2v-3"/>
	</g>`;
}
