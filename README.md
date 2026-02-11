# 📡 GitHub Webhook Monitor - Complete Guide

A real-time webhook monitoring application that receives and displays GitHub repository changes instantly.

## Table of Contents
1. [Webhook Basics](#webhook-basics)
2. [How This App Works](#how-this-app-works)
3. [Current Implementation](#current-implementation)
4. [Scaling to Other Services](#scaling-to-other-services)
5. [Setup Instructions](#setup-instructions)

---

## Webhook Basics

### What is a Webhook?

A webhook is a **callback mechanism** where:
- Service A (GitHub) watches for events
- When an event happens, Service A sends HTTP POST request to Service B (your app)
- Your app receives the data and processes it

**Traditional Poll vs Webhooks:**
```
❌ Polling (Bad):
Your App → "Got any updates?" → GitHub
          (every 1 second, wasteful!)

✅ Webhooks (Good):
GitHub → "Hey! Push happened!" → Your App
         (only when event occurs, efficient!)
```

### Webhook Flow
```
User commits to GitHub
        ↓
GitHub detects "push" event
        ↓
GitHub sends HTTP POST to: https://your-server.com/api/webhook
        ↓
Your App receives JSON payload with event details
        ↓
Your App stores/processes the data
        ↓
App UI updates in real-time to show the event
```

---

## How This App Works

### Architecture

```
┌─────────────┐
│   GitHub    │
│ Repository  │
└──────┬──────┘
       │ (Push event)
       │ HTTP POST
       ↓
┌──────────────────────┐
│  ngrok tunnel        │  (exposes localhost to internet)
│  https://xxxx.ngrok  │
└──────────┬───────────┘
           │
           ↓
┌──────────────────────────────────┐
│   Backend Server (Node/Express)  │
│   http://localhost:3001          │
│   POST /api/webhook              │ ← receives GitHub data
│   GET /api/webhooks              │ ← serves to frontend
└──────────┬───────────────────────┘
           │
           ↓
┌──────────────────────────────────┐
│   Frontend (React)               │
│   http://localhost:5173          │
│   Polls /api/webhooks every 1s   │
│   Displays live updates          │
└──────────────────────────────────┘
```

### Backend Code - How It Receives Webhooks

**File: `server.js`**

When GitHub sends a webhook, this endpoint receives it:

```javascript
// Receive GitHub webhooks
app.post('/api/webhook', (req, res) => {
  try {
    // Extract header data from GitHub
    const event = req.headers['x-github-event'] || 'unknown'        // "push", "pull_request", etc.
    const deliveryId = req.headers['x-github-delivery'] || 'N/A'    // Unique delivery ID
    const timestamp = new Date().toISOString()                       // When received

    // Create webhook object with data from GitHub's payload
    const webhook = {
      id: crypto.randomUUID?.() || Date.now() + Math.random(),     // Unique ID for this app
      event,                                                          // Event type
      deliveryId,                                                     // GitHub's delivery ID
      timestamp,                                                      // When received
      repository: req.body.repository?.name || 'N/A',               // Repo name from payload
      action: req.body.action || 'N/A',                             // Action type
      actor: req.body.sender?.login || req.body.pusher?.name || 'N/A',  // Who triggered it
      branch: req.body.ref?.split('/')?.pop() || 'N/A',            // Branch name
      payload: req.body                                              // Full payload (advanced use)
    }

    // Store in memory (first position = newest)
    webhooks.unshift(webhook)
    
    // Keep only last 50 webhooks (prevent memory overflow)
    if (webhooks.length > 50) webhooks.pop()

    // Log to terminal
    console.log(`📥 ${event} from ${webhook.repository} by ${webhook.actor}`)
    
    // Send success response to GitHub
    res.status(200).json({ success: true })
  } catch (error) {
    console.error('Error:', error)
    res.status(500).json({ error: error.message })
  }
})
```

**What GitHub sends in the payload:**

```json
{
  "ref": "refs/heads/main",
  "before": "abc123...",
  "after": "def456...",
  "repository": {
    "name": "my-repo",
    "url": "https://github.com/user/my-repo",
    "owner": {
      "name": "user"
    }
  },
  "pusher": {
    "name": "John",
    "email": "john@example.com"
  },
  "sender": {
    "login": "john-user",
    "type": "User"
  },
  "commits": [
    {
      "id": "commit-hash",
      "message": "Fix bug in auth",
      "author": {
        "name": "John",
        "email": "john@example.com"
      },
      "timestamp": "2026-02-11T10:30:00Z"
    }
  ]
}
```

### Frontend Code - How It Displays Webhooks

**File: `src/App.jsx`**

```javascript
function App() {
  const [webhooks, setWebhooks] = useState([])

  // Fetch new webhooks every 1 second
  useEffect(() => {
    fetchWebhooks()
    // Poll every 1 second for new data
    const interval = setInterval(fetchWebhooks, 1000)
    return () => clearInterval(interval)
  }, [])

  // GET request to backend to get all stored webhooks
  const fetchWebhooks = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/webhooks')
      const data = await response.json()
      setWebhooks(data)  // Update state with latest webhooks
    } catch (error) {
      console.error('Error fetching webhooks:', error)
    }
  }

  // Clear all webhooks
  const clearWebhooks = async () => {
    try {
      await fetch('http://localhost:3001/api/webhooks', { method: 'DELETE' })
      setWebhooks([])
    } catch (error) {
      console.error('Error clearing webhooks:', error)
    }
  }

  // Display webhooks in UI
  return (
    <div className="webhook-list">
      {webhooks.map((webhook) => (
        <div key={webhook.id} className="webhook-card">
          <h3>{webhook.event}</h3>
          <p>Repo: {webhook.repository}</p>
          <p>Actor: {webhook.actor}</p>
          <p>Branch: {webhook.branch}</p>
          <pre>{JSON.stringify(webhook.payload, null, 2)}</pre>
        </div>
      ))}
    </div>
  )
}
```

### Data Flow Example

**When you push code to GitHub:**

1. **GitHub detects push event** and prepares a JSON payload
2. **GitHub POSTs to**: `https://lakesha-unsentimental-obliviously.ngrok-free.dev/api/webhook`
3. **Your server receives it** in the `POST /api/webhook` endpoint
4. **Server extracts key info:**
   ```
   event = "push"
   repository = "my-repo"
   actor = "john-user"
   branch = "main"
   ```
5. **Server stores in `webhooks` array:**
   ```javascript
   webhooks = [
     { id: "abc123", event: "push", repository: "my-repo", ... },
     // older webhooks...
   ]
   ```
6. **Frontend polls every 1 second** and fetches `/api/webhooks`
7. **React updates the UI** with new webhooks instantly

---

## Current Implementation

### Key Files

```
test-webbhooks/
├── server.js                 ← Backend: Receives webhooks
├── package.json              ← Dependencies
├── vite.config.js            ← Vite config
├── index.html                ← HTML entry point
└── src/
    ├── App.jsx               ← Frontend: Displays webhooks
    ├── App.css               ← Styling
    ├── main.jsx              ← React entry point
    └── index.css             ← Global styles
```

### API Endpoints

```javascript
// 1. Receive webhook from GitHub
POST /api/webhook
Headers: x-github-event, x-github-delivery, etc.
Body: { repository, pusher, commits, ... }

// 2. Get all received webhooks (what frontend uses)
GET /api/webhooks
Response: [ { id, event, repository, actor, ... }, ... ]

// 3. Clear all webhooks
DELETE /api/webhooks
Response: { success: true }
```

---

## Scaling to Other Services

### The Secret: All Webhooks Follow the Same Pattern

Whether it's GitHub, Stripe, Twilio, Uber, or any service:

```
1. Service sends HTTP POST to your endpoint
2. Your app receives the data
3. Your app stores/processes it
4. Your app reads/displays the data
```

### Generic Webhook Pattern

```javascript
// Generic webhook receiver pattern
app.post('/api/webhook/:service', async (req, res) => {
  try {
    const service = req.params.service  // "github", "stripe", "uber", etc.
    const headers = req.headers         // Service-specific headers
    const payload = req.body            // Service-specific data

    // 1. VERIFY the webhook is authentic (each service differs)
    verifyWebhookSignature(service, headers, payload)

    // 2. EXTRACT relevant data
    const eventData = extractEventData(service, payload)

    // 3. STORE in database
    await Webhook.create({
      service,
      event: eventData.event,
      data: eventData,
      timestamp: new Date()
    })

    // 4. PROCESS if needed (send notifications, trigger jobs, etc.)
    await processWebhook(service, eventData)

    // 5. RESPOND to service
    res.status(200).json({ received: true })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})
```

### Example: Adding Stripe Webhooks

For Stripe, the pattern is identical but payload structure differs:

```javascript
// Current: GitHub Webhook
app.post('/api/webhook/github', (req, res) => {
  const event = req.headers['x-github-event']           // "push"
  const repository = req.body.repository?.name         // "my-repo"
  const actor = req.body.sender?.login                 // "john-user"
  
  webhooks.unshift({
    service: 'github',
    event,
    repository,
    actor,
    timestamp: new Date().toISOString()
  })
  res.status(200).json({ success: true })
})

// New: Stripe Webhook
app.post('/api/webhook/stripe', (req, res) => {
  const event = req.body.type                          // "payment_intent.succeeded"
  const customerId = req.body.data?.object?.customer  // "cus_123..."
  const amount = req.body.data?.object?.amount        // 5000 (cents)
  
  webhooks.unshift({
    service: 'stripe',
    event,
    customerId,
    amount,
    timestamp: new Date().toISOString()
  })
  res.status(200).json({ success: true })
})
```

### Example: Adding Uber Webhooks

```javascript
// Uber Webhook
app.post('/api/webhook/uber', (req, res) => {
  // Uber sends events as an array
  const events = req.body.data?.events || []
  
  events.forEach(event => {
    const eventType = event.event_type              // "order.status_updated"
    const orderId = event.resource_id               // "order_uuid_..."
    const status = event.data?.status               // "accepted", "in_progress", etc.
    
    webhooks.unshift({
      service: 'uber',
      event: eventType,
      orderId,
      status,
      timestamp: new Date().toISOString(),
      payload: event
    })
  })
  
  res.status(200).json({ success: true })
})
```

### Step-by-Step to Add Any Service

```
1. Read their webhook documentation
   ↓
2. Identify the headers/data structure
   ↓
3. Create endpoint: app.post('/api/webhook/:service', ...)
   ↓
4. Extract the key fields
   ↓
5. Store in same format as other services
   ↓
6. Update frontend to handle multiple services
```

### Database Approach (For Production)

Instead of in-memory array, use a database:

```javascript
// Install: npm install mongoose

const webhookSchema = new Schema({
  service: String,      // "github", "stripe", "uber"
  event: String,        // "push", "payment", "order.updated"
  data: Schema.Types.Mixed,
  headers: Schema.Types.Mixed,
  status: { type: String, default: 'received' },
  timestamp: { type: Date, default: Date.now }
})

const Webhook = mongoose.model('Webhook', webhookSchema)

// Then in your endpoint:
app.post('/api/webhook/:service', async (req, res) => {
  const webhook = new Webhook({
    service: req.params.service,
    event: req.headers['x-event-type'] || req.body.type,
    data: req.body,
    headers: req.headers
  })
  
  await webhook.save()
  res.status(200).json({ success: true })
})

// Get all webhooks
app.get('/api/webhooks', async (req, res) => {
  const webhooks = await Webhook.find().sort({ timestamp: -1 })
  res.json(webhooks)
})
```

### Advanced: Webhook Verification

Each service has a way to prove the webhook is authentic:

```javascript
// GitHub uses HMAC-SHA256
const crypto = require('crypto')

function verifyGitHubWebhook(req, secret) {
  const signature = req.headers['x-hub-signature-256']
  const body = req.rawBody // (need to capture raw body before JSON parsing)
  
  const hash = 'sha256=' + crypto
    .createHmac('sha256', secret)
    .update(body)
    .digest('hex')
  
  return hash === signature
}

// Stripe uses similar approach
function verifyStripeWebhook(req, secret) {
  const signature = req.headers['stripe-signature']
  const body = req.rawBody
  
  const timestamp = signature.split(',')[0].split('=')[1]
  const hmac = signature.split(',')[1].split('=')[1]
  
  const computed = crypto
    .createHmac('sha256', secret)
    .update(`${timestamp}.${body}`)
    .digest('hex')
  
  return hmac === computed
}

// Add to endpoint:
app.post('/api/webhook/:service', (req, res) => {
  const { service } = req.params
  
  if (service === 'github') {
    if (!verifyGitHubWebhook(req, process.env.GITHUB_SECRET)) {
      return res.status(401).json({ error: 'Invalid signature' })
    }
  }
  
  // Continue processing...
})
```

---

## Setup Instructions

### Quick Start

1. **Install & dependencies**
```bash
npm install
```

2. **Terminal 1 - Backend**
```bash
npm run server
# Output: 🚀 Server running on http://localhost:3001
```

3. **Terminal 2 - Frontend**
```bash
npm run dev
# Output: Local: http://localhost:5173
```

4. **Terminal 3 - ngrok (expose to internet)**
```bash
ngrok http 3001
# Copy the https://... URL
```

5. **GitHub Setup**
   - Repo → Settings → Webhooks → Add webhook
   - Payload URL: `https://your-ngrok-url/api/webhook`
   - Content type: `application/json`
   - Events: "Push events" or "Send me everything"

6. **Test**
   - Make a commit
   - Watch it appear on `http://localhost:5173`

### For Other Services (Stripe, Uber, etc.)

1. Follow their webhook setup in their dashboards
2. Payload URL: `https://your-domain/api/webhook/stripe` (or `/uber`)
3. Create the corresponding `app.post('/api/webhook/:service')` endpoint
4. Update frontend to handle multiple services

---

## Best Practices for Production

```javascript
// 1. Environment Variables
require('dotenv').config()
const GITHUB_SECRET = process.env.GITHUB_SECRET
const STRIPE_SECRET = process.env.STRIPE_SECRET

// 2. Rate Limiting
const rateLimit = require('express-rate-limit')
app.use(rateLimit({ windowMs: 1000, max: 100 }))

// 3. Request Validation
const { body, validationResult } = require('express-validator')
app.post('/api/webhook/:service', [
  body('*.event').exists(),
  body('*.data').exists()
], (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors })
  }
  // Process...
})

// 4. Error Handling
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

// 5. Logging
const winston = require('winston')
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
})

logger.info(`Received ${event} webhook from GitHub`)

// 6. Database with Transaction Safety
async function saveWebhook(webhookData) {
  const session = await mongoose.startSession()
  session.startTransaction()
  try {
    const webhook = await Webhook.create([webhookData], { session })
    await processWebhook(webhookData, session)
    await session.commitTransaction()
    return webhook
  } catch (error) {
    await session.abortTransaction()
    throw error
  }
}
```

---

## Next Steps to Scale

1. **Add more services** (Stripe, Twilio, Uber, Shopify)
2. **Implement database** (MongoDB, PostgreSQL)
3. **Add authentication** (JWT, OAuth)
4. **Process webhooks asynchronously** (background jobs, queues)
5. **Implement retry logic** (exponential backoff)
6. **Add filtering/routing** (send different events to different handlers)
7. **Monitor webhook health** (failed deliveries, latency)
8. **Add webhook templates** (standardize payloads from different services)

---

Good luck building! 🚀

