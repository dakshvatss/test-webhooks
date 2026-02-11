import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Store webhooks in memory (last 50)
const webhooks = []

// Receive GitHub webhooks
app.post('/api/webhook', (req, res) => {
  try {
    const event = req.headers['x-github-event'] || 'unknown'
    const deliveryId = req.headers['x-github-delivery'] || 'N/A'
    const timestamp = new Date().toISOString()

    const webhook = {
      id: crypto.randomUUID?.() || Date.now() + Math.random(),
      event,
      deliveryId,
      timestamp,
      repository: req.body.repository?.name || 'N/A',
      action: req.body.action || 'N/A',
      actor: req.body.sender?.login || req.body.pusher?.name || 'N/A',
      branch: req.body.ref?.split('/')?.pop() || 'N/A',
      payload: req.body
    }

    webhooks.unshift(webhook)
    if (webhooks.length > 50) webhooks.pop()

    console.log(`📥 ${event} from ${webhook.repository} by ${webhook.actor}`)
    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: error.message })
  }
})

// Get all webhooks
app.get('/api/webhooks', (req, res) => {
  res.json(webhooks)
})

// Clear webhooks
app.delete('/api/webhooks', (req, res) => {
  webhooks.length = 0
  res.json({ success: true })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log(`📥 Webhook endpoint: http://localhost:${PORT}/api/webhook`)
})
