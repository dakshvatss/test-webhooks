import { useState } from 'react'
import './WebhookTester.css'

function WebhookTester({ webhook, onTest }) {
  const [testData, setTestData] = useState(JSON.stringify({
    event: 'user.created',
    data: {
      userId: '12345',
      email: 'user@example.com',
      name: 'John Doe',
      createdAt: new Date().toISOString()
    }
  }, null, 2))

  const [headers, setHeaders] = useState(JSON.stringify({
    'Content-Type': 'application/json',
    'User-Agent': 'WebhookTester/1.0'
  }, null, 2))

  const [method, setMethod] = useState('POST')
  const [isLoading, setIsLoading] = useState(false)
  const [response, setResponse] = useState(null)

  const handleSendRequest = async () => {
    setIsLoading(true)
    try {
      const payload = {
        method,
        url: webhook.url,
        headers: JSON.parse(headers),
        body: JSON.parse(testData),
        secret: webhook.secret
      }
      onTest(payload)
      setResponse({ status: 'success', message: 'Webhook test sent!' })
    } catch (error) {
      setResponse({ status: 'error', message: error.message })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setTestData(JSON.stringify({
      event: 'user.created',
      data: {
        userId: '12345',
        email: 'user@example.com',
        name: 'John Doe',
        createdAt: new Date().toISOString()
      }
    }, null, 2))
    setResponse(null)
  }

  return (
    <div className="webhook-tester">
      <h2>Test Webhook: {webhook.name}</h2>
      
      <div className="webhook-details">
        <p><strong>URL:</strong> <code>{webhook.url}</code></p>
        {webhook.description && (
          <p><strong>Description:</strong> {webhook.description}</p>
        )}
      </div>

      <div className="tester-form">
        <div className="form-group">
          <label htmlFor="method">HTTP Method</label>
          <select
            id="method"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="method-select"
          >
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="GET">GET</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="headers">Headers (JSON)</label>
          <textarea
            id="headers"
            value={headers}
            onChange={(e) => setHeaders(e.target.value)}
            className="code-input"
            rows="6"
            placeholder='{"Content-Type": "application/json"}'
          />
        </div>

        <div className="form-group">
          <label htmlFor="body">Body (JSON)</label>
          <textarea
            id="body"
            value={testData}
            onChange={(e) => setTestData(e.target.value)}
            className="code-input"
            rows="8"
            placeholder='{"event": "test", "data": {}}'
          />
        </div>

        <div className="button-group">
          <button
            className="send-btn"
            onClick={handleSendRequest}
            disabled={isLoading}
          >
            {isLoading ? 'Sending...' : '🚀 Send Request'}
          </button>
          <button
            className="reset-btn"
            onClick={handleReset}
            disabled={isLoading}
          >
            Reset
          </button>
        </div>

        {response && (
          <div className={`response-message ${response.status}`}>
            {response.message}
          </div>
        )}
      </div>
    </div>
  )
}

export default WebhookTester
