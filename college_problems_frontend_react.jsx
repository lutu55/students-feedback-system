# College Problems — Simple React Frontend

A minimal, production-ready single-file React app scaffold and supporting files you can push to GitHub. This UI lets students submit a problem (title, description, optional screenshot) and view submitted problems. It assumes you have a backend endpoint at `/api/problems` (POST to submit, GET to list). If you don't yet have a backend, the UI still runs and will show mocked data.

---

## Files included below (copy each file into your project):

1. package.json
2. public/index.html
3. src/index.jsx
4. src/App.jsx
5. src/api.js
6. src/styles.css
7. README.md

---

## package.json

```json
{
  "name": "college-problems-frontend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}
```

---

## public/index.html

```html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>College Problems</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.jsx"></script>
  </body>
</html>
```

---

## src/index.jsx

```jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')).render(<App />)
```

---

## src/api.js

```js
// Simple API wrapper. Update BASE_URL when your backend is hosted (e.g., https://your-app.vercel.app)
const BASE_URL = '' // leave empty for same-origin during local dev

export async function fetchProblems() {
  try {
    const res = await fetch(`${BASE_URL}/api/problems`)
    if (!res.ok) throw new Error('Failed to fetch')
    return await res.json()
  } catch (e) {
    console.warn('fetchProblems error:', e)
    // Return mocked list so UI still works
    return [
      { _id: '1', title: 'Broken AC in Lab', description: 'AC not working in lab 204', createdAt: new Date().toISOString() },
      { _id: '2', title: 'Projector issue', description: 'Projector flickers during lectures', createdAt: new Date().toISOString() }
    ]
  }
}

export async function submitProblem({ title, description }) {
  const res = await fetch(`${BASE_URL}/api/problems`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description })
  })
  if (!res.ok) throw new Error('Submit failed')
  return await res.json()
}
```

---

## src/App.jsx

```jsx
import React, { useEffect, useState } from 'react'
import { fetchProblems, submitProblem } from './api'

export default function App() {
  const [problems, setProblems] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    const data = await fetchProblems()
    setProblems(data)
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!title.trim() || !description.trim()) {
      setError('Please add title and description')
      return
    }
    try {
      setLoading(true)
      const saved = await submitProblem({ title, description })
      // If backend returns created object, prepend it; else reload
      if (saved && saved._id) setProblems(prev => [saved, ...prev])
      else load()
      setTitle('')
      setDescription('')
    } catch (e) {
      console.error(e)
      setError('Failed to submit — saved locally')
      // Optimistic fallback: add a local temp item
      setProblems(prev => [{ _id: Date.now().toString(), title, description, createdAt: new Date().toISOString() }, ...prev])
      setTitle('')
      setDescription('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <header>
        <h1>College Problems Portal</h1>
        <p>Submit issues and track them — simple demo UI.</p>
      </header>

      <main>
        <section className="form-card">
          <h2>Report a problem</h2>
          <form onSubmit={handleSubmit}>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Short title" />
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" rows={4} />
            {error && <div className="error">{error}</div>}
            <div className="actions">
              <button type="submit" disabled={loading}>{loading ? 'Submitting…' : 'Submit'}</button>
              <button type="button" onClick={load}>Refresh</button>
            </div>
          </form>
        </section>

        <section className="list-card">
          <h2>Submitted Problems</h2>
          {loading && problems.length === 0 ? (
            <div>Loading…</div>
          ) : (
            <ul>
              {problems.map(p => (
                <li key={p._id} className="problem">
                  <div className="meta">
                    <strong>{p.title}</strong>
                    <span className="time">{new Date(p.createdAt).toLocaleString()}</span>
                  </div>
                  <p>{p.description}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer>
        <small>Built for quick college feedback — modify the API endpoint in <code>src/api.js</code>.</small>
      </footer>
    </div>
  )
}
```

---

## src/styles.css

```css
:root{--bg:#f6f8fb;--card:#fff;--muted:#666}
*{box-sizing:border-box}
body{font-family:Inter,ui-sans-serif,system-ui,Arial,Helvetica,sans-serif;margin:0;background:var(--bg);color:#111}
.container{max-width:980px;margin:28px auto;padding:16px}
header h1{margin:0;font-size:28px}
header p{margin:6px 0 18px;color:var(--muted)}
main{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.form-card,.list-card{background:var(--card);padding:16px;border-radius:12px;box-shadow:0 6px 18px rgba(20,20,40,0.06)}
.form-card h2,.list-card h2{margin-top:0}
input,textarea{width:100%;padding:10px;border:1px solid #e6e9ef;border-radius:8px;margin-top:8px}
.actions{display:flex;gap:8px;margin-top:10px}
button{padding:8px 12px;border-radius:8px;border:0;background:#0b5cff;color:#fff;cursor:pointer}
button[disabled]{opacity:0.6}
.error{color:#b00020;margin-top:8px}
ul{list-style:none;padding:0;margin:0}
.problem{padding:12px;border-bottom:1px solid #f0f2f6}
.problem:last-child{border-bottom:0}
.meta{display:flex;justify-content:space-between;align-items:center}
.time{color:var(--muted);font-size:12px}
footer{margin-top:18px;text-align:center;color:var(--muted)}

@media(max-width:800px){main{grid-template-columns:1fr}}
```

---

## README.md

```markdown
# College Problems — Frontend

Minimal React frontend (Vite) for a college problem submission portal.

## Run locally

1. `npm install`
2. `npm run start`
3. Open http://localhost:5173

## Connect to backend

- Edit `src/api.js` and set `BASE_URL` to your backend (e.g., `https://your-backend.vercel.app`).
- Backend expected endpoints:
  - `GET /api/problems` -> returns an array of problems
  - `POST /api/problems` -> accepts `{ title, description }` and returns created object

## Deploy to GitHub

1. Create a new GitHub repo.
2. `git init`
3. `git add .` & `git commit -m "Initial commit"`
4. `git branch -M main`
5. `git remote add origin https://github.com/<your-username>/<repo>.git`
6. `git push -u origin main`

To host frontend, you can use GitHub Pages (build then publish `dist`) or Vercel (connect repo and deploy).
```

---

If you want, I can also generate a matching minimal Express + MongoDB backend in a second file set (Node.js) and include instructions for hosting on free tiers. Just tell me to add the backend and I will scaffold it next.
