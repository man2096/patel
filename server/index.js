require('dotenv').config()
const crypto = require('crypto')
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const fs = require('fs/promises')
const path = require('path')

const app = express()
app.use(cors())
app.use(express.json())

const adminId = process.env.ADMIN_ID || 'admin'
const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
const adminTokens = new Set()

const sameSecret = (provided, expected) => {
  const providedBuffer = Buffer.from(String(provided || ''))
  const expectedBuffer = Buffer.from(expected)
  return providedBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(providedBuffer, expectedBuffer)
}

app.post('/api/admin/login', (req, res) => {
  const { id, password } = req.body || {}
  if (!sameSecret(id, adminId) || !sameSecret(password, adminPassword)) return res.status(401).json({ error: 'Invalid admin ID or password.' })
  const token = crypto.randomBytes(32).toString('hex')
  adminTokens.add(token)
  res.json({ token })
})

const requireAdmin = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token || !adminTokens.has(token)) return res.status(401).json({ error: 'Admin login required.' })
  next()
}

const Contact = mongoose.model('Contact', new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  createdAt: { type: Date, default: Date.now }
}))

app.get('/api/contacts', requireAdmin, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const contacts = await Contact.find().sort({ createdAt: -1 }).lean()
      return res.json(contacts)
    }
    const file = path.join(__dirname, '..', 'data', 'contacts.json')
    try {
      const contacts = JSON.parse(await fs.readFile(file, 'utf8'))
      return res.json(contacts.reverse())
    } catch (error) {
      if (error.code === 'ENOENT') return res.json([])
      throw error
    }
  } catch (error) {
    res.status(500).json({ error: 'Could not load contacts.' })
  }
})

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body
    if (!name || !email || !message) return res.status(400).json({ error: 'Name, email, and message are required.' })
    if (mongoose.connection.readyState === 1) {
      await Contact.create({ name, email, message })
      return res.status(201).json({ message: 'Message saved.', storage: 'mongodb' })
    }
    // Keeps the contact form usable during local development when MongoDB is unavailable.
    const dataDir = path.join(__dirname, '..', 'data')
    const file = path.join(dataDir, 'contacts.json')
    await fs.mkdir(dataDir, { recursive: true })
    let contacts = []
    try { contacts = JSON.parse(await fs.readFile(file, 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
    contacts.push({ name, email, message, createdAt: new Date().toISOString() })
    await fs.writeFile(file, JSON.stringify(contacts, null, 2))
    res.status(201).json({ message: 'Message saved locally. Connect MongoDB later to store messages in the database.', storage: 'local' })
  } catch (error) { res.status(500).json({ error: 'Could not save your message.' }) }
})

app.post('/api/chat', (req, res) => {
  const message = String(req.body?.message || '').trim().toLowerCase()
  if (!message) return res.status(400).json({ error: 'Please enter a question.' })
  if (message.length > 500) return res.status(400).json({ error: 'Please keep your question under 500 characters.' })

  let reply = "I can help you learn about Man Patel. Ask me about his education, skills, interests, or how to get in touch."
  if (/hello|hi\b|hey/.test(message)) reply = "Hello! I am Man's portfolio assistant. How can I help you learn about Man?"
  else if (/name|who.*man|about/.test(message)) reply = 'This portfolio belongs to Man Patel, an aspiring AI and Machine Learning Engineer and student at AIET.'
  else if (/education|study|college|aiet|diploma/.test(message)) reply = 'Man is pursuing AI and Machine Learning Engineering at AIET. He has also completed a Diploma in Computer Engineering.'
  else if (/skill|python|react|node|mongo|machine learning|technology|tech/.test(message)) reply = 'Man is developing skills in Python, Machine Learning, Data Analysis, React, Node.js, and MongoDB. He enjoys turning ideas into useful technology.'
  else if (/project|work|hire|contact|email|reach/.test(message)) reply = 'You can contact Man using the message form in the Contact section of this portfolio.'
  else if (/goal|interest|passion/.test(message)) reply = 'Man is interested in AI, machine learning, data, and building practical software that solves real problems.'
  res.json({ reply })
})

const port = process.env.PORT || 5000
const useMongo = process.env.STORAGE_MODE === 'mongodb'
const mongoUri = useMongo ? process.env.MONGODB_URI : undefined

app.listen(port, () => console.log(`API running on http://localhost:${port}`))

if (useMongo && !mongoUri) {
  console.warn('MongoDB mode is enabled, but MONGODB_URI is missing.')
} else if (useMongo) {
  mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
    .then(() => console.log('MongoDB connected.'))
    .catch(error => console.warn(`MongoDB unavailable: ${error.message}\nThe API will remain online, but contact messages cannot be saved.`))
}
