// MedAT-Übungsplan: was heute zu üben ist (KFF und MF), Woche läuft Mo–So.
import { addDays, startOfWeek } from '#lib/format.js';

// Wochen-Übungen stehen an festen Wochentagen im Kalender (0 = Montag … 6 = Sonntag).
export type Regel = { art: 'abwechselnd'; paritaet: 0 | 1 } | { art: 'woche'; mal: number; wochentage: number[] };
/** `minuten` = Bearbeitungszeit im MedAT (Stand 2025, laut testhelden.com) */
export type Uebung = { id: string; titel: string; bereich: 'KFF' | 'MF'; regel: Regel; minuten: number; notiz?: string };

export const UEBUNGEN: Uebung[] = [
	{ id: 'wortfluessigkeit', titel: 'Wortflüssigkeit', bereich: 'KFF', regel: { art: 'abwechselnd', paritaet: 0 }, minuten: 20, notiz: 'MedAT: 15 Aufgaben in 20 Minuten' },
	{ id: 'figuren', titel: 'Figuren zusammensetzen', bereich: 'KFF', regel: { art: 'abwechselnd', paritaet: 1 }, minuten: 20, notiz: 'MedAT: 15 Aufgaben in 20 Minuten' },
	{
		id: 'gum',
		titel: 'Gedächtnis & Merkfähigkeit',
		bereich: 'KFF',
		regel: { art: 'woche', mal: 1, wochentage: [4] },
		minuten: 25,
		notiz: 'MedAT: 8 Minuten einprägen (8 Allergieausweise), kurze Pause, 15 Minuten Abruf (25 Fragen)'
	},
	{ id: 'formen-spiegeln', titel: 'Formen spiegeln', bereich: 'MF', regel: { art: 'woche', mal: 1, wochentage: [6] }, minuten: 30, notiz: 'MedAT-Z: 5 Figuren in 30 Minuten' },
	{ id: 'zahlenfolgen', titel: 'Zahlenfolgen', bereich: 'KFF', regel: { art: 'woche', mal: 2, wochentage: [0, 3] }, minuten: 15, notiz: 'MedAT: 10 Aufgaben in 15 Minuten' },
	{ id: 'draehte-biegen', titel: 'Drähte biegen', bereich: 'MF', regel: { art: 'woche', mal: 2, wochentage: [2, 5] }, minuten: 30, notiz: 'MedAT-Z: 3 Drähte in 30 Minuten' }
];

export const istUebung = (id: string) => UEBUNGEN.some((u) => u.id === id);

/** Tage seit 1970-01-01 – bestimmt bei abwechselnden Übungen, wer dran ist */
export const tagNummer = (iso: string) => Math.round(Date.parse(iso + 'T00:00:00Z') / 86400000);

const geplantAm = (u: Uebung, iso: string) => u.regel.art === 'abwechselnd' && tagNummer(iso) % 2 === u.regel.paritaet;

export const logKey = (id: string, datum: string) => `${id}|${datum}`;

/** Plan für `heute`; `erledigt` enthält `logKey(id, datum)` der laufenden Woche */
export function planFuer(heute: string, erledigt: Set<string>) {
	const montag = startOfWeek(heute);
	const tage = Array.from({ length: 7 }, (_, i) => addDays(montag, i));
	const restTage = 7 - tage.indexOf(heute); // inkl. heute

	return UEBUNGEN.map((u) => {
		const woche = tage.map((datum) => ({ datum, erledigt: erledigt.has(logKey(u.id, datum)), geplant: geplantAm(u, datum) }));
		const wocheGemacht = woche.filter((d) => d.erledigt).length;
		const heuteErledigt = erledigt.has(logKey(u.id, heute));
		let wocheSoll: number, heuteFaellig: boolean, dringend: boolean;
		if (u.regel.art === 'abwechselnd') {
			wocheSoll = woche.filter((d) => d.geplant).length;
			heuteFaellig = geplantAm(u, heute);
			dringend = false;
		} else {
			wocheSoll = u.regel.mal;
			// Heute erledigt zählt mit: fällig bleibt, was heute gemacht wurde (damit es abgehakt sichtbar bleibt)
			const fehlend = wocheSoll - wocheGemacht;
			heuteFaellig = fehlend > 0 || heuteErledigt;
			dringend = fehlend > 0 && restTage <= fehlend;
		}
		return { ...u, heuteFaellig, heuteErledigt, wocheGemacht, wocheSoll, fehlend: Math.max(0, wocheSoll - wocheGemacht), dringend, woche };
	});
}

// ─── Termine im Kalender ──────────────────────────────────────────────────

export const WOCHENTAG_KURZ = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
/** Beginn nach der Schule (Mo–So); an schulfreien Tagen immer `START_FREI` */
const START_NACH_SCHULE = ['19:00', '20:00', '16:00', '16:00', '16:00', '10:00', '10:00'];
const START_FREI = '10:00';
const PAUSE = 5;

/** 0 = Montag … 6 = Sonntag */
export const wochentag = (iso: string) => (new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7;

const zuMinuten = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const zuZeit = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export type Termin = { uebung: Uebung; start: string; ende: string };

/** Übungstermine an `datum`: zuerst Wortflüssigkeit bzw. Figuren, dann die Wochen-Übungen des Tages */
export function termineAm(datum: string, frei: boolean): Termin[] {
	const wt = wochentag(datum);
	const heute = UEBUNGEN.filter((u) => (u.regel.art === 'abwechselnd' ? geplantAm(u, datum) : u.regel.wochentage.includes(wt)));
	let t = zuMinuten(frei ? START_FREI : START_NACH_SCHULE[wt]);
	return heute.map((uebung) => {
		const termin = { uebung, start: zuZeit(t), ende: zuZeit(t + uebung.minuten) };
		t += uebung.minuten + PAUSE;
		return termin;
	});
}
