<script lang="ts">
	import { slide } from 'svelte/transition';
	import { allStays, filters } from '$lib/stores/stayStore';

	export let onClose: () => void;

	let selectedCountries: string[] = $filters.countries;
	let selectedStyles: string[] = $filters.styles;
	let minGuests = $filters.minGuests;

	let sliderValue = $filters.maxPrice >= 100000 ? 100000 : $filters.maxPrice;

	const resetFilters = () => {
		selectedCountries = [];
		selectedStyles = [];
		sliderValue = 100000;
		minGuests = 1;
	};

	const getPercentile = (arr: number[], p: number) => {
		if (arr.length === 0) return 0;
		const sorted = [...arr].sort((a, b) => a - b);
		const index = Math.floor(sorted.length * p);
		return sorted[Math.min(index, sorted.length - 1)];
	};

	$: countries = Array.from(new Set($allStays.map((s) => s.country).filter(Boolean))).sort();
	$: styles = Array.from(new Set($allStays.map((s) => s.style).filter(Boolean))).sort();

	$: prices = $allStays.map((s) => s.memberPrice || s.normalPrice || 0);
	$: dataMaxPrice = prices.length ? Math.max(...prices) : 5000;
	$: dataMinPrice = prices.length ? Math.min(...prices) : 0;
	$: priceCap = getPercentile(prices, 0.9);

	$: maxPrice = sliderValue >= priceCap ? dataMaxPrice : sliderValue;

	$: guestCounts = $allStays.map((s) => s.maxGuests || 0);
	$: dataMaxGuests = guestCounts.length ? Math.max(...guestCounts) : 20;
	$: dataMinGuests = guestCounts.length ? Math.min(...guestCounts) : 1;

	$: filters.set({
		countries: selectedCountries,
		styles: selectedStyles,
		maxPrice: maxPrice,
		minGuests: minGuests
	});

	const formatCurrency = (val: number) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD',
			maximumFractionDigits: 0
		}).format(val);
	};
</script>

<div class="filter-overlay" transition:slide={{ duration: 250, axis: 'y' }}>
	<div class="filter-header">
		<h3>Refine Results</h3>
		<button class="close-btn" on:click={onClose} aria-label="Close filters"> &times; </button>
	</div>

	<div class="scrollable-content">
		<div class="filter-group">
			<label>Country</label>
			<div class="checkbox-list">
				{#each countries as country}
					<label class="checkbox-item">
						<input type="checkbox" value={country} bind:group={selectedCountries} />
						<span>{country}</span>
					</label>
				{/each}
			</div>
		</div>

		<div class="filter-group">
			<label>Style</label>
			<div class="checkbox-list">
				{#each styles as style}
					<label class="checkbox-item">
						<input type="checkbox" value={style} bind:group={selectedStyles} />
						<span>{style}</span>
					</label>
				{/each}
			</div>
		</div>

		<div class="filter-group">
			<div class="range-header">
				<label for="price">Max Price</label>
				<span class="range-value">
					{formatCurrency(maxPrice)}
					{#if maxPrice >= dataMaxPrice}+
					{/if}
				</span>
			</div>
			<input
				type="range"
				id="price"
				min={dataMinPrice}
				max={priceCap}
				step="1"
				bind:value={sliderValue}
				class="slider"
			/>
			<div class="range-labels">
				<span>{formatCurrency(dataMinPrice)}</span>
				<span>{formatCurrency(priceCap)}+</span>
			</div>
		</div>

		<!-- Guests Slider -->
		<div class="filter-group">
			<div class="range-header">
				<label for="guests">Min Guests</label>
				<span class="range-value">{minGuests} guests</span>
			</div>
			<input
				type="range"
				id="guests"
				min={dataMinGuests}
				max={dataMaxGuests}
				step="1"
				bind:value={minGuests}
				class="slider"
			/>
			<div class="range-labels">
				<span>{dataMinGuests}</span>
				<span>{dataMaxGuests}+</span>
			</div>
		</div>
	</div>

	<div class="actions">
		<button class="clear-btn" on:click={resetFilters}>Clear</button>
		<button class="apply-btn" on:click={onClose}>Show Results</button>
	</div>
</div>

<style>
	.filter-overlay {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: #ffffff;
		z-index: 20;
		border-bottom: 1px solid #eee;
		box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
		display: flex;
		flex-direction: column;
		/* Height is now controlled by the parent content-area */
	}

	.filter-header {
		padding: 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 1px solid #f0f0f0;
		background: #fff;
	}

	.filter-header h3 {
		margin: 0;
		font-size: 0.9rem;
		font-weight: 600;
		color: #1a1a1a;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.close-btn {
		background: none;
		border: none;
		font-size: 1.5rem;
		line-height: 1;
		color: #999;
		cursor: pointer;
		padding: 0 0.5rem;
		transition: color 0.2s;
	}

	.close-btn:hover {
		color: #1a1a1a;
	}

	.scrollable-content {
		padding: 1.5rem 1rem;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.filter-group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	label {
		font-size: 0.8rem;
		font-weight: 600;
		color: #444;
	}

	.checkbox-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		max-height: 150px;
		overflow-y: auto;
		padding: 0.8rem;
		border: 1px solid #e0e0e0;
		border-radius: 8px;
		background: #f9f9f9;
	}

	.checkbox-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9rem;
		color: #333;
		cursor: pointer;
	}

	.checkbox-item input {
		accent-color: #1a1a1a;
		width: 16px;
		height: 16px;
	}

	.slider {
		width: 100%;
		height: 4px;
		background: #e0e0e0;
		border-radius: 2px;
		outline: none;
		-webkit-appearance: none;
		margin: 0.5rem 0;
	}

	.slider::-webkit-slider-thumb {
		-webkit-appearance: none;
		width: 18px;
		height: 18px;
		background: #1a1a1a;
		border-radius: 50%;
		cursor: pointer;
		border: 2px solid white;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
		transition: transform 0.1s;
	}

	.slider::-webkit-slider-thumb:hover {
		transform: scale(1.1);
	}

	.range-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.range-value {
		font-size: 0.85rem;
		font-weight: 600;
		color: #1a1a1a;
	}

	.range-labels {
		display: flex;
		justify-content: space-between;
		font-size: 0.7rem;
		color: #999;
	}

	.actions {
		padding: 1rem;
		border-top: 1px solid #f0f0f0;
		background: #fff;
		display: flex;
		gap: 1rem;
	}

	.clear-btn {
		flex: 1;
		background: white;
		color: #333;
		border: 1px solid #e0e0e0;
		padding: 0.8rem;
		border-radius: 8px;
		font-weight: 600;
		font-size: 0.9rem;
		cursor: pointer;
		transition: all 0.2s;
	}

	.clear-btn:hover {
		background: #f5f5f5;
		border-color: #ccc;
	}

	.apply-btn {
		flex: 2;
		background: #1a1a1a;
		color: white;
		border: none;
		padding: 0.8rem;
		border-radius: 8px;
		font-weight: 600;
		font-size: 0.9rem;
		cursor: pointer;
		transition: background 0.2s;
	}

	.apply-btn:hover {
		background: #333;
	}
</style>
