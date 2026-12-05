import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import { demoUsers, rolePriority, type UserRole } from '../../mocks/users'

const USER_ROLES: UserRole[] = ['rector', 'vice_rector', 'dean', 'department', 'student_org', 'superadmin']

export default function AdminUsers() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<UserRole | ''>('')
  const visibleUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return demoUsers.filter((user) => {
      const searchableText = `${user.name} ${user.email} ${user.department}`.toLocaleLowerCase()
      return (!query || searchableText.includes(query)) && (!role || user.role === role)
    })
  }, [role, search])

  return (
    <>
      <AdminPageHeader titleKey="usersHeading" subtitleKey="usersSubtitle" />

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.45fr)] gap-md">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
              {t('searchLabel')}
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('usersSearchPlaceholder')}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
              {t('usersRoleFilter')}
            </span>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as UserRole | '')}
              className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="">{t('usersAllRoles')}</option>
              {USER_ROLES.map((userRole) => (
                <option key={userRole} value={userRole}>
                  {t(`role_${userRole}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <p aria-live="polite" className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted tabular-nums">
            {t('usersCount', { count: visibleUsers.length })}
          </p>
          <button
            type="button"
            disabled
            title={t('usersEditingDisabled')}
            className="min-h-[44px] px-md rounded bg-primary text-on-primary font-label text-label-lg opacity-50 cursor-not-allowed"
          >
            {t('usersAdd')}
          </button>
        </div>
      </section>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left border-collapse">
            <thead>
              <tr className="border-b border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy">
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('usersColName')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('usersColEmail')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('usersColRole')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('usersColDepartment')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('usersColPriority')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted text-right">
                  {t('colAction')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark">
              {visibleUsers.length ? (
                visibleUsers.map((user) => (
                  <tr key={user.email}>
                    <td className="py-md px-lg font-label text-label-lg text-navy dark:text-on-navy">{user.name}</td>
                    <td className="py-md px-lg text-body-sm text-secondary-text dark:text-navy-muted">{user.email}</td>
                    <td className="py-md px-lg">
                      <span className="inline-flex px-sm py-xs rounded-full bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan font-label text-label-sm whitespace-nowrap">
                        {t(`role_${user.role}`)}
                      </span>
                    </td>
                    <td className="py-md px-lg text-body-sm text-navy dark:text-on-navy">{user.department}</td>
                    <td className="py-md px-lg font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums">
                      {rolePriority[user.role] ?? t('usersNoPriority')}
                    </td>
                    <td className="py-md px-lg text-right">
                      <button
                        type="button"
                        disabled
                        title={t('usersEditingDisabled')}
                        className="min-h-[40px] px-sm rounded border border-border-subtle dark:border-border-dark text-secondary-text dark:text-navy-muted opacity-50 cursor-not-allowed"
                      >
                        {t('usersEdit')}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-lg px-md text-center text-body-sm text-secondary-text dark:text-navy-muted">
                    {t('usersEmpty')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
