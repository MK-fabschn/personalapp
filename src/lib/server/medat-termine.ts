// MedAT-Übungen als Termine im Kalender „MedAT“: gleitendes Fenster der nächsten 14 Tage, stündlich nachgezogen.
// Einzeltermine statt Serien, weil Wortflüssigkeit und Figuren sich im 2-Tage-Takt abwechseln.
import { and, gte, like } from 'drizzle-orm';
import * as t from './db/schema';
import type { Db } from './db/types';
import { ensureCalendar, freeDaysBetween, removeManaged, upsertManaged } from './calendar';
import { getSchoolSettings } from './school';
import { termineAm } from '#lib/medat/uebungen.js';
import { addDays, today, viennaToDate } from '#lib/format.js';

export const MEDAT_CALENDAR = 'MedAT';
/** Testtag: danach keine Übungstermine mehr */
export const MEDAT_TESTTAG = '2027-07-09';
const TAGE = 14;
const HOUR = 60 * 60 * 1000;

const keyOf = (uebung: string, datum: string) => `medat:${uebung}:${datum}`;
export const isMedatManaged = (managedKey: string | null) => !!managedKey?.startsWith('medat:');

/** Bringt die Übungstermine von `heute` bis 13 Tage danach auf den Stand des Plans. Gibt zurück, ob sich etwas geändert hat. */
export async function ensureMedatTermine(db: Db, heute = today()): Promise<boolean> {
	const bis = addDays(heute, TAGE - 1) < MEDAT_TESTTAG ? addDays(heute, TAGE - 1) : addDays(MEDAT_TESTTAG, -1);
	const [frei, schule] = await Promise.all([freeDaysBetween(db, heute, addDays(bis, 1)), getSchoolSettings(db)]);
	const istFrei = (d: string) => frei.some((f) => f.from <= d && f.to >= d) || (!!schule && d > schule.lastDay);

	const cal = await ensureCalendar(db, MEDAT_CALENDAR, '#14b8a6');
	const gewollt = new Set<string>();
	let geaendert = false;

	for (let d = heute; d <= bis; d = addDays(d, 1)) {
		for (const { uebung, start, ende } of termineAm(d, istFrei(d))) {
			const key = keyOf(uebung.id, d);
			gewollt.add(key);
			const r = await upsertManaged(
				db,
				key,
				{
					title: `MedAT: ${uebung.titel}`,
					start: viennaToDate(d, start),
					end: viennaToDate(d, ende),
					allDay: false,
					location: null,
					notes: uebung.notiz ?? null,
					calendarId: cal.id,
					repeat: 'none',
					until: null
				},
				[]
			);
			if (r !== 'unchanged') geaendert = true;
		}
	}

	// Termine ab heute, die der Plan nicht mehr vorsieht (z. B. nach einer Änderung der Regeln); vergangene bleiben
	const vorhanden = await db
		.select({ key: t.events.managedKey })
		.from(t.events)
		.where(and(like(t.events.managedKey, 'medat:%'), gte(t.events.start, viennaToDate(heute, '00:00'))));
	for (const { key } of vorhanden) {
		if (key && !gewollt.has(key) && (await removeManaged(db, key))) geaendert = true;
	}
	return geaendert;
}

let timer: ReturnType<typeof setInterval> | undefined;

/** Stündlich nachziehen, damit das Fenster mitwandert; `onChange` z. B. für den iCloud-Sync */
export function startMedatScheduler(db: Db, onChange: () => void) {
	if (timer) return;
	const tick = () =>
		void ensureMedatTermine(db)
			.then((changed) => changed && onChange())
			.catch((e) => console.error('[medat]', e));
	timer = setInterval(tick, HOUR);
	timer.unref?.();
	tick();
}
