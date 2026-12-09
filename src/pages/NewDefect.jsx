import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ImagePlus, X } from 'lucide-react'
import {
  BATCHES,
  DEFECT_TYPES,
  MACHINES,
  SEVERITIES,
} from '../data/seed'
import { useDefects } from '../context/DefectContext'

async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function NewDefect() {
  const navigate = useNavigate()
  const { addDefect } = useDefects()
  const [drag, setDrag] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    defectType: DEFECT_TYPES[0],
    severity: 'major',
    batchId: BATCHES[0],
    machineId: MACHINES[0].id,
    reportedBy: '',
    photos: [],
  })

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onFiles(files) {
    const list = [...files].slice(0, 4 - form.photos.length)
    const urls = []
    for (const file of list) {
      if (!file.type.startsWith('image/')) continue
      if (file.size > 1.5e6) {
        // shrink via canvas for localStorage
        const dataUrl = await compressImage(file)
        urls.push(dataUrl)
      } else {
        urls.push(await fileToDataUrl(file))
      }
    }
    setForm((f) => ({ ...f, photos: [...f.photos, ...urls].slice(0, 4) }))
  }

  async function compressImage(file) {
    const bitmap = await createImageBitmap(file)
    const max = 900
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.7)
  }

  function removePhoto(idx) {
    setForm((f) => ({ ...f, photos: f.photos.filter((_, i) => i !== idx) }))
  }

  function submit(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.reportedBy.trim()) return
    addDefect({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      reportedBy: form.reportedBy.trim(),
    })
    navigate('/')
  }

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Capture defect</h1>
          <p>
            Intake with evidence, severity, and production context. Root cause
            and corrective actions come next.
          </p>
        </div>
      </header>

      <form className="panel" onSubmit={submit}>
        <div className="panel-head">
          <h2>Defect intake</h2>
        </div>
        <div className="panel-body">
          <div className="form-grid">
            <div className="field full">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                required
                value={form.title}
                onChange={set('title')}
                placeholder="Short description of what failed"
              />
            </div>

            <div className="field full">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={form.description}
                onChange={set('description')}
                placeholder="What was observed, how many parts, where on the line…"
              />
            </div>

            <div className="field">
              <label htmlFor="defectType">Defect type</label>
              <select id="defectType" value={form.defectType} onChange={set('defectType')}>
                {DEFECT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="severity">Severity</label>
              <select id="severity" value={form.severity} onChange={set('severity')}>
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="machineId">Machine</label>
              <select id="machineId" value={form.machineId} onChange={set('machineId')}>
                {MACHINES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.line})
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="batchId">Production batch</label>
              <select id="batchId" value={form.batchId} onChange={set('batchId')}>
                {BATCHES.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="reportedBy">Reported by</label>
              <input
                id="reportedBy"
                required
                value={form.reportedBy}
                onChange={set('reportedBy')}
                placeholder="Name or badge"
              />
            </div>

            <div className="field full">
              <label>Photo evidence</label>
              <label
                className={`photo-drop${drag ? ' drag' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDrag(true)
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDrag(false)
                  onFiles(e.dataTransfer.files)
                }}
              >
                <ImagePlus size={28} style={{ marginBottom: 6, opacity: 0.7 }} />
                <div>Drop photos here or click to upload</div>
                <div className="muted" style={{ marginTop: 4 }}>
                  Up to 4 images · stored locally for this demo
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => onFiles(e.target.files)}
                />
              </label>
              {form.photos.length > 0 && (
                <div className="photo-previews">
                  {form.photos.map((src, i) => (
                    <div className="photo-thumb" key={i}>
                      <img src={src} alt={`Evidence ${i + 1}`} />
                      <button type="button" onClick={() => removePhoto(i)} aria-label="Remove">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="split-actions" style={{ marginTop: '1.25rem' }}>
            <button type="submit" className="btn btn-primary">
              Open loop
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/')}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </>
  )
}
