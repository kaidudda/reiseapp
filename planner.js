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
        interests: []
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

    // Secret Settings Trigger (Triple Click on Title or dedicated small icon)
    const settingsBtn = document.createElement('div');
    settingsBtn.innerHTML = '⚙️';
    settingsBtn.style.cssText = 'position:fixed; bottom:20px; right:20px; font-size:1.5rem; cursor:pointer; opacity:0.3; z-index:1000; transition:opacity 0.3s;';
    settingsBtn.onmouseover = () => settingsBtn.style.opacity = '1';
    settingsBtn.onmouseout = () => settingsBtn.style.opacity = '0.3';
    settingsBtn.onclick = () => {
        const key = prompt("OpenAI API Key eingeben (beginnt mit sk-):", "");
        if (key && key.startsWith('sk-')) {
            window.setApiKey(key);
        } else if (key) {
            alert("Ungültiges Format. Key muss mit 'sk-' beginnen.");
        }
    };
    document.body.appendChild(settingsBtn);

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
            state.preferences = { destinationType: '', region: [], locationInput: '', specialRequests: '', dateMode: 'flexible', duration: 14, startDate: '', endDate: '', travelers: 'couple', adults: 2, children: 0, rooms: 1, departure: [], budget: 2500, travelStyle: '', interests: [] };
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

    // Now 5 steps total
    const progress = (state.step / 5) * 100;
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

        case 5:
            // STEP 5: Interests + Special Requests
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

        case 6:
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
    if (!currentTripResult) return;

    document.getElementById('res-destination').textContent = currentTripResult.destination;
    // document.getElementById('res-summary').textContent = currentTripResult.summary; // Removed redundant top summary
    document.getElementById('res-summary').style.display = 'none'; // Hide top summary to avoid duplication

    const descLong = document.getElementById('res-desc-long');
    if (descLong) {
        descLong.textContent = currentTripResult.summary || "Eine perfekte Reise basierend auf deinen Wünschen.";
    }

    const MATCH_SCORE = currentTripResult.matchScore || 95;
    document.getElementById('res-score').textContent = `Match Score: ${MATCH_SCORE}%`;


    const hotelContainer = document.getElementById('res-hotels');
    const dateParams = (state.preferences.dateMode === 'fixed' && state.preferences.startDate)
        ? { start: state.preferences.startDate, end: state.preferences.endDate }
        : null;

    // --- NEW: Booking Split Section ---
    const showCar = state.preferences.rentalCar;
    const bookingSection = document.createElement('div');
    bookingSection.className = 'booking-split-container';
    bookingSection.style.cssText = `display:grid; grid-template-columns: ${showCar ? '1fr 1fr 1fr' : '1fr 1fr'}; gap:20px; margin-bottom:40px;`;

    // 1. Flight Column
    const flightLink = affiliate.getFlightLink(
        state.preferences.departure[0]?.code,
        currentTripResult.flights?.[0]?.to || '',
        state.preferences.startDate
    );

    // 2. Hotel Link (General search for dest)
    const hotelSearchLink = affiliate.getPackageLink(currentTripResult.destination);

    // 3. Car Link
    const carRentalLink = affiliate.getCarRentalLink(currentTripResult.destination);

    let columnsHTML = `
        <a href="${flightLink}" target="_blank" class="booking-col-card" style="background:#E3F2FD; padding:20px; border-radius:16px; text-decoration:none; color:#1565C0; display:flex; flex-direction:column; align-items:center; text-align:center; transition:transform 0.2s;">
            <div style="font-size:2.5rem; margin-bottom:10px;">✈️</div>
            <h3 style="margin:0; font-size:1.2rem;">Flüge</h3>
            <p style="font-size:0.9rem; opacity:0.8;">Beste Verbindungen.</p>
            <span style="margin-top:15px; background:#fff; padding:8px 16px; border-radius:20px; font-weight:bold; box-shadow:0 2px 5px rgba(0,0,0,0.05);">Suchen ↗️</span>
        </a>

        <a href="${hotelSearchLink}" target="_blank" class="booking-col-card" style="background:#E8F5E9; padding:20px; border-radius:16px; text-decoration:none; color:#2E7D32; display:flex; flex-direction:column; align-items:center; text-align:center; transition:transform 0.2s;">
            <div style="font-size:2.5rem; margin-bottom:10px;">🏨</div>
            <h3 style="margin:0; font-size:1.2rem;">Hotel</h3>
            <p style="font-size:0.9rem; opacity:0.8;">Unterkunft finden.</p>
            <span style="margin-top:15px; background:#fff; padding:8px 16px; border-radius:20px; font-weight:bold; box-shadow:0 2px 5px rgba(0,0,0,0.05);">Ansehen ↗️</span>
        </a>
    `;

    if (showCar) {
        columnsHTML += `
        <a href="${carRentalLink}" target="_blank" class="booking-col-card" style="background:#FFF3E0; padding:20px; border-radius:16px; text-decoration:none; color:#E65100; display:flex; flex-direction:column; align-items:center; text-align:center; transition:transform 0.2s;">
            <div style="font-size:2.5rem; margin-bottom:10px;">🚗</div>
            <h3 style="margin:0; font-size:1.2rem;">Mietwagen</h3>
            <p style="font-size:0.9rem; opacity:0.8;">Mobil vor Ort.</p>
            <span style="margin-top:15px; background:#fff; padding:8px 16px; border-radius:20px; font-weight:bold; box-shadow:0 2px 5px rgba(0,0,0,0.05);">Vergleichen ↗️</span>
        </a>
        `;
    }

    bookingSection.innerHTML = columnsHTML;

    // Add Hover Effect via JS (Inline simplification)
    bookingSection.querySelectorAll('.booking-col-card').forEach(card => {
        card.onmouseover = () => card.style.transform = 'translateY(-5px)';
        card.onmouseout = () => card.style.transform = 'translateY(0)';
    });


    // Insert before hotels list
    if (hotelContainer) {
        // Clear previous injections if re-rendering is tricky but innerHTML clears children usually. 
        // We prepend this section to the hotels container parent or insertBefore.

        // Actually, let's put it at the TOP of the result view or JUST before the hotel list.
        const parent = hotelContainer.parentNode;
        // Check if we already appended it (to avoid dupes on re-render)
        const oldSplit = parent.querySelector('.booking-split-container');
        if (oldSplit) oldSplit.remove();

        parent.insertBefore(bookingSection, hotelContainer);

        // ... (Existing Hotel Rendering Logic) ...
        if (currentTripResult.hotels.length > 1) {
            hotelContainer.innerHTML = currentTripResult.hotels.map((h, index) => {
                const link = affiliate.getHotelLink(h.name, h.location, dateParams);
                return `
               <div class="hotel-option-wrapper" style="${index > 0 ? 'margin-top:20px; border-top:1px dashed #ccc; padding-top:20px;' : ''}">
                   ${index > 0 ? '<div style="text-align:center; font-weight:bold; color:var(--primary); margin-bottom:15px;">— ODER —</div>' : ''}
                   <a href="${link}" target="_blank" class="hotel-card" style="text-decoration:none; color:inherit; display:block;">
                     <img src="${h.image}" alt="${h.name}">
                     <div class="hotel-info">
                       <h4>${h.name} <span style="font-size:0.7rem; background:var(--secondary); color:#fff; padding:2px 6px; border-radius:4px; vertical-align:middle; margin-left:5px;">${index === 0 ? 'Empfehlung' : 'Alternative'}</span> <span style="font-size:0.8rem; float:right;">↗️</span></h4>
                       <p>📍 ${h.location} • ${h.nights} Nächte</p>
                       <div class="stars">${'★'.repeat(h.rating)}</div>
                     </div>
                   </a>
               </div>
             `}).join('');
        } else {
            hotelContainer.innerHTML = currentTripResult.hotels.map(h => {
                const link = affiliate.getHotelLink(h.name, h.location, dateParams);
                return `
               <a href="${link}" target="_blank" class="hotel-card" style="text-decoration:none; color:inherit; display:block;">
                 <img src="${h.image}" alt="${h.name}">
                 <div class="hotel-info">
                   <h4>${h.name} <span style="font-size:0.8rem; float:right;">↗️</span></h4>
                   <p>📍 ${h.location} • ${h.nights} Nächte</p>
                   <div class="stars">${'★'.repeat(h.rating)}</div>
                 </div>
               </a>
             `}).join('');
        }
    }

    /* Itinerary Removed by User Request
    const itinContainer = document.getElementById('res-itinerary');
    if (itinContainer) itinContainer.innerHTML = currentTripResult.itinerary.map(day => `
    <div class="itinerary-day">
      <span class="day-badge">Tag ${day.day}</span>
      <h4>${day.title}</h4>
      <p>${day.desc}</p>
    </div>
  `).join('');
  */
    const itinContainer = document.getElementById('res-itinerary');
    if (itinContainer) itinContainer.style.display = 'none'; // Hide it visually

    // Sticky Footer Injection (if not exists)
    let stickyFooter = document.getElementById('sticky-booking-footer');

    // Generate Booking Link (Package or Flight)
    const bookLink = affiliate.getPackageLink(currentTripResult.destination);
    const carLink = affiliate.getCarRentalLink(currentTripResult.destination);

    if (!stickyFooter) {
        stickyFooter = document.createElement('div');
        stickyFooter.id = 'sticky-booking-footer';
        stickyFooter.className = 'sticky-footer';
        stickyFooter.innerHTML = `
        <div style="display:flex; flex-direction:column;">
            <div class="sticky-price">ab 1.450€ <span style="font-size:0.8rem; font-weight:400; color:#555;">pro Person</span></div>
            <small style="color:#888; font-size:0.7rem;">Inkl. Flug & Hotel</small>
        </div>
        <div style="display:flex; gap:10px;">
            <button id="btn-share" title="Teilen" class="btn-secondary" style="padding: 10px 15px;">🔗</button>
            ${showCar ? `<a href="${carRentalLink}" target="_blank" title="Mietwagen" class="btn-secondary" style="padding: 10px 15px; text-decoration:none;">🚗</a>` : ''}
            <a href="${bookLink}" target="_blank" class="btn-primary" style="padding: 10px 20px; text-decoration:none; display:flex; align-items:center;">Jetzt buchen ↗️</a>
        </div>
       `;
        document.getElementById('view-result').appendChild(stickyFooter);

        // SImple animation trigger
        setTimeout(() => stickyFooter.classList.add('visible'), 1000);

        // Copy to Clipboard logic
        document.getElementById('btn-share').addEventListener('click', () => {
            const text = `Ich plane einen Trip nach ${currentTripResult.destination}! 🌍✈️\n\n"${currentTripResult.summary}"\n\nErstellt mit AI Travel Planner.`;
            navigator.clipboard.writeText(text).then(() => {
                alert('Reise-Infos in die Zwischenablage kopiert! 📋');
            });
        });

    } else {
        // Update Link if re-rendering (simple cleanup or re-inject would be better, but we just update href)
        const btn = stickyFooter.querySelector('.btn-primary');
        if (btn) btn.href = bookLink;

        stickyFooter.classList.remove('visible');
        setTimeout(() => stickyFooter.classList.add('visible'), 500);
    }
}
