import { useEffect, useState } from 'react'
import { Plus, Trash2, UserCog } from 'lucide-react'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { Textarea } from '../components/Textarea'
import { Select } from '../components/Select'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/Badge'
import { listTasks, createTask, deleteTask, reassignTask, updateTask } from '../api/tasks'
import { listEmployees } from '../api/employees'
import { getErrorMessage } from '../api/client'

export function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [reassignOpen, setReassignOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createForm, setCreateForm] = useState({ title: '', description: '', assigned_to_id: '' })
  const [editForm, setEditForm] = useState({ title: '', description: '' })
  const [reassignId, setReassignId] = useState('')

  const load = async () => {
    const [t, e] = await Promise.all([listTasks(), listEmployees()])
    setTasks(t)
    setEmployees(e.filter((emp) => emp.role === 'employee'))
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      await createTask({
        title: createForm.title,
        description: createForm.description || undefined,
        assigned_to_id: Number(createForm.assigned_to_id),
      })
      setCreateOpen(false)
      setCreateForm({ title: '', description: '', assigned_to_id: '' })
      await load()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    if (!selected) return
    setFormError('')
    setSubmitting(true)
    try {
      await updateTask(selected.id, {
        title: editForm.title || undefined,
        description: editForm.description || undefined,
      })
      setEditOpen(false)
      await load()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleReassign = async (e) => {
    e.preventDefault()
    if (!selected) return
    setFormError('')
    setSubmitting(true)
    try {
      await reassignTask(selected.id, Number(reassignId))
      setReassignOpen(false)
      await load()
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (task) => {
    if (!confirm(`Delete task "${task.title}"?`)) return
    try {
      await deleteTask(task.id)
      await load()
    } catch (err) {
      alert(getErrorMessage(err))
    }
  }

  const openEdit = (task) => {
    setSelected(task)
    setEditForm({ title: task.title, description: task.description || '' })
    setFormError('')
    setEditOpen(true)
  }

  const openReassign = (task) => {
    setSelected(task)
    setReassignId(String(task.assignee.id))
    setFormError('')
    setReassignOpen(true)
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    )
  }

  const employeeOptions = employees.map((e) => ({ value: e.id, label: e.name }))

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="mt-1 text-slate-500">{tasks.length} total tasks</p>
        </div>
        <Button onClick={() => { setFormError(''); setCreateOpen(true) }}>
          <Plus size={18} />
          Create Task
        </Button>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-slate-900">{task.title}</h3>
                  <StatusBadge status={task.status} />
                </div>
                {task.description && (
                  <p className="mt-2 text-sm text-slate-600">{task.description}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
                  <span>Assigned to <strong className="text-slate-600">{task.assignee.name}</strong></span>
                  <span>Created {new Date(task.created_at).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => openEdit(task)}>Edit</Button>
                <Button variant="secondary" size="sm" onClick={() => openReassign(task)}>
                  <UserCog size={16} />
                  Reassign
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(task)} className="text-red-500 hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          </div>
        ))}
        {tasks.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-sm text-slate-400">
            No tasks yet. Create your first task!
          </div>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Task">
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{formError}</div>}
          <Input label="Title" value={createForm.title} onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })} required />
          <Textarea label="Description" value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} />
          <Select
            label="Assign to"
            value={createForm.assigned_to_id}
            onChange={(e) => setCreateForm({ ...createForm, assigned_to_id: e.target.value })}
            options={[{ value: '', label: 'Select employee...' }, ...employeeOptions]}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Create</Button>
          </div>
        </form>
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Task">
        <form onSubmit={handleEdit} className="space-y-4">
          {formError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{formError}</div>}
          <Input label="Title" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required />
          <Textarea label="Description" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Save</Button>
          </div>
        </form>
      </Modal>

      <Modal open={reassignOpen} onClose={() => setReassignOpen(false)} title="Reassign Task">
        <form onSubmit={handleReassign} className="space-y-4">
          {formError && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{formError}</div>}
          <Select
            label="New assignee"
            value={reassignId}
            onChange={(e) => setReassignId(e.target.value)}
            options={employeeOptions}
            required
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setReassignOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Reassign</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
