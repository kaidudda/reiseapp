import './style.css'
import { initApp } from './planner.js'

// Starte die App
initApp();

// --- LEGAL MODAL LOGIC ---
window.showLegal = (type) => {
    const modal = document.getElementById('legal-modal');
    const body = document.getElementById('legal-body');

    if (type === 'impressum') {
        body.innerHTML = `
            <h2>Impressum</h2>
            <p><strong>Angaben gemäß § 5 TMG</strong></p>
            <p>Kai Dudda</p>
            <p>[Deine Anschrift]</p>
            <p>[PLZ Ort]</p>
            <br>
            <p><strong>Kontakt</strong></p>
            <p>E-Mail: [Deine E-Mail]</p>
        `;
    } else {
        body.innerHTML = `
            <h2>Datenschutz</h2>
            <p><strong>1. Datenschutz auf einen Blick</strong></p>
            <p>Wir nehmen den Schutz Ihrer persönlichen Daten sehr ernst. Wir behandeln Ihre personenbezogenen Daten vertraulich und entsprechend der gesetzlichen Datenschutzvorschriften sowie dieser Datenschutzerklärung.</p>
            <br>
            <p><strong>2. Hosting und AI Services</strong></p>
            <p>Wir nutzen OpenAI API zur Generierung der Reisepläne. Eingaben werden an OpenAI weitergeleitet, jedoch nicht dauerhaft dort gespeichert.</p>
            <br>
            <p><strong>3. Affiliate Links</strong></p>
            <p>Diese Website enthält Affiliate-Links. Wenn Sie über einen solchen Link etwas kaufen, erhalten wir eine Provision. Für Sie entstehen keine zusätzlichen Kosten.</p>
        `;
    }

    modal.classList.remove('hidden');
};

window.closeLegal = () => {
    document.getElementById('legal-modal').classList.add('hidden');
};
