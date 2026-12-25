import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import { requestApi, isMockApi } from '../../api/client'
import { demoUsers } from '../../mocks/users'

type Role = { key: string; name: string; permissions: string[] }
type Unit = { id: string; name: string; type: string }
type PriorityItem = { code: string; label: string; rank: number }
type User = { id: string; fullName: string; email: string; role: string; priority: string | null; orgUnitId: string | null; isActive: boolean }
const priorities = ['P1','P2','P3','P4','P5']
const demoRoles: Role[] = [
  { key:'system_admin', name:'Sistem administratoru', permissions:['*'] }, { key:'rector', name:'Rektorluq', permissions:[] },
  { key:'vice_rector', name:'Prorektorluq', permissions:[] }, { key:'dean', name:'Dekanlıq', permissions:[] },
  { key:'department', name:'Şöbə / kafedra', permissions:[] }, { key:'student_org', name:'Tələbə təşkilatı', permissions:[] },
]
export default function AdminUsers() {
  const client = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [newUser, setNewUser] = useState({ fullName:'', email:'', password:'', role:'department', priority:'P4', orgUnitId:'' })
  const [edits, setEdits] = useState<Record<string, Partial<User>>>({})
  const usersQuery = useQuery({ queryKey:['admin-users'], queryFn: async () => {
    if (isMockApi) return demoUsers.map((u, i) => ({ id:String(i), fullName:u.name, email:u.email, role:u.role === 'superadmin' ? 'system_admin' : u.role, priority:u.role === 'superadmin' ? null : ({rector:'P1',vice_rector:'P2',dean:'P3',department:'P4',student_org:'P5'} as Record<string,string>)[u.role], orgUnitId:null, isActive:true }))
    return requestApi<User[]>('/api/users')
  }})
  const rolesQuery = useQuery({ queryKey:['admin-roles'], queryFn: () => isMockApi ? Promise.resolve(demoRoles) : requestApi<Role[]>('/api/admin/roles') })
  const unitsQuery = useQuery({ queryKey:['org-units'], queryFn: () => isMockApi ? Promise.resolve([] as Unit[]) : requestApi<Unit[]>('/api/org-units') })
  const prioritiesQuery = useQuery({queryKey:['admin-priorities'],queryFn:()=>isMockApi?Promise.resolve([{code:'P1',label:'Rektorluq',rank:1},{code:'P2',label:'Prorektorluqlar',rank:2},{code:'P3',label:'Dekanlıqlar',rank:3},{code:'P4',label:'Kafedra və şöbələr',rank:4},{code:'P5',label:'Tələbə təşkilatları',rank:5}] as PriorityItem[]):requestApi<PriorityItem[]>('/api/priorities')})
  const createMutation = useMutation({
    mutationFn: () => requestApi<User>('/api/users',{method:'POST',body:JSON.stringify({ fullName:newUser.fullName, email:newUser.email, temporaryPassword:newUser.password, role:newUser.role, priority:newUser.priority || null, orgUnitId:newUser.orgUnitId || null })}),
    onSuccess: () => { setNewUser({fullName:'',email:'',password:'',role:'department',priority:'P4',orgUnitId:''}); void client.invalidateQueries({queryKey:['admin-users']}) },
  })
  const updateMutation = useMutation({
    mutationFn: (user: User) => requestApi<User>(`/api/admin/users/${user.id}`,{method:'PUT',body:JSON.stringify({role:user.role,priority:user.priority,orgUnitId:user.orgUnitId,isActive:user.isActive})}),
    onSuccess: () => { setEdits({}); void client.invalidateQueries({queryKey:['admin-users']}) },
  })
  const visible = useMemo(() => (usersQuery.data ?? []).filter(u => (!roleFilter || u.role === roleFilter) && `${u.fullName} ${u.email}`.toLocaleLowerCase().includes(search.toLocaleLowerCase())),[usersQuery.data,roleFilter,search])
  if (usersQuery.isPending || rolesQuery.isPending || unitsQuery.isPending || prioritiesQuery.isPending) return <p className="p-lg">Yüklənir…</p>
  if (usersQuery.isError || rolesQuery.isError || unitsQuery.isError || prioritiesQuery.isError) return <p role="alert" className="p-lg text-primary">İstifadəçi və rol məlumatları API-dən yüklənmədi. Backend və administrator tokenini yoxlayın.</p>
  const roles = rolesQuery.data ?? []
  const units = unitsQuery.data ?? []
  const priorities = prioritiesQuery.data ?? []
  return <>
    <AdminPageHeader titleKey="usersHeading" subtitleKey="usersSubtitle" />
    {isMockApi && <p className="text-sm text-amber-700">Demo rejimi: real istifadəçi idarəetməsi üçün .env-də VITE_API_BASE_URL təyin edin.</p>}
    <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
      <h2 className="font-title text-title-lg text-navy dark:text-on-navy">Yeni istifadəçi yarat</h2>
      <form onSubmit={(event) => { event.preventDefault(); createMutation.mutate() }} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
        <input required value={newUser.fullName} onChange={e=>setNewUser({...newUser,fullName:e.target.value})} placeholder="Ad və soyad" className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md" />
        <input required type="email" value={newUser.email} onChange={e=>setNewUser({...newUser,email:e.target.value})} placeholder="E-poçt" className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md" />
        <input required minLength={12} type="password" value={newUser.password} onChange={e=>setNewUser({...newUser,password:e.target.value})} placeholder="Müvəqqəti şifrə (12+ simvol)" className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md" />
        <select value={newUser.role} onChange={e=>setNewUser({...newUser,role:e.target.value})} className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md">{roles.map(r=><option key={r.key} value={r.key}>{r.name}</option>)}</select>
        <select value={newUser.priority} onChange={e=>setNewUser({...newUser,priority:e.target.value})} className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md"><option value="">Prioritet yoxdur</option>{priorities.map(p=><option key={p.code} value={p.code}>{p.code} · {p.label}</option>)}</select>
        <select value={newUser.orgUnitId} onChange={e=>setNewUser({...newUser,orgUnitId:e.target.value})} className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md"><option value="">Struktur bölmə seçin</option>{units.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select>
        <button type="submit" disabled={createMutation.isPending || isMockApi} className="min-h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-50">İstifadəçi əlavə et</button>
      </form>
      {createMutation.isError && <p role="alert" className="text-sm text-primary">İstifadəçi yaradılmadı. E-poçtun unikal və şifrənin ən azı 12 simvol olduğuna baxın.</p>}
    </section>
    <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-md">
        <input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Ad və ya e-poçt üzrə axtarış" className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md" />
        <select value={roleFilter} onChange={e=>setRoleFilter(e.target.value)} className="h-11 rounded border border-border-subtle bg-surface-light dark:bg-navy px-md"><option value="">Bütün rollar</option>{roles.map(r=><option key={r.key} value={r.key}>{r.name}</option>)}</select>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left">
        <thead><tr className="border-b border-border-subtle text-xs uppercase text-secondary-text"><th className="p-sm">İstifadəçi</th><th className="p-sm">Rol</th><th className="p-sm">Prioritet</th><th className="p-sm">Struktur bölmə</th><th className="p-sm">Status</th><th className="p-sm">Əməliyyat</th></tr></thead>
        <tbody>{visible.map(user=>{const value={...user,...edits[user.id]};return <tr key={user.id} className="border-b border-border-subtle">
          <td className="p-sm"><p className="font-medium">{user.fullName}</p><p className="text-sm text-secondary-text">{user.email}</p></td>
          <td className="p-sm"><select value={value.role} disabled={isMockApi} onChange={e=>setEdits({...edits,[user.id]:{...edits[user.id],role:e.target.value}})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm">{roles.map(r=><option key={r.key} value={r.key}>{r.name}</option>)}</select></td>
          <td className="p-sm"><select value={value.priority ?? ''} disabled={isMockApi} onChange={e=>setEdits({...edits,[user.id]:{...edits[user.id],priority:e.target.value || null}})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"><option value="">—</option>{priorities.map(p=><option key={p}>{p}</option>)}</select></td>
          <td className="p-sm"><select value={value.orgUnitId ?? ''} disabled={isMockApi} onChange={e=>setEdits({...edits,[user.id]:{...edits[user.id],orgUnitId:e.target.value || null}})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"><option value="">—</option>{units.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></td>
          <td className="p-sm"><label className="inline-flex gap-xs items-center"><input type="checkbox" checked={value.isActive} disabled={isMockApi} onChange={e=>setEdits({...edits,[user.id]:{...edits[user.id],isActive:e.target.checked}})} />Aktiv</label></td>
          <td className="p-sm"><button type="button" disabled={isMockApi || updateMutation.isPending || !edits[user.id]} onClick={()=>updateMutation.mutate(value)} className="rounded bg-primary text-on-primary px-md py-sm disabled:opacity-40">Yadda saxla</button></td>
        </tr>})}</tbody>
      </table></div>
      {visible.length===0 && <p className="text-sm text-secondary-text">Nəticə tapılmadı.</p>}
      {updateMutation.isError && <p role="alert" className="text-sm text-primary">Dəyişiklik saxlanılmadı.</p>}
    </section>
  </>
}
