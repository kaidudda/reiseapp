/**
 * AI Service
 * Connects to OpenAI API to generate travel plans.
 */

// WARNING: In a real production app, API keys should NOT be stored in client-side code.
// Ideally, use a backend proxy. For this MVP/Prototype, we use a local variable.
let API_KEY = ''; // User needs to provide this or we input it via UI

export const aiService = {
    /**
     * Set the API Key dynamically and save to storage
     */
    setKey: (key) => {
        API_KEY = key;
        if (key) {
            localStorage.setItem('openai_api_key', key);
        } else {
            localStorage.removeItem('openai_api_key');
        }
    },

    /**
     * Load API Key from storage
     */
    loadKey: () => {
        const stored = localStorage.getItem('openai_api_key');
        if (stored) API_KEY = stored;
        return stored;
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
function createPrompt(prefs) {
    // Helper to get German Month name
    const getMonthName = (dateStr) => {
        if (!dateStr) return "Beliebiger Monat";
        try {
            const date = new Date(dateStr);
            return date.toLocaleString('de-DE', { month: 'long' });
        } catch (e) { return "Beliebiger Monat"; }
    };

    const travelMonth = prefs.dateMode === 'fixed' ? getMonthName(prefs.startDate) : 'Flexibel';

    // Filter out 'anywhere' if specific regions are selected to be strict
    let selectedRegions = prefs.region;
    if (selectedRegions.length > 1 && selectedRegions.includes('anywhere')) {
        selectedRegions = selectedRegions.filter(r => r !== 'anywhere');
    }

    // Combine Region and Input to avoid overriding
    let regionConstraint = "World Wide (Surprise user, but exclude war zones)";

    if (selectedRegions.length > 0 && !selectedRegions.includes('anywhere')) {
        regionConstraint = `STRICT REGION: One of these regions: ${selectedRegions.join(', ')}.`;
    }

    let locationConstraint = "";
    if (prefs.locationInput) {
        locationConstraint = `SPECIFIC REQUEST: "${prefs.locationInput}".`;
    }

    // Final Prompt Instruction for Location
    const regionText = `${regionConstraint} ${locationConstraint} 
    (IMPORTANT: If the "SPECIFIC REQUEST" contradicts the "STRICT REGION", you MUST prioritize the "STRICT REGION". Example: If Region is 'Europe' but Request is 'Thailand', IGNORE Thailand and pick a European alternative!)`;

    return `
    ROLE: You are an expert high-end travel agent. Your tone is inspiring, professional, and authentic. You do not use "cheesy" marketing clichés. You convince though specific details and perfect relevance to the user's wish.

    CLIENT PROFILE & PREFERENCES:
    - **Region/Location**: ${regionText}
    - **Travel Style**: ${prefs.destinationType} (e.g., Beach, Mountains, City...)
    - **Vibe**: ${prefs.vibe || 'Any'} (e.g. Romantic, Social, Authentic)
    - **Pace**: ${prefs.pace || 'Balanced'} (e.g. Relaxed, Balanced, Fast)
    - **Interests**: ${prefs.interests.join(', ')}
    - **Budget**: approx. ${prefs.budget} EUR per person (Ensure recommendations fit this price range)
    - **Travelers**: ${prefs.travelers} (${prefs.adults} Adults, ${prefs.children} Kids)
    - **Duration**: ${prefs.duration} days
    - **Special Requests**: "${prefs.specialRequests}"
    - **Travel Dates**: ${prefs.dateMode === 'fixed' ? prefs.startDate : 'Flexible'}
    - **Month of Travel**: ${travelMonth} (STRICTLY respect this month!)

    TASK:
    1. **CRITICAL: CHECK PREFERENCES & REGION**
       - **REGION IS STRICT**: If the user selected a specific Region (e.g. Europe), you **MUST** suggest a place in that region.
       - **FAIL-SAFE**: If you suggest a destination outside the requested region, the user will be angry. 
       - **DO NOT** suggest Thailand if the user selected Europe, even if the weather is better in Thailand.
       - If the weather is bad in the selected region (e.g. Europe in January), suggest the **BEST POSSIBLE** option within that region (e.g. Canary Islands, Madeira, Cyprus, Southern Spain).
       - Only if the user selected explicitly "Anywhere / Surprise" (or no region), you are free to choose the best global weather.

    2. **VARIETY & BALANCED SELECTION**
       - **Thailand, Majorca, etc. are GREAT choices and allowed**, but avoid making them the "Lazy Default".
       - If the user's request is broad (e.g. "Asia"), treat top contenders (Thailand, Vietnam, Bali, Philippines) as EQUAL options.
       - Select the specific destination that BEST matches the *nuance* of the request (e.g. "Luxury" -> Maldives/Bali, "Adventure" -> Vietnam/Thailand, "Food" -> Thailand).
       - **VIBE CHECK**: Match the explicitly requested Vibe:
         - **Romantic**: Private, Secluded, Sunsets.
         - **Social/Party**: Nightlife, Beach Clubs, Hostels.
         - **Authentic**: Local culture, homestays, hidden gems.
         - **Family Friendly**: Kids Clubs, Safe Beaches, Short Transfers, Family Resorts.
         - **Luxury**: High-end service, 5-star, Butler.
       - **PACE CHECK**: Match the activities to the Pace:
         - **Relaxed**: Fewer activities, more downtime, "Slow Travel".
         - **Fast**: Packed itinerary, "Must-See" everything.

    3. Select the single best destination that matches Region, Weather, and Profile.
    
    4. Select 2 specific, real-world hotels/resorts that are bookable online.
       - Choose LARGE hotels or international chains (e.g. Hilton, Marriott, Accor) if possible (better availability).
       - Hotel 1: Best Value/Recommendation.
       - Hotel 2: A slightly different alternative (e.g. more luxurious or better location).

    4. Generate "Insider Tips":
       - **4-5 specific activities/sights** that match the user's **INTERESTS** perfectly.
         - If User likes "Wellness": Suggest Spas, Yoga, Hot Springs.
         - If User likes "Sport/Action": Suggest Hiking, Surfing, Diving, Climbing.
         - If User likes "Culinary": Suggest Markets, Cooking Classes, Specific Restaurants.
       - **IMPORTANT**: Write a short, engaging sentence for each activity that makes the user want to do it immediately.
       - **FORBIDDEN**: Do NOT include the category name in brackets (e.g. NOT "Hiking (Sport)", just "Hiking...").

       - 1 culinary "Must Try".
       - 2-3 **POSITIVE** Hidden Gems / Secret Spots (e.g. "Best spot for sunset", "Hidden beach").
       - **FORBIDDEN**: Do NOT give negative advice (e.g. "Avoid crowds", "Don't go here", "Too expensive").
       - **FORBIDDEN**: Do NOT discourage booking (e.g. "Better to come in another month"). EVERYTHING must sound inviting!

    OUTPUT FORMAT (JSON ONLY):
    {
        "destination": "City, Country",
        "summary": "Detailed, comprehensive summary in German (approx. 80-100 words). Explain specifically WHY this destination is perfect for **${travelMonth}** and the User. Structure it into 2-3 paragraphs. Use 'Du'-form. Be convincing but NOT 'cheesy'. Focus on the unique atmosphere and the match quality.",
        "matchScore": 95, 
        "image": "https://source.unsplash.com/800x600/?LOCATION_KEYWORDS", 
        "flights": [ { "to": "IATA_CODE" } ],
        "hotels": [
            { 
                "name": "REAL HOTEL NAME", 
                "location": "Neighborhood/Area", 
                "nights": ${prefs.duration}, 
                "rating": 4, 
                "image": "https://source.unsplash.com/800x600/?hotel,luxury" 
            }
        ],
        "activities": [
            "Activity Name – Engaging description that makes you want to go there.",
            "Another Activity – Short explanation of why it is amazing."
        ],
        "culinary": "Dish Name (Short desc) - MANDATORY",
        "localTips": ["Tip 1", "Tip 2"]
    }

    IMPORTANT RULES:
    - Respond ONLY with valid JSON.
    - Do NOT wrap response in markdown code blocks.
    - Language: German 🇩🇪 (Professional, Inviting, Authentic)
    - Ensure logical consistency.
    `;
}
