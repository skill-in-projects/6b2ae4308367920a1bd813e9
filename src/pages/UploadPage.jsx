import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.js'
import RestingScreen from '../RestingScreen.jsx'

function show(value) {
  return value === '' ? <em>empty</em> : value
}

export default function UploadPage() {
  const [staging, setStaging] = useState({ upload: null, rows: [] })
  const [notice, setNotice] = useState(null)
  const [busy, setBusy] = useState(false)
  const [resting, setResting] = useState(false)
  const [dragging, setDragging] = useState(false)

  const handleError = useCallback((error) => {
    if (error.code === 'database_resting') setResting(true)
    else setNotice({ type: 'error', text: error.message })
  }, [])

  const load = useCallback(async () => {
    try {
      setStaging(await api('/staging'))
    } catch (error) {
      handleError(error)
    }
  }, [handleError])

  useEffect(() => {
    load()
  }, [load])

  if (resting) return <RestingScreen />

  const greenCount = staging.rows.filter((row) => row.status === 'valid').length
  const canCommit = staging.rows.some((row) => row.status === 'valid' && !row.committed)

  async function sendFile(fileName, csv) {
    setBusy(true)
    setNotice(null)
    try {
      await api('/uploads', { method: 'POST', body: JSON.stringify({ fileName, csv }) })
      await load()
    } catch (error) {
      handleError(error)
    } finally {
      setBusy(false)
    }
  }

  async function handleFile(file) {
    if (!file) return
    await sendFile(file.name, await file.text())
  }

  async function usePracticeFile() {
    const response = await fetch(`${import.meta.env.BASE_URL}practice/northfield_mon.csv`)
    await sendFile('northfield_mon.csv', await response.text())
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    handleFile(event.dataTransfer.files[0])
  }

  async function commit() {
    setBusy(true)
    setNotice(null)
    try {
      const result = await api('/commit', { method: 'POST' })
      const list = result.committed.map((row) => `row ${row.lineNo} (${row.sku})`).join(', ')
      setNotice({
        type: 'ok',
        text:
          result.count === 0
            ? 'Nothing new to commit.'
            : `${result.count} ${result.count === 1 ? 'row' : 'rows'} went in: ${list}.`,
      })
      await load()
    } catch (error) {
      handleError(error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <h1>Upload</h1>
      <p className="lead">Drop in a supplier CSV. Every row is checked before anything reaches the catalogue.</p>

      <div
        className={`dropzone${dragging ? ' dragging' : ''}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <p>Drop a .csv file here, or</p>
        <div className="actions">
          <label className="button">
            Choose file
            <input
              type="file"
              accept=".csv,text/csv"
              hidden
              disabled={busy}
              onChange={(event) => {
                handleFile(event.target.files[0])
                event.target.value = ''
              }}
            />
          </label>
          <button type="button" className="secondary" disabled={busy} onClick={usePracticeFile}>
            Use the practice file
          </button>
        </div>
      </div>

      {notice && <p className={`notice ${notice.type}`}>{notice.text}</p>}

      <div className="staging-head">
        <h2>
          Staging
          {staging.upload && <span className="muted"> · {staging.upload.fileName}</span>}
        </h2>
        <button type="button" disabled={busy || !canCommit} onClick={commit}>
          Commit green rows
        </button>
      </div>

      {staging.rows.length === 0 ? (
        <p className="muted">No file yet. Upload one to see its rows here.</p>
      ) : (
        <>
          <p className="muted">
            {greenCount} green, {staging.rows.length - greenCount} red
          </p>
          <table>
            <thead>
              <tr>
                <th>Row</th>
                <th>SKU</th>
                <th>Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Mark</th>
                <th>Reason</th>
                <th>Catalogue</th>
              </tr>
            </thead>
            <tbody>
              {staging.rows.map((row) => (
                <tr key={row.lineNo}>
                  <td>{row.lineNo}</td>
                  <td>{show(row.sku)}</td>
                  <td>{show(row.name)}</td>
                  <td>{show(row.price)}</td>
                  <td>{show(row.stock)}</td>
                  <td>
                    <span className={`mark ${row.status}`}>{row.status === 'valid' ? 'Green' : 'Red'}</span>
                  </td>
                  <td>{row.reason || '—'}</td>
                  <td>
                    {row.committed ? 'In catalogue' : row.status === 'valid' ? 'Waiting' : 'Held back'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
