import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { isMockApi, requestApi } from '../../api/client'
import { useTranslation } from 'react-i18next'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import AsyncState from '../../components/AsyncState'
import { queryKeys } from '../../api/queryKeys'
import { listRooms } from '../../api/rooms'

type OrgUnit = { id: string; name: string; type: string; parentName: string | null; isActive: boolean }
type AuditRow = { id:string; actorName:string; action:string; entity:string; entityId:string; createdAt:string; details?:string|null }

const NOTIFICATION_RULES = [
  { icon: 'mark_email_unread', title: 'adminNotifyNewTitle', description: 'adminNotifyNewDescription' },
  { icon: 'rule', title: 'adminNotifyDecisionTitle', description: 'adminNotifyDecisionDescription' },
  { icon: 'warning', title: 'adminNotifyConflictTitle', description: 'adminNotifyConflictDescription' },
]

export default function AdminSettings() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [newUnit,setNewUnit] = useState({name:'',type:'DEPARTMENT',parentName:''})
  const [unitDrafts,setUnitDrafts] = useState<Record<string,Partial<OrgUnit>>>({})
  const roomsQuery = useQuery({ queryKey: queryKeys.rooms, queryFn: listRooms })
  const unitsQuery = useQuery({queryKey:['org-units'],queryFn:()=>isMockApi?Promise.resolve([] as OrgUnit[]):requestApi<OrgUnit[]>('/api/admin/org-units')})
  const auditQuery = useQuery({queryKey:['admin-audit'],queryFn:()=>isMockApi?Promise.resolve([] as AuditRow[]):requestApi<AuditRow[]>('/api/audit')})
  const createUnit = useMutation({mutationFn:()=>requestApi<OrgUnit>('/api/admin/org-units',{method:'POST',body:JSON.stringify({...newUnit,parentName:newUnit.parentName||null,isActive:true})}),onSuccess:()=>{setNewUnit({name:'',type:'DEPARTMENT',parentName:''});void client.invalidateQueries({queryKey:['org-units']})}})
  const updateUnit = useMutation({mutationFn:(unit:OrgUnit)=>requestApi<OrgUnit>(`/api/admin/org-units/${unit.id}`,{method:'PUT',body:JSON.stringify(unit)}),onSuccess:()=>{setUnitDrafts({});void client.invalidateQueries({queryKey:['org-units']})}})
  if (roomsQuery.isPending || unitsQuery.isPending || auditQuery.isPending) return <AsyncState loading />
  if (roomsQuery.isError || unitsQuery.isError || auditQuery.isError) return <AsyncState loading={false} error={roomsQuery.error ?? unitsQuery.error} />
  const rooms = roomsQuery.data
  const units = unitsQuery.data ?? []
  const auditRows = auditQuery.data ?? []

  return (
    <>
      <AdminPageHeader titleKey="adminSettingsHeading" subtitleKey="adminSettingsSubtitle" />

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
        <div><h2 className="font-title text-title-lg text-navy dark:text-on-navy">Struktur bölmələrinin idarə edilməsi</h2><p className="mt-xs text-sm text-secondary-text">Tabelik və bölmə adları administrator tərəfindən yenilənə bilər. İlkin siyahı PDF-dəki təklifə əsaslanır.</p></div>
        <form onSubmit={e=>{e.preventDefault();createUnit.mutate()}} className="grid grid-cols-1 md:grid-cols-3 gap-md">
          <input required value={newUnit.name} onChange={e=>setNewUnit({...newUnit,name:e.target.value})} placeholder="Bölmənin adı" className="h-11 rounded border bg-surface-light dark:bg-navy px-md" />
          <select value={newUnit.type} onChange={e=>setNewUnit({...newUnit,type:e.target.value})} className="h-11 rounded border bg-surface-light dark:bg-navy px-md"><option value="RECTORATE">Rektorluq</option><option value="VICE_RECTORATE">Prorektorluq</option><option value="FACULTY">Fakültə</option><option value="DEPARTMENT">Şöbə / kafedra</option><option value="STUDENT_ORG">Tələbə təşkilatı</option><option value="CLUB">Klub</option></select>
          <select value={newUnit.parentName} onChange={e=>setNewUnit({...newUnit,parentName:e.target.value})} className="h-11 rounded border bg-surface-light dark:bg-navy px-md"><option value="">Üst bölmə yoxdur</option>{units.map(unit=><option key={unit.id} value={unit.name}>{unit.name}</option>)}</select>
          <button type="submit" disabled={isMockApi||createUnit.isPending} className="h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Bölmə əlavə et</button>
        </form>
        <div className="divide-y divide-border-subtle dark:divide-border-dark">{units.map(unit=>{const value={...unit,...unitDrafts[unit.id]};return <div key={unit.id} className="py-md grid grid-cols-1 md:grid-cols-[1fr_180px_1fr_auto_auto] gap-sm items-center">
          <input value={value.name} disabled={isMockApi} onChange={e=>setUnitDrafts({...unitDrafts,[unit.id]:{...unitDrafts[unit.id],name:e.target.value}})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm" />
          <select value={value.type} disabled={isMockApi} onChange={e=>setUnitDrafts({...unitDrafts,[unit.id]:{...unitDrafts[unit.id],type:e.target.value}})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"><option value="RECTORATE">Rektorluq</option><option value="VICE_RECTORATE">Prorektorluq</option><option value="FACULTY">Fakültə</option><option value="DEPARTMENT">Şöbə / kafedra</option><option value="STUDENT_ORG">Tələbə təşkilatı</option><option value="CLUB">Klub</option></select>
          <select value={value.parentName??''} disabled={isMockApi} onChange={e=>setUnitDrafts({...unitDrafts,[unit.id]:{...unitDrafts[unit.id],parentName:e.target.value||null}})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"><option value="">Üst bölmə yoxdur</option>{units.filter(u=>u.id!==unit.id).map(u=><option key={u.id} value={u.name}>{u.name}</option>)}</select>
          <label className="inline-flex items-center gap-xs text-sm"><input type="checkbox" checked={value.isActive} disabled={isMockApi} onChange={e=>setUnitDrafts({...unitDrafts,[unit.id]:{...unitDrafts[unit.id],isActive:e.target.checked}})} />Aktiv</label>
          <button type="button" disabled={isMockApi||!unitDrafts[unit.id]||updateUnit.isPending} onClick={()=>updateUnit.mutate(value)} className="h-10 rounded bg-primary text-on-primary px-md disabled:opacity-40">Saxla</button>
        </div>})}</div>
        {(createUnit.isError||updateUnit.isError)&&<p role="alert" className="text-sm text-primary">Struktur dəyişikliyi saxlanılmadı.</p>}
      </section>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
        <div className="p-lg border-b border-border-subtle dark:border-border-dark">
          <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('adminSettingsRoomsTitle')}</h2>
          <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">{t('adminSettingsHoursTitle')}</p>
        </div>
        <div className="divide-y divide-border-light dark:divide-border-dark">
          {rooms.map((room) => (
            <div key={room.id} className="p-lg flex flex-col sm:flex-row sm:items-center justify-between gap-md">
              <div>
                <h3 className="font-label text-label-lg text-navy dark:text-on-navy">{room.name}</h3>
                <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">{t(room.locationKey)}</p>
              </div>
              <div className="sm:text-right">
                <p className="font-mono text-mono-sm text-navy dark:text-on-navy">{t('adminSettingsHoursRange')}</p>
                <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">
                  {t('scheduleCapacity', { count: room.capacity })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
        <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('adminSettingsNotificationTitle')}</h2>
        <ul className="divide-y divide-border-light dark:divide-border-dark">
          {NOTIFICATION_RULES.map((rule) => (
            <li key={rule.title} className="py-md first:pt-0 last:pb-0 flex items-start gap-md">
              <span className="material-symbols-outlined text-[20px] text-primary dark:text-accent-cyan" aria-hidden="true">
                {rule.icon}
              </span>
              <div>
                <h3 className="font-label text-label-lg text-navy dark:text-on-navy">{t(rule.title)}</h3>
                <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">{t(rule.description)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
        <div><h2 className="font-title text-title-lg text-navy dark:text-on-navy">Audit tarixçəsi</h2><p className="mt-xs text-sm text-secondary-text">İstifadəçi, rol, struktur vahidi, sifariş və tapşırıq dəyişiklikləri serverdə saxlanılır.</p></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left"><thead><tr className="border-b border-border-subtle text-xs uppercase text-secondary-text"><th className="p-sm">Tarix</th><th className="p-sm">İcra edən</th><th className="p-sm">Əməliyyat</th><th className="p-sm">Obyekt</th><th className="p-sm">ID</th></tr></thead><tbody>{auditRows.slice(0,50).map(row=><tr key={row.id} className="border-b border-border-subtle"><td className="p-sm text-sm whitespace-nowrap">{new Date(row.createdAt).toLocaleString()}</td><td className="p-sm text-sm">{row.actorName}</td><td className="p-sm text-sm">{row.action}</td><td className="p-sm text-sm">{row.entity}</td><td className="p-sm font-mono text-xs">{row.entityId}</td></tr>)}</tbody></table></div>
        {auditRows.length===0&&<p className="text-sm text-secondary-text">Audit qeydi yoxdur.</p>}
      </section>

      <section className="bg-blue-tint dark:bg-primary/15 border border-primary/30 rounded p-lg flex items-start gap-md">
        <span className="material-symbols-outlined text-[22px] text-primary dark:text-accent-cyan" aria-hidden="true">
          dns
        </span>
        <div>
          <h2 className="font-title text-title-md text-navy dark:text-on-navy">{t('adminServerTitle')}</h2>
          <p className="mt-xs text-body-sm text-navy dark:text-on-navy">{t('adminServerDescription')}</p>
        </div>
      </section>
    </>
  )
}
