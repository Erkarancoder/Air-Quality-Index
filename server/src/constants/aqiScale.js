/**
 * Standard US-EPA Air Quality Index (AQI) Classification Scale
 */
const AQI_SCALE = [
  { min: 0,   max: 50,  category: 'Good', statusKey: 'good', color: '#10B981', healthAdvice: 'Air quality is satisfactory. Outdoor activities can proceed normally.' },
  { min: 51,  max: 100, category: 'Moderate', statusKey: 'moderate', color: '#F59E0B', healthAdvice: 'Unusually sensitive individuals should consider reducing prolonged outdoor exertion.' },
  { min: 101, max: 150, category: 'Unhealthy for Sensitive Groups', statusKey: 'sensitive', color: '#F97316', healthAdvice: 'Members of sensitive groups (asthma, elderly, children) should reduce outdoor exertion.' },
  { min: 151, max: 200, category: 'Unhealthy', statusKey: 'unhealthy', color: '#EF4444', healthAdvice: 'Everyone may begin to experience health effects. Limit strenuous outdoor activities.' },
  { min: 201, max: 300, category: 'Very Unhealthy', statusKey: 'very-unhealthy', color: '#8B5CF6', healthAdvice: 'Health alert: Serious risk of health effects for all demographics. Avoid prolonged outdoor exposure.' },
  { min: 301, max: 999, category: 'Hazardous', statusKey: 'hazardous', color: '#881337', healthAdvice: 'Health warning of emergency conditions. Remain indoors and keep air filtration running.' },
];

const getAqiCategory = (value) => {
  if (value === null || value === undefined || isNaN(value)) {
    return { category: 'Unavailable', statusKey: 'unavailable', color: '#94A3B8', healthAdvice: 'Sensor telemetry is not reporting valid measurements.' };
  }
  const numericValue = Math.round(Number(value));
  for (const tier of AQI_SCALE) {
    if (numericValue >= tier.min && numericValue <= tier.max) {
      return tier;
    }
  }
  return AQI_SCALE[AQI_SCALE.length - 1];
};

module.exports = {
  AQI_SCALE,
  getAqiCategory,
};
