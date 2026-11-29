const openMeteoService = require('../src/services/openMeteoService');
const aqiService = require('../src/services/aqiService');
const weatherService = require('../src/services/weatherService');

async function verifyLiveIntegration() {
  console.log('========================================================');
  console.log('   PHASE 5: REAL AIR QUALITY & WEATHER DATA AUDIT       ');
  console.log('========================================================\n');

  const testCities = ['Delhi', 'Mumbai', 'Bengaluru', 'Nairobi'];

  for (const city of testCities) {
    console.log(`>>> Testing City: ${city}`);
    const aqi = await aqiService.getCurrentAqi(city);
    console.log(`  [AQI] Value: ${aqi.aqi} | Category: ${aqi.category} | Dominant: ${aqi.dominantPollutant}`);
    console.log(`  [Pollutants] PM2.5: ${aqi.pollutants.pm25?.value} µg/m³ | PM10: ${aqi.pollutants.pm10?.value} µg/m³ | CO: ${aqi.pollutants.co?.value} mg/m³ | NO2: ${aqi.pollutants.no2?.value} µg/m³`);
    console.log(`  [Provenance] Source: ${aqi.meta?.source} | Standard: ${aqi.meta?.standard} | Stale: ${aqi.meta?.isStale}`);

    const weather = await weatherService.getWeather(city);
    console.log(`  [Weather] Temp: ${weather.temperature}°C | Humidity: ${weather.humidity}% | Wind: ${weather.windSpeed} km/h (${weather.windDirection}) | Stagnation: ${weather.stagnationIndex}\n`);
  }

  console.log('>>> Testing Historical Time-Series Analytics (Delhi, 7d):');
  const analytics = await aqiService.getHistoricalAnalytics('Delhi', '7d');
  console.log(`  [Summary] Avg AQI: ${analytics.summary.avgAqi} | Peak AQI: ${analytics.summary.peakAqi} | Trend: ${analytics.summary.trendPercentage}`);
  console.log(`  [Timeline Points]: ${analytics.timeline.length} readings aggregated.`);

  console.log('\n>>> Testing Spatial Monitoring Stations (Delhi):');
  const stations = await aqiService.getStations('Delhi');
  console.log(`  [Stations Found]: ${stations.length} stations active.`);
  stations.forEach(s => console.log(`   - ${s.name} (${s.id}): AQI ${s.aqi} [${s.statusKey}] @ ${s.coordinates.lat}, ${s.coordinates.lon}`));

  console.log('\n>>> ALL LIVE CHECKS COMPLETED SUCCESSFULLY.');
}

verifyLiveIntegration().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
