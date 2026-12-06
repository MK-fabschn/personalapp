// MedAT: Fortschritt der Stapel (offene Karten der Runde, in `settings`) und erledigte Übungen des Übungsplans.
import { and, eq, gte, lte } from 'drizzle-orm';
import * as t from './db/schema';
import type { Db } from './db/types';
import { antworten, bereinigen, neueRunde, type Stapel } from '#lib/medat/karten.js';
import { logKey } from '#lib/medat/uebungen.js';
import { addDays, startOfWeek } from '#lib/format.js';

const key = (deckId: string, stapel: Stapel) => `medat:${deckId}:${stapel.id}`;
const ids = (stapel: Stapel) => stapel.karten.map((k) => k.id);

async function speichern(db: Db, k: string, queue: string[]) {
	const value = { queue };
	await db.insert(t.settings).values({ key: k, value }).onConflictDoUpdate({ target: t.settings.key, set: { value } });
}

/** Offene Karten der laufenden Runde (nie leer) */
export async function ladeRunde(db: Db, deckId: string, stapel: Stapel): Promise<string[]> {
	const [row] = await db.select().from(t.settings).where(eq(t.settings.key, key(deckId, stapel)));
	const gespeichert = (row?.value as { queue?: unknown } | undefined)?.queue;
	const queue = bereinigen(gespeichert, ids(stapel));
	// Neu gemischt oder bereinigt → festhalten, damit die Reihenfolge beim nächsten Laden gleich bleibt
	if (JSON.stringify(queue) !== JSON.stringify(gespeichert)) await speichern(db, key(deckId, stapel), queue);
	return queue;
}

/** Antwort auf die vorderste Karte; `kartenId` schützt vor doppelt gezählten Klicks. */
export async function beantworten(db: Db, deckId: string, stapel: Stapel, kartenId: string, richtig: boolean) {
	const queue = await ladeRunde(db, deckId, stapel);
	if (queue[0] !== kartenId) return { rundeFertig: false };
	const r = antworten(queue, richtig, ids(stapel));
	await speichern(db, key(deckId, stapel), r.queue);
	return { rundeFertig: r.rundeFertig };
}

export async function neuMischen(db: Db, deckId: string, stapel: Stapel) {
	await speichern(db, key(deckId, stapel), neueRunde(ids(stapel)));
}

// ─── Übungsplan ───────────────────────────────────────────────────────────

/** Erledigte Übungen der Woche, in der `heute` liegt, als Menge von `logKey(id, datum)` */
export async function uebungenWoche(db: Db, heute: string): Promise<Set<string>> {
	const montag = startOfWeek(heute);
	const rows = await db
		.select()
		.from(t.medatUebungLogs)
		.where(and(gte(t.medatUebungLogs.date, montag), lte(t.medatUebungLogs.date, addDays(montag, 6))));
	return new Set(rows.map((r) => logKey(r.uebung, r.date)));
}

export async function uebungUmschalten(db: Db, uebung: string, datum: string, erledigt: boolean) {
	if (erledigt) await db.insert(t.medatUebungLogs).values({ uebung, date: datum }).onConflictDoNothing();
	else await db.delete(t.medatUebungLogs).where(and(eq(t.medatUebungLogs.uebung, uebung), eq(t.medatUebungLogs.date, datum)));
}
