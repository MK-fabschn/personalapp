import { db } from '#lib/server/db/index.js';
import { DECKS } from '#lib/medat/karten.js';
import { ladeRunde } from '#lib/server/medat.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	decks: await Promise.all(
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
});
