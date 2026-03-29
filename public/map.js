/**
 * Initialise la carte Leaflet avec les structures CLCV Essonne (91).
 * Utilise le standard EPC QR pour les marqueurs et OpenStreetMap comme fond de carte.
 */

const clcvStructures = {
  ud: {
    name: 'CLCV Union Départementale Essonne',
    address: '16 rue des Carneaux, 91200 Athis-Mons',
    type: 'Siège départemental',
    coords: [48.7054, 2.3712],
    color: '#004d40'
  },
  ulis: {
    name: 'CLCV Les Ulis - CA Paris-Saclay',
    address: '24 rue de Courdimanche, 91940 Les Ulis',
    permanences: 'LCR35, 35 sq. de Courdimanche',
    phone: '06 58 33 95 19',
    email: 'clcv.lesulis@gmail.com',
    horaires: '1er & 3e mercredi (18h-20h), 1er samedi (10h-12h)',
    type: 'Union Locale',
    coords: [48.6808, 2.1668],
    color: '#00897b'
  },
  athis: {
    name: 'CLCV Athis Juvisy Savigny',
    address: '16 rue des Carneaux, Appt 496, 91200 Athis-Mons',
    type: 'Union Locale',
    coords: [48.7058, 2.3718],
    color: '#00897b'
  },
  evry: {
    name: 'UL CLCV Évry-Courcouronnes et ses environs',
    address: '1 rue Bel Air, 91000 Évry-Courcouronnes',
    type: 'Union Locale',
    coords: [48.6243, 2.4298],
    color: '#00897b'
  }
};

let clcvMap = null;
const markers = {};

/**
 * Crée une icône SVG personnalisée pour les marqueurs Leaflet.
 */
function createMarkerIcon(color, label) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
      <path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 26 16 26s16-14 16-26C32 7.16 24.84 0 16 0z" fill="${color}"/>
      <circle cx="16" cy="15" r="9" fill="white" opacity="0.9"/>
      <text x="16" y="19" text-anchor="middle" fill="${color}" font-size="10" font-weight="700" font-family="Inter, sans-serif">${label}</text>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: 'clcv-marker',
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -36]
  });
}

/**
 * Génère le contenu HTML du popup pour une structure.
 */
function buildPopup(s) {
  let html = `<div class="map-popup">`;
  html += `<strong>${s.name}</strong>`;
  html += `<span class="popup-type">${s.type}</span>`;
  html += `<p>${s.address}</p>`;
  if (s.permanences) html += `<p><em>Permanences :</em> ${s.permanences}</p>`;
  if (s.horaires) html += `<p><em>Horaires :</em> ${s.horaires}</p>`;
  if (s.phone) html += `<p><a href="tel:${s.phone.replaceAll(' ', '')}">${s.phone}</a></p>`;
  if (s.email) html += `<p><a href="mailto:${s.email}">${s.email}</a></p>`;
  html += `</div>`;
  return html;
}

/**
 * Initialise la carte centrée sur l'Essonne.
 */
function initMap() {
  if (clcvMap) return;

  const mapEl = document.getElementById('clcv-map');
  if (!mapEl) return;

  clcvMap = L.map('clcv-map', {
    scrollWheelZoom: false,
    attributionControl: true
  }).setView([48.67, 2.33], 11);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 18
  }).addTo(clcvMap);

  // Ajouter les marqueurs
  Object.entries(clcvStructures).forEach(([key, s]) => {
    const label = key === 'ud' ? 'UD' : 'UL';
    const marker = L.marker(s.coords, { icon: createMarkerIcon(s.color, label) })
      .addTo(clcvMap)
      .bindPopup(buildPopup(s), { maxWidth: 280 });

    markers[key] = marker;
  });

  // Ajuster la vue pour inclure tous les marqueurs
  const bounds = L.latLngBounds(Object.values(clcvStructures).map(s => s.coords));
  clcvMap.fitBounds(bounds.pad(0.15));
}

/**
 * Zoom sur un marqueur spécifique et ouvre son popup.
 */
function flyToMarker(key) {
  if (!clcvMap || !markers[key]) return;

  const s = clcvStructures[key];
  clcvMap.flyTo(s.coords, 15, { duration: 0.8 });

  setTimeout(() => {
    markers[key].openPopup();
  }, 850);

  // Highlight la carte sélectionnée
  document.querySelectorAll('.structure-card').forEach(card => {
    card.classList.toggle('active', card.dataset.marker === key);
  });
}

// Initialiser la carte au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
  // Petit délai pour s'assurer que le conteneur est visible
  setTimeout(initMap, 200);
});
