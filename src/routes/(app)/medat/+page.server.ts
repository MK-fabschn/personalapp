import { fail } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { DECKS } from '#lib/medat/karten.js';
import { istUebung, planFuer } from '#lib/medat/uebungen.js';
import { ladeRunde, uebungenWoche, uebungUmschalten } from '#lib/server/medat.js';
import { startOfWeek, today } from '#lib/format.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const heute = today();
	const [erledigt, decks] = await Promise.all([
		uebungenWoche(db, heute),
		Promise.all(
			DECKS.map(async (deck) => ({
				id: deck.id,
				titel: deck.titel,
				stapel: await Promise.all(
					deck.stapel.map(async (s) => ({
						id: s.id,
						titel: s.titel,
						gesamt: s.karten.length,
						offen: (await ladeRunde(db, deck.id, s)).length
					}))
				)
			}))
		)
	]);
	return { heute, plan: planFuer(heute, erledigt), decks };
};

export const actions: Actions = {
	uebung: async ({ request }) => {
		const f = await request.formData();
		const id = String(f.get('id') ?? '');
		const datum = String(f.get('datum') ?? '');
		const heute = today();
		// Nur heute und vergangene Tage der laufenden Woche
		if (!istUebung(id) || !/^\d{4}-\d{2}-\d{2}$/.test(datum) || datum > heute || datum < startOfWeek(heute)) return fail(400);
		await uebungUmschalten(db, id, datum, f.get('erledigt') === 'true');
	}
};
