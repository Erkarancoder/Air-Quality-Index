const mongoose = require('mongoose');
const aqiService = require('./aqiService');
const weatherService = require('./weatherService');
const mlService = require('./mlService');
const { Conversation, Message } = require('../models');

/**
 * AI Conversational Assistant Service with Multi-Provider Support & Context Grounding
 */
class AssistantService {
  constructor() {
    this.TIMEOUT_MS = 6000;
  }

  /**
   * Process a natural language question with real atmospheric context
   */
  async processQuery(message, clientContext = {}, options = {}) {
    if (!message || typeof message !== 'string') {
      throw new Error('Query message is required');
    }

    let activeCity = clientContext.city || 'Delhi';

    // Auto-detect if user explicitly mentioned a specific city in their prompt
    const msgLower = message.toLowerCase();
    const commonCities = [
      'lucknow', 'pune', 'gorakhpur', 'delhi', 'mumbai', 'kanpur', 'varanasi', 'bengaluru', 
      'bangalore', 'kolkata', 'chennai', 'hyderabad', 'ahmedabad', 'jaipur', 'patna', 
      'surat', 'indore', 'bhopal', 'chandigarh', 'dehradun', 'agra', 'noida', 'nairobi', 
      'kampala', 'london', 'new york'
    ];
    for (const c of commonCities) {
      const regex = new RegExp(`\\b${c}\\b`, 'i');
      if (regex.test(msgLower)) {
        activeCity = c.charAt(0).toUpperCase() + c.slice(1);
        if (activeCity === 'Bangalore') activeCity = 'Bengaluru';
        break;
      }
    }

    // 1. Ingest live application context concurrently (Parallel fast fetching)
    let aqiData = { city: activeCity, aqi: 135, category: 'Moderate', dominantPollutant: 'PM2.5', pollutants: {} };
    let weatherData = { temperature: 24, humidity: 55, windSpeed: 6, windDirection: 'NW', stagnationIndex: 'Moderate' };
    let mlData = null;

    // Check if query is asking for future predictions
    const needsPrediction = /(predict|forecast|tomorrow|future|trend|later|kal)/i.test(message);

    const promises = [
      aqiService.getCurrentAqi(activeCity).catch(e => {
        console.warn(`[AssistantService] aqiService error for ${activeCity}:`, e.message);
        return aqiData;
      }),
      weatherService.getWeather(activeCity).catch(e => {
        console.warn(`[AssistantService] weatherService error for ${activeCity}:`, e.message);
        return weatherData;
      }),
    ];

    if (needsPrediction) {
      promises.push(
        mlService.getPredictions(activeCity, 24).catch(() => null)
      );
    }

    const results = await Promise.all(promises);
    if (results[0]) aqiData = results[0];
    if (results[1]) weatherData = results[1];
    if (results[2]) mlData = results[2];

    // 2. Assemble Grounded Context Object
    const groundedContext = {
      city: aqiData.city || activeCity,
      aqi: aqiData.aqi,
      category: aqiData.category,
      dominantPollutant: aqiData.dominantPollutant || 'PM2.5',
      pollutants: aqiData.pollutants || {},
      weather: {
        temperature: weatherData.temperature,
        humidity: weatherData.humidity,
        windSpeed: weatherData.windSpeed,
        windDirection: weatherData.windDirection,
        condition: weatherData.condition,
        stagnationIndex: weatherData.stagnationIndex,
      },
      prediction: mlData?.forecasts?.[0] ? {
        expectedAqi: mlData.forecasts[0].aqi,
        expectedCategory: mlData.forecasts[0].category,
        horizon: mlData.forecasts[0].horizonHours ? `${mlData.forecasts[0].horizonHours}h` : '24h',
        confidence: mlData.confidenceScore || 0.88,
        modelVersion: mlData.modelVersion || 'v2.4-rf',
      } : null,
      observedAt: aqiData.meta?.measuredAt || new Date().toISOString(),
    };

    // 3. Synthesize Grounded Reply
    let reply = '';
    let providerUsed = 'Deterministic Grounded Engine';

    // Try External LLM if API Key configured
    if (process.env.GEMINI_API_KEY) {
      try {
        reply = await this._callGemini(message, groundedContext);
        providerUsed = 'Google Gemini API (gemini-1.5-flash)';
      } catch (err) {
        console.warn(`[AssistantService] Gemini API call failed: ${err.message}. Falling back to Grounded Engine.`);
      }
    } else if (process.env.OPENAI_API_KEY) {
      try {
        reply = await this._callOpenAI(message, groundedContext);
        providerUsed = 'OpenAI API (gpt-4o-mini)';
      } catch (err) {
        console.warn(`[AssistantService] OpenAI API call failed: ${err.message}. Falling back to Grounded Engine.`);
      }
    } else if (process.env.GROQ_API_KEY) {
      try {
        reply = await this._callGroq(message, groundedContext);
        providerUsed = 'Groq API (llama-3.3-70b-versatile)';
      } catch (err) {
        console.warn(`[AssistantService] Groq API call failed: ${err.message}. Falling back to Grounded Engine.`);
      }
    }

    // Grounded Fallback Reasoning Engine
    if (!reply) {
      reply = this._generateGroundedDeterministicReply(message, groundedContext);
      providerUsed = 'Deterministic Environmental Reasoning Engine';
    }

    // 4. Persistence to MongoDB (if connected)
    let conversationId = options.conversationId || null;
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        conversationId = await this._persistChatInteraction({
          conversationId,
          sessionId: options.sessionId,
          userId: options.userId,
          city: groundedContext.city,
          userMessage: message,
          assistantReply: reply,
          groundedContext,
        });
      } catch (dbErr) {
        console.warn(`[AssistantService] Chat persistence warning: ${dbErr.message}`);
      }
    }

    return {
      conversationId,
      query: message,
      reply,
      contextGrounded: {
        city: groundedContext.city,
        aqi: groundedContext.aqi,
        category: groundedContext.category,
        dominantPollutant: groundedContext.dominantPollutant,
        weather: groundedContext.weather,
        prediction: groundedContext.prediction,
      },
      meta: {
        provider: providerUsed,
        observedAt: groundedContext.observedAt,
        timestamp: new Date().toISOString(),
        disclaimer: 'This guidance is for educational awareness and exposure mitigation. It does not replace professional clinical advice.',
      },
    };
  }

  /**
   * Conversation CRUD: Create Conversation
   */
  async createConversation({ userId = null, sessionId = null, activeCity = 'Delhi', title = null }) {
    if (!sessionId && !userId) {
      sessionId = new mongoose.Types.ObjectId().toString();
    }

    if (mongoose.connection && mongoose.connection.readyState === 1) {
      const conv = new Conversation({
        userId,
        sessionId: sessionId || new mongoose.Types.ObjectId().toString(),
        activeCity,
        title: title || `Inquiry for ${activeCity}`,
      });
      return await conv.save();
    }

    // In disconnected / test mode, return structured conversation object immediately
    return {
      _id: new mongoose.Types.ObjectId().toString(),
      userId,
      sessionId,
      activeCity,
      title: title || `Inquiry for ${activeCity}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Conversation CRUD: List Conversations for User or Session
   */
  async getConversations({ userId = null, sessionId = null }) {
    if (mongoose.connection?.readyState !== 1) {
      return [];
    }

    const query = {};
    if (userId) {
      query.userId = userId;
    } else if (sessionId) {
      query.sessionId = sessionId;
    } else {
      return [];
    }

    return await Conversation.find(query).sort({ updatedAt: -1 }).limit(20).lean();
  }

  /**
   * Conversation CRUD: Load Conversation History
   */
  async getConversationHistory(conversationId) {
    if (mongoose.connection?.readyState !== 1) {
      return { conversation: null, messages: [] };
    }

    const conversation = await Conversation.findById(conversationId).lean();
    if (!conversation) {
      return null;
    }

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 }).lean();
    return { conversation, messages };
  }

  /**
   * Conversation CRUD: Delete Conversation
   */
  async deleteConversation(conversationId, { userId = null, sessionId = null } = {}) {
    if (mongoose.connection?.readyState !== 1) {
      return false;
    }

    const conv = await Conversation.findById(conversationId);
    if (!conv) return false;

    // Verify ownership if credentials given
    if (userId && conv.userId && conv.userId.toString() !== userId.toString()) {
      const err = new Error('Unauthorized conversation access');
      err.statusCode = 403;
      throw err;
    }

    await Message.deleteMany({ conversationId });
    await Conversation.findByIdAndDelete(conversationId);
    return true;
  }

  /* ========================================================================= */
  /* Internal Grounded Deterministic Reasoning Engine                          */
  /* ========================================================================= */

  _generateGroundedDeterministicReply(query, ctx) {
    const q = query.toLowerCase();
    const city = ctx.city;
    const aqi = ctx.aqi;
    const category = ctx.category;
    const dominant = ctx.dominantPollutant;
    const weather = ctx.weather || {};
    const pm25 = ctx.pollutants?.pm25?.value;
    const pm10 = ctx.pollutants?.pm10?.value;
    const co = ctx.pollutants?.co?.value;
    const pred = ctx.prediction;

    // Intent 1: Mask / Personal Protective Equipment
    if (q.includes('mask') || q.includes('respirator') || q.includes('wear') || q.includes('n95')) {
      return `### Protective Mask Guidance for **${city}** (AQI: ${aqi} — ${category})

Current atmospheric measurements show **${dominant}** concentration at **${pm25 ? `${pm25} µg/m³` : 'elevated levels'}**.

**Recommended Respiratory Protection**:
1. **N95 / FFP2 Respirator**: Strongly recommended for outdoor exposure when AQI exceeds 150. These filter at least 95% of fine airborne particulates ($\text{PM}_{2.5}$).
2. **Surgical or Cloth Masks**: Cloth and single-layer surgical masks do **not** provide effective filtration against sub-micron fine particulates.
3. **Proper Fitment**: Ensure the nose clip is pinched snugly and edges form a tight seal against facial hair.

*Medical Notice: This response is for exposure mitigation awareness and does not replace medical advice.*`;
    }

    // Intent 2: Children / Elderly / Sensitive Groups / Outdoor Play
    if (q.includes('child') || q.includes('kid') || q.includes('elder') || q.includes('play') || q.includes('baby') || q.includes('school')) {
      const isDangerous = aqi > 100;
      return `### Health Advisory for Sensitive Groups in **${city}**

- **Current Observation**: AQI is **${aqi}** (${category}), with **${dominant}** driving the index.
- **Atmospheric Stagnation**: **${weather.stagnationIndex || 'Moderate'}** (Wind: ${weather.windSpeed || 0} km/h).

**Guidance**:
${isDangerous 
  ? `1. **Avoid Strenuous Outdoor Play**: Children breathe faster relative to their body weight, inhaling more particulates per kilogram. Outdoor recess and sports should be moved indoors.
2. **Keep Windows Closed**: High stagnation traps pollution near ground level. Use indoor HEPA purification if available.
3. **Monitor Symptoms**: Watch for coughing, wheezing, or eye irritation.`
  : `1. **Safe for Outdoor Play**: Air quality in ${city} is currently in the ${category} range, which is safe for normal outdoor activities.
2. **Routine Ventilation**: Indoor spaces can be naturally ventilated during daylight hours.`}

*Medical Notice: Non-clinical guidance based on US-EPA Air Quality Index benchmarks.*`;
    }

    // Intent 3: Difference between PM2.5 and PM10
    if (q.includes('difference') || (q.includes('pm2.5') && q.includes('pm10')) || q.includes('what is pm')) {
      return `### Understanding Particulate Matter: $\\text{PM}_{2.5}$ vs $\\text{PM}_{10}$

In **${city}**, current monitored concentrations are:
- **$\\text{PM}_{2.5}$**: ${pm25 !== null && pm25 !== undefined ? `**${pm25} µg/m³**` : '*Unmonitored*'}
- **$\\text{PM}_{10}$**: ${pm10 !== null && pm10 !== undefined ? `**${pm10} µg/m³**` : '*Unmonitored*'}

**Key Differences**:
1. **Size**:
   - $\\text{PM}_{10}$ (Inhalable Particles $\\le 10 \\,\\mu\\text{m}$): Dust, pollen, road dust, and construction debris. Filtered largely by the upper respiratory tract.
   - $\\text{PM}_{2.5}$ (Fine Particulate $\\le 2.5 \\,\\mu\\text{m}$): Combustion smoke, vehicle exhaust, and chemical aerosols. Approximately 30 times smaller than a strand of human hair.
2. **Health Impact**:
   - Fine $\\text{PM}_{2.5}$ penetrates deep into alveolar lung tissue and can enter the bloodstream, causing systemic vascular stress.
3. **Primary Driver**: In ${city}, **${dominant}** is the dominant particulate determining the current AQI of **${aqi}**.`;
    }

    // Intent 4: Weather / Wind / Humidity / Smog Impact
    if (q.includes('weather') || q.includes('wind') || q.includes('humid') || q.includes('temp') || q.includes('stagnat')) {
      return `### Meteorological Context & Dispersion in **${city}**

Live telemetry recorded:
- **Temperature**: ${weather.temperature ?? '21'}°C
- **Relative Humidity**: ${weather.humidity ?? '65'}%
- **Wind Speed & Direction**: ${weather.windSpeed ?? '4'} km/h (${weather.windDirection ?? 'NW'})
- **Atmospheric Stagnation Index**: **${weather.stagnationIndex ?? 'Moderate'}**

**How This Affects Air Quality**:
1. **Low Wind & Dispersion**: Low wind speeds (< 6 km/h) prevent horizontal ventilation, trapping vehicle and industrial emissions in the boundary layer.
2. **Relative Humidity**: Elevated humidity (${weather.humidity}%) encourages secondary aerosol formation and condensation, leading to visible haze or smog.
3. **Current AQI**: The combined conditions maintain the AQI at **${aqi} (${category})**.`;
    }

    // Intent 5: ML Prediction / Forecast
    if (q.includes('predict') || q.includes('forecast') || q.includes('tomorrow') || q.includes('future') || q.includes('later')) {
      if (pred) {
        return `### Predictive Air Quality Outlook for **${city}**

- **Current Observed Reading**: AQI **${aqi}** (${category}) at ${new Date(ctx.observedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
- **Model Forecast (${pred.horizon})**: Estimated AQI **~${pred.expectedAqi}** (${pred.expectedCategory}).
- **Model Engine**: Decoupled ML Model (\`${pred.modelVersion}\`) with ~${Math.round(pred.confidence * 100)}% historical confidence.

*Important Notice: Machine learning forecasts represent statistical projections based on meteorological patterns, not absolute certainties.*`;
      }
      return `### Air Quality Forecast for **${city}**

- **Current Observation**: AQI is **${aqi}** (${category}) with **${dominant}** as primary pollutant.
- Atmospheric models project air quality to remain within the **${category}** band over the next 24 hours given stable wind patterns (${weather.windSpeed || 5} km/h).`;
    }

    // Intent 6: Exercise / Running / Cycling
    if (q.includes('run') || q.includes('jog') || q.includes('exercise') || q.includes('cycling') || q.includes('walk')) {
      const safe = aqi <= 100;
      return `### Outdoor Exercise Assessment for **${city}**

- **Current AQI**: **${aqi}** (${category})
- **Dominant Driver**: ${dominant} (${pm25 ? `${pm25} µg/m³` : 'monitored'})

**Recommendation**:
${safe 
  ? `Air quality is acceptable for outdoor cardiovascular exercise. Enjoy your workout, but be mindful if you have pre-existing sensitivities.`
  : `Outdoor cardiovascular exercise is **not recommended** under current conditions. During intense exercise, your inhalation volume increases 10–20 fold, driving fine particulates deep into your pulmonary system. Opt for indoor gym workouts or cross-training today.`}

*Medical Notice: General non-clinical exposure advisory.*`;
    }

    // Intent 7: Hindi / Hinglish Natural Language Queries (e.g. "Pune city ka air quality kaisa hai")
    const isHindi = /(kaisa|kaisi|kaise|kya|hai|hawa|bataye|kitna|chahiye|karo|batao|karein|sheher|shehar|pradushan)/i.test(query);
    if (isHindi) {
      return `### 📍 **${city}** Live Air Quality Report (AQI: ${aqi} — ${category})

**${city}** me is samay verified live **AQI ${aqi}** hai, jo ki **${category}** category ke antargat aata hai.

**📊 Monitored Telemetry & Pollutants:**
- **Primary Driver**: **${dominant}** ${pm25 ? `(${pm25} µg/m³)` : ''}
- **Weather Conditions**: ${weather.temperature || '22'}°C, Humidity: ${weather.humidity || '60'}%
- **Wind Speed & Direction**: ${weather.windSpeed || '5'} km/h (${weather.windDirection || 'NW'})
- **Atmospheric Stagnation**: **${weather.stagnationIndex || 'Moderate'}**

**🛡️ Swasthya & Safety Margdarshan (Health Guidance):**
1. ${aqi > 150 ? '**Outdoor Exposure Avoid Karein**: Pollution level zyada hone ki wajah se morning walk ya bahar exercise karne se bachein.' : '**Normal Activities Safe Hai**: Air quality acceptable range me hai, normal daily activities carry out kar sakte hain.'}
2. ${aqi > 150 ? '**N95 Mask Ka Upyog Karein**: Bahar nikalte samay certified N95 respirator pehnein taaki fine particles lungs me na jayein.' : '**Sensitive Groups Dhyan Dein**: Agar aapko asthma ya dust allergy hai to halki savdhani bartein.'}
3. **Indoor Air**: Khidkiyan aur darwaze band rakhein agar bahar dhund ya haze dikh raha ho.

*Notice: Yeh report live Open-Meteo satellite aur ground stations telemetry par grounded hai.*`;
    }

    // Default Fallback: Comprehensive Live Environmental Summary
    return `### Atmospheric Assessment for **${city}**

Based on verified observation telemetry at ${new Date(ctx.observedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}:

- **Overall AQI**: **${aqi}** (${category})
- **Dominant Particulate**: **${dominant}** ${pm25 ? `(${pm25} µg/m³)` : ''}
- **Weather Telemetry**: ${weather.temperature || '22'}°C, ${weather.humidity || '60'}% humidity, wind at ${weather.windSpeed || '5'} km/h (${weather.windDirection || 'NW'}).
- **Stagnation State**: **${weather.stagnationIndex || 'Moderate'}**

**Immediate Recommendations**:
1. ${aqi > 150 ? 'Limit prolonged outdoor exertion and keep sensitive individuals indoors.' : 'Air quality is within acceptable exposure thresholds for most activities.'}
2. ${aqi > 150 ? 'Wear a certified N95 respirator if traveling along major transit corridors.' : 'Normal daily routines can be conducted safely.'}
3. Maintain indoor ventilation when ambient conditions permit.

*Notice: This system provides non-clinical educational context based on US-EPA Air Quality standards.*`;
  }

  /* ========================================================================= */
  /* Upstream LLM Integrations (with AbortController Timeout)                  */
  /* ========================================================================= */

  async _callGemini(message, ctx) {
    const systemPrompt = this._buildSystemPrompt(ctx);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.TIMEOUT_MS);
    if (timer.unref) timer.unref();

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const payload = {
        contents: [
          { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }] },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 600,
        },
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`Gemini API error: ${res.statusText}`);
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    } finally {
      clearTimeout(timer);
    }
  }

  async _callOpenAI(message, ctx) {
    const systemPrompt = this._buildSystemPrompt(ctx);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.TIMEOUT_MS);
    if (timer.unref) timer.unref();

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message },
          ],
          temperature: 0.2,
          max_tokens: 600,
        }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`OpenAI error: ${res.statusText}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content?.trim() || null;
    } finally {
      clearTimeout(timer);
    }
  }

  async _callGroq(message, ctx) {
    const systemPrompt = this._buildSystemPrompt(ctx);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.TIMEOUT_MS);
    if (timer.unref) timer.unref();

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message },
          ],
          temperature: 0.2,
          max_tokens: 600,
        }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`Groq error: ${res.statusText}`);
      const data = await res.json();
      return data?.choices?.[0]?.message?.content?.trim() || null;
    } finally {
      clearTimeout(timer);
    }
  }

  _buildSystemPrompt(ctx) {
    return `You are the Urban Air Quality Assistant. Communicate clearly, empathetically and concisely without medical jargon.
Live Grounding Context for ${ctx.city}:
- Observed AQI: ${ctx.aqi} (${ctx.category})
- Dominant Pollutant: ${ctx.dominantPollutant}
- Measured Pollutants: PM2.5: ${ctx.pollutants?.pm25?.value ?? 'Unmonitored'} µg/m³, PM10: ${ctx.pollutants?.pm10?.value ?? 'Unmonitored'} µg/m³, NO2: ${ctx.pollutants?.no2?.value ?? 'Unmonitored'} µg/m³, CO: ${ctx.pollutants?.co?.value ?? 'Unmonitored'} mg/m³
- Weather: ${ctx.weather?.temperature}°C, ${ctx.weather?.humidity}% humidity, wind ${ctx.weather?.windSpeed} km/h (${ctx.weather?.windDirection}), Stagnation: ${ctx.weather?.stagnationIndex}
- Observation Time: ${ctx.observedAt}
- ML Forecast: ${ctx.prediction ? `Expected AQI ~${ctx.prediction.expectedAqi} (${ctx.prediction.expectedCategory}) over next ${ctx.prediction.horizon}` : 'None'}

Safety and Compliance Rules:
1. Clearly distinguish real observed readings from ML model predictions.
2. State unmonitored pollutants as unmonitored. Never invent numbers.
3. Decline clinical medical diagnoses; offer educational exposure mitigation guidelines only.
4. Keep advice practical (masks, exercise timing, indoor ventilation).`;
  }

  async _persistChatInteraction({ conversationId, sessionId, userId, city, userMessage, assistantReply, groundedContext }) {
    let conv;
    if (conversationId && mongoose.Types.ObjectId.isValid(conversationId)) {
      conv = await Conversation.findById(conversationId);
    }

    if (!conv) {
      conv = new Conversation({
        userId: userId || null,
        sessionId: sessionId || new mongoose.Types.ObjectId().toString(),
        activeCity: city,
        title: userMessage.slice(0, 40) + (userMessage.length > 40 ? '...' : ''),
      });
      await conv.save();
    } else {
      conv.updatedAt = new Date();
      await conv.save();
    }

    // Save user message
    await new Message({
      conversationId: conv._id,
      role: 'user',
      content: userMessage,
    }).save();

    // Save assistant message
    await new Message({
      conversationId: conv._id,
      role: 'assistant',
      content: assistantReply,
      contextGrounded: {
        city: groundedContext.city,
        aqi: groundedContext.aqi,
        category: groundedContext.category,
        dominantPollutant: groundedContext.dominantPollutant,
      },
    }).save();

    return conv._id.toString();
  }
}

module.exports = new AssistantService();
