<script lang="ts">
	import { StaysAPI } from '$lib/api/api';
	import LeafletMap from '$lib/components/LeafletMap.svelte';
	import Listings from '$lib/components/Listings.svelte';
	import LogoPill from '$lib/components/LogoPill.svelte';
	import StayModal from '$lib/components/StayModal.svelte';
	import { allStays, selectedStay } from '$lib/stores/stayStore';
	import type { Stay } from '$lib/types/stay';
	import { onMount } from 'svelte';

	onMount(() => {
		StaysAPI.streamAllStays((newStays) => {
			allStays.update((current) => [...current, ...newStays]);
		});
	});
</script>

<div class="page-container">
	<div class="pill-wrapper">
		<LogoPill />
	</div>

	<div class="map-wrapper">
		<LeafletMap />
	</div>

	<Listings />
	{#if $selectedStay}
		<StayModal stay={$selectedStay} onClose={() => ($selectedStay = null)} />
	{/if}
</div>

<style>
	.page-container {
		position: relative;
		width: 100%;
		height: 100vh;
		overflow: hidden;
	}

	.pill-wrapper {
		position: absolute;
		top: 2rem;
		left: 2rem;
		z-index: 1000;
	}

	.map-wrapper {
		width: 100%;
		height: 100%;
	}

	@media (max-width: 768px) {
		.pill-wrapper {
			position: static; /* Let it flow naturally in the document */
			top: 0;
			left: 0;
			width: 100%;
			padding: 0;
		}

		/* Adjust map height to account for the header */
		.map-wrapper {
			height: calc(100% - 60px); /* Approximate header height */
		}
	}
</style>
