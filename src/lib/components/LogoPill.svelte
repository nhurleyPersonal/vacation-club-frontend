<script lang="ts">
	import { retreatsOnly } from '$lib/stores/stayStore';

	let activeState = $state<'stays' | 'retreats'>('stays');

	function toggle() {
		activeState = activeState === 'stays' ? 'retreats' : 'stays';
		if (activeState === 'stays') {
			retreatsOnly.set(false);
		} else {
			retreatsOnly.set(true);
		}
	}
</script>

<div class="pill-container">
	<div class="logo-wrapper">
		<img src="/logodark.PNG" alt="Logo" class="logo" />
	</div>

	<button class="slider-track" onclick={toggle} aria-label="Toggle between Stays and Retreats">
		<div class="slider-thumb {activeState}"></div>

		<span class="label {activeState === 'stays' ? 'active' : ''}">Stays</span>
		<span class="label {activeState === 'retreats' ? 'active' : ''}">Retreats</span>
	</button>
</div>

<style>
	.pill-container {
		display: flex;
		align-items: center;
		gap: 1rem;
		background-color: black;
		padding: 0.25rem 0.5rem;
		border-radius: 9999px;
		width: fit-content;
		box-shadow:
			0 4px 6px -1px rgba(0, 0, 0, 0.1),
			0 2px 4px -1px rgba(0, 0, 0, 0.06);
		transition: all 0.3s ease;
	}

	.logo-wrapper {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.logo {
		width: 48px;
		height: 48px;
		object-fit: contain;
		border-radius: 50%;
	}

	.slider-track {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 140px;
		height: 36px;
		background-color: #333;
		border-radius: 9999px;
		border: none;
		cursor: pointer;
		padding: 3px;
		overflow: hidden;
		transition: background-color 0.3s ease;
	}

	.slider-thumb {
		position: absolute;
		top: 3px;
		bottom: 3px;
		left: 3px;
		width: calc(50% - 3px);
		background-color: white;
		border-radius: 9999px;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		z-index: 1;
	}

	.slider-thumb.retreats {
		transform: translateX(100%);
		background: linear-gradient(135deg, #ff0080, #7928ca);
	}

	.label {
		flex: 1;
		text-align: center;
		font-weight: 600;
		font-size: 0.8rem;
		z-index: 2;
		transition: color 0.3s ease;
		color: #888;
	}

	.label.active {
		color: black;
	}

	.slider-thumb.retreats ~ .label.active {
		color: white;
	}

	/* Mobile Styles */
	@media (max-width: 768px) {
		.pill-container {
			width: 100%;
			border-radius: 0;
			justify-content: space-between;
			padding: 0.5rem 1rem;
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			z-index: 2000; /* Ensure it stays on top */
		}

		.logo {
			width: 40px;
			height: 40px;
		}
	}
</style>
