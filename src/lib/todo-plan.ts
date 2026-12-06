// To-Dos bekommen ihren Tag automatisch: nach Priorität, dann Alter, höchstens `proTag` pro Tag ab heute.
import { addDays } from '#lib/format.js';

export const TODOS_PRO_TAG = 3;

export type PlanTodo = { id: number; priority: number; createdAt: Date | string };

/**
 * Verteilt die offenen To-Dos auf Tage ab `heute`.
 * `heuteErledigt` = Anzahl der heute schon abgehakten To-Dos; sie belegen Plätze von heute.
 */
export function planeTodos(offen: PlanTodo[], heute: string, heuteErledigt = 0, proTag = TODOS_PRO_TAG): Map<number, string> {
	const sortiert = [...offen].sort(
		(a, b) => a.priority - b.priority || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id - b.id
	);
	const plan = new Map<number, string>();
	let tag = 0;
	let belegt = Math.min(heuteErledigt, proTag);
	for (const todo of sortiert) {
		if (belegt >= proTag) {
			tag++;
			belegt = 0;
		}
		plan.set(todo.id, addDays(heute, tag));
		belegt++;
	}
	return plan;
}
