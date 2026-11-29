import React, { useState, useEffect } from 'react';
import { aqiApi } from '../services/api';
import { useEnvironmental } from '../context/EnvironmentalContext';
import { Card, Button, Modal, StatusBadge } from '../components/common';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import {
  FiSend,
  FiTrash2,
  FiCopy,
  FiCheck,
  FiRotateCw,
  FiWind,
  FiThermometer,
  FiDroplet,
  FiActivity,
  FiCpu,
} from 'react-icons/fi';

export const AIAssistantPage = () => {
  const { selectedCity, currentData } = useEnvironmental();
  const [conversationId, setConversationId] = useState(null);
  const [sessionId] = useState(() => {
    let sid = localStorage.getItem('air_quality_session_id');
    if (!sid) {
      sid = 'ses_' + Math.random().toString(36).substring(2, 12);
      localStorage.setItem('air_quality_session_id', sid);
    }
    return sid;
  });

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      text: `Hello! I am your **Urban Air Quality Assistant**. I have loaded live atmospheric telemetry for **${selectedCity}** (Current AQI: ${currentData?.aqi || 156}). How can I assist you with air quality guidance or precautions today?`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [weatherTelemetry, setWeatherTelemetry] = useState(null);

  useEffect(() => {
    let isMounted = true;
    aqiApi.getWeather(selectedCity).then((data) => {
      if (isMounted) setWeatherTelemetry(data);
    });
    return () => {
      isMounted = false;
    };
  }, [selectedCity]);

  const suggestedPrompts = [
    'Is it safe for children to play outdoors today?',
    'What mask should I wear during high particulate spikes?',
    'What is the difference between PM2.5 and PM10?',
    'How do local wind patterns affect air quality?',
    'What is the predicted air quality outlook?',
  ];

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim() || isGenerating) return;

    const userMsgId = Date.now();
    const userMessage = {
      id: userMsgId,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsGenerating(true);

    try {
      const response = await aqiApi.sendAIChatMessage(
        text.trim(),
        {
          city: selectedCity,
          aqi: currentData?.aqi,
        },
        {
          conversationId,
          sessionId,
        }
      );

      const replyData = response.data || response;
      if (replyData.conversationId && !conversationId) {
        setConversationId(replyData.conversationId);
      }

      const assistantMessage = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: replyData.reply || 'I could not synthesize a response. Please try again.',
        timestamp: new Date().toLocaleTimeString(),
        meta: replyData.meta,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          text: 'Telemetry gateway connection failed. Please check your connectivity and retry.',
          timestamp: new Date().toLocaleTimeString(),
          isError: true,
          failedText: text.trim(),
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRetry = (failedText) => {
    if (failedText) {
      handleSendMessage(failedText);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = async () => {
    if (conversationId) {
      try {
        await aqiApi.deleteConversation(conversationId);
      } catch (e) {
        // Ignore deletion errors on client
      }
    }
    setConversationId(null);
    setMessages([
      {
        id: Date.now(),
        sender: 'assistant',
        text: `Conversation cleared. Active city context remains **${selectedCity}**. Ask me any question.`,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
    setShowClearModal(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/dashboard' }, { label: 'AI Assistant', to: '/assistant' }]} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 className="text-title-1">Conversational Environmental Assistant</h2>
          <p className="text-body" style={{ marginTop: 2 }}>
            Natural language queries grounded in live atmospheric readings for <strong>{selectedCity}</strong>.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          iconLeft={<FiTrash2 />}
          onClick={() => setShowClearModal(true)}
        >
          Clear History
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr minmax(280px, 320px)', gap: 20, alignItems: 'start' }}>
        {/* Main Chat Workspace */}
        <div
          className="app-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            height: '620px',
            backgroundColor: 'var(--color-bg-surface)',
          }}
        >
          {/* Chat Messages Log */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    alignSelf: isUser ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    style={{
                      padding: '12px 16px',
                      borderRadius: isUser ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                      backgroundColor: isUser 
                        ? 'var(--color-primary)' 
                        : msg.isError 
                        ? '#FEF2F2' 
                        : 'var(--color-bg-subtle)',
                      color: isUser 
                        ? '#FFFFFF' 
                        : msg.isError 
                        ? '#991B1B' 
                        : 'var(--color-text-primary)',
                      border: isUser ? 'none' : `1px solid ${msg.isError ? '#FCA5A5' : 'var(--color-border)'}`,
                      fontSize: 14,
                      lineHeight: 1.5,
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {msg.text}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginTop: 4,
                      fontSize: 11,
                      color: 'var(--color-text-muted)',
                    }}
                  >
                    <span>{msg.timestamp}</span>
                    {!isUser && !msg.isError && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 3,
                          color: 'var(--color-text-muted)',
                          fontSize: 11,
                        }}
                      >
                        {copiedId === msg.id ? <FiCheck color="var(--color-success)" /> : <FiCopy />}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                    {msg.isError && msg.failedText && (
                      <button
                        type="button"
                        onClick={() => handleRetry(msg.failedText)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 3,
                          color: 'var(--color-primary)',
                          fontWeight: 600,
                          fontSize: 11,
                        }}
                      >
                        <FiRotateCw />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {isGenerating && (
              <div style={{ alignSelf: 'flex-start', padding: '10px 14px', borderRadius: 12, backgroundColor: 'var(--color-bg-subtle)' }}>
                <span className="text-caption">Analyzing atmospheric data & generating guidance...</span>
              </div>
            )}
          </div>

          {/* Suggested Prompt Chips */}
          <div
            style={{
              padding: '10px 16px',
              borderTop: '1px solid var(--color-border-subtle)',
              display: 'flex',
              gap: 8,
              overflowX: 'auto',
            }}
          >
            {suggestedPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(p)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-bg-surface)',
                  color: 'var(--color-text-secondary)',
                  fontSize: 12,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                }}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            style={{
              padding: 16,
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              gap: 12,
            }}
          >
            <input
              type="text"
              className="input-field"
              placeholder={`Ask a question about ${selectedCity}'s air quality...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{
                flex: 1,
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 14px',
                background: 'var(--color-bg-surface)',
              }}
            />
            <Button
              type="submit"
              variant="primary"
              disabled={!inputText.trim() || isGenerating}
              iconRight={<FiSend />}
            >
              Send
            </Button>
          </form>
        </div>

        {/* Right Column: Injected Context Inspector */}
        <Card title="Live Injected Context" subtitle="Grounding data provided to the AI model">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <span className="text-caption">Active Locality</span>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{selectedCity}</div>
            </div>

            <div>
              <span className="text-caption">Current AQI Category</span>
              <div style={{ marginTop: 4 }}>
                <StatusBadge status={currentData?.statusKey || 'unhealthy'} label={`AQI ${currentData?.aqi || 156}`} />
              </div>
            </div>

            <div>
              <span className="text-caption">Dominant Particulate</span>
              <div style={{ fontWeight: 600 }}>{currentData?.dominantPollutant || 'PM2.5'}</div>
            </div>

            {weatherTelemetry && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
                <div style={{ padding: 8, background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <FiThermometer /> Temp
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{weatherTelemetry.temperature}°C</div>
                </div>
                <div style={{ padding: 8, background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <FiDroplet /> Humidity
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{weatherTelemetry.humidity}%</div>
                </div>
                <div style={{ padding: 8, background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <FiWind /> Wind
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{weatherTelemetry.windSpeed} km/h</div>
                </div>
                <div style={{ padding: 8, background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <FiActivity /> Stagnation
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{weatherTelemetry.stagnationIndex}</div>
                </div>
              </div>
            )}

            <div style={{ padding: 10, background: 'var(--color-bg-subtle)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <FiCpu /> ML Forecast Status
              </div>
              <div style={{ fontSize: 12, fontWeight: 500, marginTop: 2 }}>
                Model v2.4 (RandomForest) active
              </div>
            </div>

            <div
              style={{
                padding: 12,
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-bg-subtle)',
                fontSize: 11,
                color: 'var(--color-text-muted)',
                lineHeight: 1.4,
              }}
            >
              <strong>Safety Boundary:</strong> The AI Assistant is instructed to decline diagnostic medical consultations and offer non-clinical environmental exposure guidelines only.
            </div>
          </div>
        </Card>
      </div>

      {/* Confirmation Modal to Clear Conversation */}
      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Clear Conversation History?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowClearModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClearHistory}>
              Confirm Clear
            </Button>
          </>
        }
      >
        <p className="text-body">
          Are you sure you want to clear your current conversation history? Active environmental telemetry will remain preserved.
        </p>
      </Modal>
    </div>
  );
};
