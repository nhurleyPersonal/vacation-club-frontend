<script lang="ts">
	import { allStaysFiltered } from '$lib/stores/stayStore';
	import { selectedStay } from '$lib/stores/stayStore';
	import ListingCard from './ListingCard.svelte';
	import FilterPanel from './FilterPanel.svelte';
	import { createVirtualizer } from '@tanstack/svelte-virtual';

	let scrollContainer = $state<HTMLDivElement | null>(null);
	let showFilters = $state(false);
	let isExpanded = $state(true);
	let virtualizer = $state<any>(null);

	// Replicate the behavior of $: virtualizer = ...
	// This effect runs whenever $allStaysFiltered changes, recreating the virtualizer
	$effect(() => {
		virtualizer = createVirtualizer({
			count: $allStaysFiltered.length,
			getScrollElement: () => scrollContainer,
			estimateSize: () => 310,
			overscan: 5
		});
	});

	function toggleMobileSheet() {
		if (window.innerWidth <= 768) {
			isExpanded = !isExpanded;
		}
	}
</script>

<div class="listings-wrapper {isExpanded ? 'expanded' : 'collapsed'}">
	<!-- Mobile Drag Handle -->
	<div
		class="mobile-handle-container"
		onclick={toggleMobileSheet}
		role="button"
		tabindex="0"
		onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleMobileSheet()}
	>
		<div class="mobile-handle"></div>
	</div>

	<div class="header">
		<h2 onclick={toggleMobileSheet}>{$allStaysFiltered.length} Stays</h2>
		<button
			class="filter-btn"
			onclick={() => (showFilters = !showFilters)}
			aria-label="Toggle filters"
		>
			Filters
		</button>
	</div>

	{#if showFilters}
		<FilterPanel onClose={() => (showFilters = false)} />
	{/if}

	<div class="scroll-container" bind:this={scrollContainer}>
		{#if virtualizer}
			<div
				class="virtual-list"
				style="height: {$virtualizer.getTotalSize()}px; position: relative;"
			>
				{#each $virtualizer.getVirtualItems() as row (row.index)}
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
		{/if}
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
		transition:
			transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
			height 0.3s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.mobile-handle-container {
		display: none;
	}

	.header {
		background: white;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid #eee;
		z-index: 10;
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-shrink: 0; /* Prevent header from shrinking */
	}

	.header h2 {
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
		padding: 0.5rem 0;
		height: 100%;
		box-sizing: border-box;
	}

	/* Mobile Styles */
	@media (max-width: 768px) {
		.listings-wrapper {
			top: auto;
			bottom: 0;
			left: 0;
			right: 0;
			width: 100%;
			max-width: none;
			border-radius: 16px 16px 0 0;
			border: none;
			box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
		}

		.listings-wrapper.expanded {
			height: 66vh; /* Takes up 2/3 of the screen */
		}

		.listings-wrapper.collapsed {
			height: 60px; /* Only shows the header/handle */
		}

		.mobile-handle-container {
			display: flex;
			justify-content: center;
			align-items: center;
			padding: 8px 0 4px 0;
			background: white;
			cursor: pointer;
			flex-shrink: 0;
		}

		.mobile-handle {
			width: 40px;
			height: 4px;
			background-color: #e0e0e0;
			border-radius: 2px;
		}

		.header {
			padding-top: 0;
			border-bottom: 1px solid #f0f0f0;
		}
	}
</style>
