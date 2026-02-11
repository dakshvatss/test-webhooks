import { useState } from 'react'
import './WebhookCreator.css'

function WebhookCreator({ onCreateWebhook }) {
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    secret: '',
    description: ''
  })

  const [errors, setErrors] = useState({})

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Webhook name is required'
    }
    
    if (!formData.url.trim()) {
      newErrors.url = 'Webhook URL is required'
    } else if (!/^https?:\/\/.+/.test(formData.url)) {
      newErrors.url = 'Invalid URL format'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!validateForm()) return

    onCreateWebhook({
      name: formData.name,
      url: formData.url,
      secret: formData.secret || undefined,
      description: formData.description
    })

    setFormData({
      name: '',
      url: '',
      secret: '',
      description: ''
    })
  }

  return (
    <div className="webhook-creator">
      <h2>Create New Webhook</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Webhook Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g., User Registration"
            className={errors.name ? 'error' : ''}
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="url">Webhook URL *</label>
          <input
            type="url"
            id="url"
            name="url"
            value={formData.url}
            onChange={handleChange}
            placeholder="https://example.com/webhook"
            className={errors.url ? 'error' : ''}
          />
          {errors.url && <span className="error-message">{errors.url}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="secret">Secret (optional)</label>
          <input
            type="password"
            id="secret"
            name="secret"
            value={formData.secret}
            onChange={handleChange}
            placeholder="Shared secret for validation"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (optional)</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="What is this webhook for?"
            rows="3"
          />
        </div>

        <button type="submit" className="submit-btn">
          Create Webhook
        </button>
      </form>
    </div>
  )
}

export default WebhookCreator
