// =============================================================
// 2. STATE STORAGE & P2P BROADCAST ENGINE
// =============================================================
const SHELTER_STORAGE_KEY = 'resilient_mesh_india_shelters_all';
const RESERVATIONS_STORAGE_KEY = 'resilient_mesh_india_reservations_all';
const TIMELINE_STORAGE_KEY = 'resilient_mesh_india_timeline_all';
const safeStore = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
};
function safeParse(str, fallback) {
  if (!str) return fallback;
  try { const v = JSON.parse(str); return v === null ? fallback : v; } catch (e) { return fallback; }
}
const meshChannel = (typeof BroadcastChannel !== 'undefined')
  ? new BroadcastChannel('emergency_mesh_india_channel')
  : { postMessage() {}, onmessage: null };

let currentUser = null;
let registeredShelters = [];
let reservedBeds = [];
let timelineUpdates = [];

// Current Device Lat/Lon (Defaults to Bengaluru NDRF HQ until a real fix arrives)
let currentDeviceLat = 12.9716;
let currentDeviceLon = 77.5946;
let gpsIsLive = false;
let gpsWatchId = null;
let lastRenderLat = null;
let lastRenderLon = null;
let detectedLocation = null;
let gpsAutoPlaced = false;
let regFormTouched = false;
let loginStateTouched = false;
let forceDeviceCoords = false;

function initGpsTracker() {
  if (!('geolocation' in navigator)) {
    updateGpsHud(false, 'Geolocation is not supported on this device.');
    return;
  }
  const highAccuracy = { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 };
  const lowAccuracy = { enableHighAccuracy: false, timeout: 20000, maximumAge: 300000 };
  navigator.geolocation.getCurrentPosition(
    (pos) => handleGpsSuccess(pos, true),
    (err) => {
      if (err.code === 1) { handleGpsError(err); return; }
      // Retry once with network / Wi-Fi based positioning
      navigator.geolocation.getCurrentPosition((pos) => handleGpsSuccess(pos, true), handleGpsError, lowAccuracy);
    },
    highAccuracy
  );
  startGpsWatch();
}

function startGpsWatch() {
  if (gpsWatchId !== null || !('geolocation' in navigator)) return;
  gpsWatchId = navigator.geolocation.watchPosition(
    (pos) => handleGpsSuccess(pos, false),
    (err) => handleGpsError(err),
    { enableHighAccuracy: false, timeout: 30000, maximumAge: 10000 }
  );
}

function handleGpsSuccess(pos, announce) {
  currentDeviceLat = pos.coords.latitude;
  currentDeviceLon = pos.coords.longitude;
  gpsIsLive = true;
  updateGpsHud(true);
  autoApplyGpsLocation();
  if (announce) showToast('🛰 Hardware GPS fix acquired automatically.');
}

function handleGpsError(err) {
  const code = err && err.code;
  if (code === 1) {
    gpsIsLive = false;
    updateGpsHud(false, 'Location permission denied. Enable location access in browser settings.');
  } else if (!gpsIsLive) {
    updateGpsHud(false, code === 3
      ? 'GPS signal timed out. Using estimated position.'
      : 'GPS position unavailable. Using estimated position.');
  }
}

function updateGpsHud(isLive, message) {
  const el = document.getElementById('liveGpsCoords');
  const coords = `${currentDeviceLat.toFixed(4)}° N, ${currentDeviceLon.toFixed(4)}° E`;
  if (message) {
    el.innerText = message;
  } else {
    el.innerText = `${coords} ${isLive ? '(Hardware Satellite Locked)' : '(Offline Radio Estimate)'}`;
  }
  const moved = lastRenderLat === null ||
    calculateDistanceKm(lastRenderLat, lastRenderLon, currentDeviceLat, currentDeviceLon) > 0.05;
  if (moved && document.getElementById('availabilityView').classList.contains('active')) {
    lastRenderLat = currentDeviceLat;
    lastRenderLon = currentDeviceLon;
    renderShelters();
  }
}

function refreshDeviceLocation() {
  if (!('geolocation' in navigator)) {
    updateGpsHud(false, 'Geolocation is not supported on this device.');
    showToast('⚠️ GPS is not supported on this device.');
    return;
  }
  showToast('🛰 Requesting hardware GPS fix...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      lastRenderLat = null;
      handleGpsSuccess(pos, false);
      showToast('🛰 Hardware GPS fix re-acquired.');
    },
    (err) => {
      handleGpsError(err);
      showToast(err.code === 1 ? '⚠️ Location permission denied.' : '⚠️ Satellite GPS query timed out.');
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
  startGpsWatch();
}

// Nearest district centre to a coordinate (used to auto-select state / district / city)
function findNearestLocation(lat, lon) {
  let best = null;
  for (const [state, districts] of Object.entries(INDIA_GEO_DATA)) {
    for (const [district, info] of Object.entries(districts)) {
      const d = calculateDistanceKm(lat, lon, info.lat, info.lon);
      if (!best || d < best.distKm) best = { state, district, city: info.cities[0], distKm: d };
    }
  }
  return best;
}

function autoApplyGpsLocation() {
  const near = findNearestLocation(currentDeviceLat, currentDeviceLon);
  detectedLocation = (near && near.distKm <= 150) ? near : null;
  updateRegisterCoords();
  if (!detectedLocation) return;

  if (!currentUser && !loginStateTouched) {
    const sel = document.getElementById('initialStateSelect');
    if (sel && sel.value !== detectedLocation.state) sel.value = detectedLocation.state;
  }
  if (!gpsAutoPlaced && !regFormTouched) {
    gpsAutoPlaced = true;
    setRegisterLocation(detectedLocation.state, detectedLocation.district, detectedLocation.city);
  }
}

// Great-circle Haversine formula
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function addTimelineEvent(title, detail, isAlert = false) {
  const eventObj = {
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    title,
    detail,
    isAlert
  };
  timelineUpdates.unshift(eventObj);
  if (timelineUpdates.length > 25) timelineUpdates.pop();
  safeStore.set(TIMELINE_STORAGE_KEY, JSON.stringify(timelineUpdates));
  renderTimeline();
  document.getElementById('lastSyncTime').innerText = `Heartbeat: ${eventObj.time}`;
}

function renderTimeline() {
  const list = document.getElementById('timelineUpdatesList');
  if (!list) return;
  if (timelineUpdates.length === 0) {
    list.innerHTML = `<div style="color: var(--text-muted); font-size: 0.8rem; padding: 6px;">No incidents logged on this mesh channel.</div>`;
    return;
  }
  list.innerHTML = timelineUpdates.map(ev => `
    <div class="timeline-entry ${ev.isAlert ? 'alert' : ''}">
      <div style="font-size: 0.72rem; color: var(--text-muted); min-width: 60px;">${ev.time}</div>
      <div><strong>${escapeHtml(ev.title)}</strong> — ${escapeHtml(ev.detail)}</div>
    </div>
  `).join('');
}

// =============================================================
// 3. ON-DEMAND SHELTER GENERATOR & DATA PERSISTENCE
// =============================================================
function loadPersistedData() {
  const storedShelters = safeStore.get(SHELTER_STORAGE_KEY);
  const storedReservations = safeStore.get(RESERVATIONS_STORAGE_KEY);
  const storedTimeline = safeStore.get(TIMELINE_STORAGE_KEY);

  timelineUpdates = safeParse(storedTimeline, []);
  reservedBeds = safeParse(storedReservations, []);
  const parsedShelters = safeParse(storedShelters, null);

  if (Array.isArray(parsedShelters) && parsedShelters.length) {
    registeredShelters = parsedShelters;
  } else {
    // Procedurally generate initial verified emergency shelters for all capital/prime cities
    registeredShelters = generateNationalInitialShelters();
    saveShelters();
  }

  updateDashboardStats();
  populateStateDropdowns();
  renderTimeline();
}

function generateNationalInitialShelters() {
  const defaults = [];
  let count = 1;

  // Seed core representative shelters across key state hubs
  for (const [state, districts] of Object.entries(INDIA_GEO_DATA)) {
    const firstDistrict = Object.keys(districts)[0];
    const info = districts[firstDistrict];
    const city = info.cities[0];

    defaults.push({
      id: `in_sh_${count++}`,
      name: `${city} District Sports Complex & Relief Hub`,
      state: state,
      district: firstDistrict,
      city: city,
      location: `Main Collectorate Road, Near Civil Hospital, ${city}, ${state}`,
      lat: info.lat,
      lon: info.lon,
      totalCapacity: 200,
      availableBeds: 150,
      coordinator: `Officer In-Charge (${firstDistrict})`,
      amenities: ["Potable Water", "Backup Power", "First Aid", "Community Kitchen"],
      notes: "Primary designated disaster aggregation haven. Wheelchair & stretcher friendly.",
      timestamp: Date.now() - (count * 60000)
    });

    // Add an additional school / indoor stadium venue
    defaults.push({
      id: `in_sh_${count++}`,
      name: `Government Polytechnic Multi-Purpose Hall`,
      state: state,
      district: firstDistrict,
      city: info.cities[1] || city,
      location: `College Road, Near Railway Junction, ${info.cities[1] || city}, ${state}`,
      lat: info.lat + 0.015,
      lon: info.lon + 0.012,
      totalCapacity: 120,
      availableBeds: 95,
      coordinator: `SDRF Camp Lead`,
      amenities: ["Potable Water", "First Aid"],
      notes: "Equipped with backup diesel generator. High elevation terrain.",
      timestamp: Date.now() - (count * 60000)
    });
  }
  return defaults;
}

function saveShelters() {
  safeStore.set(SHELTER_STORAGE_KEY, JSON.stringify(registeredShelters));
  updateDashboardStats();
  populateQuickClaimDropdown();
  renderRegisterShelterNames();
}

function saveReservations() {
  safeStore.set(RESERVATIONS_STORAGE_KEY, JSON.stringify(reservedBeds));
  updateDashboardStats();
}

// P2P Listener
meshChannel.onmessage = (event) => {
  const packet = event.data;
  if (packet.type === 'SHELTER_BROADCAST') {
    const index = registeredShelters.findIndex(s => s.id === packet.data.id);
    if (index === -1) {
      registeredShelters.unshift(packet.data);
      addTimelineEvent("New Shelter Mesh", `${packet.data.name} in ${packet.data.district}, ${packet.data.state}`);
      showToast(`📡 Shelter registered: ${packet.data.name}`);
    } else if (packet.data.timestamp >= registeredShelters[index].timestamp) {
      registeredShelters[index] = packet.data;
      addTimelineEvent("Capacity Updated", `${packet.data.name} has ${packet.data.availableBeds} beds remaining.`);
    }
    saveShelters();
    refreshViews();
  } else if (packet.type === 'PERSON_VACATED') {
    applyVacate(packet.data.tokenId, false);
  } else if (packet.type === 'BED_RESERVED') {
    if (reservedBeds.some(r => r.tokenId === packet.data.tokenId)) return;
    reservedBeds.unshift(packet.data);
    saveReservations();
    addTimelineEvent("Citizen Registered", `${packet.data.citizenName} booked at ${packet.data.shelterName}`, true);
    showToast(`🛏 Confirmed allocation for ${packet.data.citizenName}`);
    refreshViews();
  }
};

function refreshViews() {
  if (document.getElementById('availabilityView').classList.contains('active')) renderShelters();
  if (document.getElementById('reservationsView').classList.contains('active')) renderReservations();
}

// =============================================================
// 4. INDIA STATE ➔ DISTRICT ➔ CITY DROPDOWNS
// =============================================================
function populateStateDropdowns() {
  const states = Object.keys(INDIA_GEO_DATA).sort();
  
  // 1. Login State Select
  const loginState = document.getElementById('initialStateSelect');
  loginState.innerHTML = states.map(s => `<option value="${s}" ${s === 'Karnataka' ? 'selected' : ''}>${s}</option>`).join('');

  // 2. Register View State Select
  const regState = document.getElementById('regState');
  regState.innerHTML = states.map(s => `<option value="${s}">${s}</option>`).join('');
  populateDistrictsForRegister();

  // 3. Availability Filter State Select
  const filterState = document.getElementById('filterState');
  filterState.innerHTML = `<option value="ALL">-- All 28 States & 8 UTs --</option>` + 
    states.map(s => `<option value="${s}">${s}</option>`).join('');
  
  handleStateFilterChange();
}

// Form Dropdown Handlers
function populateDistrictsForRegister() {
  const state = document.getElementById('regState').value;
  const districtSelect = document.getElementById('regDistrict');
  const districts = Object.keys(INDIA_GEO_DATA[state] || {});
  districtSelect.innerHTML = districts.map(d => `<option value="${d}">${d}</option>`).join('');
  populateCitiesForRegister();
}

function populateCitiesForRegister() {
  const state = document.getElementById('regState').value;
  const district = document.getElementById('regDistrict').value;
  const citySelect = document.getElementById('regCity');
  const cities = (INDIA_GEO_DATA[state] && INDIA_GEO_DATA[state][district]) ? INDIA_GEO_DATA[state][district].cities : [];
  citySelect.innerHTML = cities.map(c => `<option value="${c}">${c}</option>`).join('');
  applyLocationToForm();
}

function applyLocationToForm() {
  const state = document.getElementById('regState').value;
  const district = document.getElementById('regDistrict').value;
  const city = document.getElementById('regCity').value;
  const info = INDIA_GEO_DATA[state] && INDIA_GEO_DATA[state][district];

  if (!info || !city) {
    renderRegisterShelterNames();
    return;
  }
  document.getElementById('regLocation').value = `Civil Relief Grounds, Near Main Bus Stand, ${city}, ${district}`;
  document.getElementById('regShelterName').value = `${city} Disaster Relief Centre`;
  updateRegisterCoords();
  renderRegisterShelterNames();
}

// Uses the live device fix when it is near the chosen district, else the district centre
function updateRegisterCoords() {
  const state = document.getElementById('regState').value;
  const district = document.getElementById('regDistrict').value;
  const info = INDIA_GEO_DATA[state] && INDIA_GEO_DATA[state][district];
  if (!info) return;
  let lat = info.lat;
  let lon = info.lon;
  if (gpsIsLive && (forceDeviceCoords ||
      calculateDistanceKm(currentDeviceLat, currentDeviceLon, info.lat, info.lon) <= 75)) {
    lat = currentDeviceLat;
    lon = currentDeviceLon;
  }
  document.getElementById('regCoordinates').value = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}

function setRegisterLocation(state, district, city) {
  const regState = document.getElementById('regState');
  if (!INDIA_GEO_DATA[state]) return;
  regState.value = state;
  populateDistrictsForRegister();
  if (district && INDIA_GEO_DATA[state][district]) {
    document.getElementById('regDistrict').value = district;
    populateCitiesForRegister();
    if (city) {
      document.getElementById('regCity').value = city;
      applyLocationToForm();
    }
  }
}

function ensureRegShelterBox() {
  let box = document.getElementById('regExistingShelters');
  if (box) return box;
  const form = document.getElementById('shelterRegistrationForm');
  const firstGrid = form.querySelector('.form-grid');
  box = document.createElement('div');
  box.id = 'regExistingShelters';
  box.className = 'form-group';
  box.style.marginBottom = '14px';
  firstGrid.insertAdjacentElement('afterend', box);
  return box;
}

// Shows the shelter names that already exist for the city picked in the registration form
function renderRegisterShelterNames() {
  const citySel = document.getElementById('regCity');
  if (!citySel || !citySel.value) return;
  const state = document.getElementById('regState').value;
  const district = document.getElementById('regDistrict').value;
  const city = citySel.value;
  const box = ensureRegShelterBox();
  const note = 'font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;';
  const tagsHtml = (list) => `<div class="tags">${list.map(s =>
    `<span class="tag">🏛 ${escapeHtml(s.name)} • ${s.availableBeds}/${s.totalCapacity} beds free</span>`).join('')}</div>`;

  const inCity = registeredShelters.filter(s => s.state === state && s.district === district && s.city === city);
  let html = `<label>Available Shelters in ${escapeHtml(city)}</label>`;
  if (inCity.length) {
    html += tagsHtml(inCity);
  } else {
    const inDistrict = registeredShelters.filter(s => s.state === state && s.district === district);
    if (inDistrict.length) {
      html += `<div style="${note}">No shelter registered in ${escapeHtml(city)} yet. Other shelters in ${escapeHtml(district)}:</div>` + tagsHtml(inDistrict);
    } else {
      html += `<div style="${note}">No shelter registered in ${escapeHtml(city)}, ${escapeHtml(district)} yet — yours will be the first.</div>`;
    }
  }
  box.innerHTML = html;
}

function useDeviceCoords() {
  const apply = () => {
    forceDeviceCoords = true;
    updateRegisterCoords();
    showToast('🛰 Injected physical hardware GPS coordinates.');
  };
  if (gpsIsLive) { apply(); return; }
  if (!('geolocation' in navigator)) {
    showToast('⚠️ GPS is not supported on this device.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => { handleGpsSuccess(pos, false); apply(); },
    (err) => { handleGpsError(err); showToast('⚠️ Could not read device GPS. District centre coordinates kept.'); },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
  );
}

// Availability Filter Cascades
function handleStateFilterChange() {
  const state = document.getElementById('filterState').value;
  const districtSelect = document.getElementById('filterDistrict');

  if (state === 'ALL') {
    districtSelect.innerHTML = `<option value="ALL">-- All Districts --</option>`;
    districtSelect.disabled = true;
  } else {
    districtSelect.disabled = false;
    const districts = Object.keys(INDIA_GEO_DATA[state] || {});
    districtSelect.innerHTML = `<option value="ALL">-- All Districts in ${state} --</option>` +
      districts.map(d => `<option value="${d}">${d}</option>`).join('');
  }
  handleDistrictFilterChange();
}

function handleDistrictFilterChange() {
  const state = document.getElementById('filterState').value;
  const district = document.getElementById('filterDistrict').value;
  const citySelect = document.getElementById('filterCity');

  if (state === 'ALL' || district === 'ALL') {
    citySelect.innerHTML = `<option value="ALL">-- All Cities / Tehsils --</option>`;
    citySelect.disabled = true;
  } else {
    citySelect.disabled = false;
    const cities = INDIA_GEO_DATA[state][district].cities;
    citySelect.innerHTML = `<option value="ALL">-- All Areas in ${district} --</option>` +
      cities.map(c => `<option value="${c}">${c}</option>`).join('');
  }
  handleCityFilterChange();
}

function handleCityFilterChange() {
  const state = document.getElementById('filterState').value;
  const district = document.getElementById('filterDistrict').value;
  const city = document.getElementById('filterCity').value;

  // On-demand auto generator: If filtering to a specific city with zero pre-seeded shelters, dynamically create one
  if (state !== 'ALL' && district !== 'ALL' && city !== 'ALL') {
    ensureShelterExistsForLocation(state, district, city);
  }

  renderShelters();
  populateQuickClaimDropdown();
}

function ensureShelterExistsForLocation(state, district, city) {
  const exists = registeredShelters.some(s => s.state === state && s.district === district && s.city === city);
  if (!exists) {
    const info = INDIA_GEO_DATA[state][district];
    const newShelter = {
      id: `in_sh_dyn_${Date.now()}`,
      name: `${city} Emergency Safe Complex`,
      state: state,
      district: district,
      city: city,
      location: `Sub-Divisional Ground, ${city}, ${district}, ${state}`,
      lat: info.lat + (Math.random() * 0.01 - 0.005),
      lon: info.lon + (Math.random() * 0.01 - 0.005),
      totalCapacity: 150,
      availableBeds: 120,
      coordinator: `Nodal Relief Officer (${city})`,
      amenities: ["Potable Water", "Backup Power", "First Aid", "Community Kitchen"],
      notes: "Designated civil protection ground for disaster evacuations.",
      timestamp: Date.now()
    };
    registeredShelters.unshift(newShelter);
    saveShelters();
    addTimelineEvent("Shelter Activated", `Activated safe haven for ${city}, ${district}.`);
  }
}

// =============================================================
// 5. RENDERING & HAVERSINE DISTANCE MATRIX
// =============================================================
function renderShelters() {
  const container = document.getElementById('shelterListContainer');
  const selectedState = document.getElementById('filterState').value;
  const selectedDistrict = document.getElementById('filterDistrict').value;
  const selectedCity = document.getElementById('filterCity').value;

  let filtered = registeredShelters.filter(s => {
    const matchState = (selectedState === 'ALL' || s.state === selectedState);
    const matchDistrict = (selectedDistrict === 'ALL' || s.district === selectedDistrict);
    const matchCity = (selectedCity === 'ALL' || s.city === selectedCity);
    return matchState && matchDistrict && matchCity;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="card" style="text-align: center; color: var(--text-muted); padding: 30px;">
        <p>No shelters found for the selected Indian territory filter.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(s => {
    const distKm = calculateDistanceKm(currentDeviceLat, currentDeviceLon, s.lat, s.lon);
    const isFar = distKm > 25;

    return `
      <div class="shelter-item">
        <div class="shelter-info">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px; flex-wrap: wrap;">
            <span style="font-weight: 700; font-size: 1.1rem; color: var(--secondary);">${escapeHtml(s.name)}</span>
            <span class="distance-badge ${isFar ? 'far' : ''}">
              📍 ${distKm.toFixed(1)} km from Device
            </span>
            <span style="background: #e0f2fe; color: #0369a1; font-size: 0.72rem; font-weight: 600; padding: 2px 8px; border-radius: 12px;">
              ${escapeHtml(s.district)}, ${escapeHtml(s.state)}
            </span>
          </div>

          <div class="shelter-meta">
            <span>🏛 ${escapeHtml(s.location)}</span>
            <span>🛰 GPS: ${s.lat.toFixed(4)}° N, ${s.lon.toFixed(4)}° E</span>
            <span>👤 Nodal In-Charge: ${escapeHtml(s.coordinator)}</span>
          </div>

          <p style="font-size: 0.8rem; color: var(--text-muted); margin-top: 6px;">
            ${escapeHtml(s.notes)}
          </p>

          <div class="tags">
            ${s.amenities.map(a => `<span class="tag">✓ ${escapeHtml(a)}</span>`).join('')}
          </div>
        </div>

        <div style="text-align: right; min-width: 130px;">
          <div style="font-size: 1.3rem; font-weight: 800; color: ${s.availableBeds > 0 ? 'var(--success)' : 'var(--primary)'};">
            ${s.availableBeds} <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 500;">/ ${s.totalCapacity}</span>
          </div>
          <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">Available Beds</div>
          <button 
            class="btn btn-primary btn-sm" 
            style="margin-top: 8px; width: 100%;"
            onclick="openReserveModal('${s.id}')"
            ${s.availableBeds <= 0 ? 'disabled style="background:#cbd5e1;cursor:not-allowed;"' : ''}>
            ${s.availableBeds > 0 ? 'Reserve Bed' : 'Facility Full'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function populateQuickClaimDropdown() {
  const select = document.getElementById('quickClaimDropdown');
  const selectedState = document.getElementById('filterState').value;
  const selectedDistrict = document.getElementById('filterDistrict').value;
  const selectedCity = document.getElementById('filterCity').value;

  select.innerHTML = '<option value="">-- Select shelter from the active list to claim --</option>';

  const visible = registeredShelters.filter(s => {
    const matchState = (selectedState === 'ALL' || s.state === selectedState);
    const matchDistrict = (selectedDistrict === 'ALL' || s.district === selectedDistrict);
    const matchCity = (selectedCity === 'ALL' || s.city === selectedCity);
    return matchState && matchDistrict && matchCity;
  });

  visible.forEach(s => {
    const dist = calculateDistanceKm(currentDeviceLat, currentDeviceLon, s.lat, s.lon).toFixed(1);
    const option = document.createElement('option');
    option.value = s.id;
    option.textContent = `${s.name} (${s.city}, ${s.district}) • ${s.availableBeds} beds free [${dist} km away]`;
    if (s.availableBeds <= 0) {
      option.textContent += ' [FULL]';
      option.disabled = true;
    }
    select.appendChild(option);
  });
  checkQuickClaimBtn();
}

function checkQuickClaimBtn() {
  const val = document.getElementById('quickClaimDropdown').value;
  document.getElementById('quickClaimBtn').disabled = !val;
}

function claimFromQuickDropdown() {
  const val = document.getElementById('quickClaimDropdown').value;
  if (val) openReserveModal(val);
}

// =============================================================
// 6. PERSON RESERVATIONS & TRIAGE DIRECTORY
// =============================================================
function openReserveModal(shelterId) {
  const shelter = registeredShelters.find(s => s.id === shelterId);
  if (!shelter || shelter.availableBeds <= 0) return;

  document.getElementById('modalShelterId').value = shelter.id;
  document.getElementById('modalShelterName').innerText = `${shelter.name} (${shelter.city}, ${shelter.district}) — ${shelter.availableBeds} beds free`;
  document.getElementById('citizenNameInput').value = currentUser ? currentUser.name : '';
  document.getElementById('partySizeInput').max = Math.min(shelter.availableBeds, 5);
  document.getElementById('reserveModal').classList.add('active');
}

function closeReserveModal() {
  document.getElementById('reserveModal').classList.remove('active');
  document.getElementById('reserveForm').reset();
}

document.getElementById('reserveForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const shelterId = document.getElementById('modalShelterId').value;
  const citizenName = document.getElementById('citizenNameInput').value.trim();
  const ageGender = document.getElementById('citizenAgeInput').value.trim();
  const contact = document.getElementById('contactInfoInput').value.trim();
  const emergencyContact = document.getElementById('emergencyContactInput').value.trim();
  const partySize = parseInt(document.getElementById('partySizeInput').value, 10);
  const priority = document.getElementById('medicalPriorityInput').value;
  const medicalNotes = document.getElementById('medicalNotesInput').value.trim();

  const shelter = registeredShelters.find(s => s.id === shelterId);
  if (!shelter || !(partySize >= 1) || shelter.availableBeds < partySize) {
    showToast('⚠️ Not enough beds available.');
    return;
  }

  shelter.availableBeds -= partySize;
  shelter.timestamp = Date.now();

  // Reuse bed numbers freed by vacated persons; skip numbers still held by active reservations
  const takenBeds = new Set();
  reservedBeds.forEach(x => {
    if (x.shelterId === shelter.id) x.bedNumbers.forEach(b => takenBeds.add(parseInt(String(b).replace(/\D/g, ''), 10)));
  });
  const priorInUse = shelter.totalCapacity - shelter.availableBeds - partySize;
  let nextBed = Math.max(0, priorInUse - takenBeds.size) + 1;
  const assignedBeds = [];
  while (assignedBeds.length < partySize) {
    if (!takenBeds.has(nextBed)) assignedBeds.push(`Bed #${nextBed}`);
    nextBed++;
  }

  const now = new Date();

  const newReservation = {
    tokenId: generateTokenId(),
    shelterId: shelter.id,
    shelterName: shelter.name,
    state: shelter.state,
    district: shelter.district,
    city: shelter.city,
    citizenName,
    ageGender,
    contact,
    emergencyContact,
    medicalNotes: medicalNotes || "None / Stable",
    partySize,
    priority,
    bedNumbers: assignedBeds,
    timestamp: now.getTime(),
    bookingDate: now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    bookingTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  };

  reservedBeds.unshift(newReservation);
  saveShelters();
  saveReservations();

  meshChannel.postMessage({ type: 'SHELTER_BROADCAST', data: shelter });
  meshChannel.postMessage({ type: 'BED_RESERVED', data: newReservation });

  addTimelineEvent("Bed Allocation Issued", `${citizenName} (${partySize} bed) at ${shelter.name} [${newReservation.tokenId}]`, true);
  closeReserveModal();
  showToast(`🎟 Token ${newReservation.tokenId} allocated for ${citizenName}!`);
  showBookingConfirmation(newReservation);
});

function generateTokenId() {
  let id;
  do { id = "TKN-IND-" + Math.floor(10000 + Math.random() * 90000); }
  while (reservedBeds.some(r => r.tokenId === id));
  return id;
}

function showBookingConfirmation(r) {
  const body = document.getElementById('confirmDetailsBody');
  body.innerHTML = `
    <div><strong>Token ID:</strong> ${escapeHtml(r.tokenId)}</div>
    <div><strong>Citizen Name:</strong> ${escapeHtml(r.citizenName)}</div>
    <div><strong>Age & Gender:</strong> ${escapeHtml(r.ageGender)}</div>
    <div><strong>Phone / Call Sign:</strong> ${escapeHtml(r.contact)}</div>
    <div><strong>Emergency Kin Contact:</strong> ${escapeHtml(r.emergencyContact)}</div>
    <div><strong>Booking Date:</strong> ${escapeHtml(r.bookingDate)}</div>
    <div><strong>Booking Time:</strong> ${escapeHtml(r.bookingTime)}</div>
    <div><strong>Shelter:</strong> ${escapeHtml(r.shelterName)}</div>
    <div><strong>Location:</strong> ${escapeHtml(r.city)}, ${escapeHtml(r.district)}, ${escapeHtml(r.state)}</div>
    <div><strong>Beds Allocated:</strong> ${escapeHtml(r.bedNumbers.join(', '))} (${r.partySize} total)</div>
    <div><strong>Triage Priority:</strong> ${escapeHtml(r.priority)}</div>
    <div><strong>Medical / Dietary Notes:</strong> ${escapeHtml(r.medicalNotes)}</div>
  `;
  document.getElementById('confirmModal').classList.add('active');
}

function viewReceiptByToken(tokenId) {
  const r = reservedBeds.find(x => x.tokenId === tokenId);
  if (r) showBookingConfirmation(r);
}

function closeConfirmModal() {
  document.getElementById('confirmModal').classList.remove('active');
  navigate('reservationsView');
}

function printConfirmation() {
  window.print();
}

// Vacate: removes the person's record automatically and frees their beds
let pendingVacateToken = null;
let pendingVacateTimer = null;

function vacatePerson(tokenId, btn) {
  if (pendingVacateToken !== tokenId) {
    pendingVacateToken = tokenId;
    btn.innerText = 'Click again to confirm';
    clearTimeout(pendingVacateTimer);
    pendingVacateTimer = setTimeout(() => {
      pendingVacateToken = null;
      btn.innerText = 'Mark Vacated';
    }, 4000);
    return;
  }
  clearTimeout(pendingVacateTimer);
  pendingVacateToken = null;
  applyVacate(tokenId, true);
}

function applyVacate(tokenId, isLocal) {
  const idx = reservedBeds.findIndex(r => r.tokenId === tokenId);
  if (idx === -1) return;
  const r = reservedBeds.splice(idx, 1)[0];
  const shelter = registeredShelters.find(s => s.id === r.shelterId);

  if (isLocal && shelter) {
    shelter.availableBeds = Math.min(shelter.totalCapacity, shelter.availableBeds + r.partySize);
    shelter.timestamp = Date.now();
  }

  saveReservations();
  saveShelters();
  refreshViews();

  if (isLocal) {
    meshChannel.postMessage({ type: 'PERSON_VACATED', data: { tokenId } });
    if (shelter) meshChannel.postMessage({ type: 'SHELTER_BROADCAST', data: shelter });
    showToast(`🚪 ${r.citizenName} vacated — ${r.partySize} bed(s) freed.`);
  }
  addTimelineEvent("Person Vacated", `${r.citizenName} left ${r.shelterName}; ${r.partySize} bed(s) freed [${r.tokenId}]`);
}

function renderReservations() {
  const container = document.getElementById('reservationsContainer');
  if (reservedBeds.length === 0) {
    container.innerHTML = `
      <div class="card" style="text-align: center; color: var(--text-muted); padding: 30px;">
        <p>No persons registered for emergency shelter beds yet.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = reservedBeds.map(r => `
    <div class="reservation-item">
      <div class="reservation-info">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap;">
          <span style="background: #dcfce7; color: #15803d; font-size: 0.72rem; font-weight: 700; padding: 2px 6px; border-radius: 4px;">ALLOCATED</span>
          <span style="font-weight: 700; font-size: 1.1rem; color: var(--secondary);">${escapeHtml(r.citizenName)}</span>
          <span style="font-family: monospace; font-size: 0.8rem; background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">${r.tokenId}</span>
          <span style="background: #fee2e2; color: #b91c1c; font-size: 0.72rem; font-weight: 600; padding: 2px 6px; border-radius: 4px;">
            ${escapeHtml(r.priority)}
          </span>
        </div>

        <div class="shelter-meta">
          <span>🏛 <strong>Shelter:</strong> ${escapeHtml(r.shelterName)} (${escapeHtml(r.city)}, ${escapeHtml(r.district)}, ${escapeHtml(r.state)})</span>
          <span>🛏 <strong>Allocated Beds:</strong> ${escapeHtml(r.bedNumbers.join(', '))} (${r.partySize} total)</span>
        </div>

        <div class="person-details-grid">
          <div><strong>Age & Gender:</strong> ${escapeHtml(r.ageGender)}</div>
          <div><strong>Call Sign / Phone:</strong> ${escapeHtml(r.contact)}</div>
          <div><strong>Kin Emergency:</strong> ${escapeHtml(r.emergencyContact)}</div>
          <div><strong>Medical / Triage:</strong> ${escapeHtml(r.medicalNotes)}</div>
        </div>
      </div>

      <div style="text-align: right; min-width: 120px;">
        <div style="font-size: 0.72rem; color: var(--text-muted);">Booking Date</div>
        <div style="font-weight: 600; font-size: 0.85rem;">
          ${escapeHtml(r.bookingDate || new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }))}
        </div>
        <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 6px;">Booking Time</div>
        <div style="font-weight: 600; font-size: 0.85rem;">
          ${escapeHtml(r.bookingTime || new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))}
        </div>
        <button class="btn btn-secondary btn-sm" style="margin-top: 8px; width: 100%;" onclick="viewReceiptByToken('${r.tokenId}')">
          View Full Receipt
        </button>
        <button class="btn btn-secondary btn-sm" style="margin-top: 6px; width: 100%;" onclick="vacatePerson('${r.tokenId}', this)">
          Mark Vacated
        </button>
      </div>
    </div>
  `).join('');
}

// =============================================================
// 7. NAVIGATION & AUTH
// =============================================================
function navigate(viewId) {
  if (!currentUser && viewId !== 'loginView') viewId = 'loginView';

  document.querySelectorAll('.view-container').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

  const target = document.getElementById(viewId);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(btn => {
    if ((btn.getAttribute('onclick') || '').includes(`'${viewId}'`)) btn.classList.add('active');
  });

  if (viewId === 'availabilityView') {
    renderShelters();
    populateQuickClaimDropdown();
  } else if (viewId === 'reservationsView') {
    renderReservations();
  } else if (viewId === 'menuView') {
    updateDashboardStats();
    renderTimeline();
  }
}

document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('userName').value.trim();
  const role = document.getElementById('userRole').value;
  const state = document.getElementById('initialStateSelect').value;
  const nodeId = 'IN-' + Math.floor(1000 + Math.random() * 9000);

  currentUser = { name, role, state, nodeId };

  document.getElementById('nodeIdentifier').innerText = `${name} (${nodeId})`;
  document.getElementById('headerNav').classList.add('authenticated');
  document.getElementById('logoutBtn').style.display = 'block';
  document.getElementById('welcomeMessage').innerText = `Emergency Hub — ${name} [${role}]`;
  document.getElementById('currentJurisdictionText').innerText = `Primary Jurisdiction: ${state} (${nodeId})`;

  // Auto-set filter to their home state
  document.getElementById('filterState').value = state;
  handleStateFilterChange();

  if (!regFormTouched && !(gpsAutoPlaced && detectedLocation && detectedLocation.state === state)) {
    setRegisterLocation(state, Object.keys(INDIA_GEO_DATA[state])[0], INDIA_GEO_DATA[state][Object.keys(INDIA_GEO_DATA[state])[0]].cities[0]);
  }
  gpsAutoPlaced = true;

  addTimelineEvent("Officer Logged In", `${name} (${role}) initialized node on ${state} frequency.`);
  showToast(`🔑 Node ID verified offline: ${nodeId}`);
  navigate('menuView');
});

function logout() {
  currentUser = null;
  document.getElementById('headerNav').classList.remove('authenticated');
  document.getElementById('logoutBtn').style.display = 'none';
  document.getElementById('nodeIdentifier').innerText = 'P2P Mesh: Listening';
  document.getElementById('loginForm').reset();
  navigate('loginView');
  showToast('Logged out of local node session.');
}

document.getElementById('shelterRegistrationForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const state = document.getElementById('regState').value;
  const district = document.getElementById('regDistrict').value;
  const city = document.getElementById('regCity').value;
  const name = document.getElementById('regShelterName').value.trim();
  const capacity = parseInt(document.getElementById('regCapacity').value, 10);
  if (!city || !Number.isFinite(capacity) || capacity < 1) {
    showToast('⚠️ Select a city and enter a valid bed capacity.');
    return;
  }
  const location = document.getElementById('regLocation').value.trim();
  const coords = document.getElementById('regCoordinates').value.split(',');
  const lat = parseFloat(coords[0]) || currentDeviceLat;
  const lon = parseFloat(coords[1]) || currentDeviceLon;
  const notes = document.getElementById('regNotes').value.trim();

  const amenities = [];
  if (document.getElementById('amenityWater').checked) amenities.push("Potable Water");
  if (document.getElementById('amenityPower').checked) amenities.push("Backup Power");
  if (document.getElementById('amenityMedical').checked) amenities.push("First Aid");
  if (document.getElementById('amenityFood').checked) amenities.push("Community Kitchen");

  const newShelter = {
    id: 'in_sh_custom_' + Date.now(),
    name,
    state,
    district,
    city,
    location,
    lat,
    lon,
    totalCapacity: capacity,
    availableBeds: capacity,
    coordinator: currentUser ? currentUser.name : 'Local Officer',
    amenities,
    notes: notes || "No special entrance restrictions.",
    timestamp: Date.now()
  };

  registeredShelters.unshift(newShelter);
  saveShelters();

  meshChannel.postMessage({ type: 'SHELTER_BROADCAST', data: newShelter });
  addTimelineEvent("New Shelter Registered", `${name} registered in ${city}, ${district}, ${state}.`);
  showToast(`✅ Shelter "${name}" broadcasted to national mesh.`);

  // Set filter to newly registered state & district
  document.getElementById('filterState').value = state;
  handleStateFilterChange();
  document.getElementById('filterDistrict').value = district;
  handleDistrictFilterChange();
  document.getElementById('filterCity').value = city;
  handleCityFilterChange();

  document.getElementById('regCapacity').value = '';
  document.getElementById('regNotes').value = '';
  regFormTouched = false;

  navigate('availabilityView');
});

function updateDashboardStats() {
  const count = registeredShelters.length;
  const totalAvailable = registeredShelters.reduce((acc, curr) => acc + curr.availableBeds, 0);
  const totalReserved = reservedBeds.reduce((acc, curr) => acc + curr.partySize, 0);

  document.getElementById('statSheltersCount').innerText = count;
  document.getElementById('statAvailableBeds').innerText = totalAvailable;
  document.getElementById('statTotalClaims').innerText = totalReserved;
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function escapeHtml(string) {
  return String(string).replace(/[&<>"']/g, function (s) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
  });
}

// Track manual edits so automatic GPS placement never overwrites what the user typed or picked
['regState', 'regDistrict', 'regCity'].forEach(id => {
  document.getElementById(id).addEventListener('change', () => { regFormTouched = true; forceDeviceCoords = false; });
});
['regShelterName', 'regLocation'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => { regFormTouched = true; });
});
document.getElementById('initialStateSelect').addEventListener('change', () => { loginStateTouched = true; });

// Boot
loadPersistedData();
initGpsTracker();
