<script lang="ts">
	import { allStaysFiltered, searchQuery } from '$lib/stores/stayStore';
	import ListingCard from './ListingCard.svelte';
	import FilterPanel from './FilterPanel.svelte';
	import { createVirtualizer } from '@tanstack/svelte-virtual';

	let scrollContainer: HTMLDivElement;
	let showFilters = false;

	$: virtualizer = createVirtualizer({
		count: $allStaysFiltered.length,
		getScrollElement: () => scrollContainer,
		estimateSize: () => 240,
		overscan: 5
	});

	$: items = $virtualizer.getVirtualItems();
</script>

<div class="listings-wrapper">
	<div class="header-group">
		<div class="top-bar">
			<h2>{$allStaysFiltered.length} Stays</h2>
			<button
				class="filter-btn"
				on:click={() => (showFilters = !showFilters)}
				aria-label="Toggle filters"
			>
				Filters
			</button>
		</div>

		<div class="search-bar">
			<input
				type="text"
				bind:value={$searchQuery}
				placeholder="Search stays..."
				class="search-input"
			/>
		</div>
	</div>

	<div class="content-area">
		{#if showFilters}
			<FilterPanel onClose={() => (showFilters = false)} />
		{/if}

		<div class="scroll-container" bind:this={scrollContainer}>
			<div
				class="virtual-list"
				style="height: {$virtualizer.getTotalSize()}px; position: relative;"
			>
				{#each items as row (row.index)}
					<div
						class="virtual-item"
						style="
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              height: {row.size}px;
              transform: translateY({row.start}px);
            "
					>
						<div class="card-wrapper">
							{#if $allStaysFiltered[row.index]}
								<ListingCard stay={$allStaysFiltered[row.index]} />
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</div>
	</div>
</div>

<style>
	.listings-wrapper {
		position: absolute;
		top: 2rem;
		right: 2rem;
		bottom: 2rem;
		width: 25%;
		min-width: 300px;
		max-width: 400px;
		z-index: 1000;
		display: flex;
		flex-direction: column;

		background: rgba(255, 255, 255, 0.98);
		border-radius: 12px;
		box-shadow: 0 4px 24px rgba(0, 0, 0, 0.12);
		border: 1px solid rgba(0, 0, 0, 0.05);
		pointer-events: auto;
		overflow: hidden;
	}

	.header-group {
		background: white;
		z-index: 10;
		flex-shrink: 0;
	}

	.top-bar {
		padding: 0.75rem 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 1px solid #eee;
	}

	.header-group h2 {
		margin: 0;
		font-size: 1rem;
		color: #1a1a1a;
		font-weight: 600;
	}

	.filter-btn {
		padding: 0.4rem 0.8rem;
		background: white;
		border: 1px solid #e0e0e0;
		border-radius: 6px;
		font-size: 0.85rem;
		font-weight: 500;
		color: #333;
		cursor: pointer;
		transition: all 0.2s;
	}

	.filter-btn:hover {
		border-color: #1a1a1a;
		color: #1a1a1a;
		background: #f9f9f9;
	}

	.search-bar {
		padding: 0.75rem 1rem;
		border-bottom: 1px solid #eee;
	}

	.search-input {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #e0e0e0;
		border-radius: 6px;
		font-size: 0.9rem;
		background: #f9f9f9;
		transition: all 0.2s;
		box-sizing: border-box;
	}

	.search-input:focus {
		background: white;
		border-color: #1a1a1a;
		outline: none;
	}

	.content-area {
		position: relative;
		flex: 1;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.scroll-container {
		flex: 1;
		overflow-y: auto;
		padding: 0 0.75rem;
		scrollbar-width: none;
		-ms-overflow-style: none;
	}

	.scroll-container::-webkit-scrollbar {
		display: none;
	}

	.virtual-list {
		width: 100%;
	}

	.card-wrapper {
		padding: 0.375rem 0;
		height: 100%;
		box-sizing: border-box;
	}

	/* Mobile Styles */
	@media (max-width: 768px) {
		.listings-wrapper {
			position: fixed; /* Fix to viewport */
			top: auto;
			bottom: 0;
			left: 0;
			right: 0;
			width: 100%;
			min-width: 0;
			max-width: none;
			height: 50vh; /* Takes up half screen height on mobile */
			border-radius: 16px 16px 0 0;
			border: none;
			box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.15);
		}

		/* Optional: Make the card items slightly more compact on mobile */
		.card-wrapper {
			padding: 0.2rem 0;
		}
	}
</style>
