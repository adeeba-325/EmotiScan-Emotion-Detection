import { useState } from 'react'
import './App.css'

const emotionEmoji = {
  joy: '😊',
  sadness: '😢',
  anger: '😠',
  fear: '😨',
  surprise: '😲',
  love: '❤️',
}

const emotionMessages = {
  joy: 'Happiness looks beautiful on you! Keep spreading your sunshine.',
  sadness: "It's okay to have difficult days. Be gentle with yourself. Brighter days are ahead. 💚",
  anger: "Take a deep breath. Pause, relax, and don't let anger control your peace.",
  fear: "You don't have to figure everything out today. Take one small step at a time.",
  surprise: 'Life is full of surprises! Stay curious and embrace the unexpected.',
  love: 'Love is a reminder of what matters. Be kind to yourself and those around you.',
}

const emotionCategories = [
  { name: 'Joy', emoji: '😊' },
  { name: 'Sadness', emoji: '😢' },
  { name: 'Love', emoji: '❤️' },
  { name: 'Anger', emoji: '😠' },
  { name: 'Fear', emoji: '😨' },
  { name: 'Surprise', emoji: '😲' },
]

function App() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (isLoading) return
    if (!text.trim()) {
      setError('Please enter some text to analyze.')
      return
    }

    setIsLoading(true)
    setError('')
    setResult(null)

    try {
     const API_URL = import.meta.env.VITE_API_URL

     const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      if (!response.ok) {
        throw new Error(`The Flask API returned an error (${response.status}).`)
      }

      let data
      try {
        data = await response.json()
      } catch {
        throw new Error('The Flask API returned invalid JSON.')
      }

      if (
        !data ||
        typeof data !== 'object' ||
        typeof data.emotion !== 'string' ||
        !data.emotion.trim()
      ) {
        throw new Error('The Flask API returned an invalid response.')
      }

      const confidence =
        typeof data.confidence === 'number' ? data.confidence : Number.NaN
      const confidencePercent =
        Number.isFinite(confidence) && confidence >= 0 && confidence <= 100
          ? confidence <= 1
            ? confidence * 100
            : confidence
          : null

      setResult({
        emotion: data.emotion.trim(),
        confidence: confidencePercent,
      })
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? 'Could not connect to the Flask server at http://127.0.0.1:5000.'
          : requestError instanceof Error
            ? requestError.message
            : 'Unable to analyze this text right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  function handleTextChange(event) {
    setText(event.target.value)
    setResult(null)
    setError('')
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="EmotionScan home">
          EmotionScan
        </a>
      </header>

      <main className="main-content" id="home">
        <section className="input-section" aria-labelledby="page-title">
          <div className="intro">
            <h1 id="page-title">How are you feeling today?</h1>
            <p>
              Enter your thoughts and discover the emotion behind your words.
            </p>
          </div>

          <ul className="emotion-indicators" aria-label="Supported emotions">
            {emotionCategories.map(({ name, emoji }) => (
              <li className="emotion-indicator" key={name}>
                <span className="indicator-emoji" aria-hidden="true">{emoji}</span>
                <span className="indicator-name">{name}</span>
              </li>
            ))}
          </ul>

          <form onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="emotion-text">
              Thoughts to analyze
            </label>
            <textarea
              id="emotion-text"
              value={text}
              onChange={handleTextChange}
              placeholder="Write something here..."
              rows={7}
            />
            <div className="form-footer">
              <span className="character-count" aria-live="polite">
                {text.length} characters
              </span>
              <button
                className="analyze-button"
                type="submit"
                disabled={!text.trim() || isLoading}
              >
                {isLoading ? 'Analyzing...' : 'Analyze Emotion'}
              </button>
            </div>
          </form>
        </section>

        <section className="result-section" aria-labelledby="result-title" aria-live="polite">
          <h2 id="result-title">Your Detected Mood</h2>
          {result ? (
            <div className="result-content">
              <div className="result-summary">
                <span className="result-emoji" aria-hidden="true">
                  {emotionEmoji[result.emotion.toLowerCase()] ?? '💭'}
                </span>
                <p className="result-emotion">{result.emotion}</p>
                <p className="result-message">
                  {emotionMessages[result.emotion.toLowerCase()] ??
                    `Your text was classified as ${result.emotion}.`}
                </p>
              </div>
              {result.confidence !== null && (
                <p className="confidence">
                  Confidence: {result.confidence.toFixed(1)}%
                </p>
              )}
            </div>
          ) : (
            <p className="empty-result">Your detected mood will appear here.</p>
          )}
          {error && <p className="request-error" role="alert">{error}</p>}
        </section>
      </main>
    </div>
  )
}

export default App
