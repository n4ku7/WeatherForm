import { useEffect, useState } from 'react'
import './App.css'

function timeAgo(ts) {
    const now = Date.now()
    const diff = Math.round((now - ts) / 60000)
    if (diff < 1) return 'just now'
    if (diff === 1) return '1 min ago'
    if (diff < 60) return diff + ' min ago'
    const hours = Math.round(diff / 60)
    if (hours === 1) return '1 hour ago'
    return hours + ' hours ago'
}

function iconFor(condition) {
    const s = (condition || '').toLowerCase()
    if (s.includes('rain') || s.includes('shower')) return '🌧️'
    if (s.includes('cloud') || s.includes('overcast')) return '☁️'
    if (s.includes('fog') || s.includes('haze') || s.includes('mist')) return '🌫️'
    if (s.includes('snow')) return '❄️'
    if (s.includes('storm') || s.includes('thunder')) return '⛈️'
    if (s.includes('partly') || s.includes('cloudy')) return '⛅️'
    return '☀️'
}

const emptyForm = {
    city: '',
    country: '',
    unit: 'C',
    temp: '',
    feels: '',
    condition: '',
    humidity: '',
    wind: ''
}

function App() {
    const [form, setForm] = useState(emptyForm)
    const [cards, setCards] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('weather.cards') || '[]')
        } catch {
            return []
        }
    })
    const [errors, setErrors] = useState({})
    const [, setTick] = useState(0)

    useEffect(() => {
        localStorage.setItem('weather.cards', JSON.stringify(cards))
    }, [cards])

    useEffect(() => {
        const id = setInterval(() => setTick((t) => t + 1), 60000)
        return () => clearInterval(id)
    }, [])

    function updateField(e) {
        const { name, value } = e.target
        setForm((s) => ({ ...s, [name]: value }))
    }

    function isReady() {
        if (!form.city.trim()) return false
        if (form.humidity && isNaN(Number(form.humidity))) return false
        if (form.temp && isNaN(Number(form.temp))) return false
        if (form.feels && isNaN(Number(form.feels))) return false
        if (form.wind && isNaN(Number(form.wind))) return false
        return true
    }

    function validate() {
        const err = {}
        if (!form.city.trim()) err.city = 'City is required'
        if (form.humidity && isNaN(Number(form.humidity))) err.humidity = 'Use a number for humidity'
        if (form.temp && isNaN(Number(form.temp))) err.temp = 'Use a number for temperature'
        if (form.feels && isNaN(Number(form.feels))) err.feels = 'Use a number for feels like'
        if (form.wind && isNaN(Number(form.wind))) err.wind = 'Use a number for wind'
        setErrors(err)
        return Object.keys(err).length === 0
    }

    function handleAdd(e) {
        e.preventDefault()
        if (!validate()) return
        const card = {
            id: Date.now(),
            city: form.city.trim(),
            country: form.country.trim(),
            unit: form.unit,
            temp: form.temp === '' ? null : Math.round(Number(form.temp)),
            feels: form.feels === '' ? null : Math.round(Number(form.feels)),
            condition: form.condition.trim(),
            humidity: form.humidity === '' ? null : Math.round(Number(form.humidity)),
            wind: form.wind === '' ? null : Number(Number(form.wind).toFixed(1)),
            updated: Date.now()
        }
        setCards((c) => [card, ...c])
        setForm(emptyForm)
        setErrors({})
    }

    function removeCard(id) {
        setCards((c) => c.filter((x) => x.id !== id))
    }

    function clearAll() {
        if (cards.length === 0) return
        if (window.confirm('Clear all weather cards?')) setCards([])
    }

    return (
        <div id="app-root">
            <header className="top">
                <h1>Weather Cards</h1>
                <div className="controls">
                    <button onClick={clearAll} className="danger">Clear all</button>
                </div>
            </header>

            <form className="form" onSubmit={handleAdd} noValidate>
                <fieldset className="row group">
                    <legend>Location</legend>
                    <div className="field">
                        <label htmlFor="city">City *</label>
                        <input id="city" name="city" value={form.city} onChange={updateField} placeholder="e.g. San Francisco" aria-required="true" />
                        {errors.city && <div className="error" role="alert">{errors.city}</div>}
                    </div>
                    <div className="field">
                        <label htmlFor="country">Country</label>
                        <input id="country" name="country" value={form.country} onChange={updateField} placeholder="US" maxLength={2} />
                    </div>
                    <div className="field">
                        <label htmlFor="unit">Unit</label>
                        <select id="unit" name="unit" value={form.unit} onChange={updateField}>
                            <option value="C">C</option>
                            <option value="F">F</option>
                        </select>
                    </div>
                </fieldset>

                <fieldset className="row group">
                    <legend>Conditions</legend>
                    <div className="field">
                        <label htmlFor="condition">Condition</label>
                        <input id="condition" name="condition" value={form.condition} onChange={updateField} placeholder="e.g. Light rain" />
                    </div>
                    <div className="field">
                        <label htmlFor="temp">Temperature</label>
                        <input id="temp" name="temp" value={form.temp} onChange={updateField} placeholder="e.g. 18" inputMode="numeric" />
                        {errors.temp && <div className="error" role="alert">{errors.temp}</div>}
                    </div>
                    <div className="field">
                        <label htmlFor="feels">Feels like</label>
                        <input id="feels" name="feels" value={form.feels} onChange={updateField} placeholder="e.g. 16" inputMode="numeric" />
                        {errors.feels && <div className="error" role="alert">{errors.feels}</div>}
                    </div>
                </fieldset>

                <fieldset className="row group">
                    <legend>Extras</legend>
                    <div className="field">
                        <label htmlFor="humidity">Humidity %</label>
                        <input id="humidity" name="humidity" value={form.humidity} onChange={updateField} placeholder="0-100" inputMode="numeric" min={0} max={100} />
                        {errors.humidity && <div className="error" role="alert">{errors.humidity}</div>}
                    </div>
                    <div className="field">
                        <label htmlFor="wind">Wind</label>
                        <input id="wind" name="wind" value={form.wind} onChange={updateField} placeholder={form.unit === 'C' ? 'm/s' : 'mph'} inputMode="decimal" step="0.1" />
                        {errors.wind && <div className="error" role="alert">{errors.wind}</div>}
                    </div>
                    <div className="field actions">
                        <label>&nbsp;</label>
                        <div className="buttons">
                            <button type="submit" disabled={!isReady()} aria-disabled={!isReady()}>Add</button>
                            <button type="button" onClick={() => { setForm(emptyForm); setErrors({}) }} className="muted">Reset</button>
                        </div>
                    </div>
                </fieldset>
            </form>

            {cards.length === 0 ? (
                <div className="empty">
                    <div className="empty-card">
                        <div className="empty-emoji">📇</div>
                        <h2>No weather cards yet</h2>
                        <p>Use the form above to add a city. City is required. Data is stored locally.</p>
                    </div>
                </div>
            ) : (
                <main className="grid">
                    {cards.map((c) => (
                        <article key={c.id} className="card">
                            <div className="card-top">
                                <div className="place">
                                    <div className="city">{c.city}</div>
                                    <div className="country">{c.country}</div>
                                </div>
                                <div className="icon">{iconFor(c.condition)}</div>
                            </div>
                            <div className="temp">
                                <div className="degrees">{c.temp === null ? '—' : c.temp}°{c.unit}</div>
                                <div className="meta">Feels {c.feels === null ? '—' : c.feels}°</div>
                            </div>
                            <div className="meta-row">
                                <div>Humidity: {c.humidity === null ? '—' : c.humidity + '%'}</div>
                                <div>Wind: {c.wind === null ? '—' : c.wind + ' ' + (c.unit === 'C' ? 'm/s' : 'mph')}</div>
                            </div>
                            <div className="card-bottom">
                                <div className="condition">{c.condition || 'Clear'}</div>
                                <div className="updated">{timeAgo(c.updated)}</div>
                            </div>
                            <button className="remove" onClick={() => removeCard(c.id)} aria-label={`Remove ${c.city}`}>Remove</button>
                        </article>
                    ))}
                </main>
            )}
        </div>
    )
}

export default App
