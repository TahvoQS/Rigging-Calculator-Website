// Import elements from HTML
const calculateBtn = document.getElementById('calculateBtn');
const loadInput = document.getElementById('load');
const L1RiseInput = document.getElementById('L1Rise');
const L1RunInput = document.getElementById('L1Run');
const L2RiseInput = document.getElementById('L2Rise');
const L2RunInput = document.getElementById('L2Run');
const resultBox = document.getElementById('resultBox');

// Process information when calculate button is clicked
calculateBtn.addEventListener('click', function() {

    // Convert inputs into decimals
    const load = parseFloat(loadInput.value);
    const L1Rise = parseFloat(L1RiseInput.value);
    const L1Run = parseFloat(L1RunInput.value);
    const L2Rise = parseFloat(L2RiseInput.value);
    const L2Run = parseFloat(L2RunInput.value);

    // Validation
    if (isNaN(load) || isNaN(L1Rise) || isNaN(L1Run) || isNaN(L2Rise) || isNaN(L2Run) ||
        load <= 0 || L1Rise <= 0 || L1Run <= 0 || L2Rise <= 0 || L2Run <= 0) {

        resultBox.innerHTML = "<b style='color:#bf616a;'>ERROR: Please fill out all feilds with a number greater then 0 </b>";
        return; 
    }

    // --- Rigging Math Engine ---
    const L1Length = Math.sqrt(Math.pow(L1Rise, 2) + Math.pow(L1Run, 2));
    const L2Length = Math.sqrt(Math.pow(L2Rise, 2) + Math.pow(L2Run, 2));
    
    const totalSpan = L1Run + L2Run;
    const L1VerticalShare = load * (L2Run / totalSpan); 
    const L2VerticalShare = load * (L1Run / totalSpan);

    const L1Tension = L1VerticalShare * (L1Length / L1Rise);
    const L2Tension = L2VerticalShare * (L2Length / L2Rise);
    
    const L1AngleRad = Math.atan(L1Run / L1Rise);
    const L2AngleRad = Math.atan(L2Run / L2Rise);
    const totalApexAngleDeg = (L1AngleRad + L2AngleRad) * (180 / Math.PI);

    // --- Render Results Layout ---
    resultBox.innerHTML = `
        <div class="result-group">
            <h3>CALCULATED FORCES</h3>
            <strong>Leg 1:</strong> ${L1Tension.toFixed(2)} lbs<br>
            <strong>Leg 2:</strong> ${L2Tension.toFixed(2)} lbs
        </div>
        
        <div class="result-group">
            <h3>PHYSICAL GEOMETRY</h3>
            <strong>Leg 1 Length:</strong> ${L1Length.toFixed(2)} ft<br>
            <strong>Leg 2 Length:</strong> ${L2Length.toFixed(2)} ft<br>
            <strong>Apex Angle (&theta;):</strong> ${totalApexAngleDeg.toFixed(1)}&deg;
        </div>
    `;
});