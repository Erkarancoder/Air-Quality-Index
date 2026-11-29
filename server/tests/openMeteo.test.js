const openMeteoService = require('../src/services/openMeteoService');

jest.setTimeout(15000);

describe('Phase 5 — Open-Meteo Air Quality & Weather Integration', () => {
  it('should geocode known and dynamic city queries accurately', async () => {
    const geo = await openMeteoService.geocode('Delhi');
    expect(geo).toBeDefined();
    expect(geo.city).toBe('Delhi');
    expect(geo.lat).toBeCloseTo(28.65, 1);
    expect(geo.lon).toBeCloseTo(77.23, 1);
  });

  it('should fetch and normalize live or baseline AQI with criteria pollutants', async () => {
    const aqiData = await openMeteoService.fetchAirQuality('Delhi');
    
    expect(aqiData).toBeDefined();
    expect(aqiData.city).toBe('Delhi');
    expect(typeof aqiData.aqi).toBe('number');
    expect(aqiData.aqi).toBeGreaterThanOrEqual(0);
    expect(aqiData).toHaveProperty('category');
    expect(aqiData).toHaveProperty('dominantPollutant');
    
    // Pollutant criteria validation
    expect(aqiData.pollutants).toBeDefined();
    expect(aqiData.pollutants.pm25).toHaveProperty('value');
    expect(aqiData.pollutants.pm25.unit).toBe('µg/m³');
    expect(aqiData.pollutants.pm10).toHaveProperty('value');
    expect(aqiData.pollutants.pm10.unit).toBe('µg/m³');
    expect(aqiData.pollutants.co.unit).toBe('mg/m³');

    // Provenance meta
    expect(aqiData.meta).toBeDefined();
    expect(aqiData.meta.standard).toBe('US-EPA AQI');
    expect(aqiData.meta).toHaveProperty('measuredAt');
    expect(aqiData.meta).toHaveProperty('retrievedAt');
    expect(typeof aqiData.meta.isStale).toBe('boolean');
  });

  it('should retrieve meteorological telemetry with stagnation index', async () => {
    const weather = await openMeteoService.fetchWeather('Delhi');
    
    expect(weather).toBeDefined();
    expect(weather.city).toBe('Delhi');
    expect(typeof weather.temperature).toBe('number');
    expect(weather.temperatureUnit).toBe('°C');
    expect(typeof weather.humidity).toBe('number');
    expect(typeof weather.windSpeed).toBe('number');
    expect(weather.windSpeedUnit).toBe('km/h');
    expect(typeof weather.windDirection).toBe('string');
    expect(['Minimal', 'Low', 'Moderate', 'High', 'Critical']).toContain(weather.stagnationIndex);
  });

  it('should retrieve historical multi-day analytics timeline', async () => {
    const analytics = await openMeteoService.fetchHistoricalAnalytics('Delhi', '7d');
    
    expect(analytics).toBeDefined();
    expect(analytics.city).toBe('Delhi');
    expect(analytics.range).toBe('7d');
    expect(Array.isArray(analytics.timeline)).toBe(true);
    expect(analytics.timeline.length).toBeGreaterThan(0);
    expect(analytics.summary).toHaveProperty('avgAqi');
    expect(analytics.summary).toHaveProperty('peakAqi');
    expect(analytics.summary).toHaveProperty('minAqi');
    expect(analytics.summary).toHaveProperty('trendPercentage');
  });

  it('should generate localized monitoring station networks', async () => {
    const stations = await openMeteoService.fetchStations('Delhi');
    
    expect(Array.isArray(stations)).toBe(true);
    expect(stations.length).toBeGreaterThanOrEqual(4);
    expect(stations[0]).toHaveProperty('id');
    expect(stations[0]).toHaveProperty('name');
    expect(stations[0]).toHaveProperty('coordinates');
    expect(stations[0].coordinates).toHaveProperty('lat');
    expect(stations[0].coordinates).toHaveProperty('lon');
    expect(stations[0]).toHaveProperty('aqi');
    expect(stations[0]).toHaveProperty('statusKey');
  });

  it('should utilize cache on subsequent requests within TTL', async () => {
    const t1 = Date.now();
    const data1 = await openMeteoService.fetchAirQuality('Delhi');
    const t2 = Date.now();
    const data2 = await openMeteoService.fetchAirQuality('Delhi');
    const t3 = Date.now();

    // Cache hit should return identical measuredAt and be extremely fast (<20ms)
    expect(data1.meta.measuredAt).toBe(data2.meta.measuredAt);
    expect(t3 - t2).toBeLessThanOrEqual(50);
  });
});
