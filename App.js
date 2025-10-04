
const apiKey = "8e84b53cf782b037626a12c432b8f5e8";
const apiUrl = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";


const searchBox   = document.querySelector(".search input");
const searchBtn   = document.querySelector(".search button");
const weatherWrap = document.querySelector(".weather");
const cityEl      = document.querySelector(".city");
const tempEl      = document.querySelector(".temp");
const humidityEl  = document.querySelector(".humidity") || document.querySelector(".humidty"); 
const windEl      = document.querySelector(".wind");
const weatherIcon = document.querySelector(".weather-icon");
const errorEl     = document.querySelector(".error"); 


if (!errorEl) {
  const err = document.createElement("p");
  err.className = "error";
  err.style.display = "none";
  err.style.color = "#fff";
  err.style.textAlign = "center";
  err.style.marginTop = "10px";
  err.textContent = "City not found. Try again.";
  weatherWrap.parentElement.appendChild(err);
}

// ---- Helpers ----
function setLoading(isLoading) {
  if (!searchBtn) return;
  if (isLoading) {
    searchBtn.dataset.prev = searchBtn.innerHTML;
    searchBtn.setAttribute("disabled", "disabled");
    searchBtn.style.opacity = "0.7";
    searchBtn.innerHTML = "…";
  } else {
    searchBtn.removeAttribute("disabled");
    searchBtn.style.opacity = "1";
    if (searchBtn.dataset.prev) searchBtn.innerHTML = searchBtn.dataset.prev;
  }
}


function pickIcon(main) {
  const key = String(main || "").toLowerCase();

  const map = {
    clouds: "clouds.png",
    clear: "clear.png",
    rain: "rain.png",
    drizzle: "drizzle.png",
    mist: "mist.png",
    haze: "mist.png",
    fog: "mist.png",
    smoke: "mist.png",
    dust: "mist.png",
    sand: "mist.png",
    snow: "snow.png",
    thunderstorm: "thunder.png"
  };

  return map[key] || "clouds.png";
}

function showError(msg = "City not found. Try again.") {
  if (errorEl) {
    errorEl.textContent = msg;
    errorEl.style.display = "block";
  }
  if (weatherWrap) weatherWrap.style.display = "none";
}

function clearError() {
  if (errorEl) errorEl.style.display = "none";
  if (weatherWrap) weatherWrap.style.display = "block";
}

// ---- Main ----
async function checkWeather(city) {
  const q = (city || "").trim();
  if (!q) {
    showError("Please enter a city name.");
    return;
  }

  try {
    setLoading(true);

    const url = `${apiUrl}${encodeURIComponent(q)}&appid=${apiKey}`;
    const response = await fetch(url);

    if (!response.ok) {
      // 404 or other HTTP errors
      showError(response.status === 404 ? "City not found. Try again." : "Something went wrong.");
      return;
    }

    const data = await response.json();

    // Render
    cityEl.textContent = data.name;
    tempEl.textContent = `${Math.round(data.main.temp)}°C`;
    if (humidityEl) humidityEl.textContent = `${data.main.humidity}%`;

    
    const kmh = Math.round((data.wind.speed || 0) * 3.6);
    windEl.textContent = `${kmh} km/h`;

    const condition = data.weather && data.weather[0] ? data.weather[0].main : "";
    weatherIcon.src = pickIcon(condition);
    weatherIcon.alt = condition || "weather";

    clearError();
  } catch (e) {
    showError("Network error. Check your connection and try again.");
    console.error(e);
  } finally {
    setLoading(false);
  }
}

// ---- Events ----
searchBtn.addEventListener("click", () => checkWeather(searchBox.value));

searchBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    checkWeather(searchBox.value);
  }
});

