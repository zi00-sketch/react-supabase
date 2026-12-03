import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const emptyForm = { title: '', description: '', status: 'Belum dikerjakan' }

function App() {
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadTasks = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    const { data, error: queryError } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (queryError) setError(queryError.message)
    else setTasks(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const filteredTasks = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return tasks
    return tasks.filter((task) =>
      `${task.title} ${task.description ?? ''}`.toLowerCase().includes(keyword),
    )
  }, [tasks, search])

  const completedCount = tasks.filter((task) => task.status === 'Selesai').length

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.title.trim()) {
      setError('Judul tugas wajib diisi.')
      return
    }

    setSaving(true)
    setError('')
    setNotice('')

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status,
    }

    const result = editingId
      ? await supabase.from('tasks').update(payload).eq('id', editingId)
      : await supabase.from('tasks').insert(payload)

    if (result.error) {
      setError(result.error.message)
    } else {
      setNotice(editingId ? 'Tugas berhasil diperbarui.' : 'Tugas berhasil ditambahkan.')
      resetForm()
      await loadTasks()
    }
    setSaving(false)
  }

  function startEdit(task) {
    setEditingId(task.id)
    setForm({
      title: task.title ?? '',
      description: task.description ?? '',
      status: task.status ?? 'Belum dikerjakan',
    })
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteTask(task) {
    const confirmed = window.confirm(`Hapus tugas "${task.title}"?`)
    if (!confirmed) return

    setError('')
    setNotice('')
    const { error: deleteError } = await supabase.from('tasks').delete().eq('id', task.id)
    if (deleteError) setError(deleteError.message)
    else {
      setNotice('Tugas berhasil dihapus.')
      if (editingId === task.id) resetForm()
      await loadTasks()
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <main className="setup-page">
        <section className="setup-card">
          <div className="brand-mark">T</div>
          <p className="eyebrow">PENGATURAN AWAL</p>
          <h1>Hubungkan Supabase</h1>
          <p className="muted">Aplikasi belum menemukan konfigurasi Supabase. Ikuti langkah berikut:</p>
          <ol>
            <li>Salin file <code>.env.example</code> menjadi <code>.env</code>.</li>
            <li>Isi <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>.</li>
            <li>Jalankan ulang server dengan <code>npm run dev</code>.</li>
          </ol>
        </section>
      </main>
    )
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark">T</span>
          <span>task<span className="brand-light">manager</span></span>
        </a>
        <span className="connection"><span className="connection-dot" /> Supabase connected</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">WORKSPACE / PERSONAL</p>
          <h1>Kelola tugas,<br /><span>selesaikan lebih banyak.</span></h1>
          <p className="hero-copy">Catat pekerjaan, pantau progres, dan tetap fokus pada hal penting.</p>
        </div>
        <div className="hero-decoration" aria-hidden="true">✓</div>
      </section>

      <section className="stats-grid" aria-label="Ringkasan tugas">
        <article className="stat-card">
          <span className="stat-label">Total tugas</span>
          <strong>{tasks.length}</strong>
          <span className="stat-foot">Semua tugas tersimpan</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Selesai</span>
          <strong>{completedCount}</strong>
          <span className="stat-foot">Tugas telah dituntaskan</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Dalam proses / lainnya</span>
          <strong>{tasks.length - completedCount}</strong>
          <span className="stat-foot">Masih perlu diperhatikan</span>
        </article>
      </section>

      <section className="content-grid">
        <aside className="panel form-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">{editingId ? 'PERBARUI DATA' : 'BUAT BARU'}</p>
              <h2>{editingId ? 'Edit tugas' : 'Tambah tugas'}</h2>
            </div>
            <span className="heading-icon">{editingId ? '✎' : '+'}</span>
          </div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Judul tugas <span>*</span></label>
            <input id="title" name="title" value={form.title} onChange={updateField} placeholder="Contoh: Selesaikan laporan" maxLength={120} required />
            <label htmlFor="description">Deskripsi</label>
            <textarea id="description" name="description" value={form.description} onChange={updateField} placeholder="Tambahkan detail tugas..." rows="4" />
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={updateField}>
              <option>Belum dikerjakan</option>
              <option>Dalam proses</option>
              <option>Selesai</option>
            </select>
            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {notice && <div className="alert alert-success" role="status">{notice}</div>}
            <div className="form-actions">
              <button className="button button-primary" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Tambah tugas'}
              </button>
              {editingId && <button className="button button-ghost" type="button" onClick={resetForm}>Batal</button>}
            </div>
          </form>
          <p className="form-hint"><span>*</span> Wajib diisi</p>
        </aside>

        <section className="panel list-panel">
          <div className="list-heading">
            <div>
              <p className="eyebrow">DAFTAR PEKERJAAN</p>
              <h2>Semua tugas <span className="count-pill">{tasks.length}</span></h2>
            </div>
            <button className="refresh-button" type="button" onClick={loadTasks} aria-label="Muat ulang daftar" title="Muat ulang">↻</button>
          </div>
          <div className="search-wrap">
            <span aria-hidden="true">⌕</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari tugas..." aria-label="Cari tugas" />
            {search && <button type="button" onClick={() => setSearch('')} aria-label="Hapus pencarian">×</button>}
          </div>

          {loading ? (
            <div className="empty-state"><div className="spinner" /><p>Memuat data...</p></div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{search ? '⌕' : '✓'}</div>
              <strong>{search ? 'Tugas tidak ditemukan' : 'Belum ada tugas'}</strong>
              <p>{search ? 'Coba kata kunci lain.' : 'Tambahkan tugas pertama melalui formulir.'}</p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <article className="task-item" key={task.id}>
                  <div className={`task-indicator ${task.status === 'Selesai' ? 'is-done' : ''}`} />
                  <div className="task-main">
                    <h3>{task.title}</h3>
                    {task.description && <p>{task.description}</p>}
                    <div className="task-meta">
                      <span className={`status status-${task.status === 'Selesai' ? 'done' : task.status === 'Dalam proses' ? 'progress' : 'todo'}`}>{task.status}</span>
                      <time>{new Date(task.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</time>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button type="button" onClick={() => startEdit(task)} aria-label={`Edit ${task.title}`} title="Edit">✎</button>
                    <button type="button" className="delete-action" onClick={() => deleteTask(task)} aria-label={`Hapus ${task.title}`} title="Hapus">×</button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="list-footer">Menampilkan {filteredTasks.length} dari {tasks.length} tugas</div>
        </section>
      </section>
      <footer>Built with <strong>React</strong> & <strong>Supabase</strong> · Hosted on Vercel</footer>
    </main>
  )
}

export default App