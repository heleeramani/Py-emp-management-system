import { useEffect, useState } from 'react'
import { Plus, Users } from 'lucide-react'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { Textarea } from '../components/Textarea'
import { Modal } from '../components/Modal'
import { useAuth } from '../context/AuthContext'
import { listDepartments, createDepartment, getDepartmentEmployees } from '../api/departments'
import { getErrorMessage } from '../api/client'

export function DepartmentsPage() {
  const { isAdmin } = useAuth()
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [members, setMembers] = useState([])
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })

  const load = async () => {
    const deps = await listDepartments()
    setDepartments(deps)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      await createDepartment({ name: form.name, description: form.description || undefined })
      setModalOpen(false)
      setForm({ name: '', description: '' })
      await load()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const openDetail = async (dept) => {
    setSelected(dept)
    const emps = await getDepartmentEmployees(dept.id)
    setMembers(emps)
    setDetailOpen(true)
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Departments</h1>
          <p className="mt-1 text-slate-500">{departments.length} departments</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={18} />
            Add Department
          </Button>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((dept) => (
          <button
            key={dept.id}
            onClick={() => openDetail(dept)}
            className="group rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all duration-300 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-100/50"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25 transition-transform group-hover:scale-105">
              <Users size={22} />
            </div>
            <h3 className="font-bold text-slate-900">{dept.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-slate-500">
              {dept.description || 'No description'}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Created {new Date(dept.created_at).toLocaleDateString()}
            </p>
          </button>
        ))}
      </div>

      {departments.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-sm text-slate-400">
          No departments yet
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Department">
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{formError}</div>
          )}
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Create</Button>
          </div>
        </form>
      </Modal>

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.name || 'Department'} size="lg">
        {selected && (
          <div className="space-y-5">
            {selected.description && (
              <p className="text-sm text-slate-600">{selected.description}</p>
            )}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-slate-900">
                Team Members ({members.length})
              </h3>
              {members.length === 0 ? (
                <p className="text-sm text-slate-400">No employees in this department</p>
              ) : (
                <div className="space-y-2">
                  {members.map((m) => (
                    <div key={m.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                        {m.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{m.name}</p>
                        <p className="text-xs text-slate-500">{m.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
