// --- DATA STORAGE (Simulating Database) ---
let beneficiaries = [
    { id: 'BEN-8842', name: 'Maria Santos', address: 'Nabua, CamSur', dob: '1985-04-12', status: 'Verified', projects: [] },
    { id: 'BEN-1024', name: 'Juan Dela Cruz', address: 'Iriga City', dob: '1990-08-22', status: 'Verified', projects: [] }
];

let projects = [
    { id: 'PROJ-101', name: 'Typhoon Relief Operation', status: 'Active', budget: 50000, beneficiaryCount: 0 },
    { id: 'PROJ-102', name: 'Education Scholarship 2025', status: 'Planning', budget: 0, beneficiaryCount: 0 }
];

let donations = [
    { id: 'DON-501', donor: 'Global Aid Fund', amount: 50000, type: 'Restricted', project: 'PROJ-101', date: '2023-12-01' }
];

let activityLog = [
    { type: 'System', desc: 'System Initialized', date: '2023-12-01' },
    { type: 'DTS', desc: 'Received 50,000 from Global Aid Fund', date: '2023-12-01' }
];

// --- INIT & UTILS ---
document.addEventListener('DOMContentLoaded', () => {
    // Set Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('en-US', options);
    
    refreshAll();
});

function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('section').forEach(sec => sec.classList.add('hidden'));
    // Remove active class from nav
    document.querySelectorAll('.nav-links a').forEach(nav => nav.classList.remove('active'));

    // Show selected
    document.getElementById(sectionId).classList.remove('hidden');
    document.getElementById('nav-' + sectionId).classList.add('active');
}

function generateID(prefix) {
    return prefix + '-' + Math.floor(1000 + Math.random() * 9000); // 4 digit random
}

function getDateToday() {
    return new Date().toISOString().split('T')[0];
}

function logActivity(type, desc) {
    activityLog.unshift({ type, desc, date: getDateToday() });
    renderDashboard();
}

function refreshAll() {
    renderDashboard();
    renderBRS();
    renderDTS();
    renderMNE();
    updateDropdowns();
}

// --- NOTIFICATION SYSTEM ---
function showNotification(message, type = 'success') {
    const container = document.getElementById('notification-container');
    
    // Create Toast Element
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icons based on type
    let iconClass = 'fa-check-circle';
    let title = 'Success';
    
    if (type === 'error') {
        iconClass = 'fa-exclamation-circle';
        title = 'Error';
    } else if (type === 'info') {
        iconClass = 'fa-info-circle';
        title = 'Information';
    }

    toast.innerHTML = `
        <i class="fas ${iconClass} fa-lg"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <i class="fas fa-times toast-close" onclick="this.parentElement.remove()"></i>
    `;

    container.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.4s ease forwards';
        toast.addEventListener('animationend', () => {
            if(toast.parentElement) toast.remove();
        });
    }, 4000);
}

// --- RENDER FUNCTIONS ---

function renderDashboard() {
    // Counters
    document.getElementById('dash-total-beneficiaries').innerText = beneficiaries.length;
    
    const totalFunds = donations.reduce((sum, d) => sum + Number(d.amount), 0);
    document.getElementById('dash-total-donations').innerText = 'PHP ' + totalFunds.toLocaleString();
    
    const activeProj = projects.filter(p => p.status === 'Active').length;
    document.getElementById('dash-active-projects').innerText = activeProj;

    // Activity Log
    const logBody = document.getElementById('activity-log');
    logBody.innerHTML = '';
    activityLog.slice(0, 5).forEach(log => {
        // Map types to badges
        let badgeClass = 'status-unrestricted';
        if(log.type === 'BRS') badgeClass = 'status-verified';
        if(log.type === 'M&E') badgeClass = 'status-pending';
        if(log.type === 'DTS') badgeClass = 'status-verified';

        logBody.innerHTML += `
            <tr>
                <td><span class="status-badge ${badgeClass}">${log.type}</span></td>
                <td>${log.desc}</td>
                <td style="color:#64748b; font-size:0.85rem;">${log.date}</td>
            </tr>
        `;
    });
}

function renderBRS() {
    const tbody = document.getElementById('beneficiary-table-body');
    tbody.innerHTML = '';
    beneficiaries.forEach(b => {
        const linkedProjs = b.projects.length > 0 ? 
            `<span style="color:var(--primary); font-weight:600;">${b.projects.length} Projects</span>` : 
            '<span style="color:#94a3b8">None</span>';
        
        tbody.innerHTML += `
            <tr>
                <td style="font-family:'Courier New'; font-weight:bold;">${b.id}</td>
                <td><div style="font-weight:500;">${b.name}</div><div style="font-size:0.8rem; color:#64748b;">Born: ${b.dob}</div></td>
                <td>${b.address}</td>
                <td><span class="status-badge status-verified"><i class="fas fa-check"></i> ${b.status}</span></td>
                <td>${linkedProjs}</td>
            </tr>
        `;
    });
}

function renderDTS() {
    const tbody = document.getElementById('donation-table-body');
    tbody.innerHTML = '';
    donations.forEach(d => {
        const badgeClass = d.type === 'Restricted' ? 'status-restricted' : 'status-unrestricted';
        
        const projObj = projects.find(p => p.id === d.project);
        const projName = projObj ? projObj.name : 'General Fund';

        tbody.innerHTML += `
            <tr>
                <td style="font-family:'Courier New';">${d.id}</td>
                <td style="font-weight:500;">${d.donor}</td>
                <td style="font-weight:bold;">PHP ${Number(d.amount).toLocaleString()}</td>
                <td><span class="status-badge ${badgeClass}">${d.type}</span></td>
                <td>${projName}</td>
            </tr>
        `;
    });
}

function renderMNE() {
    const tbody = document.getElementById('project-table-body');
    tbody.innerHTML = '';
    projects.forEach(p => {
        let statusColor = 'status-pending';
        if(p.status === 'Active') statusColor = 'status-verified';
        if(p.status === 'Completed') statusColor = 'status-unrestricted';

        tbody.innerHTML += `
            <tr>
                <td style="font-family:'Courier New';">${p.id}</td>
                <td style="font-weight:600;">${p.name}</td>
                <td><span class="status-badge ${statusColor}">${p.status}</span></td>
                <td>PHP ${p.budget.toLocaleString()}</td>
                <td>${p.beneficiaryCount} Linked</td>
                <td>
                    <button class="btn btn-sm btn-outline" onclick="openProjectModal('${p.id}')">
                        <i class="fas fa-eye"></i> Details
                    </button>
                </td>
            </tr>
        `;
    });
}

function updateDropdowns() {
    const dtsSelect = document.getElementById('d-project-select');
    const linkProjSelect = document.getElementById('link-project-select');
    
    // Save current selection if any
    const currentDTS = dtsSelect.value;
    const currentLink = linkProjSelect.value;

    let dtsHtml = '<option value="">General Fund (No Specific Project)</option>';
    let linkHtml = '<option value="">Select Project...</option>';

    projects.forEach(p => {
        const opt = `<option value="${p.id}">${p.name} (${p.status})</option>`;
        dtsHtml += opt;
        linkHtml += opt;
    });

    dtsSelect.innerHTML = dtsHtml;
    linkProjSelect.innerHTML = linkHtml;

    const linkBenSelect = document.getElementById('link-beneficiary-select');
    let benHtml = '<option value="">Select Beneficiary...</option>';
    beneficiaries.forEach(b => {
        benHtml += `<option value="${b.id}">${b.name} (${b.id})</option>`;
    });
    linkBenSelect.innerHTML = benHtml;
}

// --- FORM HANDLERS ---

document.getElementById('brs-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newBen = {
        id: generateID('BEN'),
        name: document.getElementById('b-name').value,
        address: document.getElementById('b-address').value,
        dob: document.getElementById('b-dob').value,
        status: 'Verified',
        projects: []
    };
    beneficiaries.push(newBen);
    logActivity('BRS', `Registered new beneficiary: ${newBen.name}`);
    
    showNotification(`Beneficiary ${newBen.name} successfully registered with ID ${newBen.id}`, 'success');
    
    document.getElementById('brs-form').reset();
    refreshAll();
});

document.getElementById('dts-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById('d-amount').value);
    const projId = document.getElementById('d-project-select').value;
    
    const newDon = {
        id: generateID('DON'),
        donor: document.getElementById('d-donor').value,
        amount: amount,
        type: document.getElementById('d-type').value,
        project: projId || 'General',
        date: getDateToday()
    };
    donations.push(newDon);

    if(projId) {
        const projIndex = projects.findIndex(p => p.id === projId);
        if(projIndex > -1) {
            projects[projIndex].budget += amount;
        }
    }

    logActivity('DTS', `Received donation from ${newDon.donor}`);
    
    showNotification('Donation successfully logged and allocated.', 'success');

    document.getElementById('dts-form').reset();
    refreshAll();
});

document.getElementById('project-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newProj = {
        id: generateID('PROJ'),
        name: document.getElementById('p-name').value,
        status: document.getElementById('p-status').value,
        budget: 0,
        beneficiaryCount: 0
    };
    projects.push(newProj);
    logActivity('M&E', `Created new project: ${newProj.name}`);
    
    showNotification('New project initialized successfully.', 'success');
    
    document.getElementById('project-form').reset();
    refreshAll();
});

document.getElementById('link-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const projId = document.getElementById('link-project-select').value;
    const benId = document.getElementById('link-beneficiary-select').value;

    const proj = projects.find(p => p.id === projId);
    
    // Check constraints
    if(!proj) return;
    if(proj.status !== 'Active') {
        showNotification('Action Failed: You can only assign beneficiaries to ACTIVE projects.', 'error');
        return;
    }

    const ben = beneficiaries.find(b => b.id === benId);
    
    if(!ben.projects.includes(proj.name)) {
        ben.projects.push(proj.name);
        proj.beneficiaryCount++;
        logActivity('M&E', `Assigned ${ben.name} to ${proj.name}`);
        
        showNotification(`${ben.name} has been linked to ${proj.name}.`, 'success');
    } else {
        showNotification('This beneficiary is already assigned to this project.', 'info');
    }

    document.getElementById('link-form').reset();
    refreshAll();
});

// --- MODAL LOGIC ---

function openProjectModal(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const linkedBeneficiaries = beneficiaries.filter(b => b.projects.includes(project.name));
    const linkedDonations = donations.filter(d => d.project === projectId);

    // Build Beneficiary HTML
    let benHtml = `<div style="text-align:center; padding:20px; color:#94a3b8; background:#f8fafc; border-radius:6px;">No beneficiaries linked yet.</div>`;
    if (linkedBeneficiaries.length > 0) {
        benHtml = `
            <table class="table-responsive">
                <thead>
                    <tr><th>Name</th><th>Address</th><th>Verification</th></tr>
                </thead>
                <tbody>
                    ${linkedBeneficiaries.map(b => `
                        <tr>
                            <td style="font-weight:500">${b.name}</td>
                            <td>${b.address}</td>
                            <td><span class="status-badge status-verified">Verified</span></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    // Build Donation HTML
    let donHtml = `<div style="text-align:center; padding:20px; color:#94a3b8; background:#f8fafc; border-radius:6px;">No specific donations allocated.</div>`;
    if (linkedDonations.length > 0) {
        donHtml = `
            <table class="table-responsive">
                <thead>
                    <tr><th>Donor</th><th>Date</th><th>Amount</th></tr>
                </thead>
                <tbody>
                    ${linkedDonations.map(d => `
                        <tr>
                            <td>${d.donor}</td>
                            <td>${d.date}</td>
                            <td style="font-weight:bold; color:var(--success);">+ PHP ${d.amount.toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    const modalBody = `
        <div class="modal-section">
            <div style="display:flex; gap:20px; background:#f1f5f9; padding:20px; border-radius:12px; margin-bottom:20px;">
                <div>
                    <div style="font-size:0.75rem; text-transform:uppercase; color:#64748b;">Current Status</div>
                    <div style="font-weight:bold; color:var(--primary); font-size:1.1rem;">${project.status}</div>
                </div>
                <div style="border-left:1px solid #cbd5e1; padding-left:20px;">
                    <div style="font-size:0.75rem; text-transform:uppercase; color:#64748b;">Total Budget</div>
                    <div style="font-weight:bold; color:var(--text-main); font-size:1.1rem;">PHP ${project.budget.toLocaleString()}</div>
                </div>
            </div>
        </div>

        <div class="modal-section">
            <h4>Linked Beneficiaries (${linkedBeneficiaries.length})</h4>
            ${benHtml}
        </div>

        <div class="modal-section" style="border-bottom:none;">
            <h4>Funding Sources</h4>
            ${donHtml}
        </div>
    `;

    document.getElementById('modal-title').innerText = project.name;
    document.getElementById('modal-body').innerHTML = modalBody;
    document.getElementById('project-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('project-modal').classList.add('hidden');
}