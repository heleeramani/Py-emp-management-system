import { useEffect, useState } from 'react'
import { CheckCircle2, Circle } from 'lucide-react'
import { Button } from '../components/Button'
import { StatusBadge } from '../components/Badge'
import { listMyTasks, updateTaskStatus } from '../api/tasks'
import { getErrorMessage } from '../api/client'

export function MyTasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)

  const load = async () => {
    const t = await listMyTasks()
    setTasks(t)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const toggleStatus = async (task) => {
    setUpdating(task.id)
    try {
      const newStatus = task.status === 'pending' ? 'completed' : 'pending'
      await updateTaskStatus(task.id, newStatus)
      await load()
    } catch (err) {
      alert(getErrorMessage(err))
    } finally {
      setUpdating(null)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    )
  }

  const pending = tasks.filter((t) => t.status === 'pending')
  const completed = tasks.filter((t) => t.status === 'completed')

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
        <p className="mt-1 text-slate-500">
          {pending.length} pending · {completed.length} completed
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center">
          <Circle className="mx-auto text-slate-300" size={48} />
          <p className="mt-4 text-sm text-slate-400">No tasks assigned to you yet</p>
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
                To Do ({pending.length})
              </h2>
              <div className="space-y-3">
                {pending.map((task) => (
                  <TaskCard key={task.id} task={task} updating={updating} onToggle={toggleStatus} />
                ))}
              </div>
            </section>
          )}

          {completed.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
                Completed ({completed.length})
              </h2>
              <div className="space-y-3">
                {completed.map((task) => (
                  <TaskCard key={task.id} task={task} updating={updating} onToggle={toggleStatus} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function TaskCard({ task, updating, onToggle }) {
  const isCompleted = task.status === 'completed'

  return (
    <div
      className={`flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-sm transition-all ${
        isCompleted ? 'border-slate-100 opacity-75' : 'border-slate-200 hover:shadow-md'
      }`}
    >
      <button
        onClick={() => onToggle(task)}
        disabled={updating === task.id}
        className={`mt-0.5 flex-shrink-0 transition-colors ${
          isCompleted ? 'text-emerald-500' : 'text-slate-300 hover:text-indigo-500'
        }`}
      >
        {isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
      </button>
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <h3 className={`font-semibold ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
            {task.title}
          </h3>
          <StatusBadge status={task.status} />
        </div>
        {task.description && (
          <p className={`mt-1 text-sm ${isCompleted ? 'text-slate-400' : 'text-slate-600'}`}>
            {task.description}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-400">
          Assigned {new Date(task.created_at).toLocaleDateString()}
        </p>
      </div>
      <Button
        variant={isCompleted ? 'secondary' : 'primary'}
        size="sm"
        loading={updating === task.id}
        onClick={() => onToggle(task)}
      >
        {isCompleted ? 'Reopen' : 'Complete'}
      </Button>
    </div>
  )
}
