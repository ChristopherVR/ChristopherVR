// What is happening this week. Nothing here is written by hand: the number,
// the repositories and their twelve-week histories, and the releases all
// come from the pipeline's last run.

import { fmt, measure, n, svg, text, wrap } from '../lib/kit.mjs';
import { PROFILE } from '../profile.mjs';

const W = 860;

const stamp = (date, opts) => new Intl.DateTimeFormat('en-AU', { timeZone: PROFILE.timeZone, ...opts }).format(date);
const shortDay = (date) => stamp(date, { day: 'numeric', month: 'short' });
const clip = (s, max) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

export function now(data, T, mobile = false) {
	const repos = Object.values(data.repos);
	const week = (r) => r.weeks.at(-1);
	const active = repos.filter((r) => week(r) > 0).sort((a, b) => week(b) - week(a));
	const total = active.reduce((s, r) => s + week(r), 0);
	// When the week has been quiet, fall back to whatever moved most recently.
	const rows = (active.length ? active : [...repos].sort((a, b) => b.pushedAt - a.pushedAt)).slice(0, 5);
	const latest = rows.reduce((a, r) => (r.pushedAt > a.pushedAt ? r : a), rows[0]);
	const releases = repos
		.filter((r) => r.release)
		.sort((a, b) => b.release.at - a.release.at)
		.slice(0, 4);

	/* ---- The week, as one number -------------------------------------- */
	let left = text(0, 62, fmt(total), { font: 'display', size: Math.min(68, 235 / measure('display',fmt(total),1)), fill: T.ink });
	let y = 94;
	const sentence = total
		? `commits in the last seven days, across ${active.length} ${active.length === 1 ? 'repository' : 'repositories'}.`
		: 'commits in the last seven days. A quiet week.';
	for (const l of wrap('text', sentence, 16, 226)) {
		left += text(0, y, l, { font: 'text', size: 16, fill: T.soft });
		y += 21.5;
	}
	left += text(0, y + 10, `as of ${stamp(data.builtAt, { weekday: 'short', day: 'numeric', month: 'short' })}, ${stamp(data.builtAt, { hour: 'numeric', minute: '2-digit', hour12: true })}`, { size: 11, fill: T.muted });

	/* ---- By repository -------------------------------------------------- */
	const mx = 280;
	const mEnd = 606;
	let mid = text(mx, 16, 'Weekly commits over 12 weeks', { font: 'text', size: 14, fill: T.muted });
	rows.forEach((r, i) => {
		const ry = 54 + i * 37;
		const d = i * 0.05;
		if (r === latest)
			mid += `<circle class="ping" cx="${mx + 4}" cy="${ry - 4}" r="3.5" fill="${T.fills[5]}"/><circle cx="${mx + 4}" cy="${ry - 4}" r="3.5" fill="${T.fills[5]}"/>`;
		mid += text(mx + 16, ry, clip(r.name, 17), { size: 14, fill: T.ink });
		const peak = Math.max(1, ...r.weeks);
		r.weeks.forEach((c, k) => {
			const h = c ? Math.max(1.5, (c / peak) * 24) : 1;
			const last = k === r.weeks.length - 1;
			mid += `<rect class="wk" style="animation-delay:${n(d + k * 0.04, 2)}s" x="${n(mx + 166 + k * 8)}" y="${n(ry + 3 - h)}" width="5.5" height="${n(h)}" rx="1" fill="${last ? T.fills[0] : T.fills[2]}" fill-opacity="${!c ? 0.35 : last ? 1 : 0.6}"/>`;
		});
		mid += text(mEnd, ry, fmt(week(r)), { size: 13, fill: T.ink, anchor: 'end' });
	});

	/* ---- Releases ------------------------------------------------------- */
	const rx = mobile ? 520 : 640;
	let right = text(rx, 16, 'Latest releases', { font: 'text', size: 14, fill: T.muted });
	releases.forEach((r, i) => {
		const ry = 54 + i * 44;
		const date = shortDay(r.release.at);
		const room = Math.floor((W - rx - measure('mono', date, 11) - 14) / 8.5);
		right += `${text(rx, ry, clip(r.name, room), { size: 14, fill: T.ink })}${text(W, ry, date, { size: 11, fill: T.muted, anchor: 'end' })}${text(rx, ry + 17, clip(r.release.tag, 32), { size: 11, fill: T.muted })}`;
	});

	const H = Math.max(54 + (rows.length - 1) * 37 + 18, 54 + (releases.length - 1) * 44 + 30, y + 22);

	const compactHeight = 259 + rows.length * 37 + (releases.length ? 48 + releases.length * 44 : 0);
	const stats = [
		['commits', data.totals.commits], ['pull requests', data.totals.pullRequests],
		['issues', data.totals.issues], ['public repos', data.totals.repos],
		['stars', data.totals.stars], ['forks', data.totals.forks],
	];
	const columns = mobile ? 3 : 6;
	const bottom = mobile ? compactHeight : Math.ceil(H) + 52;
	const totals = stats.map(([label, count], i) => {
		const x = (i % columns + .5) * (mobile ? 350 : W) / columns;
		const y = bottom + 31 + Math.floor(i/columns)*61;
		return text(x,y,fmt(count),{font:'display',size:32,fill:T.ink,anchor:'middle'})
			+ text(x,y+18,label,{font:'text',size:14,fill:T.soft,anchor:'middle'});
	}).join('');
	const css = [
		`.wk{transform-box:fill-box;transform-origin:50% 100%;animation:wk 1s ease-out both}`,
		'@keyframes wk{from{transform:scaleY(.25)}}',
		// The repository pushed to most recently has a live dot.
		`.ping{transform-box:fill-box;transform-origin:center;animation:ping 2.4s ease-out infinite}@keyframes ping{0%{transform:scale(1);opacity:.7}70%,100%{transform:scale(3.2);opacity:0}}`,
	].join('');

	return svg({
		w: mobile ? 350 : W,
		h: bottom + (mobile ? 124 : 63),
		title: `${fmt(total)} commits in the last seven days. Most active: ${rows.map((r) => `${r.name} (${fmt(week(r))})`).join(', ')}. Latest releases: ${releases.map((r) => `${r.name} ${r.release.tag} on ${shortDay(r.release.at)}`).join(', ')}.`,
		fonts: ['display', 'text', 'mono'],
		css,
		body: totals + (mobile ? `${left}
<g transform="translate(-278 172)">${mid}</g>
${releases.length ? `<g transform="translate(-518 ${212 + rows.length * 37})">${right}</g>` : ''}
${text(1,compactHeight-31, `${fmt(data.totals.contributions)} contributions in the past year`,{font:'text',size:16,fill:T.ink})}
${text(1,compactHeight-9, `${data.totals.activeDays} active days`,{size:14,fill:T.soft})}` : `${left}
${mid}
${right}<path d="M0 ${H + 5}h860" stroke="${T.rule}"/>
${text(0,H+36, `${fmt(data.totals.contributions)} contributions in the past year`,{font:'text',size:17,fill:T.ink})}
${text(860,H+36, `${data.totals.activeDays} active days`, {size:14,fill:T.soft,anchor:'end'})}`),
	});
}
