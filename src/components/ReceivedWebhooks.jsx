import { useState } from 'react'
import './ReceivedWebhooks.css'

function ReceivedWebhooks({ webhooks, onClear }) {
  const [selectedWebhook, setSelectedWebhook] = useState(null)

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString()
  }

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all received webhooks?')) {
      onClear()
      setSelectedWebhook(null)
    }
  }

  return (
    <div className="received-webhooks-container">
      <div className="received-list">
        <div className="list-header">
          <h2>Received GitHub Webhooks</h2>
          {webhooks.length > 0 && (
            <button className="clear-btn" onClick={handleClear}>
              Clear All
            </button>
          )}
        </div>

        {webhooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No webhooks received yet</p>
            <p className="hint">Configure your GitHub repo webhook to:</p>
            <code className="webhook-url">http://localhost:5173/api/receive</code>
            <p className="hint">Or use your public URL if deployed</p>
          </div>
        ) : (
          <div className="webhook-list">
            {webhooks.map((webhook) => (
              <div
                key={webhook.id}
                className={`webhook-item ${selectedWebhook?.id === webhook.id ? 'active' : ''}`}
                onClick={() => setSelectedWebhook(webhook)}
              >
                <div className="item-content">
                  <div className="event-badge">{webhook.event}</div>
                  <div className="item-info">
                    <p className="timestamp">{formatDate(webhook.timestamp)}</p>
                    <p className="delivery-id">ID: {webhook.deliveryId.slice(0, 8)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedWebhook && (
        <div className="webhook-details">
          <h3>Webhook Details</h3>

          <div className="detail-section">
            <h4>Event Information</h4>
            <p><strong>Event Type:</strong> <code>{selectedWebhook.event}</code></p>
            <p><strong>Delivery ID:</strong> <code>{selectedWebhook.deliveryId}</code></p>
            <p><strong>Timestamp:</strong> {formatDate(selectedWebhook.timestamp)}</p>
            <p><strong>Source:</strong> {selectedWebhook.source}</p>
          </div>

          <div className="detail-section">
            <h4>Payload</h4>
            <pre className="code-block">
              {JSON.stringify(selectedWebhook.payload, null, 2)}
            </pre>
          </div>

          <div className="detail-section">
            <h4>Headers</h4>
            <pre className="code-block">
              {JSON.stringify(
                Object.fromEntries(
                  Object.entries(selectedWebhook.headers)
                    .filter(([key]) => key.startsWith('x-'))
                    .slice(0, 10)
                ),
                null,
                2
              )}
            </pre>
          </div>

          {selectedWebhook.signature && (
            <div className="detail-section">
              <h4>Signature</h4>
              <code className="signature-code">{selectedWebhook.signature}</code>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ReceivedWebhooks
