import { writable, derived, get } from "svelte/store";
import type { Stay } from "$lib/types/stay";
import L from "leaflet";

export const allStays = writable<Stay[]>([]);
export const mapBounds = writable<L.LatLngBounds | null>(null);
export const retreatsOnly = writable<boolean>(false);
export const selectedStay = writable<Stay | null>(null);
export const searchQuery = writable<string>("");

export const filters = writable({
	countries: [] as string[],
	styles: [] as string[],
	maxPrice: 100000,
	minGuests: 1,
});

const MAX_DISPLAY_COUNT = 100;
const MIN_VIEWPORT_DISPLAY = 3000;

export const allStaysFiltered = derived(
	[allStays, retreatsOnly, mapBounds, filters, searchQuery],
	([$allStays, $retreatsOnly, $mapBounds, $filters, $searchQuery]) => {
		return $allStays.filter((stay) => {
			if ($retreatsOnly ? !stay.retreat : stay.retreat) return false;

			if ($searchQuery) {
				const query = $searchQuery.toLowerCase().trim();
				const content = `${stay.name} ${stay.country} ${stay.city} ${stay.state || ""
					} ${stay.style} ${stay.memberPrice} ${stay.normalPrice} ${stay.notes || ""
					}`.toLowerCase();
				if (!content.includes(query)) return false;
			}

			if ($mapBounds) {
				if (!stay.xCoordinate || !stay.yCoordinate) return false;
				try {
					const latLng = L.latLng(stay.xCoordinate, stay.yCoordinate);
					if (!$mapBounds.contains(latLng)) return false;
				} catch (e) {
					return false;
				}
			}

			if (
				$filters.countries.length > 0 &&
				!$filters.countries.includes(stay.country)
			)
				return false;
			if ($filters.styles.length > 0 && !$filters.styles.includes(stay.style))
				return false;

			const price = stay.memberPrice || stay.normalPrice || 0;
			if (price > $filters.maxPrice) return false;

			if ((stay.maxGuests || 0) < $filters.minGuests) return false;

			return true;
		});
	},
);

function getDistanceFromLatLonInKm(
	lat1: number,
	lon1: number,
	lat2: number,
	lon2: number,
) {
	const R = 6371; // Radius of the earth in km
	const dLat = deg2rad(lat2 - lat1);
	const dLon = deg2rad(lon2 - lon1);
	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(deg2rad(lat1)) *
		Math.cos(deg2rad(lat2)) *
		Math.sin(dLon / 2) *
		Math.sin(dLon / 2);
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return R * c;
}

function deg2rad(deg: number) {
	return deg * (Math.PI / 180);
}

export const displayStays = derived(
	[allStaysFiltered, mapBounds],
	([$allStaysFiltered, $mapBounds]) => {
		if (!$mapBounds) return [];

		const northEast = $mapBounds.getNorthEast();
		const southWest = $mapBounds.getSouthWest();
		const center = $mapBounds.getCenter();

		const viewportDiagonal = getDistanceFromLatLonInKm(
			northEast.lat,
			northEast.lng,
			southWest.lat,
			southWest.lng,
		);

		const candidates = $allStaysFiltered.filter(
			(stay) =>
				stay.xCoordinate &&
				stay.yCoordinate &&
				$mapBounds.contains(L.latLng(stay.xCoordinate, stay.yCoordinate)),
		);

		const scored = candidates.map((stay) => {
			let score = 100;
			if (stay.images && stay.images.length > 0) score += 50;
			if (stay.memberPrice > 0) score += (1000 / stay.memberPrice) * 20;
			if (stay.maxGuests > 0 && stay.memberPrice > 0) {
				const ppg = stay.memberPrice / stay.maxGuests;
				score += (100 / ppg) * 10;
			}

			// Weight based on distance from center (closer = higher score)
			const distFromCenter = getDistanceFromLatLonInKm(
				stay.xCoordinate,
				stay.yCoordinate,
				center.lat,
				center.lng,
			);

			// Normalize: Add up to 250 points if at center, 0 if at viewport edge
			const maxDist = viewportDiagonal / 2;
			if (distFromCenter < maxDist) {
				score += ((maxDist - distFromCenter) / maxDist) * 250;
			}

			const idHash = (stay.id * 2654435761) % 100;
			score += idHash;
			return { stay, score };
		});

		scored.sort((a, b) => b.score - a.score);

		// If we are zoomed in close enough, stop clustering
		const minDistanceKm =
			viewportDiagonal < MIN_VIEWPORT_DISPLAY ? 0 : viewportDiagonal / 20;

		const selected: { stay: Stay; count: number }[] = [];

		for (const item of scored) {
			let closestIndex = -1;
			let closestDist = Infinity;

			for (let i = 0; i < selected.length; i++) {
				const s = selected[i].stay;
				const dist = getDistanceFromLatLonInKm(
					item.stay.xCoordinate,
					item.stay.yCoordinate,
					s.xCoordinate,
					s.yCoordinate,
				);
				if (dist < closestDist) {
					closestDist = dist;
					closestIndex = i;
				}
			}

			if (closestIndex !== -1 && closestDist < minDistanceKm) {
				selected[closestIndex].count++;
			} else {
				if (selected.length < MAX_DISPLAY_COUNT) {
					selected.push({ stay: item.stay, count: 0 });
				}
			}
		}

		return selected;
	},
);
