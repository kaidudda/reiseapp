/**
 * Affiliate Link Generator
 * Handles creation of deep links for Booking.com, Skyscanner, etc.
 */

const PARTNER_IDS = {
    booking: 'YOUR_BOOKING_ID', // Replace with real AID
    skyscanner: 'YOUR_SKYSCANNER_ID' // Replace with real ID
};

export const affiliate = {
    /**
     * Generate Booking.com search link
     * @param {string} hotelName 
     * @param {string} city 
     * @param {object} dates {start, end} (optional)
     */
    getHotelLink: (hotelName, city, dates, guests) => {
        const query = encodeURIComponent(`${hotelName} ${city}`);
        const aid = PARTNER_IDS.booking !== 'YOUR_BOOKING_ID' ? `&aid=${PARTNER_IDS.booking}` : '';

        // Base query
        let url = `https://www.booking.com/searchresults.html?ss=${query}${aid}`;

        // Add dates if available (Format: YYYY-MM-DD)
        if (dates && dates.start && dates.end) {
            url += `&checkin=${dates.start}&checkout=${dates.end}`;
        }

        // Add Guests
        if (guests) {
            if (guests.adults) url += `&group_adults=${guests.adults}`;
            if (guests.children) url += `&group_children=${guests.children}`;
            if (guests.rooms) url += `&no_rooms=${guests.rooms}`;
        }

        return url;
    },

    /**
     * Generate Skyscanner flight search link
     * @param {string} originCode (IATA)
     * @param {string} destCode (IATA)
     * @param {string} date (YYYY-MM-DD)
     */
    getFlightLink: (originCode, destCode, date) => {
        // Skyscanner format often redirects or uses specific params.
        // Simple search URL fallback:
        // https://www.skyscanner.de/transport/fluege/{orig}/{dest}/{date}

        const origin = originCode || 'FRA'; // Default fallback
        const dest = destCode || 'everywhere';
        const d = date ? date.slice(2).replace(/-/g, '') : ''; // YYMMDD format often used or just leave logic simple

        // Modern Skyscanner deep link Pattern is complex without API. 
        // We use the functional web-search pattern which is robust:
        return `https://www.skyscanner.de/transport/fluege/${origin}/${dest}/${date || ''}`;
    },

    /**
     * Generate Generic "Package" Search (e.g. Expedia)
     */
    getPackageLink: (destination) => {
        return `https://www.expedia.de/Hotel-Search?destination=${encodeURIComponent(destination)}`;
    },

    /**
     * Generate Car Rental Search (e.g. Check24 or Sixt)
     */
    getCarRentalLink: (destination) => {
        return `https://mietwagen.check24.de/suche?loc=${encodeURIComponent(destination)}`;
    }
};
