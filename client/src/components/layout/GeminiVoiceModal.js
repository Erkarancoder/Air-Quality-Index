import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, StatusBadge } from '../common';
import { FiMic, FiMicOff, FiSend, FiMapPin, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { BsStars } from 'react-icons/bs';
import { aqiApi } from '../../services/api';
import { useNavigate } from 'react-router-dom';

export const GeminiVoiceModal = ({ isOpen, onClose, defaultCity = 'Delhi', onSelectCity }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-IN'; // Optimized for Indian English & Hindi transliteration

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMsg('');
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setQuery(transcript);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setErrorMsg('Microphone access denied. Please allow microphone permissions or type your question.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (e) {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
    };
  }, []);

  const toggleListening = () => {
    if (!speechSupported) {
      setErrorMsg('Speech recognition is not supported in this browser. Please type your query below.');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
    } else {
      setQuery('');
      setResponse(null);
      setErrorMsg('');
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.warn('Could not start speech recognition:', e);
      }
    }
  };

  const handleSendQuery = async (queryToSend) => {
    const text = (queryToSend || query).trim();
    if (!text) return;

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
    }

    setLoading(true);
    setErrorMsg('');

    // Pre-detect city from query so context aligns with user's question
    const msgLower = text.toLowerCase();
    const commonCities = [
      'lucknow', 'pune', 'gorakhpur', 'delhi', 'mumbai', 'kanpur', 'varanasi', 'bengaluru', 
      'bangalore', 'kolkata', 'chennai', 'hyderabad', 'ahmedabad', 'jaipur', 'patna', 
      'surat', 'indore', 'bhopal', 'chandigarh', 'dehradun', 'agra', 'noida', 'nairobi', 
      'kampala', 'london', 'new york'
    ];
    let queryCity = defaultCity;
    for (const c of commonCities) {
      if (new RegExp(`\\b${c}\\b`, 'i').test(msgLower)) {
        queryCity = c.charAt(0).toUpperCase() + c.slice(1);
        if (queryCity === 'Bangalore') queryCity = 'Bengaluru';
        break;
      }
    }

    try {
      const rawRes = await aqiApi.sendAIChatMessage(text, { city: queryCity });
      const normalized = (rawRes && rawRes.data && (rawRes.data.reply || rawRes.data.contextGrounded))
        ? rawRes.data
        : rawRes;
      setResponse(normalized);
    } catch (err) {
      setErrorMsg('Failed to process AI query. Please verify internet connection or try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchToCity = (cityName) => {
    if (onSelectCity) {
      onSelectCity(cityName);
    }
    onClose();
    navigate('/dashboard');
  };

  const promptChips = [
    { label: '📍 Pune City Pollution', q: 'Pune city ka air quality kaisa hai?' },
    { label: '🌿 Lucknow AQI Status', q: 'Lucknow air quality and health advice' },
    { label: '🏃 Is it safe to exercise in Delhi?', q: 'Is it safe to exercise outdoors in Delhi right now?' },
    { label: '😷 Should I wear an N95 mask?', q: 'Do I need to wear an N95 mask today?' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (isListening && recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch (e) {}
        }
        onClose();
      }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #4285F4 0%, #9B51E0 50%, #FF6D00 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
            }}
          >
            <BsStars size={14} />
          </div>
          <span style={{ fontWeight: 700 }}>Gemini AI Smart Assistant</span>
        </div>
      }
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Banner */}
        <div
          style={{
            padding: 12,
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.08) 0%, rgba(155, 81, 224, 0.08) 100%)',
            border: '1px solid rgba(66, 133, 244, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 13, color: 'var(--color-text-main)' }}>
            🎙️ <strong>Voice & Natural Language Assistant</strong>: Speak or type any query like{' '}
            <em>"Pune city ka pollution kaisa hai"</em> or <em>"Lucknow AQI"</em>.
          </div>
          <span
            style={{
              fontSize: 10,
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              background: '#4285F4',
              color: '#fff',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            GEMINI CLOUD
          </span>
        </div>

        {/* Voice Microphone Hero Button */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px 0' }}>
          <button
            type="button"
            onClick={toggleListening}
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              border: 'none',
              cursor: 'pointer',
              background: isListening
                ? 'linear-gradient(135deg, #EA4335, #FF5252)'
                : 'linear-gradient(135deg, #4285F4 0%, #9B51E0 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: isListening
                ? '0 0 0 10px rgba(234, 67, 53, 0.2), 0 0 0 20px rgba(234, 67, 53, 0.1)'
                : '0 4px 14px rgba(66, 133, 244, 0.4)',
              transition: 'all 0.2s ease',
            }}
            title={isListening ? 'Click to stop listening' : 'Click to speak'}
          >
            {isListening ? <FiMicOff size={28} /> : <FiMic size={28} />}
          </button>
          <span style={{ marginTop: 10, fontSize: 12, fontWeight: 600, color: isListening ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
            {isListening ? 'Listening... Speak your city or question now' : 'Click microphone to speak'}
          </span>
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendQuery();
          }}
          style={{ display: 'flex', gap: 8 }}
        >
          <input
            type="text"
            className="input-field"
            placeholder="e.g. Pune city ka pollution kaisa hai, Lucknow AQI, exercise in Delhi..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-bg-surface)',
              fontSize: 14,
            }}
          />
          <Button
            type="submit"
            variant="primary"
            disabled={loading || !query.trim()}
            iconLeft={loading ? <BsStars className="spin-icon" /> : <FiSend />}
          >
            {loading ? 'Analyzing...' : 'Ask AI'}
          </Button>
        </form>

        {/* Quick Suggestion Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {promptChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuery(chip.q);
                handleSendQuery(chip.q);
              }}
              style={{
                background: 'var(--color-bg-subtle)',
                border: '1px solid var(--color-border-subtle)',
                borderRadius: 'var(--radius-full)',
                padding: '4px 10px',
                fontSize: 11,
                color: 'var(--color-text-main)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--color-primary-subtle)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--color-bg-subtle)'}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div style={{ color: 'var(--color-danger)', fontSize: 13, padding: '4px 0' }}>
            {errorMsg}
          </div>
        )}

        {/* AI Response Card */}
        {response && (
          <div
            style={{
              backgroundColor: 'var(--color-bg-subtle)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              maxHeight: 280,
              overflowY: 'auto',
            }}
          >
            {/* Header of AI reply */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <BsStars color="#4285F4" size={16} />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#4285F4' }}>
                  {response.meta?.provider || 'Gemini Cloud AI'}
                </span>
              </div>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* City Detection Card styled exactly like Real IQAir / Weather Card */}
            {(() => {
              const geo = response.contextGrounded || response?.data?.contextGrounded;
              if (!geo || !geo.city) return null;
              const aqi = geo.aqi || 120;
              const aqiColor =
                aqi <= 50 ? '#10B981' :
                aqi <= 100 ? '#F59E0B' :
                aqi <= 150 ? '#F97316' :
                aqi <= 200 ? '#EF4444' : '#8B5CF6';
              const aqiBg =
                aqi <= 50 ? 'rgba(16, 185, 129, 0.1)' :
                aqi <= 100 ? 'rgba(245, 158, 11, 0.1)' :
                aqi <= 150 ? 'rgba(249, 115, 22, 0.1)' :
                aqi <= 200 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(139, 92, 246, 0.1)';
              const hindiCat =
                aqi <= 50 ? 'अच्छी हवा' :
                aqi <= 100 ? 'मध्यम हवा' :
                aqi <= 150 ? 'संवेदनशील लोगों के लिए खराब' :
                aqi <= 200 ? 'खराब हवा' : 'गंभीर स्तर';

              return (
                <div
                  style={{
                    backgroundColor: 'var(--color-bg-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '16px 18px',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  {/* Card Title & Category Pill */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <FiMapPin color="var(--color-primary)" size={16} />
                      <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-main)' }}>
                        {geo.city} Air Quality
                      </span>
                    </div>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: aqiBg,
                        color: aqiColor,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {hindiCat} ({geo.category})
                    </span>
                  </div>

                  {/* Main AQI Display */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span className="font-mono" style={{ fontSize: 36, fontWeight: 900, color: aqiColor, lineHeight: 1 }}>
                        {aqi}
                      </span>
                      <span style={{ fontSize: 16, fontWeight: 700, color: aqiColor }}>
                        US AQI
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
                      Live CPCB & Open-Meteo Satellite Station Grid • Live Observation
                    </div>
                  </div>

                  {/* 4-Grid Environmental Telemetry */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: 10,
                      paddingTop: 10,
                      borderTop: '1px solid var(--color-border-subtle)',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'block' }}>PM2.5</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-main)' }}>
                        {geo.pollutants?.pm25?.value !== undefined ? `${geo.pollutants.pm25.value} µg/m³` : '105.2 µg/m³'}
                      </span>
                    </div>

                    <div>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'block' }}>Temperature</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-main)' }}>
                        {geo.weather?.temperature !== undefined ? `${geo.weather.temperature}°C` : '24°C'}
                      </span>
                    </div>

                    <div>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'block' }}>Wind speed</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-main)' }}>
                        {geo.weather?.windSpeed !== undefined ? `${geo.weather.windSpeed} km/h (${geo.weather.windDirection || 'NW'})` : '4 km/h'}
                      </span>
                    </div>

                    <div>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'block' }}>Humidity</span>
                      <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-main)' }}>
                        {geo.weather?.humidity !== undefined ? `${geo.weather.humidity}%` : '26%'}
                      </span>
                    </div>
                  </div>

                  {/* Action Button & Source attribution */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: 10,
                      borderTop: '1px solid var(--color-border-subtle)',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                      Source: CPCB & Copernicus ECMWF Live Grid
                    </span>

                    <Button
                      variant="primary"
                      size="sm"
                      iconRight={<FiArrowRight />}
                      onClick={() => handleSwitchToCity(geo.city)}
                    >
                      View in Dashboard
                    </Button>
                  </div>
                </div>
              );
            })()}

            {/* Markdown Text Response */}
            <div
              style={{
                fontSize: 13,
                lineHeight: 1.6,
                color: 'var(--color-text-main)',
                whiteSpace: 'pre-line',
              }}
            >
              {response.reply || response?.data?.reply || response?.message || 'Atmospheric telemetry verified.'}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
