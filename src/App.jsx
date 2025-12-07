import { useState } from 'react'
import './App.css'

function App() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      setPreview(URL.createObjectURL(selectedFile))
      setResults(null)
      setError(null)
    }
  }

  const handleAnalyze = async () => {
    if (!file) return

    setLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('https://mohammad123343-chestxray-ai.hf.space/analyze', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Analysis failed')
      }

      const data = await response.json()
      setResults(data)
    } catch (err) {
      setError(err.message || 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const getBarColor = (probability) => {
    if (probability > 0.7) return '#ef4444'
    if (probability > 0.5) return '#f59e0b'
    return '#22c55e'
  }

  return (
    <div className="app">
      <header>
        <h1>🫁 Chest X-ray AI Analyzer</h1>
        <p>AI-powered disease detection with Grad-CAM visualization</p>
      </header>

      <main>
        <section className="upload-section">
          <div className="upload-box">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              id="file-input"
            />
            <label htmlFor="file-input">
              {preview ? (
                <img src={preview} alt="Preview" className="preview-img" />
              ) : (
                <div className="upload-placeholder">
                  <span>📤</span>
                  <p>Click to upload chest X-ray</p>
                  <small>PNG, JPG supported</small>
                </div>
              )}
            </label>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="analyze-btn"
          >
            {loading ? '⏳ Analyzing...' : '🔍 Analyze X-ray'}
          </button>

          {error && <p className="error">{error}</p>}
        </section>

        {results && (
          <section className="results-section">
            <h2>Analysis Results</h2>

            <div className="findings">
              <h3>Top Findings</h3>
              {results.findings.map((finding, idx) => (
                <div key={idx} className="finding-row">
                  <span className="disease-name">{finding.disease}</span>
                  <div className="bar-container">
                    <div
                      className="bar"
                      style={{
                        width: `${finding.probability * 100}%`,
                        backgroundColor: getBarColor(finding.probability)
                      }}
                    />
                  </div>
                  <span className="percentage">{finding.percentage}</span>
                </div>
              ))}
            </div>

            <div className="images-comparison">
              <div className="image-box">
                <h3>Original X-ray</h3>
                <img src={results.images.original} alt="Original" />
              </div>
              <div className="image-box">
                <h3>AI Attention Map</h3>
                <img src={results.images.heatmap} alt="Heatmap" />
              </div>
            </div>

            <div className="disclaimer">
              ⚠️ This is a demonstration tool for educational purposes only.
              Not intended for clinical diagnosis.
            </div>
          </section>
        )}
      </main>

      <footer>
        <p>Built by Mohammad Khalaf | CheXNet + DenseNet-121</p>
      </footer>
    </div>
  )
}

export default App