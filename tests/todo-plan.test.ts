import { eq } from 'drizzle-orm';
import { expect, test } from 'vitest';
import * as t from '../src/lib/server/db/schema';
import { planeTodos } from '../src/lib/todo-plan';
import { planeAlle } from '../src/lib/server/todo-plan';
import { testDb } from './db';

const todo = (id: number, priority = 2, createdAt = `2026-12-0${id}T10:00:00Z`) => ({ id, priority, createdAt });
const tage = (plan: Map<number, string>) => Object.fromEntries(plan);

test('höchstens 3 pro Tag, ab heute', () => {
	const plan = planeTodos([1, 2, 3, 4, 5, 6, 7].map((i) => todo(i)), '2026-12-06');
	expect(tage(plan)).toEqual({
		1: '2026-12-06', 2: '2026-12-06', 3: '2026-12-06',
		4: '2026-12-07', 5: '2026-12-07', 6: '2026-12-07',
		7: '2026-12-08'
	});
});

test('hohe Priorität zuerst, bei gleicher Priorität das ältere', () => {
	const plan = planeTodos([todo(1, 3), todo(2, 2), todo(3, 2), todo(4, 1)], '2026-12-06');
	expect(tage(plan)).toEqual({ 4: '2026-12-06', 2: '2026-12-06', 3: '2026-12-06', 1: '2026-12-07' });
});

test('heute erledigte belegen Plätze von heute', () => {
	expect(tage(planeTodos([todo(1), todo(2)], '2026-12-06', 2))).toEqual({ 1: '2026-12-06', 2: '2026-12-07' });
	expect(tage(planeTodos([todo(1)], '2026-12-06', 5))).toEqual({ 1: '2026-12-07' });
});

test('planeAlle: Liegengebliebenes rückt auf heute, Termin im Kalender zieht mit', async () => {
	const { db } = await testDb();
	const [alt] = await db.insert(t.todos).values({ title: 'Liegengeblieben', dueDate: '2026-12-01' }).returning();
	const [neu] = await db.insert(t.todos).values({ title: 'Neu ohne Tag' }).returning();
	await db.insert(t.todos).values({ title: 'Erledigt', done: true, doneAt: new Date('2026-11-30T10:00:00Z'), dueDate: '2026-11-30' });

	expect(await planeAlle(db, '2026-12-06')).toBe(true);
	const offen = await db.select().from(t.todos).where(eq(t.todos.done, false));
	expect(offen.map((x) => [x.id, x.dueDate])).toEqual([[alt.id, '2026-12-06'], [neu.id, '2026-12-06']]);
	const events = await db.select().from(t.events);
	expect(events.map((e) => e.managedKey).sort()).toEqual([`todo:${alt.id}`, `todo:${neu.id}`]);

	// Zweiter Lauf: nichts zu tun
	expect(await planeAlle(db, '2026-12-06')).toBe(false);
	// Erledigtes behält seinen Tag
	const [erledigt] = await db.select().from(t.todos).where(eq(t.todos.done, true));
	expect(erledigt.dueDate).toBe('2026-11-30');
});
