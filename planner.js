/**
 * AI Travel Planner Logic
 * Handles state, wizard navigation, and result generation.
 */

import { airports, mockSystem } from './data.js';
import { affiliate } from './affiliate.js';
import { aiService } from './ai-service.js';

// Make AI Key setter available globally for the user
window.setApiKey = (key) => {
    aiService.setKey(key);
    console.log("API Key set! future requests will use Real AI. 🧠");
    alert("API Key gespeichert! AI Mode aktiviert.");
};

const state = {
    step: 0,
    preferences: {
        region: [], // 'europe', 'asia', ... (new)
        locationInput: '', // Specific country/city (new)
        specialRequests: '', // (new)
        dateMode: 'flexible', // 'flexible' or 'fixed'
        duration: 14,
        startDate: '',
        endDate: '',
        travelers: 'couple', // solo, couple, family, friends
        adults: 2,
        children: 0,
        rooms: 1,
        departure: [], // Array of objects {code, name}
        budget: 2500, // p.P.
        travelStyle: '',
        budget: 2500, // p.P.
        travelStyle: '',
        interests: [],
        vibe: '', // new
        pace: ''  // new
    },
    isGenerating: false
};

// Database: Major Airports in DACH + Neighbors
// Airports loaded from data.js


let currentTripResult = null; // Store matched trip


// DOM Elements
const views = {
    landing: document.getElementById('view-landing'),
    wizard: document.getElementById('view-wizard'),
    loading: document.getElementById('view-loading'),
    result: document.getElementById('view-result')
};

const wizardContent = document.getElementById('wizard-content');
const nextBtn = document.getElementById('btn-next');
const backBtn = document.getElementById('btn-back');

// Initialization
export function initApp() {
    console.log('App initialized');
    bindEvents();
    showView('landing');

    // Close dropdown on click outside
    document.addEventListener('click', (e) => {
        const dropdown = document.getElementById('airport-list');
        if (dropdown && !e.target.closest('.autocomplete-wrapper')) {
            dropdown.classList.remove('show');
        }
    });
}

function bindEvents() {
    const startBtn = document.getElementById('btn-start-planning');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            state.step = 1;
            updateWizard();
            showView('wizard');
            window.scrollTo(0, 0);
        });
    }

    // Admin Dashboard / Settings Trigger (Static HTML)


    // Load saved key on startup
    aiService.loadKey();

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (validateStep()) {
                state.step++;
                updateWizard();
                window.scrollTo(0, 0);
            }
        });
    }

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (state.step > 1) {
                state.step--;
                updateWizard();
                window.scrollTo(0, 0);
            } else {
                showView('landing');
            }
        });
    }

    const restartBtn = document.getElementById('btn-restart');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            // Reset full state
            state.step = 0;
            state.step = 0;
            state.preferences = { destinationType: '', region: [], locationInput: '', specialRequests: '', dateMode: 'flexible', duration: 14, startDate: '', endDate: '', travelers: 'couple', adults: 2, children: 0, rooms: 1, departure: [], budget: 2500, travelStyle: '', interests: [], vibe: '', pace: '' };
            showView('landing');
        });
    }
}

function showView(viewName) {
    Object.values(views).forEach(el => {
        if (el) el.classList.add('hidden');
        if (el) el.classList.remove('fade-in');
    });
    const target = views[viewName];
    if (target) {
        target.classList.remove('hidden');
        target.classList.add('fade-in');
    }
}

function updateWizard() {
    let html = '';
    nextBtn.textContent = 'Weiter';

    // Now 6 steps total
    const progress = (state.step / 6) * 100;
    document.querySelector('.progress-fill').style.width = `${progress}%`;

    switch (state.step) {
        case 1:
            // STEP 1: Atmosphere
            html = `
        <h3>Wohin zieht es dich?</h3>
        <p class="step-desc">Wähle eine Umgebung für deine Traumreise.</p>
        <div class="options-grid">
          ${renderOptionCard('destinationType', 'beach', '🏖️', 'Strand & Meer', 'Entspannung pur')}
          ${renderOptionCard('destinationType', 'mountains', '⛰️', 'Berge & Natur', 'Wandern und Aussicht')}
          ${renderOptionCard('destinationType', 'city', '🏙️', 'Städtetrip', 'Kultur und Leben')}
          ${renderOptionCard('destinationType', 'jungle', '🌿', 'Exotisch', 'Abenteuer im Grünen')}
        </div>
      `;
            break;

        case 2:
            // STEP 2: Region Preference (NEW)
            html = `
        <h3>Bevorzugte Regionen oder Orte?</h3>
        <p class="step-desc">Wo sollen wir suchen? Wähle Favoriten oder gib ein konkretes Ziel ein.</p>
        
        <label style="display:block; margin-bottom:10px; font-weight:600;">Kontinente (Optional)</label>
        <div class="options-grid" style="grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));">
            ${renderOptionCard('region', 'anywhere', '🎲', 'Überraschung', 'Alles ist möglich!', true)}
            ${renderOptionCard('region', 'europe', '🇪🇺', 'Europa', '', true)}
            ${renderOptionCard('region', 'asia', '🌏', 'Asien', '', true)}
            ${renderOptionCard('region', 'namerica', '🗽', 'Nordamerika', '', true)}
            ${renderOptionCard('region', 'samerica', '💃', 'Südamerika', '', true)}
            ${renderOptionCard('region', 'africa', '🦁', 'Afrika', '', true)}
            ${renderOptionCard('region', 'oceania', '🏝️', 'Ozeanien', '', true)}
        </div>
        
        <div style="height:30px;"></div>

        <label style="display:block; margin-bottom:10px; font-weight:600;">Oder konkretes Land / Stadt:</label>
        <input type="text" class="text-input full-width-input" 
               placeholder="z.B. Italien, Tokio, Kalifornien..." 
               value="${state.preferences.locationInput}"
               oninput="window.setVal('locationInput', this.value)">
      `;
            break;

        case 3:
            // STEP 3: Date + Travelers + Airport
            const flexActive = state.preferences.dateMode === 'flexible' ? 'active' : '';
            const fixedActive = state.preferences.dateMode === 'fixed' ? 'active' : '';

            html = `
        <h3>Rahmenbedingungen</h3>
        <p class="step-desc">Wann, mit wem und von wo?</p>
        
        <!-- --- DATE --- -->
        <h3 style="margin-bottom:15px; color:var(--primary); font-size:1.3rem;">📅 Reisezeitraum</h3>
        <div class="date-tabs">
            <button class="tab-btn ${flexActive}" onclick="window.setMode('flexible')">Flexibel</button>
            <button class="tab-btn ${fixedActive}" onclick="window.setMode('fixed')">Fester Zeitraum</button>
        </div>
        <div class="date-mode-content">
            ${state.preferences.dateMode === 'flexible' ? renderFlexibleView() : renderFixedView()}
        </div>

        <div style="height:30px;"></div>

        <!-- --- TRAVELERS --- -->
        <h3 style="margin-bottom:15px; color:var(--primary); font-size:1.3rem;">👥 Wer reist mit?</h3>
        <div class="options-grid" style="grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));">
            ${renderOptionCard('travelers', 'solo', '👤', 'Alleine', '')}
            ${renderOptionCard('travelers', 'couple', '💑', 'Paar', '')}
            ${renderOptionCard('travelers', 'family', '👨‍👩‍👧', 'Familie', '')}
            ${renderOptionCard('travelers', 'friends', '👯', 'Freunde', '')}
        </div>
        
        ${['family', 'friends'].includes(state.preferences.travelers) ? `
            <div style="margin-top:20px; background:#f9f9f9; padding:20px; border-radius:12px; border:1px solid #eee;">
                <div style="display:flex; gap:20px; flex-wrap:wrap; justify-content:center;">
                    
                    <div style="text-align:center;">
                        <label style="display:block; font-weight:600; margin-bottom:5px;">Erwachsene</label>
                        <input type="number" min="1" max="10" value="${state.preferences.adults}" 
                               onchange="window.setVal('adults', this.value)" 
                               class="text-input" style="width:70px; text-align:center;">
                    </div>

                    ${state.preferences.travelers === 'family' ? `
                    <div style="text-align:center;">
                        <label style="display:block; font-weight:600; margin-bottom:5px;">Kinder</label>
                        <input type="number" min="0" max="6" value="${state.preferences.children}" 
                               onchange="window.setVal('children', this.value)" 
                               class="text-input" style="width:70px; text-align:center;">
                    </div>
                    ` : ''}

                    <div style="text-align:center;">
                        <label style="display:block; font-weight:600; margin-bottom:5px;">Zimmer</label>
                        <input type="number" min="1" max="5" value="${state.preferences.rooms}" 
                               onchange="window.setVal('rooms', this.value)" 
                               class="text-input" style="width:70px; text-align:center;">
                    </div>

                </div>
            </div>
        ` : ''}

        <div style="height:30px;"></div>

        <!-- --- AIRPORT --- -->
        <h3 style="margin-bottom:15px; color:var(--primary); font-size:1.3rem;">✈️ Abflughafen (Deutschland & Nachbarn)</h3>
        <div class="autocomplete-wrapper">
            <div id="airport-chips" class="airport-selection-container">
               ${state.preferences.departure.map(d => `
                  <div class="airport-chip">
                     ${d.city} (${d.code})
                     <span class="remove-btn" onclick="window.removeAirport('${d.code}')">×</span>
                  </div>
               `).join('')}
            </div>
        
            <input type="text" id="airport-search" 
                   class="text-input full-width-input" 
                   placeholder="${state.preferences.departure.length === 0 ? 'Flughafen auswählen...' : 'Zusätzlichen Flughafen hinzufügen...'}" 
                   oninput="window.filterAirports(this.value)"
                   onfocus="window.filterAirports(this.value, true)"
                   autocomplete="off">
            <small class="input-hint">ℹ️ Tipp: Wähle mehrere Flughäfen für bessere Preise & Verbindungen!</small>
                   
            <div id="airport-list" class="airport-dropdown">
                <!-- Populated by JS -->
            </div>
        </div>
      `;
            break;

        case 4:
            // STEP 4: Budget & Style & Car Rental
            html = `
        <h3>Budget & Stil</h3>
        <p class="step-desc">Wie möchtest du reisen?</p>
        
        <label style="display:block; margin-bottom:10px; font-weight:600;">Budget pro Person (ca.)</label>
        <div style="display:flex; align-items:center; gap:15px; margin-bottom:30px;">
            <input type="range" min="500" max="10000" step="100" value="${state.preferences.budget}" class="slider" oninput="document.getElementById('bud-val').innerText = this.value + '€'; window.setVal('budget', this.value)">
            <span style="font-weight:bold; font-size:1.2rem; min-width:80px;"><span id="bud-val">${state.preferences.budget}</span> €</span>
        </div>

        <h3 style="margin-bottom:15px; color:var(--primary); font-size:1.3rem;">✨ Reisestil</h3>
        <div class="options-grid">
          ${renderOptionCard('travelStyle', 'luxury', '💎', 'Luxus', 'Nur das Beste')}
          ${renderOptionCard('travelStyle', 'balanced', '⚖️', 'Ausgewogen', 'Guter Mix')}
          ${renderOptionCard('travelStyle', 'lowbudget', '🎒', 'Budget', 'Gut & Günstig')}
        </div>

        <div style="height:30px;"></div>
        
        <h3 style="margin-bottom:15px; color:var(--primary); font-size:1.3rem;">🚗 Mietwagen</h3>
        <div class="options-grid">
            <div class="option-card ${!state.preferences.rentalCar ? 'active' : ''}" onclick="window.setVal('rentalCar', false); this.classList.add('active'); this.nextElementSibling.classList.remove('active');">
                <div class="card-icon"><span class="emoji-icon">👟</span></div>
                <div class="card-text">
                    <h4>Nein, danke</h4>
                    <small>Ich brauche kein Auto</small>
                </div>
                <div class="check-circle"></div>
            </div>

            <div class="option-card ${state.preferences.rentalCar ? 'active' : ''}" onclick="window.setVal('rentalCar', true); this.classList.add('active'); this.previousElementSibling.classList.remove('active');">
                <div class="card-icon"><span class="emoji-icon">🚗</span></div>
                <div class="card-text">
                    <h4>Ja, bitte</h4>
                    <small>Mietwagen anzeigen</small>
                </div>
                <div class="check-circle"></div>
            </div>
        </div>
      `;
            break;

            break;

        case 5:
            // STEP 5: Vibe & Pace (NEW)
            let vibeOptions = '';

            // Dynamic Vibe Logic
            const travelerType = state.preferences.travelers;

            if (travelerType === 'couple') {
                vibeOptions += renderOptionCard('vibe', 'romantic', '🌹', 'Romantisch', 'Zeit zu zweit');
            } else if (travelerType === 'family') {
                vibeOptions += renderOptionCard('vibe', 'family', '🧸', 'Familienfreundlich', 'Spaß für alle');
            }

            // Standard vibes for everyone (or specific others)
            vibeOptions += renderOptionCard('vibe', 'authentic', '🏮', 'Authentisch', 'Land & Leute');
            vibeOptions += renderOptionCard('vibe', 'luxury', '💎', 'Exklusiv', 'Full Service');

            // Show "Social" mainly for Friends/Solo, but available for others too (maybe less relevant for families?)
            if (travelerType === 'friends' || travelerType === 'solo' || travelerType === 'couple') {
                vibeOptions += renderOptionCard('vibe', 'social', '🎉', 'Social / Party', 'Leute treffen');
            }


            html = `
        <h3>Atmosphäre & Tempo</h3>
        <p class="step-desc">Wie soll sich die Reise anfühlen?</p>
        
        <h3 style="margin-bottom:15px; color:var(--primary); font-size:1.3rem;">✨ Vibe</h3>
        <div class="options-grid">
            ${vibeOptions}
        </div>

        <div style="height:30px;"></div>

        <h3 style="margin-bottom:15px; color:var(--primary); font-size:1.3rem;">⏳ Tempo</h3>
        <div class="options-grid">
            ${renderOptionCard('pace', 'relaxed', '🐢', 'Entspannt', 'Kein Stress')}
            ${renderOptionCard('pace', 'balanced', '⚖️', 'Ausgewogen', 'Mix aus beidem')}
            ${renderOptionCard('pace', 'fast', '🐇', 'Power-Trip', 'Viel sehen')}
        </div>
      `;
            break;

        case 6:
            // STEP 6: Interests + Special Requests
            html = `
        <h3>Was ist dir wichtig?</h3>
        <p class="step-desc">Wähle bis zu 3 Interessen und teile uns besondere Wünsche mit.</p>
        <div class="options-grid">
          ${renderOptionCard('interests', 'food', '🍝', 'Kulinarik', 'Essen & Trinken', true)}
          ${renderOptionCard('interests', 'culture', 'museum', 'Kultur', 'Geschichte & Kunst', true)}
          ${renderOptionCard('interests', 'wellness', '🧘', 'Wellness', 'Spa & Erholung', true)}
          ${renderOptionCard('interests', 'party', '🍸', 'Nightlife', 'Party & Bars', true)}
          ${renderOptionCard('interests', 'sports', '🚴', 'Sportlich', 'Fitness & Aktiv', true)}
          ${renderOptionCard('interests', 'action', '🏄', 'Action', 'Adrenalin pur', true)}
          ${renderOptionCard('interests', 'adventure', '🧭', 'Abenteuer', 'Entdecken & Erleben', true)}
        </div>

        <div style="height:40px;"></div>

        <label style="display:block; margin-bottom:15px; font-weight:600;">✨ Besondere Wünsche (Optional)</label>
        <textarea class="text-input full-width-input" rows="3" 
                  placeholder="z.B. Vegetarisches Essen, Adults Only Hotel, Barrierefrei, Yoga-Matte auf dem Zimmer..."
                  oninput="window.setVal('specialRequests', this.value)">${state.preferences.specialRequests}</textarea>
      `;
            nextBtn.textContent = 'Reise generieren ✨';
            break;

        case 7:
            startLoadingSimulation();
            return;
    }

    wizardContent.innerHTML = html;
    attachOptionListeners();
}

function renderFlexibleView() {
    const today = new Date().toISOString().split('T')[0];
    return `
        <p style="margin-bottom:20px; color:var(--text-light); font-size:0.95rem;">
           Gib deinen verfügbaren Zeitraum an (z.B. Urlaubstage). Wir finden die beste Reise für dich! 🗓️
        </p>
        <label style="display:block; margin-bottom:10px; font-weight:600;">Dauer der Reise</label>
        <div style="display:flex; align-items:center; gap:15px; margin-bottom:30px;">
            <input type="range" min="3" max="30" value="${state.preferences.duration}" class="slider" oninput="document.getElementById('dur-val').innerText = this.value; window.setVal('duration', this.value)">
            <span style="font-weight:bold; font-size:1.2rem; min-width:80px;"><span id="dur-val">${state.preferences.duration}</span> Tage</span>
        </div>

        <label style="display:block; margin-bottom:10px; font-weight:600;">Möglicher Zeitraum (Von - Bis)</label>
        <div class="date-input-group">
             <div style="flex:1;">
               <input type="date" class="date-input" min="${today}" value="${state.preferences.startDate}" onchange="window.setVal('startDate', this.value)">
             </div>
             <div style="flex:1;">
               <input type="date" class="date-input" min="${today}" value="${state.preferences.endDate}" onchange="window.setVal('endDate', this.value)">
             </div>
        </div>
    `;
}

function renderFixedView() {
    const today = new Date().toISOString().split('T')[0];
    return `
        <p style="margin-bottom:20px; color:var(--text-light); font-size:0.95rem;">
           Du weißt schon genau, wann es losgeht? Wähle hier deine exakten Daten. 🎯
        </p>
        <label style="display:block; margin-bottom:10px; font-weight:600;">Exakter Reisezeitraum</label>
        <div class="date-input-group">
             <div style="flex:1;">
               <small style="color:#666;">Hinflug</small>
               <input type="date" class="date-input" min="${today}" value="${state.preferences.startDate}" onchange="window.setVal('startDate', this.value)">
             </div>
             <div style="flex:1;">
               <small style="color:#666;">Rückflug</small>
               <input type="date" class="date-input" min="${today}" value="${state.preferences.endDate}" onchange="window.setVal('endDate', this.value)">
             </div>
        </div>
    `;
}

function renderOptionCard(key, value, icon, title, desc, multi = false) {
    const isSelected = multi ? state.preferences[key].includes(value) : state.preferences[key] === value;
    const activeClass = isSelected ? 'active' : '';
    const iconDisplay = icon.length > 3 ? `<span class="material-icon">${icon}</span>` : `<span class="emoji-icon">${icon}</span>`;
    const extraClass = key === 'travelers' ? 'small-card' : '';

    return `
    <div class="option-card ${activeClass} ${extraClass}" data-key="${key}" data-value="${value}" data-multi="${multi}">
      <div class="card-icon">${iconDisplay}</div>
      <div class="card-text">
        <h4>${title}</h4>
        ${desc ? `<small>${desc}</small>` : ''}
      </div>
      <div class="check-circle"></div>
    </div>
  `;
}

function attachOptionListeners() {
    document.querySelectorAll('.option-card').forEach(card => {
        card.addEventListener('click', () => {
            const key = card.dataset.key;
            const value = card.dataset.value;
            const isMulti = card.dataset.multi === 'true';

            if (isMulti) {
                // SPECIAL: Region is strictly Single-Select (Radio behavior), but stored as Array for AI compatibility
                if (key === 'region') {
                    state.preferences[key] = [value];
                    document.querySelectorAll(`.option-card[data-key="${key}"]`).forEach(el => el.classList.remove('active'));
                    card.classList.add('active');
                    return;
                }

                if (state.preferences[key].includes(value)) {
                    state.preferences[key] = state.preferences[key].filter(i => i !== value);
                    card.classList.remove('active');
                } else {
                    // Region selection has no strict limit, maybe 5?
                    // Interests limit is 3.
                    if (key === 'interests' && state.preferences[key].length >= 3) return;

                    state.preferences[key].push(value);
                    card.classList.add('active');
                }
            } else {
                state.preferences[key] = value;
                document.querySelectorAll(`.option-card[data-key="${key}"]`).forEach(el => el.classList.remove('active'));
                card.classList.add('active');
                if (key === 'travelers' && (value === 'family' || value !== 'family')) updateWizard();
            }
        });
    });
}

// --- AIRPORT SEARCH LOGIC (Multi) ---
window.filterAirports = (query, showAll = false) => {
    const list = document.getElementById('airport-list');

    if (!query && !showAll) {
        list.classList.remove('show');
        return;
    }

    const lowerQ = query.toLowerCase();

    // Filter out already selected ones
    const selectedCodes = state.preferences.departure.map(d => d.code);

    const matches = airports.filter(ap => {
        if (selectedCodes.includes(ap.code)) return false; // Hide selected
        if (showAll && !query) return true;
        return ap.city.toLowerCase().includes(lowerQ) ||
            ap.code.toLowerCase().includes(lowerQ) ||
            ap.name.toLowerCase().includes(lowerQ);
    });

    if (matches.length > 0) {
        list.innerHTML = matches.map(ap => `
            <div class="airport-item" onclick="window.addAirport('${ap.code}', '${ap.city}')">
                <div>
                   <span class="airport-name">${ap.city}</span>
                   <span class="airport-country">${ap.country}</span>
                   <div style="font-size:0.8rem; color:#888;">${ap.name}</div>
                </div>
                <span class="airport-code">${ap.code}</span>
            </div>
        `).join('');
        list.classList.add('show');
    } else {
        list.classList.remove('show');
    }
};

window.addAirport = (code, city) => {
    // Add to state
    if (!state.preferences.departure.some(d => d.code === code)) {
        state.preferences.departure.push({ code, city });
        updateWizard(); // Re-render to show chips and clear input
        // Dropdown stays closed until user clicks input again
    }
};

window.removeAirport = (code) => {
    state.preferences.departure = state.preferences.departure.filter(d => d.code !== code);
    updateWizard();
}


function validateStep() {
    if (state.step === 1 && !state.preferences.destinationType) {
        alert('Bitte wähle ein Ziel!');
        return false;
    }
    // Step 2 is Region (Optional, so no strict validation needed, but we could check input)

    if (state.step === 3) { // Date
        if (!state.preferences.startDate || !state.preferences.endDate) {
            alert('Bitte wähle einen Zeitraum aus!');
            return false;
        }
        const start = new Date(state.preferences.startDate);
        const end = new Date(state.preferences.endDate);
        if (start >= end) {
            alert('Enddatum muss nach Startdatum liegen!');
            return false;
        }
        if (state.preferences.departure.length === 0) {
            alert('Bitte wähle mindestens einen Abflughafen.');
            return false;
        }
    }
    if (state.step === 4 && !state.preferences.travelStyle) { // Budget
        alert('Bitte wähle einen Reisestil.');
        return false;
    }
    return true;
}

window.setVal = (key, val) => {
    state.preferences[key] = val;
};

window.setMode = (mode) => {
    state.preferences.dateMode = mode;
    updateWizard();
}

function startLoadingSimulation() {
    showView('loading');
    const durationText = state.preferences.dateMode === 'flexible' ? `${state.preferences.duration} Tage` : 'fixem Datum';

    // Format airports list string
    const airportStr = state.preferences.departure.map(d => d.code).join(', ');

    // Format Region
    let regionStr = "";
    if (state.preferences.region.length > 0) regionStr = ` in ${state.preferences.region.join(', ')}`;
    if (state.preferences.locationInput) regionStr += ` (${state.preferences.locationInput})`;

    const steps = [
        `Suche Ziele${regionStr} ab ${airportStr}...`,
        `Prüfe Verfügbarkeiten für ${state.preferences.travelers} (${durationText})...`,
        `Analysiere Hotels (Budget: ${state.preferences.budget}€)...`,
        "Erstelle individuellen Tagesplan...",
        "Finalisiere deine Traumreise..."
    ];

    const statusEl = document.getElementById('loading-status');
    let i = 0;

    const interval = setInterval(() => {
        if (i >= steps.length) {
            clearInterval(interval);
            generateAndShowTrip();
        } else {
            statusEl.textContent = steps[i];
            i++;
        }
    }, 1200);
}

async function generateAndShowTrip() {
    // Try Real AI
    if (aiService.isReady()) {
        try {
            document.getElementById('loading-status').textContent = "Frage die AI nach Insider-Tipps... 🤖";

            // DEBUGGING: Verify what we are actually sending
            // DEBUG CHECK REMOVED


            const aiResult = await aiService.generateTrip(state.preferences);
            currentTripResult = aiResult;
            console.log("AI Trip Generated:", currentTripResult);
        } catch (e) {
            console.warn("AI Generation failed, falling back to Mock:", e);
            alert("AI Fehler: " + e.message + ". Nutze Backup-Daten.");
            currentTripResult = mockSystem.match(state.preferences);
        }
    } else {
        // Fallback Mock
        currentTripResult = mockSystem.match(state.preferences);
    }

    renderResult();
    showView('result');
}

function renderResult() {
    try {
        if (!currentTripResult) return;

        // Define local variable to avoid ReferenceError
        let hotelContainer = null;

        // DEBUG TRACE
        // alert("Trace 1: Rendering started for " + currentTripResult.destination);

        // --- 1. POPULATE HEADER INFO ---
        const destEl = document.getElementById('res-destination');
        if (destEl) destEl.textContent = currentTripResult.destination;

        const summaryEl = document.getElementById('res-summary');
        if (summaryEl) summaryEl.style.display = 'none';

        const MATCH_SCORE = currentTripResult.matchScore || 95;
        const scoreEl = document.getElementById('res-score');
        if (scoreEl) scoreEl.textContent = `Match Score: ${MATCH_SCORE}%`;

        // --- NEW: SHARE BUTTON HEADER ---
        const existingShare = document.getElementById('header-share-btn');
        if (existingShare) existingShare.remove();

        const shareBtn = document.createElement('button');
        shareBtn.id = 'header-share-btn';
        shareBtn.className = 'btn-secondary';
        shareBtn.innerHTML = '🔗 Plan teilen';
        shareBtn.style.cssText = 'margin-top:15px; padding:8px 16px; font-size:0.9rem; display:inline-flex; align-items:center; gap:5px; align-self:start;';
        shareBtn.onclick = () => {
            const text = `Ich plane einen Trip nach ${currentTripResult.destination}! 🌍✈️\n\n"${currentTripResult.summary}"\n\nErstellt mit AI Travel Planner.`;
            navigator.clipboard.writeText(text).then(() => alert('Reiseplan in die Zwischenablage kopiert! 📋'));
        };

        const descContainer = document.querySelector('.result-header .header-content');
        if (descContainer) {
            descContainer.appendChild(shareBtn);
        } else {
            // Fallback if .header-content missing (bug fix)
            const header = document.querySelector('.result-header');
            if (header) header.appendChild(shareBtn);
        }


        // --- 2. PREPARE CONTAINERS & DATA ---
        const parentContainer = document.getElementById('res-content-area');
        if (!parentContainer) {
            alert("CRITICAL ERROR: 'res-content-area' not found in DOM.");
            return;
        }

        // Clean EVERYTHING in the main container to rebuild clean
        parentContainer.innerHTML = '';

        // --- 0. INTRODUCTION (WHY THIS PLACE?) ---
        const introSection = document.createElement('div');
        introSection.className = 'section-card booking-section';
        introSection.style.marginBottom = '40px';
        introSection.innerHTML = `
            <h3 style="color:var(--primary); margin-bottom:10px;">Warum ${currentTripResult.destination}?</h3>
            <p style="font-size:1.1rem; line-height:1.6; color:#444;">
                ${currentTripResult.summary || "Eine perfekte Reise basierend auf deinen Wünschen."}
            </p>
        `;
        parentContainer.appendChild(introSection);


        const dateParams = (state.preferences.dateMode === 'fixed' && state.preferences.startDate)
            ? { start: state.preferences.startDate, end: state.preferences.endDate }
            : null;

        const guestInfo = {
            adults: state.preferences.adults || 2,
            children: state.preferences.children || 0,
            rooms: 1
        };


        // --- 3. BUILD FLIGHT SECTION (STEP 1) ---
        const flightLink = affiliate.getFlightLink(
            state.preferences.departure[0]?.code,
            currentTripResult.flights?.[0]?.to || '',
            state.preferences.startDate
        );

        const step1Header = document.createElement('div');
        step1Header.className = 'guide-step-header';
        step1Header.innerHTML = `
            <div style="display:flex; align-items:center; gap:15px; margin: 40px 0 20px 0;">
                <div style="background:var(--primary); color:white; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:bold; font-size:1.2rem;">1</div>
                <div>
                    <h3 style="margin:0; color:var(--text); font-family:var(--font-heading);">Anreise sichern</h3>
                    <small style="color:#666;">Flugpreise schwanken stark. Buche zuerst den Flug, um deine Daten zu fixieren.</small>
                </div>
            </div>
        `;

        const flightSection = document.createElement('div');
        flightSection.className = 'section-card booking-section';
        flightSection.style.marginBottom = '30px';
        flightSection.style.background = 'white'; // Clean look
        flightSection.style.borderLeft = '5px solid #1565C0'; // Blue accent
        flightSection.innerHTML = `
            <div style="display:flex; align-items:center; gap:25px; flex-wrap:wrap;">
                <div style="font-size:3.5rem;">✈️</div>
                <div style="flex:1;">
                    <h3 style="color:#0D47A1; margin-bottom:8px;">Flug nach ${currentTripResult.destination}</h3>
                    <p style="margin:0; opacity:0.8; line-height:1.5;">Prüfe jetzt die besten Verbindungen. <br>
                    ${state.preferences.dateMode === 'fixed'
                ? `<span style="background:#E3F2FD; padding:2px 8px; border-radius:4px; font-size:0.9rem; color:#1565C0;">📅 ${state.preferences.startDate} - ${state.preferences.endDate}</span>`
                : '<span style="background:#E3F2FD; padding:2px 8px; border-radius:4px; font-size:0.9rem; color:#1565C0;">📅 Zeitfenster wählbar</span>'}
                    </p>
                </div>
                <div style="text-align:right;">
                    <a href="${flightLink}" target="_blank" class="btn-xl" style="background:#1565C0; text-decoration:none; box-shadow:0 4px 10px rgba(21, 101, 192, 0.2);">
                        Flüge prüfen ↗️
                    </a>
                    <div style="margin-top:10px; font-size:0.8rem; color:#888;">via Skyscanner / Kayak</div>
                </div>
            </div>
        `;

        // Inject Step 1
        parentContainer.appendChild(step1Header);
        parentContainer.appendChild(flightSection);


        // --- 4. BUILD HOTEL SECTION (STEP 2) ---
        // Hotel Header
        const step2Header = document.createElement('h3');
        step2Header.className = 'guide-step-header'; // Class for easy cleanup
        step2Header.innerHTML = `
            <div style="display:flex; align-items:center; gap:15px; margin: 50px 0 20px 0;">
                <div style="background:var(--secondary); color:white; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:bold; font-size:1.2rem;">2</div>
                <div>
                    <h3 style="margin:0; color:var(--text); font-family:var(--font-heading);">Unterkunft finden</h3>
                    <small style="color:#666;">Sobald der Flug steht: Such dir dein perfektes Hotel.</small>
                </div>
            </div>
        `;

        parentContainer.appendChild(step2Header);

        // We CREATE a new hotel container for the content
        const step2Content = document.createElement('div');
        step2Content.id = 'step2-hotel-content'; // New ID

        // Hero Search Card (The generic search)
        const generalSearchLink = affiliate.getHotelLink('', currentTripResult.destination, dateParams, guestInfo);

        const heroSearchDiv = document.createElement('div');
        heroSearchDiv.style.marginBottom = '40px';
        heroSearchDiv.innerHTML = `
            <div class="hero-search-card" style="background:linear-gradient(135deg, #2E7D32, #66BB6A); padding:35px; border-radius:20px; color:white; text-align:center; box-shadow:0 15px 40px rgba(46, 125, 50, 0.15); position:relative; overflow:hidden;">
                <!-- Decorative Circle -->
                <div style="position:absolute; top:-50px; right:-50px; width:150px; height:150px; background:rgba(255,255,255,0.1); border-radius:50%;"></div>
                
                <h2 style="margin:0 0 10px 0; font-size:2rem; font-family:var(--font-heading);">Traumhotel in ${currentTripResult.destination}</h2>
                <p style="margin-bottom:30px; font-size:1.1rem; opacity:0.95;">Prüfe Live-Verfügbarkeiten für <strong>${guestInfo.adults} Erwachsene, ${guestInfo.children} Kinder</strong>.</p>
                
                <a href="${generalSearchLink}" target="_blank" class="btn-xl" style="background:white; color:#2E7D32; border:none; padding:18px 40px; font-size:1.2rem; display:inline-block; text-decoration:none; border-radius:50px; font-weight:bold; box-shadow:0 5px 15px rgba(0,0,0,0.2); transition:transform 0.2s;">
                    Verfügbarkeit anzeigen ↗️
                </a>
                <p style="margin-top:20px; font-size:0.85rem; opacity:0.8;">Öffnet Booking.com in neuem Tab</p>
            </div>
        `;
        step2Content.appendChild(heroSearchDiv);
        parentContainer.appendChild(step2Content);

        // Hotel Container ref for later use (optional components)
        hotelContainer = step2Content;


        // "Inspiration" List REMOVED by User Request
        // We only show the Hero Search Card now.


        // (Cleaned up: Continuing to next section...)



        // --- 5. CAR RENTAL SECTION (OPTIONAL) ---
        if (state.preferences.rentalCar) {
            const carLink = affiliate.getCarRentalLink(currentTripResult.destination);

            const carHeader = document.createElement('div');
            carHeader.className = 'guide-step-header';
            carHeader.innerHTML = `
                 <div style="display:flex; align-items:center; gap:15px; margin: 50px 0 20px 0;">
                    <div style="background:#E65100; color:white; width:40px; height:40px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:bold; font-size:1.2rem;">3</div>
                    <div>
                        <h3 style="margin:0; color:var(--text); font-family:var(--font-heading);">Mietwagen (Optional)</h3>
                        <small style="color:#666;">Für maximale Flexibilität vor Ort.</small>
                    </div>
                </div>
            `;

            const carSection = document.createElement('div');
            carSection.className = 'section-card booking-section';
            carSection.style.background = '#FFF3E0';
            carSection.style.borderLeft = '5px solid #EF6C00';
            carSection.innerHTML = `
                <div style="display:flex; align-items:center; gap:20px; flex-wrap:wrap;">
                    <div style="font-size:3rem;">🚗</div>
                    <div style="flex:1;">
                        <h3 style="color:#E65100; margin-bottom:5px;">Mietwagen ab Flughafen/Ort</h3>
                        <p style="margin:0; opacity:0.8;">Vergleiche Anbieter für den besten Preis.</p>
                    </div>
                    <a href="${carLink}" target="_blank" class="btn-primary" style="background:#EF6C00; text-decoration:none;">Angebote vergleichen ↗️</a>
                </div>
            `;

            parentContainer.appendChild(carHeader);
            parentContainer.appendChild(carSection);
        }

        // --- 6. LOCAL SECRETS (BONUS) ---
        if (currentTripResult.activities || currentTripResult.localTips) {
            const secretsContainer = document.createElement('div');
            secretsContainer.className = 'section-card section-card-secrets';
            secretsContainer.style.marginTop = '60px'; // More space
            secretsContainer.style.background = '#fafafa';
            secretsContainer.style.border = '1px dashed #ddd'; // Distinct "Note" look

            let activitiesHTML = '';
            if (currentTripResult.activities && currentTripResult.activities.length) {
                activitiesHTML = `
                    <div style="margin-bottom:25px;">
                        <h4 style="color:var(--secondary); margin-bottom:10px;">🎒 Top Aktivitäten</h4>
                        <ul style="padding-left:20px; color:var(--text-dark);">
                            ${currentTripResult.activities.map(act => `<li style="margin-bottom:8px;">${act}</li>`).join('')}
                        </ul>
                    </div>
                `;
            }

            let culinaryHTML = '';
            if (currentTripResult.culinary) {
                culinaryHTML = `
                    <div style="margin-bottom:25px;">
                        <h4 style="color:var(--secondary); margin-bottom:10px;">🍽️ Kulinarisches Highlight</h4>
                        <p style="background:white; padding:15px; border-radius:12px; box-shadow:0 2px 10px rgba(0,0,0,0.03); display:inline-block;">
                            must try: <strong>${currentTripResult.culinary}</strong> 🤤
                        </p>
                    </div>
                `;
            }

            let tipsHTML = '';
            if (currentTripResult.localTips && currentTripResult.localTips.length) {
                tipsHTML = `
                    <div>
                        <h4 style="color:var(--secondary); margin-bottom:10px;">🤫 Insider Wissen</h4>
                        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:15px;">
                            ${currentTripResult.localTips.map(tip => `
                                <div style="background:#FFF3E0; padding:15px; border-radius:12px; color:#E65100; font-size:0.9rem;">
                                    💡 ${tip}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            }

            secretsContainer.innerHTML = `
                <div style="text-align:center; margin-bottom:20px;">
                    <h3 style="font-family:var(--font-heading); font-size:2rem;">🗺️ Local Secrets</h3>
                    <p style="color:#888;">Das wissen nur die Einheimischen...</p>
                </div>
                <div style="display:grid; grid-template-columns: 1fr; gap:20px;">
                    ${activitiesHTML}
                    ${culinaryHTML}
                    ${tipsHTML}
                </div>
            `;

            // Cleanup and append at very end (always to main parent)
            const oldSecrets = parentContainer.querySelector('.section-card-secrets');
            if (oldSecrets) oldSecrets.remove();

            // We append to parent container at the end
            parentContainer.appendChild(secretsContainer);
        }

        // Hide Step Indicator if we are not in Wizard anymore? No, wizard is hidden.

        // Sticky Footer REMOVED by User Request
        let stickyFooter = document.getElementById('sticky-booking-footer');
        if (stickyFooter) stickyFooter.remove();

        // --- BOTTOM SHARE BUTTON ---
        // A nice closing action: "Share this plan with friends"
        const shareFooterInfo = document.createElement('div');
        shareFooterInfo.style.cssText = "text-align:center; margin-top:60px; padding:40px; background:white; border-radius:20px; box-shadow:0 5px 20px rgba(0,0,0,0.05);";
        shareFooterInfo.innerHTML = `
            <h3 style="margin-bottom:10px;">Gefällt dir dieser Plan? 👯‍♀️</h3>
            <p style="color:#666; margin-bottom:20px;">Teile ihn mit deinen Freunden, um gemeinsam zu planen.</p>
            <button class="btn-secondary" id="btn-share-bottom" style="padding:12px 25px; font-size:1rem; display:inline-flex; align-items:center; gap:8px;">
                🔗 Reiseplan kopieren
            </button>
        `;

        // Remove old if exists
        const oldShareFooter = parentContainer.querySelector('.share-footer-section');
        if (oldShareFooter) oldShareFooter.remove();

        shareFooterInfo.classList.add('share-footer-section');
        parentContainer.appendChild(shareFooterInfo);

        document.getElementById('btn-share-bottom').onclick = () => {
            const text = `Hey! Ich habe einen Trip nach ${currentTripResult.destination} geplant! 🌍✈️\n\n"${currentTripResult.summary}"\n\nLass uns das machen!`;
            navigator.clipboard.writeText(text).then(() => alert('Link für Freunde kopiert! 👯‍♀️'));
        };

    } catch (err) {
        console.error("Render Error:", err);
        alert("UI Fehler: " + err.message);
    }

}
