/**
 * AI Service
 * Connects to OpenAI API to generate travel plans.
 */

// WARNING: In a real production app, API keys should NOT be stored in client-side code.
// Ideally, use a backend proxy. For this MVP/Prototype, we use a local variable.
let API_KEY = ''; // User needs to provide this or we input it via UI

export const aiService = {
    /**
     * Set the API Key dynamically
     */
    setKey: (key) => {
        API_KEY = key;
    },

    /**
     * Check if AI is available
     */
    isReady: () => {
        return !!API_KEY && API_KEY.startsWith('sk-');
    },

    /**
     * Generate Trip based on preferences
     * @param {object} prefs User preferences from state
     * @returns {Promise<object>} JSON Trip Data
     */
    generateTrip: async (prefs) => {
        if (!aiService.isReady()) {
            throw new Error("No API Key provided");
        }

        const prompt = createPrompt(prefs);

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${API_KEY}`
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini", // Cost effective and fast
                    messages: [
                        { role: "system", content: "You are an expert travel planner. You MUST reply with valid JSON only. No markdown formatting." },
                        { role: "user", content: prompt }
                    ],
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error?.message || 'API Error');
            }

            const data = await response.json();
            const content = data.choices[0].message.content;

            // Parse JSON (handle potential markdown ticks)
            const cleanJson = content.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(cleanJson);

        } catch (error) {
            console.error("AI Generation Failed:", error);
            throw error;
        }
    }
};

/**
 * Helper to build the prompt from preferences
 */
/**
 * Helper to build the prompt from preferences
 */
function createPrompt(prefs) {
    return `
    ROLE: You are an expert high-end travel agent. Your goal is to find the PERFECT match for the client.

    CLIENT PROFILE & PREFERENCES:
    - **Region/Location**: ${prefs.locationInput ? `STRICT: Must be in or near "${prefs.locationInput}"` : (prefs.region.length > 0 ? `STRICT: One of these regions: ${prefs.region.join(', ')}` : 'World Wide (Surprise user)')}
    - **Travel Style**: ${prefs.destinationType} (e.g., Beach, Mountains, City...)
    - **Interests**: ${prefs.interests.join(', ')}
    - **Budget**: approx. ${prefs.budget} EUR per person (Ensure recommendations fit this price range)
    - **Travelers**: ${prefs.travelers} (${prefs.adults} Adults, ${prefs.children} Kids)
    - **Duration**: ${prefs.duration} days
    - **Special Requests**: "${prefs.specialRequests}"
    - **Time**: ${prefs.dateMode === 'fixed' ? prefs.startDate : 'Flexible'}

    TASK:
    1. Select the single best destination that strictly matches the Region and Style.
       - If user says "Europe" + "Mountains", do NOT suggest Thailand. 
       - If user says "Beach" + "Asia", suggest Bali, Phuket, etc.
    2. Select 2 specific, real-world hotels/resorts that are bookable online (Booking.com).
       - Hotel 1: Best Value/Recommendation.
       - Hotel 2: A slightly different alternative (e.g. more luxurious or better location).
    3. Generate a 2-sentence marketing summary in German.

    OUTPUT FORMAT (JSON ONLY):
    {
        "destination": "City, Country", // Format: City, Country (e.g. 'Rome, Italy' or 'Bali, Indonesia')
        "summary": "Inspiring, professional summary in German inviting the user to book.",
        "matchScore": 95, // Integer 80-100 based on fit
        "image": "https://source.unsplash.com/800x600/?LOCATION_KEYWORDS", // Replace LOCATION_KEYWORDS with the destination name + 'landmark'
        "flights": [
             { "to": "IATA_CODE" } // Guess the 3-letter IATA code of the destination airport (e.g. DPS for Bali, FCO for Rome)
        ],
        "hotels": [
            { 
                "name": "REAL HOTEL NAME", 
                "location": "Neighborhood/Area", 
                "nights": ${prefs.duration}, 
                "rating": 4, // Integer 1-5
                "image": "https://source.unsplash.com/800x600/?hotel,luxury" 
            }
        ]
    }

    IMPORTANT RULES:
    - Respond ONLY with valid JSON.
    - Do NOT wrap response in markdown code blocks.
    - Language: German 🇩🇪
    - Ensure logical consistency (e.g. no Skiing in Maldives).
    `;
}
