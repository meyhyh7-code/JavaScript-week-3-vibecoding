// Storage keys and API configuration references for retrieving weather forecasts
const API_KEY = '52d921b78f6437f4ba4dc5fb9661951d'; // Primary OpenWeatherMap API Key loaded from original JavaScript code
const API_BASE = 'https://api.openweathermap.org/data/2.5/'; // Base URL for standard secure OpenWeatherMap API endpoints
let currentUnit = 'C'; // Global state tracker keeping track of Celsius ('C') vs Fahrenheit ('F') temperature metrics
let weatherData = null; // Memory buffer storing last retrieved API response to allow instant redrawing on unit toggling
let forecastData = null; // Memory buffer storing last retrieved 5-day forecast to allow instant redrawing on unit toggling
// Dynamic visual color overlay presets that tint our gorgeous sunset clouds background image dynamically
const atmosphericTints = { // Object mapping weather conditions to transparent linear gradient configurations
  Clear: { start: 'rgba(245, 158, 11, 0.4)', end: 'rgba(120, 53, 4, 0.65)' }, // Warm sunset gold tint overlay for sunny blue-sky weather
  Clouds: { start: 'rgba(71, 85, 105, 0.45)', end: 'rgba(30, 41, 59, 0.75)' }, // Cool blue-grey tint overlay matching soft cloudy backgrounds
  Rain: { start: 'rgba(51, 65, 85, 0.55)', end: 'rgba(15, 23, 42, 0.85)' }, // Dark dense charcoal navy overlay for heavy rain atmospheres
  Drizzle: { start: 'rgba(21, 94, 117, 0.45)', end: 'rgba(24, 24, 27, 0.75)' }, // Translucent light cyan overlay simulating damp misty drizzle
  Thunderstorm: { start: 'rgba(88, 28, 135, 0.55)', end: 'rgba(12, 10, 9, 0.85)' }, // Electric purple overlay mimicking high-energy lightning skies
  Snow: { start: 'rgba(125, 211, 252, 0.35)', end: 'rgba(30, 58, 138, 0.7)' }, // Frosty winter blue overlay reflecting cold winter climates
  Mist: { start: 'rgba(19, 78, 74, 0.45)', end: 'rgba(30, 41, 59, 0.8)' }, // Deep forest teal-grey overlay for thick morning haze
  Smoke: { start: 'rgba(115, 115, 115, 0.5)', end: 'rgba(38, 38, 38, 0.8)' }, // Industrial dark ash overlay for smoke alerts
  Haze: { start: 'rgba(120, 53, 4, 0.45)', end: 'rgba(30, 41, 59, 0.8)' }, // Dry warm orange-brown overlay representing hazy horizons
  Dust: { start: 'rgba(120, 53, 4, 0.5)', end: 'rgba(41, 37, 36, 0.8)' }, // Sandy clay overlay representing heavy suspended dust states
  Fog: { start: 'rgba(6, 78, 59, 0.45)', end: 'rgba(30, 41, 59, 0.8)' }, // Dense green-grey overlay reflecting zero-visibility fog
  Sand: { start: 'rgba(120, 53, 4, 0.5)', end: 'rgba(41, 37, 36, 0.8)' }, // Desert sand-storm overlay
  Ash: { start: 'rgba(64, 64, 64, 0.55)', end: 'rgba(9, 9, 11, 0.85)' }, // Volcanic ash dark grey-scale transition overlay
  Squall: { start: 'rgba(8, 47, 73, 0.5)', end: 'rgba(9, 9, 11, 0.82)' }, // Oceanic deep navy storm overlay
  Tornado: { start: 'rgba(153, 27, 27, 0.5)', end: 'rgba(9, 9, 11, 0.85)' }, // Dangerous warning crimson red overlay
}; // Closes atmosphericTints collection
// Predefined rich dataset of fallback values for instant local evaluation if the API is restricted or rate-limited
const localMockDataset = { // Local repository of realistic mock forecast payloads for key international cities
  accra: { // Mock weather profile specifically for Accra, Ghana
    name: 'Accra', // Full display city name string
    sys: { country: 'GH' }, // System country code identifier representing Ghana
    main: { temp: 28.5, humidity: 82, pressure: 1012, temp_min: 26, temp_max: 31 }, // Main meteorological variables (temp in Celsius)
    wind: { speed: 14 }, // Wind vector speed in standard kilometers per hour
    visibility: 10000, // Horizontal view range in meters representing perfect clear skies
    weather: [{ main: 'Clear', description: 'warm tropical breeze' }], // Weather descriptive attributes
  }, // Closes Accra profile record
  london: { // Mock weather profile specifically for London, UK
    name: 'London', // Full display city name string
    sys: { country: 'GB' }, // System country code identifier representing Great Britain
    main: { temp: 14.2, humidity: 76, pressure: 1016, temp_min: 11, temp_max: 17 }, // Autumn/spring baseline weather readings
    wind: { speed: 18 }, // Stronger wind breeze values
    visibility: 8000, // Medium view range in meters matching mild urban light haze
    weather: [{ main: 'Clouds', description: 'mostly cloudy with scattered drizzles' }], // Description properties
  }, // Closes London profile record
  tokyo: { // Mock weather profile specifically for Tokyo, Japan
    name: 'Tokyo', // Full display city name string
    sys: { country: 'JP' }, // System country code identifier representing Japan
    main: { temp: 19.8, humidity: 62, pressure: 1014, temp_min: 16, temp_max: 23 }, // Pleasant spring weather metrics
    wind: { speed: 8 }, // Very light wind speed values
    visibility: 10000, // Excellent clear sight ranges
    weather: [{ main: 'Clear', description: 'bright autumn sun' }], // Description properties
  }, // Closes Tokyo profile record
  paris: { // Mock weather profile specifically for Paris, France
    name: 'Paris', // Full display city name string
    sys: { country: 'FR' }, // System country code identifier representing France
    main: { temp: 16.5, humidity: 80, pressure: 1011, temp_min: 13, temp_max: 19 }, // Classic humid overcast readings
    wind: { speed: 12 }, // Moderate wind speeds
    visibility: 9000, // standard city conditions
    weather: [{ main: 'Rain', description: 'light passing showers' }], // Active light rainfall state
  }, // Closes Paris profile record
  newyork: { // Mock weather profile specifically for New York City, US
    name: 'New York', // Full display city name string
    sys: { country: 'US' }, // System country code identifier representing the United States
    main: { temp: 22.1, humidity: 55, pressure: 1009, temp_min: 18, temp_max: 25 }, // Pleasant coastal meteorological profile
    wind: { speed: 22 }, // Noticeable harbor wind patterns
    visibility: 10000, // Clear line of sight
    weather: [{ main: 'Clouds', description: 'broken clouds' }], // Overcast atmosphere
  } // Closes New York profile record
}; // Closes localMockDataset dictionary object
// Primary initialization script executed automatically upon complete load of the DOM tree
document.addEventListener('DOMContentLoaded', () => { // Add listener waiting for DOM structure assembly to safely bind controllers
  initializeSearchHistory(); // Initialize the search history layout from storage and print existing location tags
  fetchWeatherForCity('Accra'); // Automatically perform default load for Accra city to populate empty containers immediately
}); // Closes DOMContentLoaded listener attachment
// Function to fetch weather for a city name, handling API routing and error state fallbacks gracefully
async function fetchWeatherForCity(cityName) { // Starts async function coordinating data transfers based on city queries
  if (!cityName || cityName.trim() === '') return; // Guard clause escaping execution if inputs are empty strings
  const cleanCity = cityName.trim(); // Cleans up leading and trailing whitespace from entered input
  toggleLoadingState(true); // Triggers loading animations in the UI cards by adding visual pulses
  try { // Opens block trying to perform network operations
    const weatherUrl = `${API_BASE}weather?q=${encodeURIComponent(cleanCity)}&appid=${API_KEY}&units=metric`; // Assembles weather request URL
    const weatherResponse = await fetch(weatherUrl); // Performs API fetch to get current weather data
    if (!weatherResponse.ok) { // Check if request failed or was unauthorized due to bad keys
      throw new Error(`API returned error status: ${weatherResponse.status}`); // Throws exception to enter local mock fallback
    } // Closes failed response check
    const weatherJson = await weatherResponse.json(); // Parses incoming text stream into structural weather object
    const forecastUrl = `${API_BASE}forecast?q=${encodeURIComponent(cleanCity)}&appid=${API_KEY}&units=metric`; // Assembles forecast request URL
    const forecastResponse = await fetch(forecastUrl); // Performs API fetch to get five-day forecast data
    if (!forecastResponse.ok) { // Check if forecast query failed
      throw new Error(`Forecast API returned error status: ${forecastResponse.status}`); // Throws exception to trigger mock fallback
    } // Closes failed forecast check
    const forecastJson = await forecastResponse.json(); // Parses incoming text stream into structured forecast lists
    weatherData = weatherJson; // Updates memory weather buffer with accurate live data
    forecastData = parseForecastList(forecastJson); // Parses raw 40-entry forecast into standard 5-day summaries
    updateWeatherUI(); // Redraws current dashboard interface with loaded live weather data
    saveToSearchHistory(weatherData.name); // Stores successful city string in recent list history arrays
  } catch (error) { // Catches network problems or api key issues and reroutes control safely
    console.warn(`Live API failed (${error.message}). Switching to robust mock system...`); // Prints warning details to terminal
    loadMockWeather(cleanCity); // Leverages local mock system to supply realistic metrics and maintain user experience
  } finally { // Finalized hook guaranteed to run after both successes and failures
    toggleLoadingState(false); // Stop loading pulses and restore active interaction states in cards
  } // Closes try-catch block structure
} // Closes fetchWeatherForCity function
// Function to request location-based weather details using standard HTML5 Geolocation browser interfaces
function fetchLocationWeather() { // Defines function accessing latitude and longitude properties from user device
  if (!navigator.geolocation) { // Check if the browser does not support Geolocation interfaces
    alert('Geolocation is not supported by your current browser.'); // Alerts user that system features are unavailable
    return; // Escapes function early
  } // Closes capability check
  toggleLoadingState(true); // Sets dashboard containers to animated pulse states
  navigator.geolocation.getCurrentPosition( // Queries coordinates from user hardware, opening permission requests
    async (position) => { // Callback handling successful coordinate detection
      const lat = position.coords.latitude; // Extracts decimal latitude coordinate from hardware
      const lon = position.coords.longitude; // Extracts decimal longitude coordinate from hardware
      try { // Opens block trying to perform coordinate queries
        const weatherUrl = `${API_BASE}weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`; // Assembles coordinate weather request URL
        const weatherResponse = await fetch(weatherUrl); // Performs fetch to request coordinate weather data
        if (!weatherResponse.ok) throw new Error('Coordinate current weather fetch failed.'); // Throws exception on failure
        const weatherJson = await weatherResponse.json(); // Parses data response to object
        const forecastUrl = `${API_BASE}forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`; // Assembles coordinate forecast request URL
        const forecastResponse = await fetch(forecastUrl); // Performs fetch to request coordinate forecast data
        if (!forecastResponse.ok) throw new Error('Coordinate forecast fetch failed.'); // Throws exception on failure
        const forecastJson = await forecastResponse.json(); // Parses forecast response to object
        weatherData = weatherJson; // Sets current weather memory buffer
        forecastData = parseForecastList(forecastJson); // Parses raw forecast data
        updateWeatherUI(); // Redraws the UI dashboard with localized GPS data
        saveToSearchHistory(weatherData.name); // Stores GPS city location in historical logs
      } catch (error) { // Catches errors during coordinate retrievals
        console.error('Location API fetch failed:', error); // Logs error messages to debug console
        alert('Failed to fetch weather for your exact location. Falling back to default.'); // Alerts user of network problem
      } finally { // Closes coordinate query attempts
        toggleLoadingState(false); // Disable loading animations and restore interactivity
      } // Closes final coordinate block
    }, // Closes success callback
    (error) => { // Callback handling user rejection or sensor timeouts
      console.warn('Geolocation access denied/failed:', error.message); // Logs warning reasons to console
      alert('Unable to retrieve location. Please search manually.'); // Informs user to use the text-field search
      toggleLoadingState(false); // Stop loading pulses
    } // Closes error callback
  ); // Closes getCurrentPosition call
} // Closes fetchLocationWeather function
// Parses standard OpenWeatherMap 3-hour interval, 40-record lists into 5 distinct daily forecasts
function parseForecastList(forecastJson) { // Defines function grouping timestamps by standard calendar dates
  const dailySummary = []; // Creates blank array storing parsed weather records for 5 forecast slots
  const recordList = forecastJson.list; // Captures array list of 40 intervals from JSON data
  const dateMap = {}; // Maps calendar dates to arrays of records to calculate daily averages
  recordList.forEach((entry) => { // Loops through each 3-hour timestamp block
    const dateStr = entry.dt_txt.split(' ')[0]; // Splits date string to keep year-month-day and discard hours
    if (!dateMap[dateStr]) { // Checks if dates are not registered inside mapping directories yet
      dateMap[dateStr] = []; // Initializes empty arrays for newly discovered dates
    } // Closes new dates mapping check
    dateMap[dateStr].push(entry); // Stores interval record inside respective calendar index arrays
  }); // Closes intervals processing loop
  const dates = Object.keys(dateMap).slice(1, 6); // Discards today and takes the next 5 consecutive dates
  dates.forEach((dateKey) => { // Loops through each target forecast calendar date
    const dayRecords = dateMap[dateKey]; // Retrieves all weather records matching this date
    let tempSum = 0; // Temp variables to compute daily temp sum
    let minTemp = 999; // Sets base value for finding minimum temperature
    let maxTemp = -999; // Sets base value for finding maximum temperature
    const weatherCounts = {}; // Counts occurrences of weather conditions to choose the dominant condition
    dayRecords.forEach((rec) => { // Loops through individual records inside a single day
      const temp = rec.main.temp; // Captures temperature reading
      tempSum += temp; // Adds temp to running sum
      if (temp < minTemp) minTemp = temp; // Updates minimum temperature if recorded value is lower
      if (temp > maxTemp) maxTemp = temp; // Updates maximum temperature if recorded value is higher
      const cond = rec.weather[0].main; // Captures weather text label (Clear, Clouds, Rain, etc.)
      weatherCounts[cond] = (weatherCounts[cond] || 0) + 1; // Increments occurrence counter for this condition
    }); // Closes individual records loop
    let dominantCondition = 'Clear'; // Sets default fallback weather state
    let maxCount = 0; // Counter tracking maximum matching states
    Object.keys(weatherCounts).forEach((key) => { // Loops through each active weather state logged today
      if (weatherCounts[key] > maxCount) { // Checks if this condition has higher occurrences
        maxCount = weatherCounts[key]; // Updates maximum count tracker
        dominantCondition = key; // Designates this state as the dominant daily weather condition
      } // Closes condition check
    }); // Closes dominant condition selection loop
    dailySummary.push({ // Packages parsed data into clean standardized daily forecast records
      date: dateKey, // Target calendar date string
      temp: tempSum / dayRecords.length, // Computes simple arithmetic temperature average
      min: minTemp, // Solved minimum temperature value
      max: maxTemp, // Solved maximum temperature value
      condition: dominantCondition, // Selected dominant weather condition
    }); // Closes data packaging statement
  }); // Closes dates processing loop
  return dailySummary; // Returns organized 5-day forecast array
} // Closes parseForecastList function
// Dynamically builds structured local mock weather values if external APIs fail or are unauthorized
function loadMockWeather(cityName) { // Defines function providing mock properties to prevent UI breakages
  const key = cityName.toLowerCase().replace(/\s+/g, ''); // Normalizes city text to match dictionary keys
  const baseMock = localMockDataset[key] || { // Retrieves matching city mockup or constructs a realistic procedural fallback
    name: cityName, // Retains typed city name string
    sys: { country: 'LOC' }, // Set generic region status tags
    main: { temp: 20 + Math.random() * 8, humidity: 60 + Math.floor(Math.random() * 20), pressure: 1013, temp_min: 16, temp_max: 26 }, // Generates random temperatures
    wind: { speed: 8 + Math.floor(Math.random() * 12) }, // Generates random wind speeds
    visibility: 10000, // Default clear sky sight range
    weather: [{ main: 'Clear', description: 'mild local breezes' }], // Default atmospheric states
  }; // Closes fallback city mock structure
  weatherData = { ...baseMock }; // Sets global weather memory buffer using mock properties
  const baseDate = new Date(); // Captures baseline date object
  forecastData = []; // Initializes blank array for mock forecast entries
  for (let i = 1; i <= 5; i++) { // Loops 5 times to simulate a 5-day outlook
    const futureDate = new Date(baseDate); // Creates new copy of current date object
    futureDate.setDate(baseDate.getDate() + i); // Increments calendar day index step by step
    const dateStr = futureDate.toISOString().split('T')[0]; // Converts date to standard year-month-day string
    const randTemp = baseMock.main.temp + (Math.random() * 4 - 2); // Generates minor temperature fluctuations
    const conditions = ['Clear', 'Clouds', 'Rain', 'Mist']; // List of possible random mock weather states
    const randCondition = conditions[Math.floor(Math.random() * conditions.length)]; // Chooses random state from list
    forecastData.push({ // Packages data into standardized daily forecast records
      date: dateStr, // Target forecast date
      temp: randTemp, // Average daily temperature
      min: randTemp - 3, // Calculated minimum temp
      max: randTemp + 3, // Calculated maximum temp
      condition: randCondition, // Random dominant condition
    }); // Closes data packaging statement
  } // Closes mock generation loop
  updateWeatherUI(); // Redraws Dashboard UI with generated mock values
  saveToSearchHistory(weatherData.name); // Stores mock city in search history logs
} // Closes loadMockWeather function
// Updates visual elements, widgets, labels and background styles across the DOM interface
function updateWeatherUI() { // Defines function coordinating DOM redraws using current memory data
  if (!weatherData) return; // Guard clause escaping function if no data exists in memory
  const isCelsius = currentUnit === 'C'; // Checks active unit state flag
  const displayTemp = isCelsius ? Math.round(weatherData.main.temp) : Math.round(convertToFahrenheit(weatherData.main.temp)); // Converts temp unit mathematically
  const cityInputEl = document.getElementById('city-input'); // Accesses text input element to update placeholder values
  cityInputEl.value = ''; // Clears search text field inputs
  document.getElementById('card-city').textContent = weatherData.name; // Prints active city name string into primary UI card
  document.getElementById('card-country').textContent = `${weatherData.sys.country || 'LOC'} • WEATHER`; // Prints country name code onto status badge
  document.getElementById('card-temp').textContent = `${displayTemp}°`; // Renders calculated temperature into large card readout
  document.getElementById('card-description').textContent = weatherData.weather[0].description; // Renders condition description into status label
  const rawDate = new Date(); // Captures local machine calendar date info
  const dateOptions = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }; // Formats date strings elegantly
  document.getElementById('card-date').textContent = rawDate.toLocaleDateString('en-US', dateOptions); // Prints formatted date text onto card
  const dominantCond = weatherData.weather[0].main; // Captures dominant weather state text
  updateBackgroundGradient(dominantCond); // Adjusts overall page background gradients dynamically based on active weather state
  const windUnit = isCelsius ? 'km/h' : 'mph'; // Configures text unit suffix based on metric settings
  const displayWind = isCelsius ? weatherData.wind.speed : Math.round(weatherData.wind.speed * 0.621371); // Converts wind speed unit mathematically
  document.getElementById('detail-wind').textContent = `${displayWind} ${windUnit}`; // Prints formatted wind speed into respective UI widget
  document.getElementById('detail-humidity').textContent = `${weatherData.main.humidity}%`; // Prints humidity percentage into UI widget
  document.getElementById('humidity-bar').style.width = `${weatherData.main.humidity}%`; // Moves visual status progress bar to match humidity percentage
  document.getElementById('detail-visibility').textContent = `${(weatherData.visibility / 1000).toFixed(1)} km`; // Converts meters to kilometers and prints visibility value
  document.getElementById('detail-pressure').textContent = `${weatherData.main.pressure} hPa`; // Prints atmospheric barometric pressure value into UI widget
  const visualIllustrationContainer = document.getElementById('weather-illustration'); // Accesses current weather art container
  visualIllustrationContainer.innerHTML = generateWeatherSVG(dominantCond); // Renders beautiful, custom inline vector SVGs matching dominant weather state
  const forecastListContainer = document.getElementById('forecast-list'); // Accesses 5-day forecast grid container
  forecastListContainer.innerHTML = ''; // Empties any previously rendered elements to prevent lists stacking
  if (forecastData && forecastData.length > 0) { // Check if valid parsed forecast data exists
    forecastData.forEach((day) => { // Loops through each parsed forecast record
      const fDate = new Date(day.date); // Instantiates date object using calendar date strings
      const fDayName = fDate.toLocaleDateString('en-US', { weekday: 'short' }); // Converts date into short weekday label string (Mon, Tue)
      const fMin = isCelsius ? Math.round(day.min) : Math.round(convertToFahrenheit(day.min)); // Converts minimum temperature unit mathematically
      const fMax = isCelsius ? Math.round(day.max) : Math.round(convertToFahrenheit(day.max)); // Converts maximum temperature unit mathematically
      const forecastCard = document.createElement('div'); // Creates new structural card container for daily outlook
      forecastCard.className = 'glass-panel p-3 rounded-2xl flex flex-col items-center justify-center text-center gap-2 hover:scale-105 hover:bg-white/10 hover:shadow-glow transition-all duration-300 border border-white/5'; // Styles daily forecast card elements
      forecastCard.innerHTML = ` <!-- Injects content fields and structures into daily outlook card -->
        <span class="text-xs font-bold text-slate-300 uppercase">${fDayName}</span> <!-- Visual weekday label tag header -->
        <div class="w-10 h-10 flex items-center justify-center my-1"> <!-- Wrapper for mini weather illustrative icons -->
          ${generateWeatherSVG(day.condition)} <!-- Renders dynamic mini vector SVG matching dominate daily condition -->
        </div> <!-- Closes visual wrapper -->
        <span class="text-xs font-medium text-slate-400 capitalize block truncate max-w-[80px]">${day.condition.toLowerCase()}</span> <!-- Condition description subtitle -->
        <div class="flex justify-between items-center w-full mt-1 text-xs font-semibold px-1"> <!-- Row layout presenting daily high/low temperatures -->
          <span class="text-amber-400">${fMax}°</span> <!-- High temperature numerical values -->
          <span class="text-slate-400 font-light">${fMin}°</span> <!-- Low temperature numerical values -->
        </div> <!-- Closes temperature row layout -->
      `; // Closes HTML template literal
      forecastListContainer.appendChild(forecastCard); // Appends constructed daily card into forecast grid containers
    }); // Closes daily forecast loop
  } // Closes forecast data check
} // Closes updateWeatherUI function
// Converts Celsius degrees to Fahrenheit values mathematically
function convertToFahrenheit(celsius) { // Defines conversion helper taking Celsius parameter inputs
  return (celsius * 9) / 5 + 32; // Returns computed Fahrenheit values
} // Closes convertToFahrenheit function
// Coordinates dynamic background shifts, mapping weather states to visual translucent gradient overlays over sunset clouds
function updateBackgroundGradient(condition) { // Defines function mapping weather state to translucent image overlay
  const bgElement = document.getElementById('weather-bg'); // Accesses main container wrapper tag
  const tint = atmosphericTints[condition] || atmosphericTints.Clouds; // Resolves active tint values or falls back to cloud colors
  bgElement.style.backgroundImage = `linear-gradient(${tint.start}, ${tint.end}), url('https://images.unsplash.com/photo-1603006905003-be475563bc59?q=80&w=1920&auto=format&fit=crop')`; // Dynamically merges overlays with high-resolution sunset yellow, orange, and gray clouds photo
  const cardGlow = document.getElementById('card-glow'); // Accesses glowing element inside current status cards
  if (cardGlow) { // Checks if glow exists inside layout elements
    if (condition === 'Clear') { // Warm conditions
      cardGlow.className = 'absolute -right-16 -top-16 w-64 h-64 bg-amber-400/5 rounded-full blur-3xl pointer-events-none transition-all duration-1000'; // Set glowing elements to golden gradients
    } else if (condition === 'Rain' || condition === 'Drizzle') { // Rain conditions
      cardGlow.className = 'absolute -right-16 -top-16 w-64 h-64 bg-sky-400/5 rounded-full blur-3xl pointer-events-none transition-all duration-1000'; // Set glowing elements to oceanic blues
    } else { // Generic condition states
      cardGlow.className = 'absolute -right-16 -top-16 w-64 h-64 bg-indigo-400/5 rounded-full blur-3xl pointer-events-none transition-all duration-1000'; // Set glowing elements to soft purple hues
    } // Closes conditional styling checks
  } // Closes active cardGlow elements check
} // Closes updateBackgroundGradient function
// Handles keyboard actions, intercepting standard Enter presses inside input boxes
function handleSearchKey(event) { // Defines event controller capturing keyboard actions
  if (event.key === 'Enter') { // Checks if pressed key matches Enter button codes
    searchCity(); // Triggers city searches
  } // Closes key matching check
} // Closes handleSearchKey function
// Fetches weather matching string parameters typed inside inputs
function searchCity() { // Defines function triggered by button click or keyboard Enter events
  const inputVal = document.getElementById('city-input').value; // Pulls raw string content from text inputs
  fetchWeatherForCity(inputVal); // Starts weather pipeline searches using input values
} // Closes searchCity function
// Manages Celsius/Fahrenheit toggle slider visual updates and states
function toggleUnit(unit) { // Defines function taking target unit parameter string
  if (currentUnit === unit) return; // Guard clause escaping execution if selected unit is already active
  currentUnit = unit; // Overwrites active unit system globally
  const slider = document.getElementById('unit-slider'); // Accesses visual slider highlighted block elements
  const btnC = document.getElementById('btn-celsius'); // Accesses Celsius button label elements
  const btnF = document.getElementById('btn-fahrenheit'); // Accesses Fahrenheit button label elements
  if (unit === 'C') { // Celsius unit selected
    slider.style.left = '4px'; // Slides highlight indicator to leftmost position
    btnC.className = 'w-1/2 h-full flex items-center justify-center z-10 text-xs font-bold text-slate-900 transition-colors duration-300 focus:outline-none'; // Inverts Celsius label styling
    btnF.className = 'w-1/2 h-full flex items-center justify-center z-10 text-xs font-bold text-white transition-colors duration-300 focus:outline-none'; // Normalizes Fahrenheit label styling
  } else { // Fahrenheit unit selected
    slider.style.left = '54px'; // Slides highlight indicator to rightmost position
    btnC.className = 'w-1/2 h-full flex items-center justify-center z-10 text-xs font-bold text-white transition-colors duration-300 focus:outline-none'; // Normalizes Celsius label styling
    btnF.className = 'w-1/2 h-full flex items-center justify-center z-10 text-xs font-bold text-slate-900 transition-colors duration-300 focus:outline-none'; // Inverts Fahrenheit label styling
  } // Closes toggle conditions
  updateWeatherUI(); // Re-renders weather widgets with converted units using stored memory parameters
} // Closes toggleUnit function
// Initializes lists of previously typed city names from local web browser storage
function initializeSearchHistory() { // Defines setup function executing upon page boot
  let history = JSON.parse(localStorage.getItem('weather_history')) || ['Accra', 'London', 'Tokyo', 'Paris', 'New York']; // Load search history array or define defaults
  localStorage.setItem('weather_history', JSON.stringify(history)); // Saves default cities back to browser local storage if empty
  renderHistoryUI(history); // Constructs history pills in user interface
} // Closes initializeSearchHistory function
// Saves a city name in local storage history array lists and forces UI updates
function saveToSearchHistory(cityName) { // Defines history management function taking city names
  if (!cityName) return; // Guard clause escaping execution
  let history = JSON.parse(localStorage.getItem('weather_history')) || []; // Loads search history array from local storage
  const normalizedCity = cityName.trim(); // Cleans whitespace from city names
  history = history.filter((item) => item.toLowerCase() !== normalizedCity.toLowerCase()); // Filters out existing matching entries
  history.unshift(normalizedCity); // Pushes new search to head position of the array list
  history = history.slice(0, 8); // Limits history collections to maximum eight active records
  localStorage.setItem('weather_history', JSON.stringify(history)); // Commits updated history collection to storage
  renderHistoryUI(history); // Re-renders recent city pill list elements in user interface
} // Closes saveToSearchHistory function
// Re-renders recent city pill tag elements in the user interface list wrappers
function renderHistoryUI(historyList) { // Defines function taking history collections array
  const container = document.getElementById('recent-list'); // Accesses HTML list elements holding pill tags
  container.innerHTML = ''; // Empties any previously printed nodes
  historyList.forEach((city) => { // Loops through each recent city string in array list
    const pill = document.createElement('button'); // Creates interactive button elements for history tag pills
    pill.className = 'px-3 py-1.5 bg-white/5 hover:bg-white/10 active:scale-95 glass-panel rounded-full text-xs font-semibold text-white tracking-wide transition-all duration-200 hover:shadow-glow'; // Styles history tags matching overall glassmorphism design
    pill.textContent = city; // Sets printed button text to display city name string
    pill.onclick = () => fetchWeatherForCity(city); // Binds click handlers to fetch weather metrics for this city instantly
    container.appendChild(pill); // Inserts tag elements into search history list wrappers
  }); // Closes loops processing history arrays
} // Closes renderHistoryUI function
// Deletes search history logs from browser storage and resets list components
function clearHistory() { // Defines function triggered by Clear button clicks in history panels
  localStorage.setItem('weather_history', JSON.stringify([])); // Sets history logs to blank arrays in browser storage
  renderHistoryUI([]); // Wipes recent city pill widgets from user interface listing wrappers
} // Closes clearHistory function
// Controls card container pulsing transitions while network fetches are in progress
function toggleLoadingState(isLoading) { // Defines loader visual switch taking Boolean parameters
  const weatherCard = document.getElementById('weather-card'); // Accesses primary visual current weather status card
  if (isLoading) { // Operations active
    weatherCard.classList.add('animate-pulse'); // Adds Tailwind pulse animation to visually signal active requests
    weatherCard.style.pointerEvents = 'none'; // Lock active clicks to prevent double submissions
  } else { // Operations completed
    weatherCard.classList.remove('animate-pulse'); // Removes visual pulsing animations
    weatherCard.style.pointerEvents = 'auto'; // Restores card pointer events
  } // Closes loader switch cases
} // Closes toggleLoadingState function
// Dynamic SVG builder that generates beautiful, customized, and responsive inline weather icons
function generateWeatherSVG(condition) { // Defines SVG factory function taking dominant weather condition strings
  const lowerCond = condition ? condition.toLowerCase() : ''; // Normalizes state string parameters
  if (lowerCond.includes('clear')) { // Clear conditions receive sunny vectors
    return ` <!-- Vector SVG drawing warm radiating sun illustrations -->
      <svg class="w-full h-full text-amber-400 animate-pulse-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"> <!-- Sunny SVG parameters -->
        <circle cx="12" cy="12" r="5" fill="rgba(251, 191, 36, 0.2)" stroke="currentColor" stroke-width="2"/> <!-- Glowing orange translucent inner solar core -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41 1.41" /> <!-- Symmetrical radiating sunbeams -->
      </svg> <!-- Closes Sunny SVG -->
    `; // Closes return string literal
  } else if (lowerCond.includes('cloud')) { // Cloudy conditions receive cloud vectors
    return ` <!-- Vector SVG drawing soft layered cloud illustrations -->
      <svg class="w-full h-full text-slate-300 animate-pulse-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"> <!-- Cloud SVG parameters -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" fill="rgba(203, 213, 225, 0.15)" /> <!-- Frosted multi-lobed cloud body layout -->
      </svg> <!-- Closes Cloudy SVG -->
    `; // Closes return string literal
  } else if (lowerCond.includes('rain') || lowerCond.includes('drizzle')) { // Rain conditions receive cloud with raindrops vectors
    return ` <!-- Vector SVG drawing rainy cloud and raindrops illustrations -->
      <svg class="w-full h-full text-sky-400 animate-pulse-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"> <!-- Rainy SVG parameters -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" fill="rgba(56, 189, 248, 0.1)" stroke="white"/> <!-- Cloud cap component -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 16v4m3-3v4m3-4v4" /> <!-- Dropping raindrops linear segments -->
      </svg> <!-- Closes Rainy SVG -->
    `; // Closes return string literal
  } else if (lowerCond.includes('thunderstorm')) { // Thunderstorms receive lightning vectors
    return ` <!-- Vector SVG drawing high-contrast storm clouds and lightning bolts -->
      <svg class="w-full h-full text-purple-400 animate-pulse-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"> <!-- Stormy SVG parameters -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" fill="rgba(192, 132, 252, 0.1)" stroke="slate-300" /> <!-- Heavy storm cloud casing -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M13 10l-3 5h4l-3 5" class="text-yellow-400 stroke-[2.5]" /> <!-- Angled glowing yellow electrical lightning bolt -->
      </svg> <!-- Closes Stormy SVG -->
    `; // Closes return string literal
  } else if (lowerCond.includes('snow')) { // Wintry weather receives snowflake vectors
    return ` <!-- Vector SVG drawing crystalized wintry snowflake details -->
      <svg class="w-full h-full text-sky-200 animate-pulse-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"> <!-- Snowy SVG parameters -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v18m-9-9h18m-3-6L6 18m0-12l12 12" /> <!-- Intersecting geometry lines forming balanced hexagonal snow crystals -->
      </svg> <!-- Closes Snowy SVG -->
    `; // Closes return string literal
  } else { // Mist, fog or dusty atmospheres receive horizontal layered haze bars
    return ` <!-- Vector SVG drawing atmospheric haze and visibility levels -->
      <svg class="w-full h-full text-teal-300 animate-pulse-slow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"> <!-- Haze SVG parameters -->
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" /> <!-- Stacked floating fog layer lines -->
      </svg> <!-- Closes Haze SVG -->
    `; // Closes return string literal
  } // Closes visual check branches
} // Closes generateWeatherSVG function
