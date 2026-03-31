// ========================================
// CLIMORA WEATHER — Ultra Modern JS
// ========================================

// ===== CANVAS SETUP =====
const weatherCanvas = document.getElementById("weatherCanvas");
const wctx = weatherCanvas.getContext("2d");

let canvasW, canvasH;
let particles = [];
let animationType = null;
let animRAF = null;

function resizeCanvas() {
  canvasW = weatherCanvas.width = window.innerWidth;
  canvasH = weatherCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// ===== CLOCK =====
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  document.getElementById("clock").textContent = `${h}:${m}:${s}`;

  const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById("date-display").textContent = now.toLocaleDateString('en-US', opts);
}
updateClock();
setInterval(updateClock, 1000);

// Set copyright year
const cyEl = document.getElementById("copy-year");
if (cyEl) cyEl.textContent = new Date().getFullYear();

// ===== STARFIELD =====
(function initStars() {
  const sf = document.getElementById("starfield");
  for (let i = 0; i < 120; i++) {
    const star = document.createElement("div");
    const size = Math.random() * 2 + 0.5;
    const dur = 3 + Math.random() * 5;
    const delay = Math.random() * 6;
    Object.assign(star.style, {
      position: 'absolute',
      width: size + 'px',
      height: size + 'px',
      background: 'white',
      borderRadius: '50%',
      left: Math.random() * 100 + '%',
      top: Math.random() * 70 + '%',
      opacity: Math.random() * 0.6 + 0.1,
      animation: `starTwinkle ${dur}s ${delay}s ease-in-out infinite`
    });
    sf.appendChild(star);
  }

  const style = document.createElement("style");
  style.textContent = `
    @keyframes starTwinkle {
      0%,100% { opacity: 0.1; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(1.4); }
    }
  `;
  document.head.appendChild(style);
})();

// ===== SKY GRADIENT THEMES =====
function setSkyTheme(code, isDay) {
  const sky = document.getElementById("skyGradient");
  let grad;
  if (!isDay) {
    // Night sky
    grad = 'radial-gradient(ellipse at 20% 40%, #050d2e 0%, #010409 70%)';
  } else if (code === 0) {
    grad = 'radial-gradient(ellipse at 20% 30%, #1a4fa8 0%, #0a1a4a 60%, #030a1a 100%)';
  } else if (code <= 2) {
    grad = 'radial-gradient(ellipse at 25% 35%, #143d8a 0%, #0d2457 60%, #030a1a 100%)';
  } else if (code <= 3) {
    grad = 'radial-gradient(ellipse at 30% 30%, #0d2a60 0%, #09173a 70%)';
  } else if (code <= 48) {
    grad = 'radial-gradient(ellipse at 30% 30%, #0a1e4a 0%, #05080e 70%)';
  } else if (code <= 67) {
    grad = 'radial-gradient(ellipse at 50% 20%, #0a1e40 0%, #050a12 70%)';
  } else if (code <= 77) {
    grad = 'radial-gradient(ellipse at 40% 30%, #12264d 0%, #06080f 70%)';
  } else {
    grad = 'radial-gradient(ellipse at 30% 40%, #1a0a3d 0%, #030208 70%)';
  }
  sky.style.background = grad;
}

// ===== WEATHER CANVAS ANIMATIONS =====

// --- RAIN ---
function makeRainParticle() {
  return {
    x: Math.random() * canvasW,
    y: Math.random() * canvasH - canvasH,
    len: 12 + Math.random() * 20,
    speed: 14 + Math.random() * 12,
    opacity: 0.3 + Math.random() * 0.5,
    thickness: 0.5 + Math.random() * 1
  };
}

// --- HEAVY RAIN SPLASHES ---
let splashes = [];
function addSplash(x, y) {
  splashes.push({ x, y, r: 0, maxR: 4 + Math.random() * 8, alpha: 0.6 });
}

// --- SNOW ---
function makeSnowParticle() {
  return {
    x: Math.random() * canvasW,
    y: Math.random() * canvasH - canvasH,
    r: 1.5 + Math.random() * 3.5,
    speed: 0.8 + Math.random() * 2,
    drift: (Math.random() - 0.5) * 0.6,
    opacity: 0.6 + Math.random() * 0.4,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.01 + Math.random() * 0.02
  };
}

// --- FOG/MIST ---
function makeFogParticle() {
  return {
    x: Math.random() * canvasW,
    y: Math.random() * canvasH,
    r: 100 + Math.random() * 200,
    speed: 0.2 + Math.random() * 0.5,
    opacity: 0.03 + Math.random() * 0.06
  };
}

// --- LIGHTNING ---
let lightningFlash = 0;
function triggerLightning() {
  lightningFlash = 255;
  drawLightningBolt();
  setTimeout(() => {
    if (animationType === "storm") triggerLightning();
  }, 3000 + Math.random() * 7000);
}

function drawLightningBolt() {
  const startX = canvasW * 0.2 + Math.random() * canvasW * 0.6;
  wctx.strokeStyle = 'rgba(200,220,255,0.95)';
  wctx.lineWidth = 2;
  wctx.shadowBlur = 20;
  wctx.shadowColor = 'rgba(150,180,255,0.8)';
  wctx.beginPath();
  let x = startX, y = 0;
  wctx.moveTo(x, y);
  while (y < canvasH * 0.6) {
    x += (Math.random() - 0.5) * 80;
    y += 40 + Math.random() * 40;
    wctx.lineTo(x, y);
  }
  wctx.stroke();
  wctx.shadowBlur = 0;
  lightningFlash = 80;
}

function startAnimation(type) {
  if (animRAF) cancelAnimationFrame(animRAF);
  animationType = type;
  particles = [];
  splashes = [];

  const count = type === "fog" ? 20 : type === "storm" ? 200 : 150;
  for (let i = 0; i < count; i++) {
    if (type === "rain" || type === "storm") particles.push(makeRainParticle());
    else if (type === "snow") particles.push(makeSnowParticle());
    else if (type === "fog") particles.push(makeFogParticle());
  }

  if (type === "storm") {
    setTimeout(triggerLightning, 1500);
  }

  animateWeather();
}

function animateWeather() {
  wctx.clearRect(0, 0, canvasW, canvasH);

  // Lightning overlay
  if (lightningFlash > 0) {
    wctx.fillStyle = `rgba(180,200,255,${lightningFlash / 4000})`;
    wctx.fillRect(0, 0, canvasW, canvasH);
    lightningFlash = Math.max(0, lightningFlash - 12);
  }

  if (animationType === "rain" || animationType === "storm") {
    particles.forEach(p => {
      wctx.strokeStyle = `rgba(180,220,255,${p.opacity})`;
      wctx.lineWidth = p.thickness;
      wctx.beginPath();
      wctx.moveTo(p.x, p.y);
      wctx.lineTo(p.x - p.len * 0.2, p.y + p.len);
      wctx.stroke();
      p.y += p.speed;
      p.x -= p.speed * 0.15;
      if (p.y > canvasH) {
        addSplash(p.x, canvasH - 5);
        p.y = -p.len;
        p.x = Math.random() * canvasW;
      }
    });

    // Draw splashes
    splashes = splashes.filter(s => s.alpha > 0.01);
    splashes.forEach(s => {
      wctx.strokeStyle = `rgba(180,220,255,${s.alpha})`;
      wctx.lineWidth = 0.8;
      wctx.beginPath();
      wctx.ellipse(s.x, s.y, s.r * 1.8, s.r * 0.5, 0, 0, Math.PI * 2);
      wctx.stroke();
      s.r += 0.6;
      s.alpha -= 0.04;
    });
  }

  if (animationType === "snow") {
    particles.forEach(p => {
      p.wobble += p.wobbleSpeed;
      p.x += Math.sin(p.wobble) * 0.8 + p.drift;
      p.y += p.speed;

      wctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
      wctx.shadowBlur = 8;
      wctx.shadowColor = 'rgba(200,230,255,0.5)';
      wctx.beginPath();
      wctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      wctx.fill();
      wctx.shadowBlur = 0;

      if (p.y > canvasH) {
        p.y = -10;
        p.x = Math.random() * canvasW;
      }
    });
  }

  if (animationType === "fog") {
    particles.forEach(p => {
      const grad = wctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(180,200,220,${p.opacity})`);
      grad.addColorStop(1, 'rgba(180,200,220,0)');
      wctx.fillStyle = grad;
      wctx.beginPath();
      wctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      wctx.fill();
      p.x += p.speed;
      if (p.x - p.r > canvasW) p.x = -p.r;
    });
  }

  animRAF = requestAnimationFrame(animateWeather);
}

function stopAnimation() {
  if (animRAF) cancelAnimationFrame(animRAF);
  animRAF = null;
  animationType = null;
  wctx.clearRect(0, 0, canvasW, canvasH);
}

// ===== WEATHER HELPERS =====
function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if (code <= 2) return "⛅";
  if (code <= 3) return "🌥️";
  if (code <= 48) return "🌫️";
  if (code <= 55) return "🌦️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌨️";
  return "⛈️";
}

function getWeatherDescription(code) {
  if (code === 0) return "Clear Sky";
  if (code <= 2) return "Partly Cloudy";
  if (code <= 3) return "Overcast";
  if (code <= 45) return "Hazy";
  if (code <= 48) return "Foggy";
  if (code <= 51) return "Light Drizzle";
  if (code <= 53) return "Moderate Drizzle";
  if (code <= 55) return "Dense Drizzle";
  if (code <= 61) return "Light Rain";
  if (code <= 65) return "Heavy Rain";
  if (code <= 67) return "Freezing Rain";
  if (code <= 73) return "Light Snow";
  if (code <= 77) return "Snowfall";
  if (code <= 82) return "Snow Showers";
  if (code <= 86) return "Heavy Snow Showers";
  if (code === 95) return "Thunderstorm";
  return "Severe Thunderstorm";
}

function getWindDir(deg) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

function getUVLabel(uv) {
  if (uv <= 2) return "Low";
  if (uv <= 5) return "Moderate";
  if (uv <= 7) return "High";
  if (uv <= 10) return "Very High";
  return "Extreme";
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

// Real feels-like calculation using wind chill / heat index
function calculateFeelsLike(tempC, windKmh, humidity) {
  const windMs = windKmh / 3.6;
  // Wind Chill (for cold)
  if (tempC <= 10 && windMs > 1.3) {
    const wc = 13.12 + 0.6215 * tempC - 11.37 * Math.pow(windMs * 3.6, 0.16) + 0.3965 * tempC * Math.pow(windMs * 3.6, 0.16);
    return Math.round(wc);
  }
  // Heat Index (for warm+humid)
  if (tempC >= 27 && humidity >= 40) {
    const T = tempC * 9 / 5 + 32; // to Fahrenheit
    const H = humidity;
    let hi = -42.379 + 2.04901523 * T + 10.14333127 * H
      - 0.22475541 * T * H - 0.00683783 * T * T
      - 0.05481717 * H * H + 0.00122874 * T * T * H
      + 0.00085282 * T * H * H - 0.00000199 * T * T * H * H;
    return Math.round((hi - 32) * 5 / 9);
  }
  return Math.round(tempC);
}

// ===== CHART =====
let activeChartType = 'temp';

function createChart(daily, type = 'temp') {
  activeChartType = type;
  const ctx = document.getElementById("chart").getContext("2d");
  if (window.weatherChart) window.weatherChart.destroy();

  const labels = daily.time.slice(0, 7).map(t =>
    new Date(t).toLocaleDateString('en-US', { weekday: 'short' })
  );

  let datasets, yLabel;

  if (type === 'temp') {
    datasets = [
      {
        label: "High °C",
        data: daily.temperature_2m_max.slice(0, 7),
        borderColor: '#4facfe',
        backgroundColor: 'rgba(79,172,254,0.08)',
        borderWidth: 2.5,
        tension: 0.45,
        pointBackgroundColor: '#4facfe',
        pointBorderColor: 'rgba(255,255,255,0.8)',
        pointBorderWidth: 2,
        pointRadius: 5,
        fill: true
      },
      {
        label: "Low °C",
        data: daily.temperature_2m_min.slice(0, 7),
        borderColor: 'rgba(0,242,254,0.6)',
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        tension: 0.45,
        pointBackgroundColor: 'rgba(0,242,254,0.6)',
        pointBorderColor: 'rgba(255,255,255,0.5)',
        pointBorderWidth: 1.5,
        pointRadius: 3,
        borderDash: [5, 4]
      }
    ];
    yLabel = '°C';
  } else if (type === 'precip') {
    datasets = [
      {
        label: "Precipitation (mm)",
        data: daily.precipitation_sum.slice(0, 7),
        borderColor: '#00b4d8',
        backgroundColor: 'rgba(0,180,216,0.15)',
        borderWidth: 2.5,
        tension: 0.35,
        pointBackgroundColor: '#00b4d8',
        pointBorderColor: 'rgba(255,255,255,0.8)',
        pointBorderWidth: 2,
        pointRadius: 5,
        fill: true
      }
    ];
    yLabel = 'mm';
  } else if (type === 'uv') {
    datasets = [
      {
        label: "UV Index",
        data: (daily.uv_index_max || []).slice(0, 7),
        borderColor: '#f7b733',
        backgroundColor: 'rgba(247,183,51,0.12)',
        borderWidth: 2.5,
        tension: 0.4,
        pointBackgroundColor: '#f7b733',
        pointBorderColor: 'rgba(255,255,255,0.8)',
        pointBorderWidth: 2,
        pointRadius: 5,
        fill: true
      }
    ];
    yLabel = 'UV';
  }

  window.weatherChart = new Chart(ctx, {
    type: "line",
    data: { labels, datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 900, easing: 'easeInOutQuart' },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          labels: {
            color: 'rgba(200,215,255,0.6)',
            font: { family: 'DM Sans', size: 11 },
            boxWidth: 12,
            boxHeight: 2
          }
        },
        tooltip: {
          backgroundColor: 'rgba(10,20,55,0.9)',
          borderColor: 'rgba(79,172,254,0.3)',
          borderWidth: 1,
          titleColor: '#fff',
          bodyColor: 'rgba(200,215,255,0.8)',
          titleFont: { family: 'Syne', weight: '700', size: 13 },
          bodyFont: { family: 'DM Sans', size: 12 },
          padding: 12,
          cornerRadius: 12
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: 'rgba(200,215,255,0.5)', font: { family: 'DM Sans', size: 11 } },
          border: { dash: [4, 4] }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: 'rgba(200,215,255,0.5)',
            font: { family: 'DM Sans', size: 11 },
            callback: v => v + yLabel
          },
          border: { dash: [4, 4] }
        }
      }
    }
  });
}

// ===== SUN ARC =====
function drawSunArc(sunriseISO, sunsetISO) {
  const now = new Date();
  const rise = new Date(sunriseISO);
  const set = new Date(sunsetISO);

  document.getElementById("sunrise-time").textContent = formatTime(rise);
  document.getElementById("sunset-time").textContent = formatTime(set);

  const total = set - rise;
  const elapsed = now - rise;
  const progress = Math.max(0, Math.min(1, elapsed / total));

  const arcSvg = document.getElementById("sun-arc-svg");
  const W = arcSvg.clientWidth || 120;
  const H = 40;
  arcSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);

  const cx = W / 2, cy = H + 5, rx = W * 0.48, ry = H + 5;
  const path = `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;

  const arcPath = document.getElementById("arc-path");
  arcPath.setAttribute("d", path);

  const arcFill = document.getElementById("arc-fill");
  arcFill.setAttribute("d", path);

  const totalLen = arcPath.getTotalLength ? arcPath.getTotalLength() : 200;
  arcFill.style.strokeDasharray = totalLen;
  arcFill.style.strokeDashoffset = totalLen * (1 - progress);

  const t = progress;
  const arcX = cx - rx * Math.cos(Math.PI * t);
  const arcY = cy - ry * Math.sin(Math.PI * t);

  document.getElementById("sun-dot").setAttribute("cx", arcX);
  document.getElementById("sun-dot").setAttribute("cy", arcY);
}

// ===== GLOBAL DATA STORE =====
let currentWeatherData = null;
let currentLocationName = '';

// ===== UPDATE MAIN CARD FOR SELECTED DAY =====
function selectForecastDay(index) {
  if (!currentWeatherData) return;

  const data = currentWeatherData;
  const d = data.daily;
  const w = data.current_weather;

  // Update active forecast card
  document.querySelectorAll('.forecast-card').forEach((card, i) => {
    card.classList.toggle('active', i === index);
  });

  const isToday = index === 0;

  // For today, use current_weather; for other days, estimate from daily
  const tempMax = d.temperature_2m_max[index];
  const tempMin = d.temperature_2m_min[index];
  const avgTemp = isToday ? w.temperature : (tempMax + tempMin) / 2;
  const weatherCode = d.weathercode[index] !== undefined ? d.weathercode[index] : (d.weathercode_max ? d.weathercode_max[index] : w.weathercode);
  const windSpeed = isToday ? w.windspeed : (d.windspeed_10m_max ? d.windspeed_10m_max[index] : w.windspeed);
  const windDir = isToday ? w.winddirection : (d.winddirection_10m_dominant ? d.winddirection_10m_dominant[index] : w.winddirection);
  const precip = d.precipitation_sum ? d.precipitation_sum[index] : 0;
  const humidity = d.relative_humidity_2m_max ? d.relative_humidity_2m_max[index] : null;
  const feelsLike = calculateFeelsLike(Math.round(avgTemp), windSpeed, humidity || 60);

  // Update weather main display
  document.getElementById("weather-temp-display").textContent = Math.round(avgTemp) + '°';
  document.getElementById("weather-feelsl").textContent = `Feels like ${feelsLike}°C`;
  document.getElementById("weather-desc-text").textContent = getWeatherDescription(weatherCode);
  document.getElementById("weather-emoji-display").textContent = getWeatherIcon(weatherCode);
  document.getElementById("weather-hilo").textContent = `${Math.round(tempMax)}° / ${Math.round(tempMin)}°`;

  // Update stat pills
  document.getElementById("stat-wind-val").textContent = Math.round(windSpeed);
  document.getElementById("stat-wind-dir").textContent = getWindDir(windDir);
  document.getElementById("stat-precip-val").textContent = precip ? precip.toFixed(1) : '0.0';
  document.getElementById("stat-high-val").textContent = Math.round(tempMax) + '°';

  // Update mini cards
  const uvIndex = d.uv_index_max ? d.uv_index_max[index] : null;
  const uvPercent = uvIndex ? Math.min(100, (uvIndex / 12) * 100) : 0;
  const uvBar = document.getElementById("uv-bar");
  const uvValEl = document.getElementById("uv-val");
  const uvLabelEl = document.getElementById("uv-label");
  if (uvValEl) uvValEl.textContent = uvIndex !== null ? uvIndex.toFixed(1) : '--';
  if (uvLabelEl) uvLabelEl.textContent = uvIndex !== null ? getUVLabel(uvIndex) : '';
  if (uvBar) {
    uvBar.style.width = '0%';
    setTimeout(() => { uvBar.style.width = uvPercent + '%'; }, 100);
  }

  const windValEl = document.getElementById("wind-val");
  const windDirEl = document.getElementById("wind-dir-sub");
  const windBar = document.getElementById("wind-bar");
  if (windValEl) windValEl.textContent = Math.round(windSpeed);
  if (windDirEl) windDirEl.textContent = `km/h · ${getWindDir(windDir)}`;
  if (windBar) windBar.style.width = Math.min(100, windSpeed / 1.2) + '%';

  // Update humidity mini card
  const humidValEl = document.getElementById("humid-val");
  const humidBar = document.getElementById("humid-bar");
  if (humidValEl) humidValEl.textContent = humidity !== null ? Math.round(humidity) + '%' : '--';
  if (humidBar) {
    humidBar.style.width = '0%';
    setTimeout(() => { humidBar.style.width = (humidity || 0) + '%'; }, 100);
  }

  // Update sky and animation for selected day weather code
  if (isToday) {
    setSkyTheme(w.weathercode, w.is_day === 1);
    if (w.weathercode >= 95) startAnimation("storm");
    else if (w.weathercode >= 51 && w.weathercode <= 67) startAnimation("rain");
    else if (w.weathercode >= 71 && w.weathercode <= 82) startAnimation("snow");
    else if (w.weathercode >= 45 && w.weathercode <= 48) startAnimation("fog");
    else stopAnimation();
  } else {
    setSkyTheme(weatherCode, true);
    if (weatherCode >= 95) startAnimation("storm");
    else if (weatherCode >= 51 && weatherCode <= 67) startAnimation("rain");
    else if (weatherCode >= 71 && weatherCode <= 82) startAnimation("snow");
    else if (weatherCode >= 45 && weatherCode <= 48) startAnimation("fog");
    else stopAnimation();
  }

  // Update sun arc for selected day
  if (d.sunrise && d.sunset) {
    // For non-today days, sun arc stays at 0 or 100 based on time
    drawSunArc(d.sunrise[index], d.sunset[index]);
  }

  // Show hourly if available and it's today
  renderHourlyRow(data, index);
}

// ===== HOURLY FORECAST =====
function renderHourlyRow(data, dayIndex) {
  const hourlyContainer = document.getElementById("hourly-section");
  if (!hourlyContainer) return;

  if (!data.hourly || !data.hourly.time) {
    hourlyContainer.style.display = 'none';
    return;
  }

  const selectedDate = data.daily.time[dayIndex];
  const indices = data.hourly.time
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.startsWith(selectedDate));

  if (!indices.length) {
    hourlyContainer.style.display = 'none';
    return;
  }

  hourlyContainer.style.display = '';

  const now = new Date();
  const hourlyItems = indices.map(({ t, i }) => {
    const time = new Date(t);
    const isPast = time < now && dayIndex === 0;
    const h = String(time.getHours()).padStart(2, '0');
    const temp = data.hourly.temperature_2m[i];
    const code = data.hourly.weather_code?.[i] ?? data.hourly.weathercode?.[i] ?? 0;
    const precip = data.hourly.precipitation_probability ? data.hourly.precipitation_probability[i] : null;
    return `
      <div class="hourly-card ${isPast ? 'past' : ''}">
        <div class="hourly-time">${h}:00</div>
        <div class="hourly-icon">${getWeatherIcon(code)}</div>
        <div class="hourly-temp">${Math.round(temp)}°</div>
        ${precip !== null ? `<div class="hourly-precip">💧${precip}%</div>` : ''}
      </div>
    `;
  }).join('');

  const scrollEl = document.getElementById("hourly-scroll");
  scrollEl.innerHTML = hourlyItems;

  // Wire up scroll-position → button state
  updateHourlyBtns();
  scrollEl.addEventListener('scroll', updateHourlyBtns, { passive: true });
}

// ===== CAROUSEL HELPERS =====
function updateHourlyBtns() {
  const el = document.getElementById('hourly-scroll');
  const prev = document.getElementById('hourly-prev');
  const next = document.getElementById('hourly-next');
  if (!el || !prev || !next) return;
  const atStart = el.scrollLeft <= 4;
  const atEnd   = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
  prev.disabled = atStart;
  next.disabled = atEnd;
}

function scrollHourly(dir) {
  const el = document.getElementById('hourly-scroll');
  if (!el) return;
  el.scrollBy({ left: dir * 280, behavior: 'smooth' });
}

function updateForecastBtns() {
  const el = document.getElementById('forecast-row');
  const prev = document.getElementById('forecast-prev');
  const next = document.getElementById('forecast-next');
  if (!el || !prev || !next) return;
  const atStart = el.scrollLeft <= 4;
  const atEnd   = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
  prev.disabled = atStart;
  next.disabled = atEnd;
}

function scrollForecast(dir) {
  const el = document.getElementById('forecast-row');
  if (!el) return;
  // Scroll ~3 cards worth (each card ~90px + gap)
  el.scrollBy({ left: dir * 270, behavior: 'smooth' });
}

// ===== MAIN WEATHER RENDER =====
function renderWeather(data, locationName) {
  currentWeatherData = data;
  currentLocationName = locationName;

  const w = data.current_weather;
  const d = data.daily;
  const code = w.weathercode;
  const isDay = w.is_day === 1;

  setSkyTheme(code, isDay);

  // Determine animation
  if (code >= 95) startAnimation("storm");
  else if (code >= 51 && code <= 67) startAnimation("rain");
  else if (code >= 71 && code <= 82) startAnimation("snow");
  else if (code >= 45 && code <= 48) startAnimation("fog");
  else stopAnimation();

  // Real humidity from hourly (current hour index)
  let currentHumidity = 65;
  const humidityField = data.hourly?.relative_humidity_2m || data.hourly?.relativehumidity_2m;
  if (data.hourly && humidityField) {
    const now = new Date();
    const currentHour = now.getHours();
    const todayDate = now.toISOString().split('T')[0];
    const idx = data.hourly.time.findIndex(t => t.startsWith(todayDate) && new Date(t).getHours() === currentHour);
    if (idx !== -1) currentHumidity = data.hourly.relativehumidity_2m[idx];
  }

  const feelsLike = calculateFeelsLike(Math.round(w.temperature), w.windspeed, currentHumidity);

  // Main card content
  document.getElementById("main-weather").innerHTML = `
    <div class="weather-location reveal">
      <span>📍</span>
      <span id="location-name">${locationName || 'Your Location'}</span>
    </div>

    <div class="weather-main reveal">
      <div class="weather-temp-block">
        <div class="weather-temp" id="weather-temp-display">${Math.round(w.temperature)}°</div>
        <div class="weather-feels" id="weather-feelsl">Feels like ${feelsLike}°C</div>
        <div class="weather-desc-text" id="weather-desc-text">
          ${getWeatherDescription(code)}
        </div>
      </div>
      <div class="weather-icon-wrap">
        <div class="weather-emoji" id="weather-emoji-display">${getWeatherIcon(code)}</div>
        <div class="weather-desc" id="weather-hilo">${d.temperature_2m_max[0]}° / ${d.temperature_2m_min[0]}°</div>
      </div>
    </div>

    <div class="stats-row reveal">
      <div class="stat-pill">
        <span class="stat-label">💨 Wind</span>
        <span class="stat-value"><span id="stat-wind-val">${Math.round(w.windspeed)}</span><small style="font-size:0.6em;opacity:0.7"> km/h</small></span>
        <span class="stat-label" id="stat-wind-dir">${getWindDir(w.winddirection)}</span>
      </div>
      <div class="stat-pill">
        <span class="stat-label">💧 Precip</span>
        <span class="stat-value"><span id="stat-precip-val">${d.precipitation_sum ? d.precipitation_sum[0].toFixed(1) : '0.0'}</span><small style="font-size:0.6em;opacity:0.7"> mm</small></span>
        <span class="stat-label">Today</span>
      </div>
      <div class="stat-pill">
        <span class="stat-label">🌡 High</span>
        <span class="stat-value" id="stat-high-val">${Math.round(d.temperature_2m_max[0])}°</span>
        <span class="stat-label">Today</span>
      </div>
    </div>

    <div class="hourly-header" style="margin-top:0">
      <div class="forecast-label" style="margin-bottom:0">7-DAY FORECAST</div>
      <div class="carousel-controls">
        <button class="carousel-btn" id="forecast-prev" onclick="scrollForecast(-1)" disabled aria-label="Previous days">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button class="carousel-btn" id="forecast-next" onclick="scrollForecast(1)" aria-label="Next days">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>
    <div class="carousel-track-wrap">
      <div class="forecast-scroll" id="forecast-row">
        ${d.time.slice(0, 7).map((t, i) => `
          <div class="forecast-card ${i === 0 ? 'active' : ''}" id="fc-${i}" onclick="selectForecastDay(${i})">
            <div class="forecast-day">${i === 0 ? 'TODAY' : new Date(t + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</div>
            <div class="forecast-emoji">${getWeatherIcon(d.weathercode[i] !== undefined ? d.weathercode[i] : code)}</div>
            <div class="forecast-max">${Math.round(d.temperature_2m_max[i])}°</div>
            <div class="forecast-min">${Math.round(d.temperature_2m_min[i])}°</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Hourly Row -->
    <div id="hourly-section" style="display:none">
      <div class="hourly-header">
        <div class="forecast-label" style="margin-top:0">HOURLY FORECAST</div>
        <div class="carousel-controls">
          <button class="carousel-btn" id="hourly-prev" onclick="scrollHourly(-1)" disabled aria-label="Scroll left">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button class="carousel-btn" id="hourly-next" onclick="scrollHourly(1)" aria-label="Scroll right">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>
      <div class="carousel-track-wrap">
        <div class="forecast-scroll hourly-row" id="hourly-scroll"></div>
      </div>
    </div>
  `;

  // Mini cards
  const uvIndex = d.uv_index_max ? d.uv_index_max[0] : null;
  const uvPercent = uvIndex ? Math.min(100, (uvIndex / 12) * 100) : 0;

  document.getElementById("mini-cards-area").innerHTML = `
    <div class="mini-card reveal">
      <span class="mini-card-icon">☀️</span>
      <div class="mini-card-label">UV Index</div>
      <div class="mini-card-value" id="uv-val">${uvIndex !== null ? uvIndex.toFixed(1) : '--'}</div>
      <div class="mini-card-sub" id="uv-label">${uvIndex !== null ? getUVLabel(uvIndex) : ''}</div>
      <div class="bar-track">
        <div class="bar-fill" id="uv-bar" style="width:0%"></div>
      </div>
    </div>
    <div class="mini-card reveal">
      <span class="mini-card-icon">🌬️</span>
      <div class="mini-card-label">Wind Speed</div>
      <div class="mini-card-value" id="wind-val">${Math.round(w.windspeed)}</div>
      <div class="mini-card-sub" id="wind-dir-sub">km/h · ${getWindDir(w.winddirection)}</div>
      <div class="bar-track">
        <div class="bar-fill" id="wind-bar" style="width:${Math.min(100, w.windspeed / 1.2)}%;background:linear-gradient(90deg,#4facfe,#00f2fe)"></div>
      </div>
    </div>
    <div class="mini-card reveal">
      <span class="mini-card-icon">💧</span>
      <div class="mini-card-label">Humidity</div>
      <div class="mini-card-value" id="humid-val">${Math.round(currentHumidity)}%</div>
      <div class="mini-card-sub">Relative</div>
      <div class="bar-track">
        <div class="bar-fill" id="humid-bar" style="width:0%;background:linear-gradient(90deg,#00b4d8,#90e0ef)"></div>
      </div>
    </div>
    <div class="mini-card reveal">
      <span class="mini-card-icon">🌡️</span>
      <div class="mini-card-label">Feels Like</div>
      <div class="mini-card-value">${feelsLike}°</div>
      <div class="mini-card-sub">${feelsLike < Math.round(w.temperature) ? 'Colder' : feelsLike > Math.round(w.temperature) ? 'Warmer' : 'Same'} than actual</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.min(100, Math.max(0, (feelsLike + 20) / 60 * 100))}%;background:linear-gradient(90deg,#f7b733,#fc4a1a)"></div>
      </div>
    </div>
  `;

  // Animate UV bar
  requestAnimationFrame(() => {
    setTimeout(() => {
      const uvBar = document.getElementById("uv-bar");
      if (uvBar) uvBar.style.width = uvPercent + '%';
      const humidBar = document.getElementById("humid-bar");
      if (humidBar) humidBar.style.width = currentHumidity + '%';
    }, 300);
  });

  // Chart
  createChart(d, activeChartType);

  // Sun card
  if (d.sunrise && d.sunset) {
    document.getElementById("sun-card").style.display = '';
    drawSunArc(d.sunrise[0], d.sunset[0]);
  }

  // Render hourly (today)
  renderHourlyRow(data, 0);

  // Wire 7-day forecast carousel buttons
  const forecastRow = document.getElementById('forecast-row');
  if (forecastRow) {
    updateForecastBtns();
    forecastRow.addEventListener('scroll', updateForecastBtns, { passive: true });
  }

  // Chart tab state
  const activeTab = document.querySelector('.chart-tab.active');
  if (activeTab) {
    const t = activeTab.getAttribute('data-type');
    createChart(d, t || 'temp');
  }
}

// ===== REVERSE GEOCODE =====
async function reverseGeocode(lat, lon) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10`, {
      headers: { 'Accept-Language': 'en' }
    });
    const data = await r.json();
    const addr = data.address || {};
    const city = addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
    const country = addr.country_code ? addr.country_code.toUpperCase() : (addr.country || '');
    return city ? `${city}, ${country}` : data.display_name?.split(',').slice(0, 2).join(',').trim() || 'Your Location';
  } catch {
    return 'Your Location';
  }
}

// ===== FETCH WEATHER =====
function getWeather(lat, lon, locationName) {
  document.getElementById("main-weather").innerHTML = `
    <div class="loading-state">
      <div class="loading-spinner"></div>
      <div>Fetching weather data...</div>
    </div>
  `;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current_weather=true` +
    `&hourly=temperature_2m,relativehumidity_2m,weather_code,precipitation_probability` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode,uv_index_max,sunrise,sunset,windspeed_10m_max,winddirection_10m_dominant,relative_humidity_2m_max` +
    `&timezone=auto&forecast_days=7`;

  fetch(url)
    .then(r => {
      if (!r.ok) throw new Error('API error');
      return r.json();
    })
    .then(data => renderWeather(data, locationName))
    .catch(err => {
      document.getElementById("main-weather").innerHTML = `
        <div class="error-state">
          <div class="err-icon">🌩️</div>
          <p>Couldn't load weather.<br>Check your connection and try again.</p>
        </div>
      `;
      showToast("⚠️ Failed to fetch weather data", true);
    });
}

// ===== SEARCH =====
let searchTimeout = null;
let autocompleteResults = [];
let selectedAutocompleteIndex = -1;

function searchCity() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) {
    showToast("🔍 Please enter a city name");
    return;
  }

  closeAutocomplete();
  showToast(`🌍 Searching for ${city}...`);

  fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`)
    .then(r => r.json())
    .then(data => {
      if (!data.results || !data.results.length) {
        showToast("❌ City not found. Try another name.", true);
        return;
      }
      const place = data.results[0];
      const name = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
      showToast(`📍 ${name}`);
      document.getElementById("cityInput").value = '';
      getWeather(place.latitude, place.longitude, name);
    })
    .catch(() => showToast("❌ Search failed. Try again.", true));
}

function fetchAutocomplete(query) {
  if (!query || query.length < 2) { closeAutocomplete(); return; }
  fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6`)
    .then(r => r.json())
    .then(data => {
      if (!data.results || !data.results.length) { closeAutocomplete(); return; }
      autocompleteResults = data.results;
      showAutocomplete(data.results);
    })
    .catch(() => { });
}

function showAutocomplete(results) {
  let dropdown = document.getElementById("autocomplete-dropdown");
  if (!dropdown) {
    dropdown = document.createElement("div");
    dropdown.id = "autocomplete-dropdown";
    dropdown.className = "autocomplete-dropdown";
    document.querySelector('.search-wrapper').appendChild(dropdown);
  }
  selectedAutocompleteIndex = -1;
  dropdown.innerHTML = results.map((r, i) => `
    <div class="autocomplete-item" data-index="${i}" onclick="selectAutocomplete(${i})">
      <span class="ac-icon">📍</span>
      <div class="ac-text">
        <span class="ac-name">${r.name}</span>
        <span class="ac-sub">${[r.admin1, r.country].filter(Boolean).join(', ')}</span>
      </div>
    </div>
  `).join('');
  dropdown.style.display = 'block';
}

function selectAutocomplete(index) {
  const place = autocompleteResults[index];
  if (!place) return;
  const name = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
  document.getElementById("cityInput").value = '';
  closeAutocomplete();
  showToast(`📍 ${name}`);
  getWeather(place.latitude, place.longitude, name);
}

function closeAutocomplete() {
  const dropdown = document.getElementById("autocomplete-dropdown");
  if (dropdown) dropdown.style.display = 'none';
  selectedAutocompleteIndex = -1;
}

// ===== TOAST =====
function showToast(msg, isError = false) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease both';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ===== KEYBOARD SUPPORT =====
document.getElementById("cityInput").addEventListener("keydown", e => {
  const dropdown = document.getElementById("autocomplete-dropdown");
  const items = dropdown ? dropdown.querySelectorAll('.autocomplete-item') : [];

  if (e.key === "ArrowDown") {
    e.preventDefault();
    selectedAutocompleteIndex = Math.min(selectedAutocompleteIndex + 1, items.length - 1);
    items.forEach((el, i) => el.classList.toggle('selected', i === selectedAutocompleteIndex));
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    selectedAutocompleteIndex = Math.max(selectedAutocompleteIndex - 1, -1);
    items.forEach((el, i) => el.classList.toggle('selected', i === selectedAutocompleteIndex));
  } else if (e.key === "Enter") {
    if (selectedAutocompleteIndex >= 0) {
      selectAutocomplete(selectedAutocompleteIndex);
    } else {
      searchCity();
    }
  } else if (e.key === "Escape") {
    closeAutocomplete();
  }
});

document.getElementById("cityInput").addEventListener("input", e => {
  clearTimeout(searchTimeout);
  const val = e.target.value.trim();
  searchTimeout = setTimeout(() => fetchAutocomplete(val), 280);
});

document.addEventListener("click", e => {
  if (!e.target.closest('.search-wrapper')) closeAutocomplete();
});

// ===== CHART TAB SWITCHING =====
document.querySelectorAll('.chart-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const type = tab.getAttribute('data-type');
    if (currentWeatherData) createChart(currentWeatherData.daily, type);
  });
});

// ===== LOCATE ME BUTTON =====
document.getElementById('locate-btn').addEventListener('click', () => {
  if (!navigator.geolocation) {
    showToast("❌ Geolocation not supported", true);
    return;
  }
  const btn = document.getElementById('locate-btn');
  btn.classList.add('locating');
  btn.innerHTML = '<span class="locate-spin">⟳</span>';
  showToast("📡 Detecting your location...");
  navigator.geolocation.getCurrentPosition(
    async pos => {
      const name = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
      showToast(`📍 ${name}`);
      getWeather(pos.coords.latitude, pos.coords.longitude, name);
      btn.classList.remove('locating');
      btn.innerHTML = '📍';
    },
    () => {
      showToast("❌ Location denied. Search manually.", true);
      btn.classList.remove('locating');
      btn.innerHTML = '📍';
    },
    { timeout: 10000 }
  );
});

// ===== AUTO LOCATION on load =====
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    async pos => {
      const name = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
      showToast(`📍 ${name}`);
      getWeather(pos.coords.latitude, pos.coords.longitude, name);
    },
    () => {
      showToast("📍 Location denied — search a city above", false);
      getWeather(51.5074, -0.1278, "London, UK");
    },
    { timeout: 8000 }
  );
} else {
  getWeather(51.5074, -0.1278, "London, UK");
}
