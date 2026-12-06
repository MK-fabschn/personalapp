// Plant alle offenen To-Dos neu ein (siehe src/lib/todo-plan.ts) und zieht die Termine im Kalender „To-Dos“ nach.
import { and, eq, gte } from 'drizzle-orm';
import * as t from './db/schema';
import type { Db } from './db/types';
import { mirrorTodo } from './todo-events';
import { planeTodos } from '#lib/todo-plan.js';
import { today, viennaToDate } from '#lib/format.js';

/** Gibt zurück, ob sich ein Termin geändert hat (dann sollte synchronisiert werden). */
export async function planeAlle(db: Db, heute = today()): Promise<boolean> {
	const offen = await db.select().from(t.todos).where(eq(t.todos.done, false));
	const heuteErledigt = await db.$count(t.todos, and(eq(t.todos.done, true), gte(t.todos.doneAt, viennaToDate(heute, '00:00'))));
	const plan = planeTodos(offen, heute, heuteErledigt);
	let geaendert = false;
	for (const todo of offen) {
		const tag = plan.get(todo.id)!;
		if (todo.dueDate === tag) continue;
		await db.update(t.todos).set({ dueDate: tag }).where(eq(t.todos.id, todo.id));
		if (await mirrorTodo(db, todo.id)) geaendert = true;
	}
	return geaendert;
}
