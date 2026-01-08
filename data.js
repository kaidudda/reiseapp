/**
 * Database for Airports and Mock Trips
 */

// Major Airports in DACH + Neighbors
export const airports = [
    { code: 'FRA', city: 'Frankfurt', name: 'Frankfurt am Main', country: 'DE' },
    { code: 'MUC', city: 'München', name: 'München Franz Josef Strauß', country: 'DE' },
    { code: 'BER', city: 'Berlin', name: 'Berlin Brandenburg', country: 'DE' },
    { code: 'DUS', city: 'Düsseldorf', name: 'Düsseldorf International', country: 'DE' },
    { code: 'HAM', city: 'Hamburg', name: 'Hamburg Airport', country: 'DE' },
    { code: 'STR', city: 'Stuttgart', name: 'Stuttgart Airport', country: 'DE' },
    { code: 'CGN', city: 'Köln/Bonn', name: 'Köln Bonn Airport', country: 'DE' },
    { code: 'HAJ', city: 'Hannover', name: 'Hannover Airport', country: 'DE' },
    { code: 'NUE', city: 'Nürnberg', name: 'Albrecht Dürer', country: 'DE' },
    { code: 'BRE', city: 'Bremen', name: 'Bremen Airport', country: 'DE' },
    { code: 'LEJ', city: 'Leipzig', name: 'Leipzig/Halle', country: 'DE' },
    { code: 'DRS', city: 'Dresden', name: 'Dresden International', country: 'DE' },
    { code: 'DTM', city: 'Dortmund', name: 'Dortmund Airport', country: 'DE' },
    { code: 'VIE', city: 'Wien', name: 'Wien Schwechat', country: 'AT' },
    { code: 'SZG', city: 'Salzburg', name: 'Salzburg W.A. Mozart', country: 'AT' },
    { code: 'INN', city: 'Innsbruck', name: 'Innsbruck Kranebitten', country: 'AT' },
    { code: 'ZRH', city: 'Zürich', name: 'Zürich Kloten', country: 'CH' },
    { code: 'GVA', city: 'Genf', name: 'Genève Aéroport', country: 'CH' },
    { code: 'BSL', city: 'Basel', name: 'EuroAirport Basel-Mulhouse', country: 'CH/FR' },
    { code: 'AMS', city: 'Amsterdam', name: 'Schiphol', country: 'NL' },
    { code: 'PRG', city: 'Prag', name: 'Václav Havel', country: 'CZ' },
    { code: 'BRU', city: 'Brüssel', name: 'Brussels Airport', country: 'BE' },
    { code: 'LUX', city: 'Luxemburg', name: 'Luxembourg Airport', country: 'LU' }
];

// Smart Mock Database
export const mockSystem = {
    trips: [
        {
            id: 'bali',
            tags: ['beach', 'jungle', 'asia', 'wellness', 'culture'],
            data: {
                destination: "Bali, Indonesien",
                summary: "Eine magische Kombination aus spiritueller Erholung in Ubud und luxuriöser Entspannung in Nusa Dua.",
                matchScore: 98,
                image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                flights: [
                    { type: "Hinflug", route: "FRA -> DPS", airline: "Qatar Airways", duration: "16h 20m", price: "850€" },
                    { type: "Rückflug", route: "DPS -> FRA", airline: "Qatar Airways", duration: "17h 10m", price: "" }
                ],
                hotels: [
                    { name: "The Kayon Jungle Resort", location: "Ubud", nights: 5, rating: 5, image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" },
                    { name: "Mulia Resort", location: "Nusa Dua", nights: 5, rating: 5, image: "https://images.unsplash.com/photo-1540541338287-41700207dee6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" }
                ],
                itinerary: [
                    { day: 1, title: "Ankunft im Paradies", desc: "Privater Transfer zum Dschungel-Resort. Willkommens-Massage & akklimatisieren." },
                    { day: 2, title: "Spirituelles Ubud", desc: "Besuch des Monkey Forest und private Yoga-Session am Morgen." },
                    { day: 3, title: "Reisterrassen & Kultur", desc: "Tegalalang Reisfelder Tour und Besuch des Tirta Empul Tempels." },
                    { day: 4, title: "Wellness & Spa", desc: "Ein ganzer Tag Entspannung im berühmten Spa des Resorts." },
                    { day: 5, title: "Transfer zur Küste", desc: "Fahrt nach Nusa Dua mit Stopp am Tegenungan Wasserfall." },
                    { day: 6, title: "Strand & Meer", desc: "Entspannung am privaten Sandstrand." }
                ]
            }
        },
        {
            id: 'zermatt',
            tags: ['mountains', 'europe', 'sports', 'winter', 'luxury'],
            data: {
                destination: "Zermatt, Schweiz",
                summary: "Exklusiver Alpin-Luxus am Fuße des Matterhorns. Perfekt für Skifahrer, Wanderer und Genießer.",
                matchScore: 96,
                image: "https://images.unsplash.com/photo-1535914254981-b5012eebbd15?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                flights: [
                    { type: "Anreise", route: "Heimatort -> Zermatt", airline: "Bahn / Eigenanreise", duration: "Var", price: "120€" }
                ],
                hotels: [
                    { name: "The Omnia", location: "Zermatt", nights: 7, rating: 5, image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" }
                ],
                itinerary: [
                    { day: 1, title: "Ankunft in den Alpen", desc: "Check-in im The Omnia mit direktem Blick aufs Matterhorn." },
                    { day: 2, title: "Matterhorn Glacier Paradise", desc: "Fahrt zur höchsten Bergstation Europas. Atemberaubende Aussichten." },
                    { day: 3, title: "Gornergrat Bahn", desc: "Fahrt mit der historischen Zahnradbahn zum Gornergrat." },
                    { day: 4, title: "Wellness & Fondue", desc: "Entspannung im Spa gefolgt von einem traditionellen Schweizer Käsefondue." },
                    { day: 5, title: "Wanderung 5-Seen-Weg", desc: "Die Spiegelung des Matterhorns in drei verschiedenen Bergseen bewundern." },
                    { day: 6, title: "Dorfbummel & Shopping", desc: "Bummel durch das autofreie Zermatt und Souvenir-Shopping." }
                ]
            }
        },
        {
            id: 'tokyo',
            tags: ['city', 'asia', 'culture', 'food', 'action'],
            data: {
                destination: "Tokio, Japan",
                summary: "Ein Rausch der Sinne: Neonlichter in Shinjuku, Tradition in Asakusa und Weltklasse-Sushi.",
                matchScore: 99,
                image: "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                flights: [
                    { type: "Hinflug", route: "FRA -> HND", airline: "ANA", duration: "13h 40m", price: "1100€" },
                    { type: "Rückflug", route: "HND -> FRA", airline: "ANA", duration: "14h 10m", price: "" }
                ],
                hotels: [
                    { name: "Park Hyatt Tokyo", location: "Shinjuku", nights: 6, rating: 5, image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" }
                ],
                itinerary: [
                    { day: 1, title: "Lost in Translation", desc: "Ankunft und Drink in der New York Bar mit Blick über die Stadt." },
                    { day: 2, title: "Shibuya Crossing", desc: "Das berühmte Gewusel erleben und Hachiko besuchen." },
                    { day: 3, title: "TeamLab Borderless", desc: "Eintauchen in die digitale Kunstwelt von TeamLab." },
                    { day: 4, title: "Tsukiji Outer Market", desc: "Das frischeste Sushi der Welt zum Frühstück probieren." },
                    { day: 5, title: "Senso-ji Tempel", desc: "Traditionelles Japan in Asakusa erleben." },
                    { day: 6, title: "Akihabara Electric Town", desc: "Gaming, Anime und Gadgets im Mekka der Otakus." }
                ]
            }
        },
        {
            id: 'costarica',
            tags: ['jungle', 'beach', 'namerica', 'nature', 'adventure', 'action'],
            data: {
                destination: "Costa Rica",
                summary: "Pura Vida! Dschungel-Abenteuer, Vulkane und Traumstrände in einem Trip.",
                matchScore: 97,
                image: "https://images.unsplash.com/photo-1518182170546-0766ce6fec9d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                flights: [
                    { type: "Hinflug", route: "FRA -> SJO", airline: "Lufthansa", duration: "11h 50m", price: "950€" },
                    { type: "Rückflug", route: "SJO -> FRA", airline: "Lufthansa", duration: "11h 10m", price: "" }
                ],
                hotels: [
                    { name: "Nayara Springs", location: "Arenal", nights: 4, rating: 5, image: "https://images.unsplash.com/photo-1585672840545-c41938b0c268?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" },
                    { name: "Hotel Aguas Claras", location: "Puerto Viejo", nights: 4, rating: 5, image: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" }
                ],
                itinerary: [
                    { day: 1, title: "Ankunft im Dschungel", desc: "Transfer zum Arenal Vulkan. Entspannen in heißen Quellen." },
                    { day: 2, title: "Ziplining & Action", desc: "Hoch über den Baumwipfeln durch den Nebelwald sausen." },
                    { day: 3, title: "Vulkan-Wanderung", desc: "Wanderung zu den erkalteten Lavafeldern des Arenal." },
                    { day: 4, title: "Transfer zur Karibik", desc: "Fahrt an die Küste nach Puerto Viejo." },
                    { day: 5, title: "Surf & Chill", desc: "Surfstunde nehmen oder einfach am Strand abhängen." },
                    { day: 6, title: "Sloth Sanctuary", desc: "Besuch im Faultier-Reservat. Cuteness Overload!" }
                ]
            }
        },
        {
            id: 'capetown',
            tags: ['africa', 'city', 'beach', 'nature', 'food', 'wine'],
            data: {
                destination: "Kapstadt, Südafrika",
                summary: "Tafelberg, Pinguine und Weltklasse-Wein. Die schönste Stadt der Welt wartet.",
                matchScore: 95,
                image: "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                flights: [
                    { type: "Hinflug", route: "FRA -> CPT", airline: "Lufthansa", duration: "11h 30m", price: "890€" },
                    { type: "Rückflug", route: "CPT -> FRA", airline: "Lufthansa", duration: "11h 45m", price: "" }
                ],
                hotels: [
                    { name: "The Silo Hotel", location: "V&A Waterfront", nights: 5, rating: 5, image: "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" }
                ],
                itinerary: [
                    { day: 1, title: "Hallo Mother City", desc: "Ankunft und Sundowner an der Waterfront." },
                    { day: 2, title: "Tafelberg", desc: "Mit der Seilbahn rauf für den besten Blick Afrikas." },
                    { day: 3, title: "Kap der Guten Hoffnung", desc: "Roadtrip zum Kap und Besuch der Pinguine am Boulders Beach." },
                    { day: 4, title: "Wine Tasting", desc: "Ausflug nach Stellenbosch für Weinprobe auf Top-Weingütern." },
                    { day: 5, title: "Robben Island", desc: "Bewegende Geschichte im ehemaligen Gefängnis von Nelson Mandela." },
                    { day: 6, title: "Lions Head Hike", desc: "Sonnenaufgangswanderung auf den Lion's Head." }
                ]
            }
        }
    ],

    match: (prefs) => {
        // Simple scoring based on tags
        let bestTrip = mockSystem.trips[0];
        let maxScore = -1;

        mockSystem.trips.forEach(trip => {
            let score = 0;

            // Dest Type Match (+5)
            if (trip.tags.includes(prefs.destinationType)) score += 5;

            // Region Match (+3)
            // prefs.region is array ['europe', 'asia']
            if (prefs.region && prefs.region.some(r => trip.tags.includes(r))) score += 3;

            // Interests (+1 each)
            if (prefs.interests) {
                prefs.interests.forEach(int => {
                    if (trip.tags.includes(int)) score += 1;
                });
            }

            // Location Input fuzzy match (+10!)
            if (prefs.locationInput) {
                const locLower = prefs.locationInput.toLowerCase();
                if (trip.data.destination.toLowerCase().includes(locLower)) score += 10;
            }

            if (score > maxScore) {
                maxScore = score;
                bestTrip = trip;
            }
        });

        console.log(`Matched Trip: ${bestTrip.id} with Score ${maxScore}`);

        // --- DYNAMIC DURATION ADJUSTMENT ---
        // Clone the data to avoid modifying the original DB
        const result = JSON.parse(JSON.stringify(bestTrip.data));

        const totalDuration = parseInt(prefs.duration) || 14;
        const hotelCount = result.hotels.length;

        if (hotelCount > 0) {
            result.hotels.forEach(h => {
                h.nights = totalDuration; // Each hotel is a full stay option
            });
        }

        return result;
    }
};
