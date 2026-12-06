import { and, asc, eq, lte, sql } from 'drizzle-orm';
import { db, t } from '#lib/server/db/index.js';
import { eventsBetween } from '#lib/server/calendar.js';
import { accountsWithBalance } from '#lib/server/finance.js';
import { habitsForDate } from '#lib/server/habits.js';
import { requestSync } from '#lib/server/icloud/index.js';
import { planeAlle } from '#lib/server/todo-plan.js';
import { weeklyStats } from '#lib/server/training.js';
import { addDays, today } from '#lib/format.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const d = today();
	if (await planeAlle(db, d)) requestSync();
	const [todos, openCount, events, accounts, habits, training, categories] = await Promise.all([
		// Für heute und morgen geplant (jedes offene To-Do hat einen Tag)
		db
			.select()
			.from(t.todos)
			.where(and(eq(t.todos.done, false), lte(t.todos.dueDate, addDays(d, 1))))
			.orderBy(sql`${t.todos.dueDate} asc nulls last`, asc(t.todos.priority))
			.limit(8),
		db.$count(t.todos, eq(t.todos.done, false)),
		eventsBetween(db, d, addDays(d, 2)),
		accountsWithBalance(),
		habitsForDate(d),
		weeklyStats(2),
		db.select().from(t.todoCategories)
	]);
	return { today: d, todos, openCount, events, accounts, habits, training: training.buckets, categories };
};
