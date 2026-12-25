import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { requestApi } from '../api/client'
import { useAuth } from '../auth/useAuth'
import AdminPageHeader from '../components/admin/AdminPageHeader'
import AsyncState from '../components/AsyncState'

type TaskItem = {
  id: string; bookingId: string; title: string; taskType: string; assigneeId: string | null
  status: 'Open' | 'InProgress' | 'Blocked' | 'Completed' | 'Cancelled'; notes?: string | null
  dueAt?: string | null; completedAt?: string | null
  booking?: { eventName: string; hall: string; date: string; start: string; end: string; needsSound: boolean; needsMedia: boolean } | null
}
const statusOptions: TaskItem['status'][] = ['Open','InProgress','Blocked','Completed','Cancelled']
const statusLabels: Record<TaskItem['status'], string> = { Open: 'Açıq', InProgress: 'İcradadır', Blocked: 'Bloklanıb', Completed: 'Tamamlanıb', Cancelled: 'Ləğv edilib' }

export default function TaskBoard() {
  const { user } = useAuth()
  const client = useQueryClient()
  const [filter, setFilter] = useState('all')
  const query = useQuery({ queryKey: ['tasks'], queryFn: () => requestApi<TaskItem[]>('/api/tasks') })
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskItem['status'] }) =>
      requestApi<TaskItem>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['tasks'] }),
  })
  if (query.isPending) return <AsyncState loading />
  if (query.isError) return <AsyncState loading={false} error={query.error} />
  const tasks = query.data ?? []
  const visible = tasks.filter((task) => filter === 'all' || task.status === filter)
  return <>
    <AdminPageHeader titleKey="navTasks" subtitleKey="tasksSubtitle" />
    <div className="flex flex-wrap gap-sm">
      {['all', ...statusOptions].map((status) => <button key={status} type="button" onClick={() => setFilter(status)} className={`min-h-[40px] rounded px-md border text-label-lg ${filter === status ? 'bg-primary text-on-primary border-primary' : 'border-border-subtle dark:border-border-dark text-navy dark:text-on-navy'}`}>{status === 'all' ? 'Bütün tapşırıqlar' : statusLabels[status as TaskItem['status']]}</button>)}
    </div>
    <section className="grid grid-cols-1 xl:grid-cols-2 gap-md">
      {visible.map((task) => <article key={task.id} className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
        <div className="flex items-start justify-between gap-md">
          <div><p className="font-mono text-mono-sm text-primary dark:text-accent-cyan">{task.taskType}</p><h2 className="font-title text-title-lg text-navy dark:text-on-navy mt-xs">{task.title}</h2></div>
          <span className="text-body-sm text-secondary-text dark:text-navy-muted">{statusLabels[task.status]}</span>
        </div>
        {task.booking && <div className="rounded bg-surface-light dark:bg-navy p-md text-body-sm text-navy dark:text-on-navy">
          <p className="font-label">{task.booking.eventName}</p><p className="mt-xs">{task.booking.hall} · {task.booking.date} · {task.booking.start}–{task.booking.end}</p>
          <p className="mt-xs text-secondary-text dark:text-navy-muted">Səs: {task.booking.needsSound ? 'Bəli' : 'Xeyr'} · Media: {task.booking.needsMedia ? 'Bəli' : 'Xeyr'}</p>
        </div>}
        {task.notes && <p className="text-body-sm text-secondary-text dark:text-navy-muted">{task.notes}</p>}
        <label className="flex flex-col gap-xs"><span className="text-label-sm text-secondary-text dark:text-navy-muted">Tapşırığın vəziyyəti</span>
          <select value={task.status} disabled={update.isPending} onChange={(event) => update.mutate({ id: task.id, status: event.target.value as TaskItem['status'] })} className="h-11 rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy px-md text-body-sm text-navy dark:text-on-navy">
            {statusOptions.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
          </select>
        </label>
      </article>)}
    </section>
    {visible.length === 0 && <p className="rounded border border-border-subtle dark:border-border-dark p-lg text-body-sm text-secondary-text dark:text-navy-muted">Bu filtr üzrə tapşırıq yoxdur. Təsdiqlənmiş tədbir və təyin olunmuş cavabdehlər olduqda tapşırıqlar burada görünəcək.</p>}
    {update.isError && <p role="alert" className="text-body-sm text-primary">Tapşırığın vəziyyətini yeniləmək mümkün olmadı.</p>}
  </>
}
