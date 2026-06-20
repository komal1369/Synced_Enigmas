// High-quality public Unsplash CDN images for field actions, before/after logs, and user avatars
const imageAssets = {
  waterBefore: "images/water.jpg",
  waterAfter: "images/water2.png",
  potholeBefore: "images/pothole.webp",
  potholeAfter: "images/pt2.png",
  avatarWoman: "images/patel.avif",
  avatarMan: "images/sharma.webp",
  ngoLogo1: "images/ngo1.avif",
  ngoLogo2: "images/ngo2.avif"
};

const proofLogs = [
  { title: "Mansarovar Sector 5 Water Station", responder: "Priya Patel", before: imageAssets.waterBefore, after: imageAssets.waterAfter },
  { title: "Malviya Nagar Lane 4 Asphalt Patch", responder: "Green Earth Alliance", before: imageAssets.potholeBefore, after: imageAssets.potholeAfter }
];

const leaderProfiles = [
  { id: "p-1", name: "Priya Patel", karma: 2450, type: "Ind", avatar: imageAssets.avatarWoman, bio: "Highest KP Individual. Priya is a systems engineer who dedicates her weekends to public water security pipeline tracking. She has resolved 34 field water anomalies across Jaipur in the past year." },
  { id: "p-2", name: "Rahul Sharma", karma: 940, type: "Ind", avatar: imageAssets.avatarMan, bio: "Rahul is a computer engineering student specialized in hyper-local street pavement repair alerts and micro-incident routing metrics." },
  { id: "p-3", name: "Green Earth Alliance", karma: 5890, type: "NGO", avatar: imageAssets.ngoLogo1, bio: "Highest KP Registered NGO. This urban development collective manages large-scale lake cleanup routines and public road optimization frameworks across major metro sectors." },
  { id: "p-4", name: "Civic Care Foundation", karma: 2890, type: "NGO", avatar: imageAssets.ngoLogo2, bio: "A verified network of emergency structural technicians handling structural maintenance and neighborhood utility blockages." }
];

let targetRequestPool = [];
const PERMITTED_TRAFFIC_LIMIT = 5;

// Theme toggle pipeline handling
function toggleThemePipeline() {
  const checkbox = document.getElementById('theme-toggle-checkbox');
  if (checkbox.checked) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

// Global module routing system
function routeToModule(moduleId) {
  document.querySelectorAll('.page-module').forEach(m => m.classList.remove('active-module'));
  document.querySelectorAll('.btn-sidebar').forEach(b => b.classList.remove('active'));

  const target = document.getElementById(moduleId);
  if (target) target.classList.add('active-module');

  if (moduleId === 'home-page') {
    document.getElementById('menu-home').classList.add('active');
    renderHomeComponents();
  }
  if (moduleId === 'citizen-page') document.getElementById('menu-citizen').classList.add('active');
  if (moduleId === 'volunteer-page') document.getElementById('menu-volunteer').classList.add('active');
}

function renderHomeComponents() {
  const galleryRoot = document.getElementById('proof-gallery-root');
  if (galleryRoot) {
    galleryRoot.innerHTML = proofLogs.map(log => `
      <div class="proof-card">
        <h4 style="font-size:1.05rem; font-weight:800; tracking: -0.01em;">${log.title}</h4>
        <p style="font-size:0.75rem; color:var(--text-muted); margin-top:4px; font-weight: 600;">Verified fix by ${log.responder}</p>
        <div class="proof-split-images">
          <div class="proof-img-box"><span>Before Help</span><img src="${log.before}" alt="Before view"></div>
          <div class="proof-img-box"><span>After Help</span><img src="${log.after}" alt="After view"></div>
        </div>
      </div>
    `).join('');
  }

  const indRoot = document.getElementById('individual-leaderboard-root');
  const ngoRoot = document.getElementById('ngo-leaderboard-root');
  
  if(indRoot && ngoRoot) {
    indRoot.innerHTML = leaderProfiles.filter(p => p.type === 'Ind').map(p => `
      <div class="leader-row" onclick="openProfileModal('${p.id}')">
        <div class="leader-profile">
          <img src="${p.avatar}" class="leader-avatar" alt="Volunteer avatar">
          <div><h4 style="font-size:1rem; font-weight:700;">${p.name}</h4><p style="font-size:0.75rem; color:var(--text-muted); font-weight: 600; margin-top: 2px;">Active Field Responder</p></div>
        </div>
        <span class="leader-badge">${p.karma} KP</span>
      </div>
    `).join('');

    ngoRoot.innerHTML = leaderProfiles.filter(p => p.type === 'NGO').map(p => `
      <div class="leader-row" onclick="openProfileModal('${p.id}')">
        <div class="leader-profile">
          <img src="${p.avatar}" class="leader-avatar" alt="NGO branding">
          <div><h4 style="font-size:1rem; font-weight:700;">${p.name}</h4><p style="font-size:0.75rem; color:var(--text-muted); font-weight: 600; margin-top: 2px;">Registered Task Force</p></div>
        </div>
        <span class="leader-badge">${p.karma} KP</span>
      </div>
    `).join('');
  }
}

// Citizen reporting mechanics
function processCitizenFormPipeline(event) {
  event.preventDefault();

  const titleInput = document.getElementById('citizen-headline').value;
  const addressInput = document.getElementById('citizen-address').value;

  document.getElementById('display-post-title').textContent = titleInput;
  document.getElementById('display-post-loc').textContent = `📍 Area Coordinates: ${addressInput}`;

  document.getElementById('citizen-form-stage').style.display = 'none';
  document.getElementById('citizen-match-stage').style.display = 'block';

  compileNearbyResponderCards();
}

function compileNearbyResponderCards() {
  const rootTarget = document.getElementById('citizen-match-list-root');
  if (!rootTarget) return;

  rootTarget.innerHTML = leaderProfiles.map(res => {
    const isAsked = targetRequestPool.includes(res.id);
    return `
      <div class="leader-row" style="cursor: default;">
        <div class="leader-profile" onclick="openProfileModal('${res.id}')" style="cursor:pointer;">
          <img src="${res.avatar}" class="leader-avatar" alt="User avatar">
          <div>
            <h4 style="font-size:1rem; font-weight:700; color: var(--text-main);">${res.name} ${res.type === 'NGO' ? '<span style="font-size:9px; color:var(--blue-primary); margin-left:6px; border:1px solid; padding:1px 5px; border-radius:4px; font-weight:800; background: var(--bg-surface);">NGO</span>':''}</h4>
            <p style="font-size:0.75rem; color:var(--text-muted); font-weight:600; margin-top:2px;">Surrounding Area Squad Responders</p>
          </div>
        </div>
        <button class="ask-responder-btn ${isAsked ? 'active-requested' : ''}" onclick="toggleDirectIncidentRequest('${res.id}')">
          ${isAsked ? '✓ Requested' : 'Ask for Help'}
        </button>
      </div>
    `;
  }).join('');
}

function toggleDirectIncidentRequest(responderId) {
  if (targetRequestPool.includes(responderId)) {
    targetRequestPool = targetRequestPool.filter(id => id !== responderId);
  } else if (targetRequestPool.length < PERMITTED_TRAFFIC_LIMIT) {
    targetRequestPool.push(responderId);
  } else {
    alert(`Traffic Control Limit: Direct support dispatches are capped at a maximum of ${PERMITTED_TRAFFIC_LIMIT} field units.`);
    return;
  }
  compileNearbyResponderCards();
}

function returnToReportingForm() {
  targetRequestPool = [];
  document.getElementById('citizen-match-stage').style.display = 'none';
  document.getElementById('internal-citizen-form').reset();
  document.getElementById('citizen-form-stage').style.display = 'block';
}

// Modal handling routines
function openProfileModal(profileId) {
  const profile = leaderProfiles.find(p => p.id === profileId);
  if (!profile) return;

  document.getElementById('modal-avatar-target').src = profile.avatar;
  document.getElementById('modal-name-target').textContent = profile.name;
  document.getElementById('modal-karma-target').textContent = `${profile.karma} Karma Points`;
  document.getElementById('modal-bio-target').textContent = profile.bio;

  document.getElementById('bio-modal-mask').style.display = 'flex';
}

function closeProfileModal() {
  document.getElementById('bio-modal-mask').style.display = 'none';
}

document.addEventListener("DOMContentLoaded", () => {
  renderHomeComponents();
});