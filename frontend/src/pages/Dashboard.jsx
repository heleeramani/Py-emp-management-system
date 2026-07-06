import { useEffect, useState } from 'react'
import { Users, Building2, ListTodo, CheckCircle2 } from 'lucide-react'
import { StatsCard } from '../components/StatsCard'
import { StatusBadge } from '../components/Badge'
import { useAuth } from '../context/AuthContext'
import { listEmployees } from '../api/employees'
import { listDepartments } from '../api/departments'
import { listTasks, listMyTasks } from '../api/tasks'

export function DashboardPage() {
  const { user, isAdmin } = useAuth()
  const [stats, setStats] = useState({ employees: 0, departments: 0, tasks: 0, completed: 0 })
  const [recentTasks, setRecentTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        if (isAdmin) {
          const [employees, departments, tasks] = await Promise.all([
            listEmployees(),
            listDepartments(),
            listTasks(),
          ])
          setStats({
            employees: employees.length,
            departments: departments.length,
            tasks: tasks.length,
            completed: tasks.filter((t) => t.status === 'completed').length,
          })
          setRecentTasks(tasks.slice(0, 5))
        } else {
          const [departments, tasks] = await Promise.all([listDepartments(), listMyTasks()])
          setStats({
            employees: 0,
            departments: departments.length,
            tasks: tasks.length,
            completed: tasks.filter((t) => t.status === 'completed').length,
          })
          setRecentTasks(tasks.slice(0, 5))
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isAdmin])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Good {getGreeting()}, {user?.name?.split(' ')[0]}
        </h1>
        <p className="mt-1 text-slate-500">
          {isAdmin ? "Here's an overview of your organization" : "Here's your task overview"}
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {isAdmin && (
          <StatsCard title="Total Employees" value={stats.employees} icon={Users} color="indigo" />
        )}
        <StatsCard title="Departments" value={stats.departments} icon={Building2} color="emerald" />
        <StatsCard
          title={isAdmin ? 'Total Tasks' : 'My Tasks'}
          value={stats.tasks}
          icon={ListTodo}
          color="amber"
        />
        <StatsCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          color="rose"
          subtitle={stats.tasks > 0 ? `${Math.round((stats.completed / stats.tasks) * 100)}% done` : undefined}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="font-bold text-slate-900">
            {isAdmin ? 'Recent Tasks' : 'Your Recent Tasks'}
          </h2>
        </div>
        {recentTasks.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">No tasks yet</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-medium text-slate-900">{task.title}</p>
                  <p className="text-sm text-slate-500">
                    {isAdmin ? `Assigned to ${task.assignee.name}` : task.description || 'No description'}
                  </p>
                </div>
                <StatusBadge status={task.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}
