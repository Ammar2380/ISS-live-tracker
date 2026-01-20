const URL = "http://api.open-notify.org/iss-now.json";
let firstLoad = true;
let keepCentered = true; // Set this via a UI button later

const map = L.map('map').setView([0, 0], 3);

// Using CartoDB Dark Matter tiles for a "Space" feel
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CARTO'
}).addTo(map);

const issIcon = L.icon({
    iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
    iconSize: [50, 50],
    iconAnchor: [25, 25]
});

let marker = L.marker([0, 0], { icon: issIcon }).addTo(map);

async function getISS() {
    try {
        const response = await fetch(URL);
        const data = await response.json();
        const lat = parseFloat(data.iss_position.latitude);
        const lon = parseFloat(data.iss_position.longitude);

        // Update marker with a smooth transition if possible
        marker.setLatLng([lat, lon]);

        if (firstLoad) {
            map.setView([lat, lon], 4);
            firstLoad = false;
        } else if (keepCentered) {
            map.panTo([lat, lon]);
        }

        document.getElementById("coordinates").innerHTML = 
            `<strong>Lat:</strong> ${lat.toFixed(4)}° | <strong>Lon:</strong> ${lon.toFixed(4)}°`;
            
    } catch (err) {
        document.getElementById("coordinates").textContent = "Offline: Tracking Paused";
    }
}

// Update every 3 seconds for smoother tracking
setInterval(getISS, 3000);
getISS();