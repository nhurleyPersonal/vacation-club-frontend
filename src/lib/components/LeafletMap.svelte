<script lang="ts">
	import L from 'leaflet';
	import 'leaflet/dist/leaflet.css';

	let mapContainer: HTMLDivElement;
	let map: L.Map | undefined;

	$effect(() => {
		if (mapContainer && !map) {
			map = L.map(mapContainer, {
				zoomControl: false,
				minZoom: 2,
				maxZoom: 13,
				maxBounds: [
					[-90, -Infinity],
					[90, Infinity]
				],
				worldCopyJump: true,
				dragging: true,
				scrollWheelZoom: true,
				doubleClickZoom: false
			}).setView([20, 0], 2);

			L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
				maxZoom: 19,
				attribution: '© OpenStreetMap contributors',
				noWrap: false
			}).addTo(map);
		}

		return () => {
			if (map) {
				map.remove();
				map = undefined;
			}
		};
	});
</script>

<div bind:this={mapContainer} class="map-container"></div>

<style>
	.map-container {
		height: 100%;
		width: 100%;
		min-height: 500px;
		z-index: 1;
	}
</style>
