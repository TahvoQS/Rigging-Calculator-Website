// --- Element Selection ---
const spanInput = document.getElementById('spanInput');
const leftCantInput = document.getElementById('leftCantInput');
const rightCantInput = document.getElementById('rightCantInput');

const trussWtInput = document.getElementById('trussWtInput');
const hoistWtInput = document.getElementById('hoistWtInput');
const chainWtInput = document.getElementById('chainWtInput');
const chainLenInput = document.getElementById('chainLenInput');

const spanText = document.getElementById('spanText');
const leftCantText = document.getElementById('leftCantText');
const rightCantText = document.getElementById('rightCantText');

const leftCantRect = document.getElementById('leftCantRect');
const rightCantRect = document.getElementById('rightCantRect');

const loadTableBody = document.getElementById('loadTableBody');
const addRowBtn = document.getElementById('addRowBtn');
const calculateBtn = document.getElementById('calculateBtn');
const resultBox = document.getElementById('resultBox');

// --- Dynamic SVG Updates ---
function updateVisuals() {
    const span = parseFloat(spanInput.value) || 0;
    const leftCant = parseFloat(leftCantInput.value) || 0;
    const rightCant = parseFloat(rightCantInput.value) || 0;

    // Update Span Text
    spanText.textContent = spanInput.value || '0';

    // Update Left Cantilever Rectangle and Text
    if (leftCant > 0) {
        leftCantRect.setAttribute('fill', '#111214'); 
        leftCantRect.removeAttribute('stroke');
        leftCantRect.removeAttribute('stroke-dasharray');
        leftCantRect.removeAttribute('stroke-width');
        
        // Show text as a negative number
        leftCantText.textContent = (0 - leftCant).toString();
        leftCantText.style.display = 'block';
    } else {
        leftCantRect.setAttribute('fill', 'transparent');
        leftCantRect.setAttribute('stroke', '#666666'); 
        leftCantRect.setAttribute('stroke-dasharray', '4, 4');
        leftCantRect.setAttribute('stroke-width', '1.5');
        
        // Hide text
        leftCantText.style.display = 'none';
    }

    // Update Right Cantilever Rectangle and Text
    if (rightCant > 0) {
        rightCantRect.setAttribute('fill', '#111214'); 
        rightCantRect.removeAttribute('stroke');
        rightCantRect.removeAttribute('stroke-dasharray');
        rightCantRect.removeAttribute('stroke-width');
        
        // Show text as span + right cant
        rightCantText.textContent = (span + rightCant).toString();
        rightCantText.style.display = 'block';
    } else {
        rightCantRect.setAttribute('fill', 'transparent');
        rightCantRect.setAttribute('stroke', '#666666'); 
        rightCantRect.setAttribute('stroke-dasharray', '4, 4');
        rightCantRect.setAttribute('stroke-width', '1.5');
        
        // Hide text
        rightCantText.style.display = 'none';
    }
}

spanInput.addEventListener('input', updateVisuals);
leftCantInput.addEventListener('input', updateVisuals);
rightCantInput.addEventListener('input', updateVisuals);

// --- Load Table Initialization ---
let rowCount = 0;

function addTableRow() {
    rowCount++;
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td style="text-align: center; color: var(--text-muted);">${rowCount}</td>
        <td><input type="number" class="locInput" placeholder="0"></td>
        <td><input type="number" class="wtInput" placeholder="0"></td>
        <td><input type="text" class="noteInput" placeholder="..."></td>
    `;
    loadTableBody.appendChild(tr);
}

// Generate default 5 rows on startup
for (let i = 0; i < 5; i++) {
    addTableRow();
}

addRowBtn.addEventListener('click', addTableRow);

// --- Math Engine & Calculation ---
calculateBtn.addEventListener('click', function() {
    const span = parseFloat(spanInput.value) || 0;
    const leftCant = parseFloat(leftCantInput.value) || 0;
    const rightCant = parseFloat(rightCantInput.value) || 0;
    
    const trussWt = parseFloat(trussWtInput.value) || 0;
    const hoistWt = parseFloat(hoistWtInput.value) || 0;
    const chainWt = parseFloat(chainWtInput.value) || 0;
    const chainLen = parseFloat(chainLenInput.value) || 0;

    if (span <= 0) {
        resultBox.innerHTML = "<b style='color: var(--accent-red);'>ERROR: Span must be greater than 0</b>";
        return;
    }

    // 1. Base Motor Static Weights
    const motorLoad = hoistWt + (chainWt * chainLen);
    let F1 = motorLoad;
    let F2 = motorLoad;
    let totalSystemLoad = motorLoad * 2;

    // 2. Truss Self-Weight Calculation
    const totalLength = span + leftCant + rightCant;
    const totalTrussWeight = totalLength * trussWt;
    
    // Truss center of gravity relative to Point 1 (which is 0)
    const trussCG = -leftCant + (totalLength / 2);
    
    // Distribute truss weight to points
    let D1_truss = trussCG;
    let D2_truss = span - D1_truss;
    F1 += (D2_truss * totalTrussWeight) / span;
    F2 += (D1_truss * totalTrussWeight) / span;
    totalSystemLoad += totalTrussWeight;

    // 3. User Defined Point Loads (From Table)
    const rows = document.querySelectorAll('#loadTableBody tr');

    rows.forEach(row => {
        const locVal = row.querySelector('.locInput').value;
        const wtVal = row.querySelector('.wtInput').value;

        // Only process rows where user typed something
        if (locVal !== '' && wtVal !== '') {
            const loadDist = parseFloat(locVal) || 0;
            const loadWt = parseFloat(wtVal) || 0;

            const d1 = loadDist;
            const d2 = span - d1;

            F1 += (d2 * loadWt) / span;
            F2 += (d1 * loadWt) / span;
            totalSystemLoad += loadWt;
        }
    });

    // --- Render Results ---
    resultBox.innerHTML = `
        <div class="result-group">
            <h3>TOTAL SYSTEM</h3>
            <strong>Span:</strong> ${span.toFixed(1)} ft<br>
            <strong>Total Weight:</strong> ${totalSystemLoad.toFixed(2)} lbs
        </div>
        
        <div class="result-group">
            <h3>POINT LOADS</h3>
            <strong>Point 1 (Left):</strong> ${F1.toFixed(2)} lbs<br>
            <strong>Point 2 (Right):</strong> ${F2.toFixed(2)} lbs
        </div>
    `;
});

// Run visual update once on load to establish baseline state
updateVisuals();