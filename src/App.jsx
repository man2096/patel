import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const skills = ['Python', 'Machine Learning', 'Data Analysis', 'React', 'Node.js', 'MongoDB']

function NeuralOrbit() {
  return <div className="scene" aria-label="3D neural network illustration">
    <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
    <div className="cube"><i /><i /><i /><i /><i /><i /></div>
    <span className="node n1" /><span className="node n2" /><span className="node n3" /><span className="node n4" />
    <p className="scene-label">AI / ML<br />ENGINEER</p>
  </div>
}

function PortfolioChatbot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([{ role: 'bot', text: "Hi! I'm Man's AI assistant. Ask me about his education, skills, or how to contact him." }])
  const [loading, setLoading] = useState(false)

  const sendMessage = async (question) => {
    const message = question?.trim() || input.trim()
    if (!message || loading) return
    setMessages(current => [...current, { role: 'user', text: message }])
    setInput(''); setLoading(true)
    try {
      const response = await fetch(`${API_URL}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to answer right now.')
      setMessages(current => [...current, { role: 'bot', text: data.reply }])
    } catch {
      setMessages(current => [...current, { role: 'bot', text: 'Please start the Node server, then try again.' }])
    } finally { setLoading(false) }
  }

  return <>
    <button className="chat-trigger" onClick={() => setOpen(true)} aria-label="Open Man's portfolio chatbot"><span>AI</span> Ask Man's AI</button>
    {open && <div className="chat-panel" role="dialog" aria-modal="true" aria-label="Man Patel portfolio chatbot">
      <div className="chat-head"><div><span className="chat-dot" /> MAN AI ASSISTANT</div><button onClick={() => setOpen(false)} aria-label="Close chatbot">&#215;</button></div>
      <div className="chat-messages">{messages.map((item, index) => <p key={index} className={`chat-message ${item.role}`}>{item.text}</p>)}{loading && <p className="chat-message bot typing">Thinking...</p>}</div>
      <div className="quick-questions"><button onClick={() => sendMessage('Tell me about Man')}>About Man</button><button onClick={() => sendMessage('What are Man skills?')}>Skills</button><button onClick={() => sendMessage('What is Man education?')}>Education</button></div>
      <form className="chat-input" onSubmit={event => { event.preventDefault(); sendMessage() }}><input value={input} onChange={event => setInput(event.target.value)} placeholder="Ask a question..." aria-label="Chat message" /><button aria-label="Send chat message">&rarr;</button></form>
    </div>}
  </>
}

function AdminLogin({ onLogin }) {
  const [credentials, setCredentials] = useState({ id: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async event => {
    event.preventDefault(); setLoading(true); setError('')
    try {
      const response = await fetch(`${API_URL}/api/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Login failed.')
      localStorage.setItem('adminToken', data.token); onLogin(data.token)
    } catch (loginError) { setError(loginError.message) } finally { setLoading(false) }
  }

  return <main className="admin-login-page"><div className="admin-login-box"><a className="logo" href="#home">MAN<span>PATEL</span></a><p className="eyebrow"><b /> PRIVATE AREA</p><h1>Admin sign in</h1><p>Enter your admin credentials to view portfolio messages.</p><form onSubmit={submit}><label>Admin ID<input required autoComplete="username" value={credentials.id} onChange={event => setCredentials({ ...credentials, id: event.target.value })} /></label><label>Password<input required type="password" autoComplete="current-password" value={credentials.password} onChange={event => setCredentials({ ...credentials, password: event.target.value })} /></label><button disabled={loading}>{loading ? 'Signing in...' : 'Sign in'} <span>→</span></button>{error && <small className="admin-error">{error}</small>}</form><a className="login-back" href="#home">← Back to portfolio</a></div></main>
}

function AdminDashboard() {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken') || '')
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadContacts = async () => {
    setLoading(true); setError('')
    try {
      const response = await fetch(`${API_URL}/api/contacts`, { headers: { Authorization: `Bearer ${token}` } })
      const data = await response.json()
      if (response.status === 401) { localStorage.removeItem('adminToken'); setToken(''); return }
      if (!response.ok) throw new Error(data.error || 'Unable to load messages.')
      setContacts(data)
    } catch (requestError) {
      setError(requestError.message)
    } finally { setLoading(false) }
  }

  useEffect(() => { if (token) loadContacts() }, [token])

  if (!token) return <AdminLogin onLogin={setToken} />

  const signOut = () => { localStorage.removeItem('adminToken'); setToken('') }

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a className="logo" href="#home">MAN<span>PATEL</span></a>
      <p className="admin-kicker">PORTFOLIO CONTROL</p>
      <nav className="admin-nav"><a className="active" href="#admin">Overview</a><a href="#admin-messages">Messages <b>{contacts.length}</b></a><a href="#home">View portfolio</a></nav>
      <button className="admin-signout" onClick={signOut}>Sign out</button>
    </aside>
    <main className="admin-main">
      <div className="admin-topbar"><div><p className="eyebrow"><b /> ADMIN DASHBOARD</p><h1>Good morning, Man.</h1></div><button className="refresh-button" onClick={loadContacts} disabled={loading}>↻ Refresh</button></div>
      <section className="admin-stats"><article><span>Total messages</span><strong>{contacts.length}</strong><small>All contact enquiries</small></article><article><span>Latest enquiry</span><strong>{contacts.length ? new Date(contacts[0].createdAt).toLocaleDateString() : '—'}</strong><small>Most recent activity</small></article><article><span>Storage</span><strong>Local</strong><small>JSON fallback active</small></article></section>
      <section id="admin-messages" className="admin-messages"><div className="admin-section-head"><div><p className="eyebrow">INBOX</p><h2>Contact messages</h2></div><span>{contacts.length} total</span></div>{loading ? <p className="admin-empty">Loading messages...</p> : error ? <p className="admin-error">{error}</p> : contacts.length === 0 ? <p className="admin-empty">No messages yet.</p> : <div className="message-table">{contacts.map((contact, index) => <article className="message-row" key={`${contact.email}-${contact.createdAt}-${index}`}><div className="message-avatar">{contact.name?.charAt(0).toUpperCase() || '?'}</div><div className="message-person"><strong>{contact.name}</strong><a href={`mailto:${contact.email}`}>{contact.email}</a></div><p>{contact.message}</p><time>{new Date(contact.createdAt).toLocaleString()}</time></article>)}</div>}</section>
    </main>
  </div>
}

export default function App() {
  const [admin, setAdmin] = useState(window.location.hash === '#admin')
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('')
  useEffect(() => {
    const updateView = () => setAdmin(window.location.hash === '#admin' || window.location.hash === '#admin-messages')
    window.addEventListener('hashchange', updateView)
    return () => window.removeEventListener('hashchange', updateView)
  }, [])

  if (admin) return <AdminDashboard />

  const submit = async (event) => {
    event.preventDefault(); setStatus('Sending...')
    try {
      const response = await fetch(`${API_URL}/api/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Unable to send message.')
      setStatus(data.message); setForm({ name: '', email: '', message: '' })
    } catch (error) { setStatus(error.message === 'Failed to fetch' ? 'Start the Node server to send your message.' : error.message) }
  }

  return <>
    <header><a className="logo" href="#home">MAN<span>PATEL</span></a><nav><a href="#about">About</a><a href="#skills">Skills</a><a href="#contact">Contact</a></nav><a className="pill" href="#contact">Work with me <b>&rarr;</b></a></header>
    <main>
      <section id="home" className="hero wrap">
        <div className="hero-copy"><p className="eyebrow"><b /> AI & ML ENGINEERING STUDENT</p><h1>I build <em>intelligent</em> ideas.</h1><p className="lede">An aspiring AI/ML engineer at AIET, combining a Computer Engineering foundation with a passion for useful, human-centred technology.</p><a href="#about" className="discover">Discover my profile <span>&darr;</span></a></div>
        <NeuralOrbit />
      </section>
      <section id="about" className="about wrap"><p className="eyebrow">01 - ABOUT ME</p><div><p className="intro-name">HELLO, I AM MAN PATEL</p><h2>Curious by nature.<br /><em>Driven</em> by possibility.</h2><p>I am Man Patel, an AI and Machine Learning Engineering student at AIET. I completed a Diploma in Computer Engineering and am now building my future in artificial intelligence, data, and modern software.</p><p>I enjoy learning Python, machine learning, React, Node.js, and MongoDB. My goal is to create smart technology that solves real problems and helps people.</p></div></section>
      <section id="skills" className="skills wrap"><p className="eyebrow">02 - TOOLKIT</p><h2>What I am learning and building with.</h2><div className="skill-list">{skills.map((skill, i) => <div key={skill}><b>0{i + 1}</b><span>{skill}</span><i>&rarr;</i></div>)}</div></section>
      <section className="education wrap"><p className="eyebrow">03 - EDUCATION</p><article><span>Currently pursuing</span><h3>AI & Machine Learning Engineering</h3><p>AIET</p></article><article><span>Completed</span><h3>Diploma in Computer Engineering</h3><p>Computer Engineering</p></article></section>
      <section id="contact" className="contact"><div className="wrap"><p className="eyebrow">04 - CONTACT</p><div className="contact-grid"><div><h2>Let's make something <em>smart.</em></h2><p>Have an opportunity, idea, or project in mind? I would love to hear from you.</p></div><form onSubmit={submit}><input required placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/><input required type="email" placeholder="Email address" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/><textarea required placeholder="Tell me about it" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}/><button>Send message <span>&rarr;</span></button>{status && <small>{status}</small>}</form></div></div></section>
    </main><footer className="wrap"><span>&copy; 2026 MAN PATEL</span><span>AI / ML ENGINEERING STUDENT</span><a href="#admin">Admin</a></footer><PortfolioChatbot />
  </>
}
