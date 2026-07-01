<script lang="ts">
	import type { Stay } from '$lib/types/stay';
	import { selectedStay } from '$lib/stores/stayStore';

	let { stay }: { stay: Stay } = $props();
	let imageFailed = $state(false);
</script>

<div
	class="card"
	onclick={() => ($selectedStay = stay)}
	role="button"
	tabindex="0"
	onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && ($selectedStay = stay)}
>
	<div class="image-container">
		{#if stay.images && stay.images.length > 0 && !imageFailed}
			<img
				src={stay.images[0]}
				alt={stay.name}
				loading="lazy"
				onerror={() => (imageFailed = true)}
			/>
		{:else}
			<div class="placeholder">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="32"
					height="32"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
					<polyline points="9 22 9 12 15 12 15 22" />
				</svg>
			</div>
		{/if}
		{#if stay.retreat}
			<span class="badge">Retreat</span>
		{/if}
	</div>

	<div class="content">
		<div class="header">
			<h3>{stay.name}</h3>
			<p class="location">{stay.city}, {stay.country}</p>
		</div>

		<div class="details">
			<div class="stat">
				<span class="label">Guests</span>
				<span class="value">{stay.maxGuests}</span>
			</div>
			<div class="stat">
				<span class="label">Rooms</span>
				<span class="value">{stay.roomCount}</span>
			</div>
		</div>
	</div>
</div>

<style>
	.card {
		background: white;
		border-radius: 8px;
		overflow: hidden;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		display: flex;
		flex-direction: column;
		transition: transform 0.2s;
		border: 1px solid #eee;
		cursor: pointer;
	}

	.card:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
		border-color: #ddd;
	}

	.image-container {
		position: relative;
		height: 160px;
		background: #f0f0f0;
		flex-shrink: 0;
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.placeholder {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		background-color: #f8f8f8; /* Very light gray */
		color: #d1d5db; /* Subtle icon color */
	}

	.badge {
		position: absolute;
		top: 8px;
		left: 8px;
		background: rgba(0, 0, 0, 0.7);
		color: white;
		padding: 2px 6px;
		border-radius: 3px;
		font-size: 0.65rem;
		font-weight: 600;
		text-transform: uppercase;
	}

	.content {
		padding: 10px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.header h3 {
		margin: 0;
		font-size: 0.95rem;
		font-weight: 600;
		line-height: 1.2;
		color: #1a1a1a;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.location {
		margin: 0;
		font-size: 0.8rem;
		color: #666;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.details {
		display: flex;
		gap: 10px;
		font-size: 0.75rem;
		color: #666;
	}

	.stat {
		display: flex;
		gap: 4px;
	}

	/* Mobile Adjustments */
	@media (max-width: 768px) {
		.image-container {
			height: 140px; /* Slightly shorter on mobile */
		}

		.content {
			padding: 8px;
			gap: 4px;
		}

		.header h3 {
			font-size: 0.9rem;
		}
	}
</style>
