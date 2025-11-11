import React, { useState } from 'react';
import html2pdf from 'html2pdf.js';
import './App.css'; // Important for styles

const BACKEND_API_URL = 'http://127.0.0.1:5000/api/v1/classify';

// Language options
const LANGUAGES = [
  { code: "en-IN", name: "English" },
  { code: "hi-IN", name: "Hindi" },
  { code: "kn-IN", name: "Kannada" },
  { code: "te-IN", name: "Telugu" },
  { code: "ta-IN", name: "Tamil" },
  { code: "ml-IN", name: "Malayalam" },
  { code: "bn-IN", name: "Bengali" },
  { code: "or-IN", name: "Odia" },
  { code: "pa-IN", name: "Punjabi" },
];

function App() {
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('en-IN');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Generate PDF from HTML content
  const generatePdfFromHtml = (data, userQuery) => {
    const content = `
      <div style="padding: 20px; font-family: sans-serif;">
        <h1 style="color: #004d99; border-bottom: 2px solid #ccc; padding-bottom: 5px;">NyaySaathi Legal Assessment Report</h1>
        <h2>Your Query</h2>
        <p style="background-color: #f2f2f2; padding: 10px; border-radius: 5px;">${userQuery}</p>

        <h2>Classification</h2>
        <p><strong>Main Area:</strong> ${data.main_classification}</p>
        <p><strong>Specific Topic:</strong> ${data.sub_classification}</p>

        <h2>Immediate Action Steps</h2>
        <ol style="list-style-type: decimal;">
          ${data.action_steps.map(step => `<li>${step}</li>`).join('')}
        </ol>

        <h2>Lawyer Connect Information</h2>
        <p>${data.lawyer_connect_info}</p>

        <p style="margin-top: 30px; font-size: 0.9em; color: #666;">
          Disclaimer: This is AI-generated advice and should not replace professional legal counsel.
        </p>
      </div>
    `;
    html2pdf().from(content).save('nyaysaathi_legal_report.pdf');
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      alert("Please enter a legal query.");
      return;
    }

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const apiResponse = await fetch(BACKEND_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query, language: language.split('-')[0] }),
      });

      const data = await apiResponse.json();

      if (!apiResponse.ok) throw new Error(data.error || 'Server error during classification.');

      setResponse(data);
    } catch (err) {
      console.error('API Error:', err);
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Speech recognition (Speech-to-text)
  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setLoading(true);
    setError(null);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      setLoading(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(`Speech Error: ${event.error}. Try again.`);
      setLoading(false);
    };

    recognition.onend = () => {
      if (!error) setLoading(false);
    };

    recognition.start();
  };

  // Text-to-speech (Listen)
  const handleListen = () => {
    if (response) {
      const fullText = `Main Classification: ${response.main_classification}. 
      Sub Classification: ${response.sub_classification}. 
      Action Steps: ${response.action_steps.join('. ')}. 
      Lawyer Connect Information: ${response.lawyer_connect_info}`;
      
      const msg = new SpeechSynthesisUtterance(fullText);
      msg.lang = language;
      window.speechSynthesis.speak(msg);
    }
  };

  // Start speech recognition
  const handleSpeak = () => {
    startSpeechRecognition();
  };

  return (
    <div className="container">
      <h1>NyaySaathi</h1>
      <p className="subtitle">ML-Based Multilingual Legal Assistance System</p>

      {/* Language Selector */}
      <div className="lang-select">
        <label htmlFor="language">Choose Language:</label>
        <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="input-section">
        <textarea
          id="userQuery"
          placeholder="Type or speak your legal query..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          rows="5"
          disabled={loading}
        />
        <div className="buttons">
          <button type="button" onClick={handleSpeak} disabled={loading}>
            {loading && query === '' ? '👂 Listening...' : '🔊 Speak'}
          </button>
          <button type="submit" id="submitBtn" disabled={loading}>
            {loading && query !== '' ? 'Processing...' : 'Submit'}
          </button>
        </div>
      </form>

      {/* Error Display */}
      {error && <div className="error-message">❌ Error: {error}</div>}

      {/* Response Section */}
      <div className="response-section">
        <hr />
        <h3><strong>Response:</strong></h3>

        {!response && !loading && <p>Your answer will appear here...</p>}

        {response && !loading && (
          <div className="response-output">
            <p><strong>Main Classification:</strong> {response.main_classification}</p>
            <p><strong>Sub Classification:</strong> {response.sub_classification}</p>
            <h4>Action Steps:</h4>
            <ol>
              {response.action_steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <p><strong>Lawyer Connect Info:</strong> {response.lawyer_connect_info}</p>
          </div>
        )}

        {/* 🔊 Listen button */}
        <div className="listen-btn-container">
          <button
            onClick={handleListen}
            className="listen-btn"
            disabled={loading || !response}
          >
            🔊 Listen
          </button>
        </div>

        {/* 📥 Download PDF */}
        <div style={{ textAlign: 'center', marginTop: '15px' }}>
          <button
            onClick={() => generatePdfFromHtml(response, query)}
            disabled={loading || !response}
            className="download-btn"
          >
            📥 Download PDF Report
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
