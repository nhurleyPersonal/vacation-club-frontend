<script lang="ts">
	let {
		price,
		count = 0,
		onClick
	} = $props<{ price: number; count?: number; onClick?: () => void }>();

	const formattedPrice = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	}).format(price);
</script>

<button class="marker-pill" onclick={onClick}>
	{formattedPrice}

	{#if count > 0}
		<div class="count-badge">+{count}</div>
	{/if}
</button>

<style>
	.marker-pill {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		background-color: black;
		color: white;
		border: 1px solid rgba(255, 255, 255, 0.2);
		border-radius: 9999px;
		padding: 4px 10px;
		font-weight: 700;
		font-size: 13px;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
		cursor: pointer;
		transition:
			transform 0.1s ease,
			background-color 0.2s ease;
		white-space: nowrap;
	}

	.marker-pill:hover {
		background-color: #333;
		transform: translate(-50%, -50%) scale(1.1);
		z-index: 1000;
	}

	.count-badge {
		position: absolute;
		top: -6px;
		right: -6px;
		background-color: #ff0080; /* Hot pink or brand color */
		color: white;
		font-size: 10px;
		height: 16px;
		min-width: 16px;
		padding: 0 4px;
		border-radius: 9999px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: 1px solid white;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
	}
</style>
