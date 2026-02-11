import { useState } from 'react'
import './WebhookHistory.css'

function WebhookHistory({ history }) {
  const [selectedEntry, setSelectedEntry] = useState(null)

  const formatDate = (date) => {
    return new Date(date).toLocaleString()
  }

  const getStatusColor = (status) => {
    if (status >= 200 && status < 300) return 'success'
    if (status >= 400 && status < 500) return 'warning'
    if (status >= 500) return 'error'
    return 'info'
  }

  return (
    <div className="webhook-history">
      <h2>Webhook History</h2>
      
      {history.length === 0 ? (
        <p className="empty-state">No webhook events yet</p>
      ) : (
        <>
          <div className="history-list">
            {history.map((entry, index) => (
              <div
                key={index}
                className={`history-item ${selectedEntry?.id === index ? 'active' : ''}`}
                onClick={() => setSelectedEntry({ ...entry, id: index })}
              >
                <div className="item-header">
                  <span className={`status-badge ${getStatusColor(entry.statusCode)}`}>
                    {entry.statusCode}
                  </span>
                  <span className="method-badge">{entry.method}</span>
                  <span className="timestamp">{formatDate(entry.timestamp)}</span>
                </div>
                <div className="item-preview">
                  {entry.error ? (
                    <span className="error-text">Error: {entry.error}</span>
                  ) : (
                    <span className="success-text">Success</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {selectedEntry && (
            <div className="entry-details">
              <h3>Request Details</h3>
              
              <div className="detail-section">
                <h4>General Info</h4>
                <p><strong>Method:</strong> {selectedEntry.method}</p>
                <p><strong>Status Code:</strong> {selectedEntry.statusCode}</p>
                <p><strong>Timestamp:</strong> {formatDate(selectedEntry.timestamp)}</p>
                <p><strong>Response Time:</strong> {selectedEntry.responseTime}ms</p>
              </div>

              <div className="detail-section">
                <h4>Request Headers</h4>
                <pre className="code-block">
                  {JSON.stringify(selectedEntry.requestHeaders, null, 2)}
                </pre>
              </div>

              <div className="detail-section">
                <h4>Request Body</h4>
                <pre className="code-block">
                  {typeof selectedEntry.requestBody === 'string' 
                    ? selectedEntry.requestBody 
                    : JSON.stringify(selectedEntry.requestBody, null, 2)
                  }
                </pre>
              </div>

              <div className="detail-section">
                <h4>Response</h4>
                {selectedEntry.error ? (
                  <div className="error-response">
                    <strong>Error:</strong> {selectedEntry.error}
                  </div>
                ) : (
                  <pre className="code-block">
                    {typeof selectedEntry.response === 'string'
                      ? selectedEntry.response
                      : JSON.stringify(selectedEntry.response, null, 2)
                    }
                  </pre>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default WebhookHistory
