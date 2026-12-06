import { like } from 'drizzle-orm';
import { expect, test } from 'vitest';
import * as t from '../src/lib/server/db/schema';
import { addFreeDay } from '../src/lib/server/calendar';
import { ensureMedatTermine } from '../src/lib/server/medat-termine';
import { termineAm } from '../src/lib/medat/uebungen';
import { fmtTime, localDate } from '../src/lib/format';
import { testDb } from './db';

const kurz = (datum: string, frei = false) => termineAm(datum, frei).map((x) => `${x.start}–${x.ende} ${x.uebung.titel}`);

test('Uhrzeiten nach der Schule, Übungen hintereinander mit 5 Minuten Pause', () => {
	// Mo 07.12.2026: Wortflüssigkeit oder Figuren (20 min), dann Zahlenfolgen (15 min)
	const mo = kurz('2026-12-07');
	expect(mo).toHaveLength(2);
	expect(mo[0]).toMatch(/^19:00–19:20 (Wortflüssigkeit|Figuren zusammensetzen)$/);
	expect(mo[1]).toBe('19:25–19:40 Zahlenfolgen');
	expect(kurz('2026-12-08')[0]).toMatch(/^20:00–20:20 /); // Di
	expect(kurz('2026-12-09')[1]).toBe('16:25–16:55 Drähte biegen'); // Mi
	expect(kurz('2026-12-11')[1]).toBe('16:25–16:50 Gedächtnis & Merkfähigkeit'); // Fr
	expect(kurz('2026-12-12')[1]).toBe('10:25–10:55 Drähte biegen'); // Sa
	expect(kurz('2026-12-13')[1]).toBe('10:25–10:55 Formen spiegeln'); // So
	expect(kurz('2026-12-07', true)[0]).toMatch(/^10:00–10:20 /); // schulfreier Montag
});

test('Wortflüssigkeit und Figuren wechseln sich ab', () => {
	const a = kurz('2026-12-07')[0].slice(12);
	const b = kurz('2026-12-08')[0].slice(12);
	expect(new Set([a, b])).toEqual(new Set(['Wortflüssigkeit', 'Figuren zusammensetzen']));
});

test('Termine der nächsten 14 Tage im Kalender „MedAT“, schulfreie Tage um 10:00', async () => {
	const { db } = await testDb();
	await addFreeDay(db, '2026-12-08', '2026-12-08', 'Mariä Empfängnis');
	expect(await ensureMedatTermine(db, '2026-12-07')).toBe(true);

	const events = await db.select().from(t.events).where(like(t.events.managedKey, 'medat:%'));
	const tage = new Set(events.map((e) => localDate(e.start)));
	expect([...tage].sort()[0]).toBe('2026-12-07');
	expect([...tage].sort().at(-1)).toBe('2026-12-20');
	// 14 × abwechselnd + 2 Wochen × (1 + 1 + 2 + 2)
	expect(events).toHaveLength(14 + 2 * 6);
	const di = events.filter((e) => localDate(e.start) === '2026-12-08');
	expect(di.map((e) => fmtTime(e.start))).toEqual(['10:00']);
	const [cal] = await db.select().from(t.calendars).where(like(t.calendars.name, 'MedAT'));
	expect(events.every((e) => e.calendarId === cal.id && !e.allDay)).toBe(true);

	// Zweiter Lauf schreibt nichts; am nächsten Tag kommt ein Tag dazu, der Vortag bleibt
	expect(await ensureMedatTermine(db, '2026-12-07')).toBe(false);
	expect(await ensureMedatTermine(db, '2026-12-08')).toBe(true);
	const danach = await db.select().from(t.events).where(like(t.events.managedKey, 'medat:%'));
	expect(danach.some((e) => localDate(e.start) === '2026-12-21')).toBe(true);
	expect(danach.some((e) => localDate(e.start) === '2026-12-07')).toBe(true);
});

test('keine Übungstermine nach dem Testtag', async () => {
	const { db } = await testDb();
	await ensureMedatTermine(db, '2027-07-05');
	const events = await db.select().from(t.events).where(like(t.events.managedKey, 'medat:%'));
	expect(events.length).toBeGreaterThan(0);
	expect(events.every((e) => localDate(e.start) < '2027-07-09')).toBe(true);
});
