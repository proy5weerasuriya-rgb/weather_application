document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.getElementById('city-input');
    const autocompleteList = document.getElementById('autocomplete-list');
    const weatherCard = document.getElementById('weather-card');
    const loadingSpinner = document.getElementById('loading-spinner');
    const errorMessage = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    const bgContainer = document.getElementById('bg-container');
    const brandIcon = document.getElementById('brand-icon');

    // Weather Codes mapping to icons and colors
    const weatherCodes = {
        0: { desc: 'Clear sky', icon: 'fa-sun', theme: { start: '#0ea5e9', end: '#1e3a8a', accent: '#fbbf24' } },
        1: { desc: 'Mainly clear', icon: 'fa-sun', theme: { start: '#0ea5e9', end: '#1e3a8a', accent: '#fbbf24' } },
        2: { desc: 'Partly cloudy', icon: 'fa-cloud-sun', theme: { start: '#3b82f6', end: '#312e81', accent: '#94a3b8' } },
        3: { desc: 'Overcast', icon: 'fa-cloud', theme: { start: '#475569', end: '#0f172a', accent: '#64748b' } },
        45: { desc: 'Fog', icon: 'fa-smog', theme: { start: '#64748b', end: '#1e293b', accent: '#94a3b8' } },
        48: { desc: 'Depositing rime fog', icon: 'fa-smog', theme: { start: '#64748b', end: '#1e293b', accent: '#94a3b8' } },
        51: { desc: 'Light drizzle', icon: 'fa-cloud-rain', theme: { start: '#3b82f6', end: '#1e3a8a', accent: '#60a5fa' } },
        53: { desc: 'Moderate drizzle', icon: 'fa-cloud-rain', theme: { start: '#2563eb', end: '#1e3a8a', accent: '#60a5fa' } },
        55: { desc: 'Dense drizzle', icon: 'fa-cloud-rain', theme: { start: '#1d4ed8', end: '#172554', accent: '#3b82f6' } },
        56: { desc: 'Light freezing drizzle', icon: 'fa-cloud-meatball', theme: { start: '#3b82f6', end: '#1e293b', accent: '#93c5fd' } },
        57: { desc: 'Dense freezing drizzle', icon: 'fa-cloud-meatball', theme: { start: '#1d4ed8', end: '#0f172a', accent: '#93c5fd' } },
        61: { desc: 'Slight rain', icon: 'fa-cloud-rain', theme: { start: '#3b82f6', end: '#1e3a8a', accent: '#60a5fa' } },
        63: { desc: 'Moderate rain', icon: 'fa-cloud-showers-heavy', theme: { start: '#2563eb', end: '#172554', accent: '#3b82f6' } },
        65: { desc: 'Heavy rain', icon: 'fa-cloud-showers-heavy', theme: { start: '#1e40af', end: '#020617', accent: '#2563eb' } },
        66: { desc: 'Light freezing rain', icon: 'fa-cloud-rain', theme: { start: '#3b82f6', end: '#1e293b', accent: '#93c5fd' } },
        67: { desc: 'Heavy freezing rain', icon: 'fa-cloud-showers-heavy', theme: { start: '#1e40af', end: '#0f172a', accent: '#60a5fa' } },
        71: { desc: 'Slight snow fall', icon: 'fa-snowflake', theme: { start: '#7dd3fc', end: '#1e3a8a', accent: '#e0f2fe' } },
        73: { desc: 'Moderate snow fall', icon: 'fa-snowflake', theme: { start: '#38bdf8', end: '#1e3a8a', accent: '#bae6fd' } },
        75: { desc: 'Heavy snow fall', icon: 'fa-snowflake', theme: { start: '#0284c7', end: '#172554', accent: '#7dd3fc' } },
        77: { desc: 'Snow grains', icon: 'fa-snowflake', theme: { start: '#7dd3fc', end: '#1e3a8a', accent: '#e0f2fe' } },
        80: { desc: 'Slight rain showers', icon: 'fa-cloud-rain', theme: { start: '#3b82f6', end: '#1e3a8a', accent: '#60a5fa' } },
        81: { desc: 'Moderate rain showers', icon: 'fa-cloud-showers-heavy', theme: { start: '#2563eb', end: '#172554', accent: '#3b82f6' } },
        82: { desc: 'Violent rain showers', icon: 'fa-cloud-showers-heavy', theme: { start: '#1e40af', end: '#020617', accent: '#2563eb' } },
        85: { desc: 'Slight snow showers', icon: 'fa-snowflake', theme: { start: '#38bdf8', end: '#1e3a8a', accent: '#bae6fd' } },
        86: { desc: 'Heavy snow showers', icon: 'fa-snowflake', theme: { start: '#0284c7', end: '#172554', accent: '#7dd3fc' } },
        95: { desc: 'Thunderstorm', icon: 'fa-bolt', theme: { start: '#334155', end: '#020617', accent: '#f59e0b' } },
        96: { desc: 'Thunderstorm with slight hail', icon: 'fa-cloud-bolt', theme: { start: '#1e293b', end: '#020617', accent: '#d97706' } },
        99: { desc: 'Thunderstorm with heavy hail', icon: 'fa-cloud-bolt', theme: { start: '#0f172a', end: '#000000', accent: '#b45309' } }
    };

    let debounceTimeout;

    function init() {
        cityInput.focus();
    }

    cityInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimeout);
        const query = e.target.value.trim();

        if (query.length < 2) {
            autocompleteList.classList.add('hidden');
            autocompleteList.innerHTML = '';
            return;
        }

        debounceTimeout = setTimeout(() => {
            fetchCities(query);
        }, 300);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-section')) {
            autocompleteList.classList.add('hidden');
        }
    });

    async function fetchCities(query) {
        try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
            const data = await res.json();
            
            autocompleteList.innerHTML = '';
            
            if (data.results && data.results.length > 0) {
                const lats = data.results.map(city => city.latitude).join(',');
                const lons = data.results.map(city => city.longitude).join(',');
                
                const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m`);
                const weatherData = await weatherRes.json();
                const weatherArray = Array.isArray(weatherData) ? weatherData : [weatherData];

                data.results.forEach((city, index) => {
                    const li = document.createElement('li');
                    const cityWeather = weatherArray[index];
                    const temp = (cityWeather && cityWeather.current) ? Math.round(cityWeather.current.temperature_2m) : '--';
                    
                    li.innerHTML = `
                        <div class="autocomplete-info">
                            <span class="autocomplete-city">${city.name}${city.admin1 ? `, ${city.admin1}` : ''}</span>
                            <span class="autocomplete-country">${city.country}</span>
                        </div>
                        <span class="autocomplete-temp">${temp}°C</span>
                    `;
                    li.addEventListener('click', () => {
                        cityInput.value = `${city.name}, ${city.country}`;
                        autocompleteList.classList.add('hidden');
                        fetchWeather(city);
                    });
                    autocompleteList.appendChild(li);
                });
                autocompleteList.classList.remove('hidden');
            } else {
                autocompleteList.classList.add('hidden');
            }
        } catch (error) {
            console.error("Geocoding fetch error:", error);
        }
    }

    async function fetchWeather(city) {
        weatherCard.classList.add('hidden');
        errorMessage.classList.add('hidden');
        loadingSpinner.classList.remove('hidden');

        try {
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`);
            
            if (!res.ok) throw new Error('Weather data fetch failed');
            
            const data = await res.json();
            updateUI(city, data.current);
        } catch (error) {
            loadingSpinner.classList.add('hidden');
            errorText.textContent = 'Unable to fetch weather data. Please try again.';
            errorMessage.classList.remove('hidden');
        }
    }

    function updateUI(city, current) {
        document.getElementById('location-name').textContent = `${city.name}, ${city.country}`;
        
        const now = new Date();
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const formatTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        document.getElementById('date-time').textContent = `${days[now.getDay()]}, ${formatTime}`;
        
        document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
        document.getElementById('wind-speed').textContent = `${current.wind_speed_10m} km/h`;
        document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
        document.getElementById('feels-like').textContent = `${Math.round(current.apparent_temperature)}°C`;

        const weatherInfo = weatherCodes[current.weather_code] || { desc: 'Unknown', icon: 'fa-cloud', theme: { start: '#0f172a', end: '#1e1b4b', accent: '#ffffff' } };
        
        document.getElementById('condition').textContent = weatherInfo.desc;
        
        const weatherIconDiv = document.getElementById('weather-icon');
        weatherIconDiv.innerHTML = `<i class="fa-solid ${weatherInfo.icon}"></i>`;
        weatherIconDiv.querySelector('i').style.color = weatherInfo.theme.accent;
        
        updateTheme(weatherInfo.theme);

        loadingSpinner.classList.add('hidden');
        weatherCard.classList.remove('hidden');
    }

    function updateTheme(theme) {
        document.documentElement.style.setProperty('--bg-gradient-start', theme.start);
        document.documentElement.style.setProperty('--bg-gradient-end', theme.end);
        document.documentElement.style.setProperty('--accent-color', theme.accent);
        
        brandIcon.style.color = theme.accent;
        document.querySelector('.spinner').style.borderTopColor = theme.accent;
    }

    init();
});
