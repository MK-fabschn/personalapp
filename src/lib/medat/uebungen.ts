// MedAT-Übungsplan: was heute zu üben ist (KFF und MF), Woche läuft Mo–So.
import { addDays, startOfWeek } from '#lib/format.js';

export type Regel = { art: 'abwechselnd'; paritaet: 0 | 1 } | { art: 'woche'; mal: number };
export type Uebung = { id: string; titel: string; bereich: 'KFF' | 'MF'; regel: Regel };

export const UEBUNGEN: Uebung[] = [
	{ id: 'wortfluessigkeit', titel: 'Wortflüssigkeit', bereich: 'KFF', regel: { art: 'abwechselnd', paritaet: 0 } },
	{ id: 'figuren', titel: 'Figuren zusammensetzen', bereich: 'KFF', regel: { art: 'abwechselnd', paritaet: 1 } },
	{ id: 'gum', titel: 'Gedächtnis & Merkfähigkeit', bereich: 'KFF', regel: { art: 'woche', mal: 1 } },
	{ id: 'formen-spiegeln', titel: 'Formen spiegeln', bereich: 'MF', regel: { art: 'woche', mal: 1 } },
	{ id: 'zahlenfolgen', titel: 'Zahlenfolgen', bereich: 'KFF', regel: { art: 'woche', mal: 2 } },
	{ id: 'draehte-biegen', titel: 'Drähte biegen', bereich: 'MF', regel: { art: 'woche', mal: 2 } }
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
