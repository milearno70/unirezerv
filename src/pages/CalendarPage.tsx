import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { addDays, addMonths, addWeeks, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, parseISO, startOfMonth, startOfWeek } from 'date-fns'
import { az, enUS, ru } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import AsyncState from '../components/AsyncState'
import { listCalendar } from '../api/calendar'
import { listRooms } from '../api/rooms'
import type { Reservation } from '../types/reservation'

type Mode='day'|'week'|'month'
const locales={az,en:enUS,ru}
function iso(date:Date){return format(date,'yyyy-MM-dd')}
function timeOf(row:Reservation){return row.time}
function EventCard({item}:{item:Reservation}) {
  const style=item.status==='Approved'?'border-primary bg-blue-tint/60 dark:bg-primary/15':'border-accent-cyan bg-cyan-tint/60 dark:bg-accent-cyan/10'
  return <article className={`rounded border-l-4 ${style} p-sm text-left`}>
    <p className="font-label text-label-sm text-navy dark:text-on-navy">{item.room}</p>
    <p className="mt-xs text-xs text-secondary-text dark:text-navy-muted">{timeOf(item)} · {item.applicant}</p>
    <p className="mt-xs text-sm text-navy dark:text-on-navy">{item.purpose}</p>
  </article>
}
export default function CalendarPage(){
  const {t,i18n}=useTranslation()
  const [mode,setMode]=useState<Mode>('week')
  const [selectedDate,setSelectedDate]=useState(()=>iso(new Date()))
  const [hallId,setHallId]=useState('')
  const selected=parseISO(selectedDate)
  const locale=locales[(i18n.resolvedLanguage?.split('-')[0]??'az') as keyof typeof locales]??az
  const range=useMemo(()=>{
    if(mode==='day')return {start:selected,end:selected}
    if(mode==='week')return {start:startOfWeek(selected,{weekStartsOn:1}),end:endOfWeek(selected,{weekStartsOn:1})}
    return {start:startOfWeek(startOfMonth(selected),{weekStartsOn:1}),end:endOfWeek(endOfMonth(selected),{weekStartsOn:1})}
  },[mode,selectedDate])
  const from=iso(range.start),to=iso(range.end)
  const roomsQuery=useQuery({queryKey:['rooms'],queryFn:listRooms})
  const calendarQuery=useQuery({queryKey:['calendar',from,to,hallId],queryFn:()=>listCalendar(from,to,hallId||undefined)})
  if(roomsQuery.isPending||calendarQuery.isPending)return <AsyncState loading/>
  if(roomsQuery.isError||calendarQuery.isError)return <AsyncState loading={false} error={roomsQuery.error??calendarQuery.error}/>
  const rooms=roomsQuery.data??[]
  const events=(calendarQuery.data??[]).filter(item=>item.status==='Approved'||item.status==='Pending')
  const days=eachDayOfInterval({start:range.start,end:range.end})
  const move=(direction:number)=>setSelectedDate(iso(mode==='day'?addDays(selected,direction):mode==='week'?addWeeks(selected,direction):addMonths(selected,direction)))
  const label=mode==='day'?format(selected,'d MMMM yyyy',{locale}):mode==='week'?format(range.start,'d MMM',{locale})+' – '+format(range.end,'d MMM yyyy',{locale}):format(selected,'MMMM yyyy',{locale})
  return <>
    <div className="flex flex-col gap-md">
      <div><h1 className="font-headline text-headline-md text-navy dark:text-on-navy">Təqvim</h1><p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">Universitet üzrə real rezervasiya məlumatları. Giriş icazəsinə uyğun tədbirlər göstərilir.</p></div>
      <div className="flex flex-wrap items-center gap-sm">
        {(['day','week','month'] as Mode[]).map(value=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>setMode(value)} className={`min-h-10 rounded px-md border text-label-lg ${mode===value?'bg-primary text-on-primary border-primary':'border-border-subtle dark:border-border-dark text-navy dark:text-on-navy'}`}>{value==='day'?'Günlük':value==='week'?'Həftəlik':'Aylıq'}</button>)}
        <label className="ml-auto flex items-center gap-sm text-sm text-secondary-text"><span>Zal</span><select value={hallId} onChange={e=>setHallId(e.target.value)} className="h-10 rounded border border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated px-sm text-navy dark:text-on-navy"><option value="">Bütün zallar</option>{rooms.map(room=><option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      </div>
      <div className="flex items-center justify-between gap-md rounded border border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated p-md">
        <button type="button" onClick={()=>move(-1)} aria-label="Əvvəlki dövr" className="min-w-10 min-h-10 rounded border border-border-subtle dark:border-border-dark">‹</button>
        <div className="text-center"><p className="font-label text-label-lg text-navy dark:text-on-navy">{label}</p><button type="button" onClick={()=>setSelectedDate(iso(new Date()))} className="mt-xs text-xs text-primary dark:text-accent-cyan hover:underline">Bu günə qayıt</button></div>
        <button type="button" onClick={()=>move(1)} aria-label="Növbəti dövr" className="min-w-10 min-h-10 rounded border border-border-subtle dark:border-border-dark">›</button>
      </div>
    </div>
    {mode==='month'?<section className="grid grid-cols-7 gap-px overflow-hidden rounded border border-border-subtle dark:border-border-dark bg-border-subtle dark:bg-border-dark">
      {['B.e','Ç.a','Ç','C.a','C','Ş','B'].map(day=><div key={day} className="bg-surface-light dark:bg-navy p-sm text-center text-xs font-semibold text-secondary-text">{day}</div>)}
      {days.map(day=>{const date=iso(day);const items=events.filter(item=>item.date===date);return <div key={date} className={`min-h-28 bg-surface dark:bg-navy-elevated p-xs ${isSameMonth(day,selected)?'':'opacity-50'}`}><button type="button" onClick={()=>{setSelectedDate(date);setMode('day')}} className="text-xs font-semibold text-navy dark:text-on-navy hover:text-primary">{format(day,'d')}</button><div className="mt-xs flex flex-col gap-xs">{items.slice(0,3).map(item=><div key={item.id} className="truncate rounded bg-blue-tint dark:bg-primary/20 px-xs py-1 text-[10px] text-navy dark:text-on-navy">{item.time.split(' – ')[0]} {item.room}</div>)}{items.length>3&&<span className="text-[10px] text-secondary-text">+{items.length-3} daha</span>}</div></div>})}
    </section>:mode==='week'?<section className="flex flex-col gap-md">{days.map(day=>{const date=iso(day);const items=events.filter(item=>item.date===date);return <article key={date} className="rounded border border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated p-md"><div className="mb-sm flex items-center justify-between"><h2 className="font-label text-label-lg text-navy dark:text-on-navy">{format(day,'EEEE, d MMMM',{locale})}</h2><span className="text-xs text-secondary-text">{items.length} tədbir</span></div>{items.length?<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-sm">{items.map(item=><EventCard key={item.id} item={item}/>)}</div>:<p className="text-sm text-secondary-text">Bu gün üçün tədbir yoxdur.</p>}</article>})}</section>:<section className="rounded border border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated p-lg"><h2 className="font-label text-label-lg text-navy dark:text-on-navy mb-md">{format(selected,'EEEE, d MMMM yyyy',{locale})}</h2>{events.length?<div className="flex flex-col gap-sm">{events.map(item=><EventCard key={item.id} item={item}/>)}</div>:<p className="text-sm text-secondary-text">Bu tarix üçün tədbir yoxdur.</p>}</section>}
    <div className="flex flex-wrap gap-md text-xs text-secondary-text"><span>● Təsdiqlənib</span><span>● Təsdiq gözləyir</span><span>{events.length} görünən rezervasiya</span></div>
  </>
}
