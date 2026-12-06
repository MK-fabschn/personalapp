import { error, fail } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { findeStapel } from '#lib/medat/karten.js';
import { beantworten, ladeRunde, neuMischen } from '#lib/server/medat.js';
import type { Actions, PageServerLoad } from './$types';

function stapelAus(params: { deck: string; stapel: string }) {
	const f = findeStapel(params.deck, params.stapel);
	if (!f) error(404, 'Stapel nicht gefunden');
	return f;
}

export const load: PageServerLoad = async ({ params }) => {
	const { deck, stapel } = stapelAus(params);
	const queue = await ladeRunde(db, deck.id, stapel);
	return {
		deck: { id: deck.id, titel: deck.titel },
		stapel: { id: stapel.id, titel: stapel.titel },
		karte: stapel.karten.find((k) => k.id === queue[0])!,
		offen: queue.length,
		gesamt: stapel.karten.length
	};
};

export const actions: Actions = {
	antwort: async ({ params, request }) => {
		const { deck, stapel } = stapelAus(params);
		const f = await request.formData();
		const id = String(f.get('id') ?? '');
		const richtig = f.get('richtig');
		if (!id || (richtig !== 'true' && richtig !== 'false')) return fail(400);
		return beantworten(db, deck.id, stapel, id, richtig === 'true');
	},
	neuMischen: async ({ params }) => {
		const { deck, stapel } = stapelAus(params);
		await neuMischen(db, deck.id, stapel);
	}
};
