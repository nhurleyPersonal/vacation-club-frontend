import { env } from "$env/dynamic/private";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ fetch }) => {
	const baseUrl = env.CMS_URL;
	const apiKey = env.STRAPI_API_KEY;
	const pageSize = 100;

	const stream = new ReadableStream({
		async start(controller) {
			let page = 1;
			const encoder = new TextEncoder();

			try {
				while (true) {
					const url = `${baseUrl}/stays?populate=*&pagination[page]=${page}&pagination[pageSize]=${pageSize}`;

					const response = await fetch(url, {
						headers: { Authorization: `Bearer ${apiKey}` },
					});

					if (!response.ok) break;

					const data = await response.json();
					const staysData = data.data;

					if (!staysData || staysData.length === 0) break;

					const chunk = staysData.map((item: any) => ({
						id: item.id,
						name: item.Name,
						country: item.country?.Name || "",
						city: item.City,
						state: item.State,
						style: item.Style,
						availability: item.Availability,
						groupType: item.GroupType,
						normalPrice: item.NormalPrice,
						memberPrice: item.MemberPrice,
						handle: item.Handle,
						roomCount: item.RoomCount,
						maxGuests: item.MaxGuests,
						xCoordinate: item.xcoord,
						yCoordinate: item.ycoord,
						slug: item.slug,
						images: item.Photos?.map((img: any) => img.url) || [],
						retreat: !!item.retreat,
						notes: item.notes || "",
						// Retreat-specific fields
						inclusions: item.Inclusions || undefined,
						addOnsForPurchase: item.AddOnsForPurchase || undefined,
						stayDuration: item.StayDuration || undefined,
						availableDateFrames: item.AvailableDateFrames || undefined,
						bedrooms: item.Bedrooms || undefined,
						beds: item.Beds || undefined,
						bathrooms: item.Bathrooms || undefined,
						fees: item.Fees || undefined,
					}));

					controller.enqueue(encoder.encode(JSON.stringify(chunk) + "\n"));

					if (staysData.length < pageSize) break;
					page++;
				}
			} catch (err) {
				console.error("Streaming error:", err);
			} finally {
				controller.close();
			}
		},
	});

	return new Response(stream, {
		headers: {
			"Content-Type": "application/x-ndjson",
			"Cache-Control": "no-cache",
		},
	});
};
