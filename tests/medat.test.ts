import { expect, test } from 'vitest';
import { antworten, bereinigen, DECKS, findeStapel } from '../src/lib/medat/karten';
import { beantworten, ladeRunde, neuMischen } from '../src/lib/server/medat';
import { testDb } from './db';

const major = findeStapel('gedaechtnis', 'major')!.stapel;
const geb = findeStapel('gedaechtnis', 'geburtstage')!.stapel;

test('Kartenzahl und eindeutige IDs', () => {
	expect(major.karten).toHaveLength(220);
	expect(geb.karten).toHaveLength(48);
	for (const d of DECKS) for (const s of d.stapel) expect(new Set(s.karten.map((k) => k.id)).size).toBe(s.karten.length);
});

test('Karten in beide Richtungen', () => {
	const k = (id: string) => major.karten.find((x) => x.id === id);
	expect(k('major:zw:12')).toMatchObject({ vorne: '12', hinten: 'Chips', zusatz: 'Kat. Essen' });
	expect(k('major:wz:99')).toMatchObject({ vorne: 'Jagdhorn', hinten: '99' });
	expect(k('major:kz:3')).toMatchObject({ hinten: 'Berufe' });
	expect(k('major:zk:3')).toMatchObject({ vorne: 'Kategorie Berufe', hinten: '3x' });
	expect(geb.karten.find((x) => x.id === 'geb:zn:jaenner-1')).toMatchObject({ vorne: '1.–15. Jänner', hinten: 'Sabrina', zusatz: '14. Jänner' });
	expect(geb.karten.find((x) => x.id === 'geb:nz:feber-2')).toMatchObject({ vorne: 'Phillip', hinten: '16.–29. Feber' });
});

test('richtig entfernt, falsch hängt hinten an, leer → neue Runde', () => {
	const ids = ['a', 'b', 'c'];
	expect(antworten(['a', 'b'], true, ids)).toEqual({ queue: ['b'], rundeFertig: false });
	expect(antworten(['a', 'b'], false, ids)).toEqual({ queue: ['b', 'a'], rundeFertig: false });
	expect(antworten(['a'], false, ids)).toEqual({ queue: ['a'], rundeFertig: false });
	const r = antworten(['a'], true, ids);
	expect(r.rundeFertig).toBe(true);
	expect([...r.queue].sort()).toEqual(ids);
});

test('bereinigen wirft unbekannte IDs raus und füllt leere Runden', () => {
	expect(bereinigen(['x', 'b', 'b', 7], ['a', 'b'])).toEqual(['b']);
	expect(bereinigen(['x'], ['a', 'b']).sort()).toEqual(['a', 'b']);
	expect(bereinigen(null, ['a']).sort()).toEqual(['a']);
});

test('Fortschritt wird gespeichert', async () => {
	const { db } = await testDb();
	const q = await ladeRunde(db, 'gedaechtnis', geb);
	expect(q).toHaveLength(48);

	// Die erste gemischte Runde bleibt gleich, auch wenn noch nichts beantwortet wurde
	expect(await ladeRunde(db, 'gedaechtnis', geb)).toEqual(q);

	await beantworten(db, 'gedaechtnis', geb, q[0], true);
	const q2 = await ladeRunde(db, 'gedaechtnis', geb);
	expect(q2).toHaveLength(47);
	expect(q2).not.toContain(q[0]);

	// Doppelklick: dieselbe Karte nochmal zählt nicht
	await beantworten(db, 'gedaechtnis', geb, q[0], true);
	expect(await ladeRunde(db, 'gedaechtnis', geb)).toEqual(q2);

	await beantworten(db, 'gedaechtnis', geb, q2[0], false);
	expect(await ladeRunde(db, 'gedaechtnis', geb)).toEqual([...q2.slice(1), q2[0]]);

	await neuMischen(db, 'gedaechtnis', geb);
	expect(await ladeRunde(db, 'gedaechtnis', geb)).toHaveLength(48);
});
