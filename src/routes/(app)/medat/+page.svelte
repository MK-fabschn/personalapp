<script lang="ts">
	import { enhance } from '$app/forms';
	import Icon from '#lib/components/Icon.svelte';
	import { fmtDateLong } from '#lib/format.js';
	import { WOCHENTAG_KURZ } from '#lib/medat/uebungen.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const WOCHENTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
	// Fällig und offen zuerst (dringend ganz oben), dann heute erledigt, dann nicht fällig
	const rang = (u: (typeof data.plan)[number]) => (u.heuteFaellig ? (u.heuteErledigt ? 2 : u.dringend ? 0 : 1) : 3);
	const heute = $derived([...data.plan].sort((a, b) => rang(a) - rang(b)));
	const offen = $derived(data.plan.filter((u) => u.heuteFaellig && !u.heuteErledigt).length);

	function hinweis(u: (typeof data.plan)[number]) {
		const dauer = `${u.minuten} min`;
		if (u.regel.art === 'abwechselnd') return `${dauer} · ${u.heuteFaellig ? 'heute dran' : 'morgen dran'}`;
		const tage = u.regel.wochentage.map((w) => WOCHENTAG_KURZ[w]).join(' + ');
		if (u.fehlend === 0) return `${dauer} · ${tage} · ${u.wocheGemacht}/${u.wocheSoll} diese Woche ✓`;
		return `${dauer} · ${tage} · noch ${u.fehlend}× bis Sonntag`;
	}
</script>

<svelte:head><title>MedAT · Fabse</title></svelte:head>

<h1 class="mb-4 text-xl font-bold">MedAT</h1>

<div class="grid gap-4 lg:grid-cols-2">
	<section class="card p-4 lg:row-span-2">
		<div class="mb-3 flex items-baseline justify-between gap-2">
			<h2 class="font-semibold">Heute üben</h2>
			<span class="text-muted text-sm">{offen ? `${offen} offen` : 'alles erledigt ✓'} · {fmtDateLong(data.heute)}</span>
		</div>
		<div class="space-y-2">
			{#each heute as u (u.id)}
				<form method="POST" action="?/uebung" use:enhance class:opacity-50={!u.heuteFaellig && !u.heuteErledigt}>
					<input type="hidden" name="id" value={u.id} />
					<input type="hidden" name="datum" value={data.heute} />
					<input type="hidden" name="erledigt" value={String(!u.heuteErledigt)} />
					<button
						class="bg-surface-2 flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors {u.dringend && !u.heuteErledigt
							? 'border-neg'
							: 'border-transparent'}"
						aria-pressed={u.heuteErledigt}
					>
						<span
							class="flex size-6 shrink-0 items-center justify-center rounded-md border-2 {u.heuteErledigt
								? 'border-pos bg-pos text-accent-fg'
								: 'border-border'}"
						>
							{#if u.heuteErledigt}<Icon name="check" size={16} />{/if}
						</span>
						<span class="min-w-0 flex-1">
							<span class="font-medium {u.heuteErledigt ? 'text-muted line-through' : ''}">{u.titel}</span>
							<span class="text-muted block text-xs">{u.bereich} · {hinweis(u)}</span>
						</span>
						{#if u.dringend && !u.heuteErledigt}<span class="text-neg text-xs font-semibold">dringend</span>{/if}
					</button>
				</form>
			{/each}
		</div>

		<h3 class="text-muted mt-5 mb-2 text-sm font-semibold">Diese Woche</h3>
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead>
					<tr class="text-muted text-xs">
						<th class="pb-1 text-left font-normal">Übung</th>
						{#each WOCHENTAGE as tag, i (tag)}
							<th class="pb-1 font-normal {data.plan[0].woche[i].datum === data.heute ? 'text-accent font-semibold' : ''}">{tag}</th>
						{/each}
						<th class="pb-1 text-right font-normal">Soll</th>
					</tr>
				</thead>
				<tbody>
					{#each data.plan as u (u.id)}
						<tr>
							<td class="max-w-36 truncate py-0.5 pr-2">{u.titel}</td>
							{#each u.woche as d (d.datum)}
								<td class="py-0.5 text-center">
									{#if d.datum <= data.heute}
										<form method="POST" action="?/uebung" use:enhance>
											<input type="hidden" name="id" value={u.id} />
											<input type="hidden" name="datum" value={d.datum} />
											<input type="hidden" name="erledigt" value={String(!d.erledigt)} />
											<button
												class="mx-auto flex size-6 items-center justify-center rounded {d.erledigt ? 'bg-pos text-accent-fg' : d.geplant ? 'text-neg' : 'text-muted hover:bg-surface-2'}"
												aria-label="{u.titel} am {d.datum} {d.erledigt ? 'nicht erledigt' : 'erledigt'}"
											>
												{#if d.erledigt}<Icon name="check" size={14} />{:else if d.geplant}○{:else}·{/if}
											</button>
										</form>
									{:else}
										<span class="text-muted">{d.geplant ? '○' : ''}</span>
									{/if}
								</td>
							{/each}
							<td class="py-0.5 text-right tabular-nums {u.wocheGemacht >= u.wocheSoll ? 'text-pos' : 'text-muted'}">{u.wocheGemacht}/{u.wocheSoll}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="text-muted mt-2 text-xs">○ = geplant (Wortflüssigkeit und Figuren abwechselnd) · Tage tippen zum Nachtragen · Termine mit Uhrzeit im Kalender „MedAT“</p>
	</section>

	{#each data.decks as deck (deck.id)}
		<section class="card p-4">
			<h2 class="mb-3 font-semibold">{deck.titel}</h2>
			<div class="space-y-2">
				{#each deck.stapel as s (s.id)}
					{@const erledigt = s.gesamt - s.offen}
					<a href="/medat/{deck.id}/{s.id}" class="bg-surface-2 hover:border-accent flex items-center gap-3 rounded-lg border border-transparent p-3 transition-colors">
						<Icon name="cards" />
						<div class="min-w-0 flex-1">
							<div class="font-medium">{s.titel}</div>
							<div class="bg-border mt-1.5 h-1.5 overflow-hidden rounded-full">
								<div class="bg-accent h-full rounded-full" style="width: {(erledigt / s.gesamt) * 100}%"></div>
							</div>
						</div>
						<span class="text-muted text-sm tabular-nums">{s.offen} / {s.gesamt}</span>
						<Icon name="right" size={18} class="text-muted" />
					</a>
				{/each}
			</div>
		</section>
	{/each}
</div>
