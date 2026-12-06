import { redirect } from '@sveltejs/kit';
import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { db } from '#lib/server/db/index.js';
import { startGarminScheduler } from '#lib/server/garmin/index.js';
import { requestSync, startSyncScheduler } from '#lib/server/icloud/index.js';
import { startMedatScheduler } from '#lib/server/medat-termine.js';
import { planeAlle } from '#lib/server/todo-plan.js';
import { ensureMatura } from '#lib/server/matura.js';
import { ensureSchool } from '#lib/server/school.js';
import { ensureTodoEvents } from '#lib/server/todo-events.js';
import { validateSession } from '#lib/server/auth.js';

const PUBLIC_PATHS = ['/login', '/manifest.webmanifest'];

// Einmal beim Start des Servers: Abgleich mit iCloud im Hintergrund
export const init: ServerInit = async () => {
	if (building) return;
	try {
		// Schul-Blöcke und Schulwege anlegen bzw. auf den Stand der Einstellungen bringen
		await ensureSchool(db);
		// Matura- und MedAT-Termine 2027 (nur beim ersten Mal)
		await ensureMatura(db);
		// Jedes offene To-Do bekommt seinen Tag, dann als Termin in den Kalender „To-Dos“
		await planeAlle(db);
		await ensureTodoEvents(db);
	} catch (e) {
		console.error('[start] Schul-, Matura- und To-Do-Termine konnten nicht vorbereitet werden:', e);
	}
	startSyncScheduler();
	startGarminScheduler();
	// MedAT-Übungen der nächsten 14 Tage im Kalender „MedAT“
	startMedatScheduler(db, requestSync);
};

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.authed = await validateSession(event.cookies);

	const isPublic = PUBLIC_PATHS.some((p) => event.url.pathname.startsWith(p));
	if (!event.locals.authed && !isPublic) {
		redirect(303, '/login');
	}
	return resolve(event);
};
