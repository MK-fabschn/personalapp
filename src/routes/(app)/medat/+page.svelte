<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><title>MedAT · Fabse</title></svelte:head>

<h1 class="mb-4 text-xl font-bold">MedAT</h1>

<div class="grid gap-4 lg:grid-cols-2">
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
