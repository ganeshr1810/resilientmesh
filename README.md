# 🇮🇳 ResilientMesh India — National Emergency Shelter Platform

!\[HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat\&logo=html5\&logoColor=white)
!\[CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat\&logo=css3\&logoColor=white)
!\[JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat\&logo=javascript\&logoColor=black)
!\[Architecture](https://img.shields.io/badge/Architecture-Offline--First-16a34a?style=flat)
!\[Dependencies](https://img.shields.io/badge/Dependencies-Zero-0284c7?style=flat)

**ResilientMesh India** is a zero-dependency, offline-first emergency shelter coordination and bed-allocation web application built for pan-India disaster response. Designed to operate without cloud infrastructure or active internet connectivity, it combines client-side persistence, live hardware GPS proximity calculation, and cross-tab peer-to-peer state synchronization across all **28 States and 8 Union Territories of India**.

\---

## ✨ Key Features

### 📡 Offline-First Storage \& P2P State Sync

* **Zero-Cloud Local Persistence:** Persists shelters, citizen bed reservations, and incident logs locally in `localStorage` via safe read/write wrappers (`safeStore` / `safeParse`) with graceful degradation.
* **Real-Time BroadcastChannel Sync:** Uses the browser `BroadcastChannel` API (`emergency\_mesh\_india\_channel`) to synchronize shelter registrations, bed reservations, and occupant check-outs instantaneously across open browser tabs/windows on the same origin, with timestamp-based conflict resolution and token deduplication.

### 🛰 Live Hardware GPS \& Haversine Proximity Matrix

* **Automatic Hardware Geolocation:** Acquires coordinates via the HTML5 Geolocation API using a high-accuracy request with an automatic low-accuracy network/Wi-Fi fallback and continuous `watchPosition` tracking.
* **Great-Circle Distance Calculation:** Computes real-time distances (in km) from the responder's device to every shelter using the Haversine formula, displaying visual proximity badges (`≤ 25 km` in green, `> 25 km` in red).
* **Smart Location Auto-Detection:** Matches the live GPS fix against the nearest Indian district center (within `150 km`) to pre-populate the login state and shelter registration form without overwriting manual edits.

### 🗺 Pan-India Geographic Directory \& Dynamic Seeding

* **Complete Territory Coverage:** Includes an embedded geographic dataset (`INDIA\_GEO\_DATA`) covering all **28 States and 8 Union Territories**, including full 31-district coverage for Karnataka and major urban/district hubs nationwide with latitude/longitude coordinates.
* **Initial National Seeding:** Automatically populates 2 verified baseline shelters per State/UT (72 shelters total) on first launch if no persisted data exists.
* **3-Level Cascading Search:** Filter shelters seamlessly by **State / UT → District → City / Major Area**.
* **On-Demand Shelter Activation:** Filtering down to a city without an active shelter automatically provisions an Emergency Safe Complex for that locality and logs the activation.

### 🏛 Shelter Registration \& Mesh Broadcast

* **Duplicate Awareness:** Displays existing shelters already registered in the selected city or district right inside the registration form.
* **Coordinate Injection:** Auto-fills district coordinates or injects the live device GPS fix automatically when within `75 km` (or on demand via **Use Device**).
* **Amenity Tagging:** Tracks essential relief infrastructure (`Potable Water`, `Backup Power`, `First Aid`, `Community Kitchen`) and gate/evacuation instructions.

### 🛏 Citizen Bed Allocation, Triage \& Vacate Lifecycle

* **Quick Claim \& Full Booking Modal:** Reserve `1–5` beds per party directly from a shelter card or via the top quick-claim dropdown.
* **Triage \& Kin Directory:** Captures citizen name, age/gender, local contact/call sign, emergency kin contact, medical/dietary notes, and triage priority (`Standard`, `Elderly / Infant`, `Critical Care`).
* **Smart Bed Number Reuse:** Issues unique collision-checked tokens (`TKN-IND-XXXXX`) and assigns specific bed numbers (`Bed #1`, `Bed #2`, …), automatically reclaiming bed numbers freed by vacated occupants.
* **Printable Reservation Receipts:** Generates a dedicated confirmation receipt modal with one-click print/save (`window.print()`) that can be reopened anytime from the reservations directory.
* **Two-Step Vacate Confirmation:** Prevents accidental check-outs using a 4-second double-click confirmation before freeing beds, removing the record, and broadcasting the update.

### 📊 Command Hub \& Incident Timeline

* **Live Telemetry Cards:** Tracks total active shelters, remaining available beds, and total rescued/booked individuals.
* **Time-to-Time Incident Feed:** Maintains a rolling, reverse-chronological log of the 25 most recent mesh events (logins, shelter activations, capacity updates, reservations, and check-outs) with alert highlighting and heartbeat timestamps.
* **Mobile-First Responsive UI:** Adapts cleanly across desktop, tablet (`≤ 768px`), and compact mobile screens (`≤ 420px`), with XSS sanitization (`escapeHtml`) on rendered user input.

\---

## 🏗 Architecture \& Data Flow

### Client-Side Storage Keys (`localStorage`)

|Key|Contents|
|-|-|
|`resilient\_mesh\_india\_shelters\_all`|Array of shelter objects (ID, geo hierarchy, coordinates, capacities, amenities, coordinator, notes, timestamp)|
|`resilient\_mesh\_india\_reservations\_all`|Array of active citizen reservations (token ID, shelter metadata, triage details, allocated bed numbers, date/time)|
|`resilient\_mesh\_india\_timeline\_all`|Rolling array (max 25) of mesh incident feed entries|

### `BroadcastChannel` Message Protocol

Channel name: `emergency\_mesh\_india\_channel`

|Packet Type|Payload|Receiver Behavior|
|-|-|-|
|`SHELTER\_BROADCAST`|Shelter object|Inserts new shelter or updates existing record if incoming `timestamp` is newer or equal|
|`BED\_RESERVED`|Reservation object|Deduplicates by `tokenId`, appends reservation, logs alert event, refreshes views|
|`PERSON\_VACATED`|`{ tokenId }`|Removes reservation locally via `applyVacate(tokenId, false)` and logs checkout event|

\---

## 📂 Project Structure

```text
.
├── index.html          # SPA views (Login, Dashboard, Register, Shelters, Reservations) \& modals
├── css/
│   └── styles.css      # Theme variables, layout components, GPS HUD, responsive media queries
└── js/
    ├── data.js         # INDIA\_GEO\_DATA (28 States \& 8 UTs with districts, cities, and coordinates)
    └── app.js          # Storage engine, BroadcastChannel sync, GPS/Haversine logic, DOM controllers
```

\---

## 🚀 Getting Started

Because ResilientMesh India uses pure HTML, CSS, and JavaScript, **no build tools, package managers, or backend servers are required**.

### Option 1: Run with a Local Static Server (Recommended)

Serving over `http://localhost` (or HTTPS) is recommended so the browser permits **HTML5 Geolocation** and reliable `BroadcastChannel` / `localStorage` behavior.

```bash
# Clone the repository
git clone \[https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd <your-repo-name>

# Serve locally using Python 3
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser. *(VS Code's **Live Server** extension or `npx serve` also works out of the box.)*

### Option 2: Direct File Launch

Double-click `index.html` to open it directly in any modern browser. *(Note: Some browsers restrict `navigator.geolocation` or `BroadcastChannel` on `file://` URLs; if GPS prompts do not appear, use Option 1.)*

### Testing P2P Mesh Sync Locally

1. Open the app in **two separate browser tabs** on the same `http://localhost:8000` origin.
2. Log in on both tabs.
3. Register a new shelter, reserve a bed, or vacate a citizen in **Tab 1**.
4. Observe **Tab 2** update its shelter capacities, reservations list, KPI counters, and incident feed in real time.

\---

## 🧭 Usage Workflow

1. **Node Login:** Enter a responder name/call sign, select an operational role (`Shelter Coordinator`, `NDRF / SDRF First Responder`, or `Displaced Citizen`), and pick your home state deployment to initialize a local node ID (`IN-XXXX`).
2. **Command Hub:** Review real-time shelter/bed counts and the rolling mesh incident feed.
3. **Register Shelter:** Pick a State, District, and City, verify no duplicate facility exists, adjust coordinates (or pull live device GPS), toggle amenities, and broadcast to the mesh.
4. **Shelters \& Beds:** Filter across India by State/District/City, compare live Haversine distances from your device, and click **Reserve Bed** (or use the Quick Claim bar).
5. **Persons Reserved:** Inspect full citizen profiles, triage priorities, and bed assignments; view/print receipts; or double-click **Mark Vacated** to check occupants out and recycle their beds.

\---

## ⚠️ Technical Notes \& Roadmap

* **Current Sync Scope:** The `BroadcastChannel` API synchronizes state across tabs/windows sharing the same browser origin on a single device. Cross-device offline mesh synchronization requires a transport layer such as WebRTC DataChannels, local LAN WebSockets, or Bluetooth/Wi-Fi Direct bridges.
* **Session Scope:** Responder login (`currentUser`) is held in memory per tab session, while shelters, reservations, and timeline logs persist across reloads in `localStorage`.
* **Potential Future Enhancements:**

  * Service Worker + Web App Manifest for installable offline PWA support.
  * IndexedDB migration for large-scale evacuation manifests and offline map tile caching.
  * WebRTC / QR-code delta sync for true device-to-device offline replication.
  * JSON/CSV export of reservation manifests for NDRF/SDRF handoffs.

\---

## 

