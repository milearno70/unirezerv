import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { requestApi } from '../api/client'
import { useAuth } from '../auth/useAuth'
import AdminPageHeader from '../components/admin/AdminPageHeader'
import AsyncState from '../components/AsyncState'

type TaskStatus = 'Open' | 'InProgress' | 'Blocked' | 'Completed' | 'Cancelled'
type TaskItem = { id:string; bookingId:string; title:string; taskType:string; assigneeId:string|null; status:TaskStatus; notes?:string|null; dueAt?:string|null; booking?:{eventName:string;hall:string;date:string;start:string;end:string;needsSound:boolean;needsMedia:boolean}|null }
type BookingOption = { id:string; eventName:string; room:string; date:string; status:string }
type Assignee = { id:string; name:string; role:string }
const statuses:TaskStatus[]=['Open','InProgress','Blocked','Completed','Cancelled']
const labels:Record<TaskStatus,string>={Open:'Açıq',InProgress:'İcradadır',Blocked:'Bloklanıb',Completed:'Tamamlanıb',Cancelled:'Ləğv edilib'}
export default function TaskBoard() {
  const { user } = useAuth()
  const client = useQueryClient()
  const [filter,setFilter]=useState('all')
  const [draft,setDraft]=useState({bookingId:'',title:'',taskType:'COORDINATION',assigneeId:'',dueAt:''})
  const canManage = user?.systemRole === 'system_admin' || user?.systemRole === 'event_coordinator' || user?.systemRole === 'general_supervisor'
  const query=useQuery({queryKey:['tasks'],queryFn:()=>requestApi<TaskItem[]>('/api/tasks')})
  const bookingsQuery=useQuery({queryKey:['task-bookings'],queryFn:()=>requestApi<BookingOption[]>('/api/reservations'),enabled:!!canManage})
  const assigneesQuery=useQuery({queryKey:['task-assignees'],queryFn:()=>requestApi<Assignee[]>('/api/operations/assignees'),enabled:!!canManage})
  const update=useMutation({mutationFn:({id,status}:{id:string;status:TaskStatus})=>requestApi<TaskItem>(`/api/tasks/${id}`,{method:'PATCH',body:JSON.stringify({status})}),onSuccess:()=>client.invalidateQueries({queryKey:['tasks']})})
  const create=useMutation({mutationFn:()=>requestApi<TaskItem>('/api/tasks',{method:'POST',body:JSON.stringify({...draft,assigneeId:draft.assigneeId||null,dueAt:draft.dueAt||null,notes:null})}),onSuccess:()=>{setDraft({bookingId:'',title:'',taskType:'COORDINATION',assigneeId:'',dueAt:''});void client.invalidateQueries({queryKey:['tasks']})}})
  if(query.isPending)return <AsyncState loading/>
  if(query.isError)return <AsyncState loading={false} error={query.error}/>
  const tasks=query.data??[]
  const visible=tasks.filter(task=>filter==='all'||task.status===filter)
  return <>
    <AdminPageHeader titleKey="navTasks" subtitleKey="tasksSubtitle"/>
    {canManage&&<section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
      <h2 className="font-title text-title-lg text-navy dark:text-on-navy">Yeni tapşırıq təyin et</h2>
      {bookingsQuery.isError||assigneesQuery.isError?<p className="text-sm text-primary">Tədbir və cavabdeh siyahısı yüklənmədi.</p>:<form onSubmit={e=>{e.preventDefault();create.mutate()}} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
        <select required value={draft.bookingId} onChange={e=>setDraft({...draft,bookingId:e.target.value})} className="h-11 rounded border bg-surface-light dark:bg-navy px-md"><option value="">Təsdiqlənmiş tədbir seçin</option>{(bookingsQuery.data??[]).filter(b=>b.status==='Approved').map(b=><option key={b.id} value={b.id}>{b.eventName} · {b.room} · {b.date}</option>)}</select>
        <input required value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} placeholder="Tapşırığın adı" className="h-11 rounded border bg-surface-light dark:bg-navy px-md"/>
        <select value={draft.taskType} onChange={e=>setDraft({...draft,taskType:e.target.value})} className="h-11 rounded border bg-surface-light dark:bg-navy px-md"><option value="COORDINATION">Koordinasiya</option><option value="SOUND">Səs sistemi</option><option value="MEDIA">Media / fotoqraf</option><option value="ROOM_PREP">Zalın hazırlanması</option><option value="GENERAL_CHECK">Ümumi nəzarət</option><option value="FACILITIES">Təsərrüfat / texniki xidmət</option></select>
        <select value={draft.assigneeId} onChange={e=>setDraft({...draft,assigneeId:e.target.value})} className="h-11 rounded border bg-surface-light dark:bg-navy px-md"><option value="">Cavabdeh seçin</option>{(assigneesQuery.data??[]).map(a=><option key={a.id} value={a.id}>{a.name} · {a.role}</option>)}</select>
        <input type="datetime-local" value={draft.dueAt} onChange={e=>setDraft({...draft,dueAt:e.target.value})} className="h-11 rounded border bg-surface-light dark:bg-navy px-md"/>
        <button type="submit" disabled={create.isPending||!draft.bookingId||!draft.title.trim()} className="h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Tapşırığı yarat</button>
      </form>}
      {create.isError&&<p role="alert" className="text-sm text-primary">Tapşırıq yaradıla bilmədi.</p>}
    </section>}
    <div className="flex flex-wrap gap-sm">{['all',...statuses].map(status=><button key={status} type="button" onClick={()=>setFilter(status)} className={`min-h-[40px] rounded px-md border text-label-lg ${filter===status?'bg-primary text-on-primary border-primary':'border-border-subtle dark:border-border-dark text-navy dark:text-on-navy'}`}>{status==='all'?'Bütün tapşırıqlar':labels[status as TaskStatus]}</button>)}</div>
    <section className="grid grid-cols-1 xl:grid-cols-2 gap-md">{visible.map(task=><article key={task.id} className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
      <div className="flex items-start justify-between gap-md"><div><p className="font-mono text-mono-sm text-primary dark:text-accent-cyan">{task.taskType}</p><h2 className="font-title text-title-lg text-navy dark:text-on-navy mt-xs">{task.title}</h2></div><span className="text-body-sm text-secondary-text dark:text-navy-muted">{labels[task.status]}</span></div>
      {task.booking&&<div className="rounded bg-surface-light dark:bg-navy p-md text-body-sm text-navy dark:text-on-navy"><p className="font-label">{task.booking.eventName}</p><p className="mt-xs">{task.booking.hall} · {task.booking.date} · {task.booking.start}–{task.booking.end}</p><p className="mt-xs text-secondary-text dark:text-navy-muted">Səs: {task.booking.needsSound?'Bəli':'Xeyr'} · Media: {task.booking.needsMedia?'Bəli':'Xeyr'}</p></div>}
      {task.notes&&<p className="text-body-sm text-secondary-text dark:text-navy-muted">{task.notes}</p>}
      <label className="flex flex-col gap-xs"><span className="text-label-sm text-secondary-text dark:text-navy-muted">Tapşırığın vəziyyəti</span><select value={task.status} disabled={update.isPending} onChange={e=>update.mutate({id:task.id,status:e.target.value as TaskStatus})} className="h-11 rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy px-md text-body-sm text-navy dark:text-on-navy">{statuses.map(s=><option key={s} value={s}>{labels[s]}</option>)}</select></label>
    </article>)}</section>
    {visible.length===0&&<p className="rounded border border-border-subtle dark:border-border-dark p-lg text-body-sm text-secondary-text dark:text-navy-muted">Bu filtr üzrə tapşırıq yoxdur. Təsdiqlənmiş tədbir və təyin olunmuş cavabdehlər olduqda tapşırıqlar burada görünəcək.</p>}
    {update.isError&&<p role="alert" className="text-body-sm text-primary">Tapşırığın vəziyyətini yeniləmək mümkün olmadı.</p>}
  </>
}
