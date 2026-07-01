<script lang="ts">
	import L from 'leaflet';
	import 'leaflet/dist/leaflet.css';
	import { mapBounds, displayStays, selectedStay } from '$lib/stores/stayStore';
	import { mount, unmount } from 'svelte';
	import MapMarker from './MapMarker.svelte';

	let mapContainer: HTMLDivElement;
	let map: L.Map | undefined;
	let markerLayer: L.LayerGroup | undefined;

	let mountedComponents: any[] = [];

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
				zoomSnap: 0,
				wheelPxPerZoomLevel: 5
			}).setView([20, 0], 2);

			L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
				maxZoom: 19,
				attribution: '© OpenStreetMap contributors'
			}).addTo(map);

			markerLayer = L.layerGroup().addTo(map);

			const updateBounds = () => {
				if (map) {
					mapBounds.set(map.getBounds());
				}
			};

			map.on('moveend', updateBounds);
			map.on('zoomend', updateBounds);

			updateBounds();
		}

		return () => {
			if (map) {
				map.remove();
				map = undefined;
			}
		};
	});

	$effect(() => {
		if (map && markerLayer) {
			markerLayer.clearLayers();
			mountedComponents.forEach((comp) => unmount(comp));
			mountedComponents = [];

			$displayStays.forEach(({ stay, count }) => {
				if (stay.xCoordinate && stay.yCoordinate) {
					const iconContainer = document.createElement('div');

					const icon = L.divIcon({
						html: iconContainer,
						className: '',
						iconSize: [40, 24],
						iconAnchor: [20, 12]
					});

					L.marker([stay.xCoordinate, stay.yCoordinate], { icon }).addTo(markerLayer!);

					const getIconType = () => {
						if (stay.retreat) return 'retreat';
						if (stay.style?.toLowerCase().includes('hotel')) return 'hotel';
						return 'house';
					};

					const component = mount(MapMarker, {
						target: iconContainer,
						props: {
							type: getIconType(),
							count: count,
							onClick: () => {
								selectedStay.set(stay);
							}
						}
					});

					mountedComponents.push(component);
				}
			});
		}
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
