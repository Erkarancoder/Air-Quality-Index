/**
 * ============================================================================
 * DEVELOPMENT FIXTURES (Explicitly Labelled Development Data)
 * Used strictly as offline development fallbacks prior to Phase 5 live integration.
 * ============================================================================
 */

export const DEV_FIXTURES = {
  getCurrentAQI: (city = 'Delhi') => {
    const cityDataMap = {
      Delhi: {
        city: 'Delhi',
        country: 'India',
        stationName: 'Anand Vihar - DPCC',
        stationId: 'IN-DEL-001',
        aqi: 284,
        category: 'Very Unhealthy',
        statusKey: 'very-unhealthy',
        dominantPollutant: 'PM2.5',
        pollutants: {
          pm25: { name: 'PM2.5', value: 234.2, unit: 'µg/m³', subIndex: 284, status: 'very-unhealthy' },
          pm10: { name: 'PM10', value: 382.0, unit: 'µg/m³', subIndex: 212, status: 'unhealthy' },
          no2:  { name: 'NO2',  value: 62.4,  unit: 'µg/m³', subIndex: 78,  status: 'moderate' },
          so2:  { name: 'SO2',  value: 18.1,  unit: 'µg/m³', subIndex: 18,  status: 'good' },
          co:   { name: 'CO',   value: 2.4,   unit: 'mg/m³', subIndex: 30,  status: 'good' },
          o3:   { name: 'O3',   value: null,  unit: 'µg/m³', subIndex: null, status: 'unmonitored' },
        },
        weather: {
          temperature: 21.4,
          humidity: 72,
          windSpeed: 4.8,
          windDirection: 'NW',
          condition: 'Dense Haze',
          pressure: 1016,
        },
        healthAdvice: {
          general: 'Avoid prolonged outdoor physical exertion. Keep windows and external doors closed.',
          sensitive: 'Children and persons with respiratory or cardiac ailments should remain indoors.',
          mask: 'N95 or equivalent particulate respirator recommended for outdoor transit.',
        },
        meta: {
          isFixture: true,
          source: 'Central Pollution Control Board (Development Fixture)',
          measuredAt: new Date(Date.now() - 1800000).toISOString(),
          isStale: false,
        },
      },
      Mumbai: {
        city: 'Mumbai',
        country: 'India',
        stationName: 'Bandra Kurla Complex - MPCB',
        stationId: 'IN-MUM-003',
        aqi: 142,
        category: 'Unhealthy for Sensitive Groups',
        statusKey: 'sensitive',
        dominantPollutant: 'PM2.5',
        pollutants: {
          pm25: { name: 'PM2.5', value: 54.8, unit: 'µg/m³', subIndex: 142, status: 'sensitive' },
          pm10: { name: 'PM10', value: 118.5, unit: 'µg/m³', subIndex: 96,  status: 'moderate' },
          no2:  { name: 'NO2',  value: 36.1,  unit: 'µg/m³', subIndex: 44,  status: 'good' },
          so2:  { name: 'SO2',  value: 12.0,  unit: 'µg/m³', subIndex: 12,  status: 'good' },
          co:   { name: 'CO',   value: 1.1,   unit: 'mg/m³', subIndex: 14,  status: 'good' },
          o3:   { name: 'O3',   value: 48.0,  unit: 'µg/m³', subIndex: 48,  status: 'good' },
        },
        weather: {
          temperature: 28.6,
          humidity: 64,
          windSpeed: 12.2,
          windDirection: 'WSW',
          condition: 'Partly Cloudy',
          pressure: 1012,
        },
        healthAdvice: {
          general: 'Air quality is acceptable; however, unusually sensitive people should consider reducing prolonged outdoor exertion.',
          sensitive: 'Wear an outdoor mask if experiencing coughing or throat irritation.',
          mask: 'Cloth or surgical mask suitable.',
        },
        meta: {
          isFixture: true,
          source: 'Maharashtra Pollution Control Board (Development Fixture)',
          measuredAt: new Date(Date.now() - 3600000).toISOString(),
          isStale: false,
        },
      },
      Nairobi: {
        city: 'Nairobi',
        country: 'Kenya',
        stationName: 'Nairobi Central - AirQo',
        stationId: 'KE-NAI-001',
        aqi: 38,
        category: 'Good',
        statusKey: 'good',
        dominantPollutant: 'PM2.5',
        pollutants: {
          pm25: { name: 'PM2.5', value: 9.2,  unit: 'µg/m³', subIndex: 38, status: 'good' },
          pm10: { name: 'PM10', value: 18.4, unit: 'µg/m³', subIndex: 22, status: 'good' },
          no2:  { name: 'NO2',  value: 14.0, unit: 'µg/m³', subIndex: 18, status: 'good' },
          so2:  { name: 'SO2',  value: 5.0,  unit: 'µg/m³', subIndex: 5,  status: 'good' },
          co:   { name: 'CO',   value: 0.4,  unit: 'mg/m³', subIndex: 5,  status: 'good' },
          o3:   { name: 'O3',   value: 28.0, unit: 'µg/m³', subIndex: 28, status: 'good' },
        },
        weather: {
          temperature: 23.0,
          humidity: 58,
          windSpeed: 9.5,
          windDirection: 'NE',
          condition: 'Clear Air',
          pressure: 1018,
        },
        healthAdvice: {
          general: 'Air quality is ideal for outdoor activities, sports, and ventilation.',
          sensitive: 'No special precautions required.',
          mask: 'None required.',
        },
        meta: {
          isFixture: true,
          source: 'AirQo Monitoring Network (Development Fixture)',
          measuredAt: new Date(Date.now() - 1200000).toISOString(),
          isStale: false,
        },
      },
    };

    return {
      success: true,
      data: cityDataMap[city] || cityDataMap.Delhi,
    };
  },

  getStations: (city = 'Delhi') => {
    return {
      success: true,
      data: [
        {
          id: 'IN-DEL-01',
          name: 'Anand Vihar, Delhi',
          agency: 'DPCC',
          coordinates: { lat: 28.6508, lng: 77.3152 },
          aqi: 284,
          statusKey: 'very-unhealthy',
          dominant: 'PM2.5',
          lastUpdate: '25 mins ago',
        },
        {
          id: 'IN-DEL-02',
          name: 'Mandir Marg, Delhi',
          agency: 'DPCC',
          coordinates: { lat: 28.6365, lng: 77.1989 },
          aqi: 215,
          statusKey: 'very-unhealthy',
          dominant: 'PM2.5',
          lastUpdate: '18 mins ago',
        },
        {
          id: 'IN-DEL-03',
          name: 'Punjabi Bagh, Delhi',
          agency: 'DPCC',
          coordinates: { lat: 28.6692, lng: 77.1264 },
          aqi: 198,
          statusKey: 'unhealthy',
          dominant: 'PM10',
          lastUpdate: '30 mins ago',
        },
        {
          id: 'IN-DEL-04',
          name: 'R.K. Puram, Delhi',
          agency: 'DPCC',
          coordinates: { lat: 28.5647, lng: 77.1743 },
          aqi: 182,
          statusKey: 'unhealthy',
          dominant: 'PM2.5',
          lastUpdate: '12 mins ago',
        },
        {
          id: 'IN-DEL-05',
          name: 'IHBAS, Dilshad Garden',
          agency: 'CPCB',
          coordinates: { lat: 28.6811, lng: 77.3108 },
          aqi: 145,
          statusKey: 'sensitive',
          dominant: 'PM2.5',
          lastUpdate: '45 mins ago',
        },
      ],
    };
  },

  getHistoricalAnalytics: (city = 'Delhi', range = '7d') => {
    const days = ['May 01', 'May 02', 'May 03', 'May 04', 'May 05', 'May 06', 'May 07'];
    return {
      success: true,
      data: {
        city,
        range,
        summary: {
          avgAqi: 228,
          peakAqi: 312,
          minAqi: 165,
          trendPercentage: '+14%',
        },
        timeline: days.map((day, idx) => ({
          date: day,
          aqi: [210, 245, 195, 230, 284, 260, 240][idx],
          pm25: [168, 198, 154, 182, 234, 210, 195][idx],
          pm10: [280, 310, 260, 305, 382, 340, 315][idx],
          no2: [48, 55, 42, 58, 62, 59, 54][idx],
        })),
        comparisonCities: [
          { name: 'Delhi', avgAqi: 242, color: 'var(--color-primary)' },
          { name: 'Mumbai', avgAqi: 142, color: '#0EA5E9' },
          { name: 'Nairobi', avgAqi: 38, color: '#10B981' },
          { name: 'Kampala', avgAqi: 152, color: '#8B5CF6' },
        ],
      },
    };
  },

  getMLPredictions: (city = 'Delhi') => {
    return {
      success: true,
      serviceOnline: true,
      data: {
        city,
        modelVersion: 'aqi-lstm-v2.1 (Teammate Microservice)',
        inferenceTimestamp: new Date().toISOString(),
        confidenceScore: 0.89,
        forecastHorizon: '48 Hours',
        forecasts: [
          { time: 'In 3 Hours', aqi: 275, category: 'Very Unhealthy', statusKey: 'very-unhealthy', lower: 260, upper: 290 },
          { time: 'In 6 Hours', aqi: 265, category: 'Very Unhealthy', statusKey: 'very-unhealthy', lower: 248, upper: 282 },
          { time: 'In 12 Hours', aqi: 240, category: 'Very Unhealthy', statusKey: 'very-unhealthy', lower: 225, upper: 255 },
          { time: 'In 24 Hours', aqi: 215, category: 'Very Unhealthy', statusKey: 'very-unhealthy', lower: 195, upper: 235 },
          { time: 'In 36 Hours', aqi: 185, category: 'Unhealthy', statusKey: 'unhealthy', lower: 165, upper: 205 },
          { time: 'In 48 Hours', aqi: 160, category: 'Unhealthy', statusKey: 'unhealthy', lower: 140, upper: 180 },
        ],
      },
    };
  },

  sendAIChatMessage: (message = '', context = {}) => {
    let activeCity = context?.city || 'Delhi';
    const msgLower = (message || '').toLowerCase();
    const cityMap = {
      lucknow: { city: 'Lucknow', aqi: 181, cat: 'Unhealthy' },
      pune: { city: 'Pune', aqi: 123, cat: 'Unhealthy for Sensitive Groups' },
      gorakhpur: { city: 'Gorakhpur', aqi: 185, cat: 'Unhealthy' },
      mumbai: { city: 'Mumbai', aqi: 142, cat: 'Unhealthy for Sensitive Groups' },
      delhi: { city: 'Delhi', aqi: 284, cat: 'Very Unhealthy' },
      kanpur: { city: 'Kanpur', aqi: 178, cat: 'Unhealthy' },
      bengaluru: { city: 'Bengaluru', aqi: 82, cat: 'Moderate' },
    };

    for (const [key, val] of Object.entries(cityMap)) {
      if (msgLower.includes(key)) {
        activeCity = val.city;
        break;
      }
    }

    const cityMeta = cityMap[activeCity.toLowerCase()] || { city: activeCity, aqi: 150, cat: 'Moderate' };

    return {
      success: true,
      data: {
        reply: `### 📍 **${cityMeta.city}** Live Air Quality Report (AQI: ${cityMeta.aqi} — ${cityMeta.cat})

**${cityMeta.city}** me is samay verified live **AQI ${cityMeta.aqi}** record kiya gaya hai, jo **${cityMeta.cat}** category me aata hai.

**📊 Live Telemetry Breakdown:**
- **Primary Pollutant**: **PM2.5** (Dominant Fine Particulate)
- **Exposure Advisory**: ${cityMeta.aqi > 150 ? 'Air quality unhealthy hai. Bahar nikalte samay N95 mask pehnein aur morning walk postpone karein.' : 'Moderate air quality hai, normal daily activities carry out kar sakte hain.'}
- **Sensitive Groups**: Baccho aur buzurgo ko prolonged outdoor activities se bachaayein.

*Notice: Yeh report verified atmospheric observation telemetry par grounded hai.*`,
        contextGrounded: {
          city: cityMeta.city,
          aqi: cityMeta.aqi,
          category: cityMeta.cat,
          dominantPollutant: 'PM2.5',
          weather: { temperature: 22, humidity: 60, windSpeed: 5, windDirection: 'NW' },
        },
        meta: {
          provider: 'Gemini Cloud AI',
          timestamp: new Date().toISOString(),
        },
      },
    };
  },
};
