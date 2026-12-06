// Fortschritt der MedAT-Stapel: die offenen Karten der laufenden Runde, in der Tabelle `settings`.
import { eq } from 'drizzle-orm';
import * as t from './db/schema';
import type { Db } from './db/types';
import { antworten, bereinigen, neueRunde, type Stapel } from '#lib/medat/karten.js';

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
