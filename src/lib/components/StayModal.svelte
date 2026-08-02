<script lang="ts">
	import type { Stay } from '$lib/types/stay';
	import { fade, scale, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	let { stay, onClose } = $props<{ stay: Stay; onClose: () => void }>();

	let currentImageIndex = $state(0);
	let direction = $state(0); // 0 = no slide (initial), 1 = right-to-left, -1 = left-to-right
	let carouselWidth = $state(0);

	// Swipe state
	let touchStartX = 0;
	let touchEndX = 0;

	function nextImage(e?: Event) {
		e?.stopPropagation();
		if (stay.images && stay.images.length > 0) {
			direction = 1;
			currentImageIndex = (currentImageIndex + 1) % stay.images.length;
		}
	}

	function prevImage(e?: Event) {
		e?.stopPropagation();
		if (stay.images && stay.images.length > 0) {
			direction = -1;
			currentImageIndex = (currentImageIndex - 1 + stay.images.length) % stay.images.length;
		}
	}

	function handleTouchStart(e: TouchEvent) {
		touchStartX = e.changedTouches[0].screenX;
	}

	function handleTouchEnd(e: TouchEvent) {
		touchEndX = e.changedTouches[0].screenX;
		handleSwipe();
	}

	function handleSwipe() {
		const threshold = 50;
		if (touchEndX < touchStartX - threshold) {
			nextImage(); // Swipe Left -> Next
		}
		if (touchEndX > touchStartX + threshold) {
			prevImage(); // Swipe Right -> Prev
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			onClose();
		}
		if (event.key === 'ArrowRight') {
			nextImage();
		}
		if (event.key === 'ArrowLeft') {
			prevImage();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-backdrop" onclick={onClose} transition:fade={{ duration: 200 }}>
	<div
		class="modal-content"
		onclick={(e) => e.stopPropagation()}
		transition:scale={{ start: 0.96, duration: 200 }}
	>
		<button class="close-btn" onclick={onClose} aria-label="Close modal">&times;</button>

		<div class="layout-grid">
			<!-- Image Carousel -->
			<div class="gallery-section" ontouchstart={handleTouchStart} ontouchend={handleTouchEnd}>
				{#if stay.images && stay.images.length > 0}
					<div class="carousel" bind:clientWidth={carouselWidth}>
						{#key currentImageIndex}
							<img
								src={stay.images[currentImageIndex]}
								alt={stay.name}
								class="main-image"
								in:fly={{
									x: direction * carouselWidth,
									duration: 400,
									easing: cubicOut,
									opacity: 1
								}}
								out:fly={{
									x: direction * -carouselWidth,
									duration: 400,
									easing: cubicOut,
									opacity: 1
								}}
							/>
						{/key}

						{#if stay.images.length > 1}
							<button class="nav-btn prev" onclick={prevImage}>&lt;</button>
							<button class="nav-btn next" onclick={nextImage}>&gt;</button>

							<div class="dots">
								{#each stay.images as _, i}
									<button
										class="dot {i === currentImageIndex ? 'active' : ''}"
										onclick={(e) => {
											e.stopPropagation();
											direction = i > currentImageIndex ? 1 : -1;
											currentImageIndex = i;
										}}
										aria-label="Go to image {i + 1}"
									></button>
								{/each}
							</div>
						{/if}
					</div>
				{:else}
					<div class="placeholder">No Images Available</div>
				{/if}
			</div>

			<!-- Details -->
			<div class="info-section">
				<div class="header">
					<div class="badges">
						{#if stay.retreat}<span class="badge retreat">Retreat</span>{/if}
						<span class="badge style">{stay.style || '-'}</span>
						{#if stay.groupType}<span class="badge group">Group</span>{/if}
					</div>
					<h2>{stay.name || '-'}</h2>
					<p class="location">
						{stay.city || '-'}{stay.state ? `, ${stay.state}` : ''}{stay.country
							? `, ${stay.country}`
							: ''}
					</p>
				</div>

				<div class="stats-grid">
					<div class="stat-item">
						<span class="stat-label">Guests</span>
						<span class="stat-value">{stay.maxGuests || '-'}</span>
					</div>
					<div class="stat-item">
						<span class="stat-label">Rooms</span>
						<span class="stat-value">{stay.roomCount || '-'}</span>
					</div>
					{#if stay.retreat && stay.stayDuration}
						<div class="stat-item">
							<span class="stat-label">Duration</span>
							<span class="stat-value">{stay.stayDuration || '-'}</span>
						</div>
					{/if}
					{#if stay.retreat && stay.availableDateFrames}
						<div class="stat-item">
							<span class="stat-label">Available Dates</span>
							<span class="stat-value">{stay.availableDateFrames || '-'}</span>
						</div>
					{/if}
				</div>

				<button
					class="request-btn"
					onclick={() =>
						window.open(
							`https://www.thevacationclub.co/request-to-stay-form?full-name=${encodeURIComponent(stay.name)}`,
							'_blank'
						)}
				>
					Request to Stay
				</button>

				{#if stay.retreat}
					{#if stay.bedrooms || stay.beds || stay.bathrooms}
						<div class="retreat-section">
							<h3>Layout</h3>
							<div class="layout-grid-retreat">
								{#if stay.bedrooms}
									<div class="layout-item">
										<span class="layout-value">{stay.bedrooms || '-'}</span>
										<span class="layout-label">Bedroom{stay.bedrooms !== 1 ? 's' : ''}</span>
									</div>
								{/if}
								{#if stay.beds}
									<div class="layout-item">
										<span class="layout-value">{stay.beds || '-'}</span>
										<span class="layout-label">Bed{stay.beds !== 1 ? 's' : ''}</span>
									</div>
								{/if}
								{#if stay.bathrooms}
									<div class="layout-item">
										<span class="layout-value">{stay.bathrooms || '-'}</span>
										<span class="layout-label">Bathroom{stay.bathrooms !== 1 ? 's' : ''}</span>
									</div>
								{/if}
							</div>
						</div>
					{/if}

					{#if stay.inclusions}
						<div class="retreat-section">
							<h3>Inclusions</h3>
							<p class="retreat-text">{stay.inclusions || '-'}</p>
						</div>
					{/if}

					{#if stay.addOnsForPurchase}
						<div class="retreat-section">
							<h3>Add-Ons Available</h3>
							<p class="retreat-text">{stay.addOnsForPurchase || '-'}</p>
						</div>
					{/if}

					{#if stay.fees}
						<div class="retreat-section">
							<h3>Fees</h3>
							<p class="retreat-text">{stay.fees || '-'}</p>
						</div>
					{/if}
				{/if}

				{#if stay.notes}
					<div class="notes-section">
						<p>{stay.notes || '-'}</p>
					</div>
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.modal-backdrop {
		position: fixed;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: rgba(0, 0, 0, 0.6);
		backdrop-filter: blur(4px);
		z-index: 9999;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
	}

	.modal-content {
		background: white;
		width: 100%;
		max-width: 900px;
		max-height: 90vh;
		border-radius: 16px;
		box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
		position: relative;
		overflow: hidden;
		display: flex;
		flex-direction: column;
	}

	.close-btn {
		position: absolute;
		top: 1rem;
		right: 1rem;
		background: rgba(255, 255, 255, 0.8);
		border: none;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		font-size: 1.5rem;
		line-height: 1;
		cursor: pointer;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: background 0.2s;
	}

	.close-btn:hover {
		background: white;
	}

	.layout-grid {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		height: 100%;
		overflow: hidden;
	}

	/* Gallery Styles */
	.gallery-section {
		background: #f0f0f0;
		position: relative;
		height: 100%;
		min-height: 400px;
		overflow: hidden;
	}

	.carousel {
		width: 100%;
		height: 100%;
		position: relative;
	}

	.main-image {
		width: 100%;
		height: 100%;
		object-fit: contain;
		position: absolute;
		top: 0;
		left: 0;
	}

	.nav-btn {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		background: rgba(255, 255, 255, 0.8);
		border: none;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: bold;
		transition: all 0.2s;
		z-index: 2;
	}

	.nav-btn:hover {
		background: white;
		transform: translateY(-50%) scale(1.1);
	}

	.prev {
		left: 1rem;
	}
	.next {
		right: 1rem;
	}

	.dots {
		position: absolute;
		bottom: 1rem;
		left: 0;
		right: 0;
		display: flex;
		justify-content: center;
		gap: 0.5rem;
		z-index: 2;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.5);
		border: none;
		padding: 0;
		cursor: pointer;
		transition: background 0.2s;
	}

	.dot.active {
		background: white;
		transform: scale(1.2);
	}

	.placeholder {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #999;
	}

	/* Info Styles */
	.info-section {
		padding: 2rem;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.header {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.badges {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.badge {
		font-size: 0.7rem;
		font-weight: 600;
		padding: 2px 8px;
		border-radius: 4px;
		text-transform: uppercase;
		background: #eee;
		color: #666;
	}

	.badge.retreat {
		background: #1a1a1a;
		color: white;
	}

	.badge.group {
		background: #e0e7ff;
		color: #3730a3;
	}

	h2 {
		margin: 0;
		font-size: 1.5rem;
		line-height: 1.2;
	}

	.location {
		margin: 0;
		color: #666;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
		gap: 1rem;
		padding-bottom: 1.5rem;
		border-bottom: 1px solid #eee;
	}

	.stat-item {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.stat-label {
		font-size: 0.75rem;
		color: #888;
		text-transform: uppercase;
	}

	.stat-value {
		font-weight: 600;
		color: #333;
	}

	.request-btn {
		width: 100%;
		padding: 1rem;
		background: #1a1a1a;
		color: white;
		border: none;
		border-radius: 8px;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.2s;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.request-btn:hover {
		background: #333;
	}

	.notes-section {
		padding-top: 1rem;
		border-top: 1px solid #eee;
	}

	.notes-section p {
		margin: 0;
		font-size: 0.8rem;
		line-height: 1.4;
		color: #999;
	}

	.retreat-section {
		padding-top: 1rem;
		border-top: 1px solid #eee;
	}

	.retreat-section h3 {
		font-size: 0.9rem;
		text-transform: uppercase;
		color: #888;
		margin: 0 0 0.75rem 0;
	}

	.retreat-text {
		margin: 0;
		font-size: 0.95rem;
		line-height: 1.6;
		color: #444;
	}

	.detail-row {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.5rem;
		gap: 1rem;
	}

	.detail-label {
		font-weight: 600;
		color: #666;
		font-size: 0.9rem;
	}

	.detail-value {
		color: #333;
		font-size: 0.9rem;
		text-align: right;
	}

	.layout-grid-retreat {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
	}

	.layout-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 1rem;
		background: #f8f8f8;
		border-radius: 8px;
	}

	.layout-value {
		font-size: 1.5rem;
		font-weight: 700;
		color: #1a1a1a;
	}

	.layout-label {
		font-size: 0.75rem;
		color: #666;
		text-transform: uppercase;
		margin-top: 0.25rem;
	}

	/* Mobile Styles */
	@media (max-width: 768px) {
		.modal-backdrop {
			padding: 0;
			align-items: flex-end; /* Slide up from bottom feel, or just cover */
		}

		.modal-content {
			width: 100%;
			height: 100%;
			max-width: none;
			max-height: none;
			border-radius: 0;
			display: flex;
			flex-direction: column;
		}

		.layout-grid {
			grid-template-columns: 1fr;
			grid-template-rows: 40vh 1fr; /* Image takes top 40%, info takes rest */
			height: 100%;
		}

		.gallery-section {
			min-height: 0; /* Allow it to shrink to grid row size */
		}

		.info-section {
			padding: 1.5rem;
		}

		.nav-btn {
			display: none; /* Hide arrows on mobile, rely on swipe */
		}
	}
</style>
