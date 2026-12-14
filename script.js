const cities = {
    Seattle: [47.6062, -122.3321],
    Denver: [39.7392, -104.9903],
    Atlanta: [33.7490, -84.3880],
    Boston: [42.3601, -71.0589],
    Phoenix: [33.4484, -112.0740]
};
const citySelect = document.querySelector("#city");
const title = document.querySelector("#forecastTitle");
const status = document.querySelector("#status");
let chart, requestNumber = 0;

async function updateForecast() {
    const city = citySelect.value;
    const [latitude, longitude] = cities[city];
    const request = ++requestNumber;
    title.textContent = "Temperature Forecast (" + city + ")";
    status.textContent = "Loading forecast for " + city + "…";
    if (chart) chart.destroy();
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m&temperature_unit=fahrenheit&timezone=auto&forecast_days=1`;
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Forecast request failed.");
        const data = await response.json();
        if (request !== requestNumber) return;
        const times = data.hourly.time;
        const temperatures = data.hourly.temperature_2m;
        if (!times.length || times.length !== temperatures.length) throw new Error("Forecast data is incomplete.");
        const colors = temperatures.map(temp => temp <= 50 ? "#f8c7dc" : temp <= 75 ? "#ed82b2" : "#bd397d");

        chart = new Chart(document.querySelector("#weatherChart"), {
            type: "bar",
            data: {
                labels: times.map(time => time.slice(11, 16)),
                datasets: [{
                    label: "Temperature (°F)",
                    data: temperatures,
                    backgroundColor: colors
                }]
            },
            options: { responsive: true, maintainAspectRatio: false }
        });
        status.textContent = "Forecast updated for " + city + ".";
    } catch (error) {
        if (request !== requestNumber) return;
        console.error("Unable to load forecast:", error);
        status.textContent = "Forecast could not be loaded. Check your connection and try again.";
    }
}

citySelect.addEventListener("change", updateForecast);
updateForecast();
