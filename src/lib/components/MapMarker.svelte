<script lang="ts">
	import { Home, Hotel, Tent } from 'lucide-svelte';

	let {
		type,
		count = 0,
		onClick
	} = $props<{ type: 'house' | 'hotel' | 'retreat'; count?: number; onClick?: () => void }>();
</script>

<button class="marker-pill" onclick={onClick}>
	{#if type === 'house'}
		<Home size={18} strokeWidth={2} />
	{:else if type === 'hotel'}
		<Hotel size={18} strokeWidth={2} />
	{:else}
		<Tent size={18} strokeWidth={2} />
	{/if}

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
		padding: 6px;
		font-weight: 700;
		font-size: 13px;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
		cursor: pointer;
		transition:
			transform 0.1s ease,
			background-color 0.2s ease;
		white-space: nowrap;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.marker-pill:hover {
		background-color: #333;
		transform: translate(-50%, -50%) scale(1.1);
		z-index: 1000;
	}

	.count-badge {
		position: absolute;
		top: -8px;
		right: -8px;
		background-color: #ff0080;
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
