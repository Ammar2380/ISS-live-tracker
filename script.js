const URL = "https://api.wheretheiss.at/v1/satellites/25544";

let firstLoad = true;
let keepCentered = true;

// Previous ISS coordinates for animation
let prevLat = 0;
let prevLon = 0;

const map = L.map('map').setView([0, 0], 3);

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; OpenStreetMap &copy; CARTO'
}).addTo(map);

const issIcon = L.icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25]
});

const marker = L.marker([prevLat, prevLon], { icon: issIcon }).addTo(map);

// Function to smoothly animate marker
function animateMarker(fromLat, fromLon, toLat, toLon, duration = 5000) {
  const startTime = performance.now();

  function step(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);

    const lat = fromLat + (toLat - fromLat) * progress;
    const lon = fromLon + (toLon - fromLon) * progress;

    marker.setLatLng([lat, lon]);

    if (keepCentered) {
      map.panTo([lat, lon], { animate: false });
    }

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      // Update previous coordinates for next animation
      prevLat = toLat;
      prevLon = toLon;
    }
  }

  requestAnimationFrame(step);
}

// Fetch ISS location and animate marker
async function getISS() {
  document.getElementById("coordinates").textContent = "⏳ Updating ISS location...";

  try {
    const response = await fetch(URL);
    const data = await response.json();

    const lat = data.latitude;
    const lon = data.longitude;

    if (firstLoad) {
      // First load, center map immediately
      map.setView([lat, lon], 4);
      firstLoad = false;
      prevLat = lat;
      prevLon = lon;
      marker.setLatLng([lat, lon]);
    } else {
      // Animate marker smoothly
      animateMarker(prevLat, prevLon, lat, lon, 5000); // 5-second glide
    }

    document.getElementById("coordinates").innerHTML =
      `<strong>Lat:</strong> ${lat.toFixed(4)}° | <strong>Lon:</strong> ${lon.toFixed(4)}°`;

  } catch (error) {
    document.getElementById("coordinates").textContent =
      "❌ Failed to fetch ISS location";
    console.error(error);
  }
}

// Start tracking with 5-second intervals
async function startTracking() {
  while (true) {
    await getISS();
    await new Promise(r => setTimeout(r, 5000));
  }
}

startTracking();
