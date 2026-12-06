<script lang="ts">
	import { enhance } from '$app/forms';
	import Icon from '#lib/components/Icon.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let aufgedeckt = $state(false);
	let sendet = $state(false);
	let falschForm: HTMLFormElement | undefined = $state();
	let richtigForm: HTMLFormElement | undefined = $state();

	// Neue Karte → wieder zugedeckt
	$effect(() => {
		void data.karte.id;
		aufgedeckt = false;
	});

	const erledigt = $derived(data.gesamt - data.offen);
	const rundeFertig = $derived(!!(form && 'rundeFertig' in form && form.rundeFertig));

	const absenden = () => {
		sendet = true;
		return async ({ update }: { update: () => Promise<void> }) => {
			await update();
			sendet = false;
		};
	};

	function taste(e: KeyboardEvent) {
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || sendet) return;
		if (!aufgedeckt && (e.key === ' ' || e.key === 'Enter')) {
			e.preventDefault();
			aufgedeckt = true;
		} else if (aufgedeckt && (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'f')) {
			falschForm?.requestSubmit();
		} else if (aufgedeckt && (e.key === 'ArrowRight' || e.key.toLowerCase() === 'r')) {
			richtigForm?.requestSubmit();
		}
	}
</script>

<svelte:head><title>{data.stapel.titel} · MedAT · Fabse</title></svelte:head>
<svelte:window onkeydown={taste} />

<div class="mx-auto max-w-xl">
	<div class="mb-4 flex items-center justify-between gap-2">
		<a class="btn px-2" href="/medat" aria-label="Zurück zu MedAT"><Icon name="left" size={18} /></a>
		<div class="text-center">
			<h1 class="text-xl font-bold">{data.stapel.titel}</h1>
			<p class="text-muted text-sm">{data.deck.titel}</p>
		</div>
		<form method="POST" action="?/neuMischen" use:enhance>
			<button class="btn px-2" aria-label="Stapel neu mischen" title="Stapel neu mischen"><Icon name="sync" size={18} /></button>
		</form>
	</div>

	<div class="mb-1 flex justify-between text-sm">
		<span class="text-muted">noch {data.offen} von {data.gesamt}</span>
		{#if rundeFertig}<span class="text-pos font-medium">Runde geschafft – Stapel neu gemischt ✓</span>{/if}
	</div>
	<div class="bg-border mb-4 h-2 overflow-hidden rounded-full">
		<div class="bg-accent h-full rounded-full transition-[width]" style="width: {(erledigt / data.gesamt) * 100}%"></div>
	</div>

	<button
		class="card flex min-h-64 w-full flex-col items-center justify-center gap-4 p-6 text-center"
		onclick={() => (aufgedeckt = true)}
		disabled={aufgedeckt}
	>
		<div class="text-3xl font-bold break-words">{data.karte.vorne}</div>
		{#if aufgedeckt}
			<div class="bg-border h-px w-16"></div>
			<div class="text-accent text-3xl font-bold break-words">{data.karte.hinten}</div>
			{#if data.karte.zusatz}<div class="text-muted">{data.karte.zusatz}</div>{/if}
		{:else}
			<div class="text-muted text-sm">Tippen zum Aufdecken</div>
		{/if}
	</button>

	{#if aufgedeckt}
		<div class="mt-4 grid grid-cols-2 gap-3">
			<form method="POST" action="?/antwort" bind:this={falschForm} use:enhance={absenden}>
				<input type="hidden" name="id" value={data.karte.id} />
				<input type="hidden" name="richtig" value="false" />
				<button class="btn border-neg! text-neg! w-full py-3 text-lg font-semibold" disabled={sendet}>✗ Falsch</button>
			</form>
			<form method="POST" action="?/antwort" bind:this={richtigForm} use:enhance={absenden}>
				<input type="hidden" name="id" value={data.karte.id} />
				<input type="hidden" name="richtig" value="true" />
				<button class="btn border-pos! text-pos! w-full py-3 text-lg font-semibold" disabled={sendet}>✓ Richtig</button>
			</form>
		</div>
	{:else}
		<button class="btn-primary mt-4 w-full py-3 text-lg font-semibold" onclick={() => (aufgedeckt = true)}>Aufdecken</button>
	{/if}
	<p class="text-muted mt-3 hidden text-center text-xs md:block">Leertaste = aufdecken · ← / F = falsch · → / R = richtig</p>
</div>
