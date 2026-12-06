import { expect, test } from 'vitest';
import { logKey, planFuer } from '../src/lib/medat/uebungen';
import { uebungenWoche, uebungUmschalten } from '../src/lib/server/medat';
import { testDb } from './db';

const von = (plan: ReturnType<typeof planFuer>, id: string) => plan.find((u) => u.id === id)!;

test('Wortflüssigkeit und Figuren wechseln sich täglich ab', () => {
	for (const tag of ['2026-12-07', '2026-12-08', '2026-12-13', '2026-12-14']) {
		const p = planFuer(tag, new Set());
		expect(von(p, 'wortfluessigkeit').heuteFaellig).not.toBe(von(p, 'figuren').heuteFaellig);
	}
	const mo = planFuer('2026-12-07', new Set());
	const di = planFuer('2026-12-08', new Set());
	expect(von(mo, 'wortfluessigkeit').heuteFaellig).not.toBe(von(di, 'wortfluessigkeit').heuteFaellig);
	// Soll der Woche: 7 Tage, abwechselnd → zusammen 7
	expect(von(mo, 'wortfluessigkeit').wocheSoll + von(mo, 'figuren').wocheSoll).toBe(7);
});

test('Wochenquote: fällig bis erfüllt, dringend wenn die Tage knapp werden', () => {
	// Woche Mo 07.12. – So 13.12.2026
	const zweiMal = new Set([logKey('zahlenfolgen', '2026-12-07'), logKey('zahlenfolgen', '2026-12-08')]);
	const zf = von(planFuer('2026-12-10', zweiMal), 'zahlenfolgen');
	expect(zf).toMatchObject({ heuteFaellig: false, wocheGemacht: 2, wocheSoll: 2, fehlend: 0, dringend: false });

	expect(von(planFuer('2026-12-09', new Set()), 'zahlenfolgen')).toMatchObject({ heuteFaellig: true, dringend: false }); // Mi
	expect(von(planFuer('2026-12-12', new Set()), 'zahlenfolgen')).toMatchObject({ heuteFaellig: true, dringend: true }); // Sa, noch 2
	expect(von(planFuer('2026-12-13', new Set()), 'gum')).toMatchObject({ dringend: true }); // So, noch 1
	expect(von(planFuer('2026-12-12', new Set()), 'gum')).toMatchObject({ dringend: false });

	// Heute erledigt bleibt sichtbar (fällig + abgehakt)
	const heute = von(planFuer('2026-12-09', new Set([logKey('gum', '2026-12-09')])), 'gum');
	expect(heute).toMatchObject({ heuteFaellig: true, heuteErledigt: true, fehlend: 0 });
});

test('Wochenraster beginnt am Montag und zählt nur die laufende Woche', () => {
	const p = von(planFuer('2026-12-13', new Set([logKey('gum', '2026-12-06'), logKey('gum', '2026-12-07')])), 'gum');
	expect(p.woche.map((d) => d.datum)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
	expect(p.wocheGemacht).toBe(1);
});

test('erledigte Übungen werden gespeichert', async () => {
	const { db } = await testDb();
	await uebungUmschalten(db, 'draehte-biegen', '2026-12-07', true);
	await uebungUmschalten(db, 'draehte-biegen', '2026-12-07', true); // doppelt schadet nicht
	await uebungUmschalten(db, 'gum', '2026-12-06', true); // Vorwoche
	expect([...(await uebungenWoche(db, '2026-12-09'))]).toEqual([logKey('draehte-biegen', '2026-12-07')]);
	await uebungUmschalten(db, 'draehte-biegen', '2026-12-07', false);
	expect((await uebungenWoche(db, '2026-12-09')).size).toBe(0);
});
