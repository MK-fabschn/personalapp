// MedAT-Karteikarten: Decks mit Stapeln, die Karten sind fest im Code.
// Lernmodus: Richtig → Karte ist aus der Runde, Falsch → Karte kommt wieder, leerer Stapel → neu gemischt.

export type Karte = { id: string; vorne: string; hinten: string; zusatz?: string };
export type Stapel = { id: string; titel: string; karten: Karte[] };
export type Deck = { id: string; titel: string; stapel: Stapel[] };

// ─── Major-Liste (Ausweisnummer) ──────────────────────────────────────────
// Zehnerstelle = Kategorie, Einerstelle = Anfangsbuchstabe (0 = A … 9 = J).
export const MAJOR_KATEGORIEN: { name: string; woerter: string[] }[] = [
	{ name: 'Tiere', woerter: ['Affe', 'Brillenschlange', 'Clownfisch', 'Dackel', 'Elefant', 'Flamingo', 'Giraffe', 'Husky', 'Igel', 'Jaguar'] },
	{ name: 'Essen', woerter: ['Apfel', 'Birne', 'Chips', 'Döner', 'Essiggurke', 'Frankfurter', 'Gummibärchen', 'Honig', 'Instant-Nudeln', 'Jalapeños'] },
	{ name: 'Getränke', woerter: ['Almdudler', 'Bacardi', 'Cola', 'Dirtea', 'Elektrolyte', 'Fanta', 'Gin', 'Hafermilch', 'Isoclear', 'Jägermeister'] },
	{ name: 'Berufe', woerter: ['Arzt', 'Bademeister', 'Chiropraktiker', 'Dachdecker', 'Eisenbahner', 'Fußpfleger', 'Glasbläser', 'Hochzeitsplaner', 'Imker', 'Jäger'] },
	{ name: 'Farben', woerter: ['Anthrazit', 'Blau', 'Creme', 'Dunkelrot', 'Erdbeerrot', 'Flieder', 'Gold', 'Hellgrün', 'Indigo', 'Jagdgrün'] },
	{ name: 'Sportarten', woerter: ['Angeln', 'Bobfahren', 'Cheerleading', 'Drachensteigen', 'Eishockey', 'Fechten', 'Golf', 'Handball', 'Inlineskating', 'Jet-Ski fahren'] },
	{ name: 'Shopping', woerter: ['Adidas', 'Birkenstock', 'Chanel', 'Dior', 'ESN', 'Ford', 'Gucci', 'Hugo Boss', 'Ikea', 'Jack & Jones'] },
	{ name: 'Gegenstände', woerter: ['Analdusche', 'Ballon', 'Campingstuhl', 'Duschvorhang', 'E-Scooter', 'Föhn', 'Gehstock', 'Hochdruckreiniger', 'Impfpass', 'Jutebeutel'] },
	{ name: 'Krankheiten', woerter: ['Aids', 'Bettnässen', 'Covid', 'Depressionen', 'Erkältung', 'Fuchsbandwurm', 'Gerstenkorn', 'Herpes', 'Insektenstich', 'Juckreiz'] },
	{ name: 'Musikinstrumente', woerter: ['Akkordeon', 'Blockflöte', 'Cajón', 'Dudelsack', 'E-Gitarre', 'Fagott', 'Geige', 'Harfe', 'Irish Whistle', 'Jagdhorn'] }
];

function majorKarten(): Karte[] {
	const karten: Karte[] = [];
	MAJOR_KATEGORIEN.forEach((kat, z) => {
		karten.push({ id: `major:kz:${z}`, vorne: `Kategorie ${z}x?`, hinten: kat.name });
		karten.push({ id: `major:zk:${z}`, vorne: `Kategorie ${kat.name}`, hinten: `${z}x` });
		kat.woerter.forEach((wort, e) => {
			const zahl = `${z}${e}`;
			karten.push({ id: `major:zw:${zahl}`, vorne: zahl, hinten: wort, zusatz: `Kat. ${kat.name}` });
			karten.push({ id: `major:wz:${zahl}`, vorne: wort, hinten: zahl, zusatz: `Kat. ${kat.name}` });
		});
	});
	return karten;
}

// ─── Geburtstage ──────────────────────────────────────────────────────────
// Pro Monatshälfte ein Name; `datum` = genauer Geburtstag, falls bekannt.
const MONATE = [
	['Jänner', 31], ['Feber', 29], ['März', 31], ['April', 30], ['Mai', 31], ['Juni', 30],
	['Juli', 31], ['August', 31], ['September', 30], ['Oktober', 31], ['November', 30], ['Dezember', 31]
] as const;

export const GEBURTSTAGE: [erste: [string, string?], zweite: [string, string?]][] = [
	[['Sabrina', '14. Jänner'], ['Fabian']],
	[['Ella'], ['Phillip', '26. Feber']],
	[['Christopher', '3. März'], ['Luca']],
	[['Valentin'], ['Ilona', '26. April']],
	[['Robin', '10. Mai'], ['Sarah', '30. Mai']],
	[['Vici'], ['Nicole', '30. Juni']],
	[['Magdalena', '13. Juli'], ['Marie', '24. Juli']],
	[['Jakob', '1. August'], ['Chris']],
	[['Nora', '4. September'], ['Julie']],
	[['Rene', '15. Oktober'], ['Luki']],
	[['Papa'], ['Mama']],
	[['Mario', '3. Dezember'], ['Anna', '19. Dezember']]
];

const slug = (s: string) => s.toLowerCase().replace('ä', 'ae');

function geburtstagsKarten(): Karte[] {
	const karten: Karte[] = [];
	GEBURTSTAGE.forEach((haelften, m) => {
		const [monat, tage] = MONATE[m];
		haelften.forEach(([name, datum], h) => {
			const zeitraum = h === 0 ? `1.–15. ${monat}` : `16.–${tage}. ${monat}`;
			const id = `${slug(monat)}-${h + 1}`;
			karten.push({ id: `geb:zn:${id}`, vorne: zeitraum, hinten: name, zusatz: datum });
			karten.push({ id: `geb:nz:${id}`, vorne: name, hinten: zeitraum, zusatz: datum });
		});
	});
	return karten;
}

export const DECKS: Deck[] = [
	{
		id: 'gedaechtnis',
		titel: 'Gedächtnis & Merkfähigkeit',
		stapel: [
			{ id: 'major', titel: 'Major-Liste', karten: majorKarten() },
			{ id: 'geburtstage', titel: 'Geburtstage', karten: geburtstagsKarten() }
		]
	}
];

export function findeStapel(deckId: string, stapelId: string) {
	const deck = DECKS.find((d) => d.id === deckId);
	const stapel = deck?.stapel.find((s) => s.id === stapelId);
	return deck && stapel ? { deck, stapel } : null;
}

// ─── Runde ────────────────────────────────────────────────────────────────

/** Alle IDs gemischt (Fisher-Yates) */
export function neueRunde(ids: string[], random = Math.random): string[] {
	const q = [...ids];
	for (let i = q.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[q[i], q[j]] = [q[j], q[i]];
	}
	return q;
}

/** Entfernt IDs, die es nicht mehr gibt; eine leere Runde wird neu gefüllt. */
export function bereinigen(queue: unknown, ids: string[]): string[] {
	const gueltig = new Set(ids);
	const q = Array.isArray(queue) ? [...new Set(queue.filter((id): id is string => typeof id === 'string' && gueltig.has(id)))] : [];
	return q.length ? q : neueRunde(ids);
}

/** Richtig: vorderste Karte ist erledigt. Falsch: sie kommt ans Ende. Leer → neue Runde. */
export function antworten(queue: string[], richtig: boolean, ids: string[]): { queue: string[]; rundeFertig: boolean } {
	const [erste, ...rest] = queue;
	const q = richtig ? rest : [...rest, erste];
	return q.length ? { queue: q, rundeFertig: false } : { queue: neueRunde(ids), rundeFertig: true };
}
