// The words and choices on the profile. Numbers (stars, contributions,
// commits, releases, languages) and the sky come from the pipeline on every
// run. The introduction is in README.md.

export const PROFILE = {
	headline: 'Azure software engineer',
	stack: [
		{ group: 'Languages I use', items: ['TypeScript', 'C#', 'Python', 'C++', 'Rust'] },
		{ group: 'App development', items: ['.NET', 'React', 'Angular', 'Node.js'] },
		{ group: 'Cloud and data', items: ['Azure', 'Databricks', 'Docker', 'Kubernetes', 'SQL Server'] },
	],

	// Where the sky in the hero is. Brisbane has no daylight saving, so the
	// offset never changes; a city that has it would need the offset derived
	// from the time zone instead.
	city: 'Brisbane',
	lat: -27.4705,
	lon: 153.026,
	timeZone: 'Australia/Brisbane',
	timeZoneLabel: 'AEST',
	utcOffset: 10,

	// The project that gets the wide drawing. Its stars and forks are counted
	// together with any repositories listed in `flagshipAlso`.
	flagship: 'ooxml',
	flagshipAlso: ['pptx-viewer'],

	// Project cards are made for whatever is pinned on the GitHub profile, in
	// pin order. Add repository names here to show more than the six pins.
	extras: ['ts-to-rust', 'wsm-rs', 'vba-interpreter', 'vba-to-js'],

	// Keep these repositories out of project cards, release and commit lists.
	hiddenRepos: ['kotor-coop', 'Drakan2PC', 'kotor-mod-manager', 'mtx-decompressor'],
};
