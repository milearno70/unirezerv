const base = process.env.API_BASE_URL ?? 'http://localhost:8080'
const adminEmail = process.env.BOOTSTRAP_ADMIN_EMAIL ?? 'admin@unirezerv.local'
const adminPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD
if (!adminPassword) throw new Error('BOOTSTRAP_ADMIN_PASSWORD is required')

async function call(path, { token, method='GET', body, expected=[200] }={}) {
  const response = await fetch(new URL(path, base), {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type':'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  let data
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  if (!expected.includes(response.status)) throw new Error(`${method} ${path}: expected ${expected.join('/')} got ${response.status}: ${text}`)
  return data
}
async function waitForApi() {
  for (let attempt=0; attempt<40; attempt++) {
    try { const result=await call('/health'); if(result.status==='Healthy') return } catch {}
    await new Promise(resolve=>setTimeout(resolve,3000))
  }
  throw new Error('API did not become healthy within 120 seconds')
}
await waitForApi()
const adminLogin=await call('/api/auth/login',{method:'POST',body:{email:adminEmail,password:adminPassword}})
const adminToken=adminLogin.accessToken
if(!adminToken)throw new Error('Admin login did not return accessToken')
const halls=await call('/api/rooms',{token:adminToken})
if(!Array.isArray(halls)||halls.length<8)throw new Error('Expected at least 8 seeded halls')
const priorities=await call('/api/priorities',{token:adminToken})
if(!Array.isArray(priorities)||priorities.length<5)throw new Error('Priority seed missing')
const units=await call('/api/org-units',{token:adminToken})
if(!Array.isArray(units)||units.length===0)throw new Error('Organization unit seed missing')
const testRoleKey=`ci_smoke_${Date.now()}`
await call('/api/admin/roles',{token:adminToken,method:'POST',body:{key:testRoleKey,name:'CI Smoke Test Role',permissions:['calendar.read.unit']},expected:[201]})
await call(`/api/admin/roles/${testRoleKey}`,{token:adminToken,method:'PUT',body:{name:'CI Smoke Test Role Updated',permissions:['calendar.read.unit','tasks.read.assigned']}})
const userEmail=`smoke-${Date.now()}@example.test`
const userPassword='UniRezerv-Smoke-2026!Secure'
const unit=units[0]
await call('/api/users',{token:adminToken,method:'POST',body:{fullName:'CI Smoke User',email:userEmail,temporaryPassword:userPassword,role:'department',priority:'P4',orgUnitId:unit.id},expected:[201]})
const userLogin=await call('/api/auth/login',{method:'POST',body:{email:userEmail,password:userPassword}})
const userToken=userLogin.accessToken
const hall=halls.find(x=>x.isActive&&!x.isUnderMaintenance&&(!x.allowedRoles?.length||x.allowedRoles.includes('department')))
if(!hall)throw new Error('No available hall for department role')
const tomorrow=new Date();tomorrow.setUTCDate(tomorrow.getUTCDate()+1)
const date=tomorrow.toISOString().slice(0,10)
const booking=await call('/api/reservations',{token:userToken,method:'POST',body:{hallId:hall.id,eventName:'CI Integration Test',purpose:'Automated API integration test',date,startTime:'10:00',endTime:'11:00',attendeeCount:2,needsSound:true,needsMedia:false,notes:'created by CI smoke test'},expected:[201]})
if(!booking.id)throw new Error('Booking create response missing ID')
const scopedReservations=await call('/api/reservations',{token:userToken})
if(!scopedReservations.some(x=>x.id===booking.id))throw new Error('Applicant cannot see own reservation')
const calendar=await call(`/api/calendar?from=${date}&to=${date}`,{token:userToken})
if(!calendar.some(x=>x.id===booking.id))throw new Error('New reservation missing from calendar API')
const restrictedRoleKey=`ci_restricted_approver_${Date.now()}`
await call('/api/admin/roles',{token:adminToken,method:'POST',body:{key:restrictedRoleKey,name:'CI Restricted Approver',permissions:['reservations.approve']},expected:[201]})
const restrictedEmail=`restricted-${Date.now()}@example.test`
await call('/api/users',{token:adminToken,method:'POST',body:{fullName:'CI Restricted Approver',email:restrictedEmail,temporaryPassword:userPassword,role:restrictedRoleKey,priority:'P5',orgUnitId:unit.id},expected:[201]})
const restrictedLogin=await call('/api/auth/login',{method:'POST',body:{email:restrictedEmail,password:userPassword}})
await call(`/api/reservations/${booking.id}/decision`,{token:restrictedLogin.accessToken,method:'POST',body:{decision:'reject',reason:'Must be denied by priority rank'},expected:[403]})
const scopedRoleKey=`ci_scoped_approver_${Date.now()}`
await call('/api/admin/roles',{token:adminToken,method:'POST',body:{key:scopedRoleKey,name:'CI Scoped Approver',permissions:['reservations.approve']},expected:[201]})
const scopedEmail=`scoped-${Date.now()}@example.test`
await call('/api/users',{token:adminToken,method:'POST',body:{fullName:'CI Out-of-Scope Approver',email:scopedEmail,temporaryPassword:userPassword,role:scopedRoleKey,priority:'P3',orgUnitId:units[1].id},expected:[201]})
const scopedLogin=await call('/api/auth/login',{method:'POST',body:{email:scopedEmail,password:userPassword}})
await call(`/api/reservations/${booking.id}/decision`,{token:scopedLogin.accessToken,method:'POST',body:{decision:'reject',reason:'Must be denied by organizational scope'},expected:[403]})
const parentUnit=units.find(x=>x.name==='Rektorluq')
const childUnit=units.find(x=>x.parentName==='Rektorluq')
if(!parentUnit||!childUnit)throw new Error('Seeded parent/child organization units are required for scope regression test')
const childEmail=`child-requester-${Date.now()}@example.test`
await call('/api/users',{token:adminToken,method:'POST',body:{fullName:'CI Child Unit Requester',email:childEmail,temporaryPassword:userPassword,role:'department',priority:'P4',orgUnitId:childUnit.id},expected:[201]})
const childLogin=await call('/api/auth/login',{method:'POST',body:{email:childEmail,password:userPassword}})
const childBooking=await call('/api/reservations',{token:childLogin.accessToken,method:'POST',body:{hallId:hall.id,eventName:'CI Child Unit Event',purpose:'Organization visibility regression test',date,startTime:'12:00',endTime:'13:00',attendeeCount:2,needsSound:false,needsMedia:false,notes:'child unit test'},expected:[201]})
const parentRoleKey=`ci_parent_approver_${Date.now()}`
await call('/api/admin/roles',{token:adminToken,method:'POST',body:{key:parentRoleKey,name:'CI Parent Unit Approver',permissions:['reservations.approve','calendar.read.unit']},expected:[201]})
const parentEmail=`parent-approver-${Date.now()}@example.test`
await call('/api/users',{token:adminToken,method:'POST',body:{fullName:'CI Parent Unit Approver',email:parentEmail,temporaryPassword:userPassword,role:parentRoleKey,priority:'P3',orgUnitId:parentUnit.id},expected:[201]})
const parentLogin=await call('/api/auth/login',{method:'POST',body:{email:parentEmail,password:userPassword}})
const parentReservations=await call('/api/reservations',{token:parentLogin.accessToken})
if(!parentReservations.some(x=>x.id===childBooking.id))throw new Error('Parent unit approver cannot see child unit reservation')
await call(`/api/reservations/${childBooking.id}/decision`,{token:parentLogin.accessToken,method:'POST',body:{decision:'approve',reason:'Parent unit approval scope test'},expected:[200]})
await call(`/api/reservations/${booking.id}/decision`,{token:adminToken,method:'POST',body:{decision:'approve',reason:'CI approval'},expected:[200]})
const tasks=await call('/api/tasks',{token:adminToken})
if(!Array.isArray(tasks))throw new Error('Task API did not return a list')
if(tasks.filter(x=>x.bookingId===booking.id).length<4)throw new Error('Required operational tasks were not generated when no assignees are configured')
await call('/api/tasks',{token:adminToken,method:'POST',body:{bookingId:booking.id,title:'CI follow-up task',taskType:'COORDINATION',assigneeId:null,dueAt:null,notes:'smoke test'},expected:[201]})
const report=await call('/api/reports/detailed',{token:adminToken})
if(typeof report.total!=='number'||report.total<1)throw new Error('Detailed report did not include created booking')
const notifications=await call('/api/notifications',{token:adminToken})
if(!Array.isArray(notifications)||notifications.length===0)throw new Error('Expected persisted approver notification')
await call(`/api/notifications/${notifications[0].id}/read`,{token:adminToken,method:'POST'})
const audit=await call('/api/audit',{token:adminToken})
if(!Array.isArray(audit)||audit.length===0)throw new Error('Audit log was not persisted')
console.log('UniRezerv API smoke test passed: PostgreSQL seed, login, role editor, user creation, reservation, calendar, approval, task workflow, reports, notifications and audit.')
