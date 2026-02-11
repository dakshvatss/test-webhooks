import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [webhooks, setWebhooks] = useState([])

  useEffect(() => {
    fetchWebhooks()
    // Poll for new webhooks every 1 second
    const interval = setInterval(fetchWebhooks, 1000)
    return () => clearInterval(interval)
  }, [])

  const fetchWebhooks = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/webhooks')
      const data = await response.json()
      setWebhooks(data)
    } catch (error) {
      console.error('Error fetching webhooks:', error)
    }
  }

  const clearWebhooks = async () => {
    try {
      await fetch('http://localhost:3001/api/webhooks', { method: 'DELETE' })
      setWebhooks([])
    } catch (error) {
      console.error('Error clearing webhooks:', error)
    }
  }

  const getEventColor = (event) => {
    const colors = {
      push: '#667eea',
      pull_request: '#28a745',
      issues: '#ffc107',
      release: '#ff6b6b',
      create: '#20c997',
      delete: '#dc3545'
    }
    return colors[event] || '#667eea'
  }

  return (
    <div className="app">
      <header className="header">
        <h1>📡 GitHub Webhook Monitor</h1>
        <p>Real-time repository updates</p>
      </header>

      <main className="main">
        <div className="stats">
          <div className="stat-card">
            <div className="stat-number">{webhooks.length}</div>
            <div className="stat-label">Total Events</div>
          </div>
        </div>

        <div className="webhooks-section">
          <div className="section-header">
            <h2>Recent Updates</h2>
            {webhooks.length > 0 && (
              <button className="clear-btn" onClick={clearWebhooks}>
                Clear
              </button>
            )}
          </div>

          {webhooks.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">⏳</div>
              <p>Waiting for webhook events...</p>
              <code className="webhook-url">POST http://localhost:3001/api/webhook</code>
            </div>
          ) : (
            <div className="webhook-list">
              {webhooks.map((webhook) => (
                <div key={webhook.id} className="webhook-card">
                  <div className="card-header">
                    <span
                      className="event-badge"
                      style={{ backgroundColor: getEventColor(webhook.event) }}
                    >
                      {webhook.event}
                    </span>
                    <span className="time">
                      {new Date(webhook.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  <div className="card-body">
                    <p>
                      <strong>Repository:</strong> {webhook.repository}
                    </p>
                    <p>
                      <strong>Actor:</strong> {webhook.actor}
                    </p>
                    <p>
                      <strong>Branch:</strong> {webhook.branch}
                    </p>
                    {webhook.action && (
                      <p>
                        <strong>Action:</strong> {webhook.action}
                      </p>
                    )}
                  </div>

                  <details className="details">
                    <summary>View Full Payload</summary>
                    <pre className="payload">
                      {JSON.stringify(webhook.payload, null, 2)}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
