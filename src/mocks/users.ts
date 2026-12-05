// Müvəqqəti istifadəçilər (Stitch dizaynındakı nümunələr). Sonra giriş sistemi/API ilə əvəz olunacaq.
export interface CurrentUser {
  name: string
  initials: string
  /** i18n açarı və ya sadə mətn */
  roleLabel: string
  roleIsKey: boolean
}

export const mockUser: CurrentUser = {
  name: 'Emin Məmmədov',
  initials: 'EM',
  roleLabel: 'userRole',
  roleIsKey: true,
}

export const mockAdmin: CurrentUser = {
  name: 'Rəşad Quliyev',
  initials: 'RQ',
  roleLabel: 'Superadmin',
  roleIsKey: false,
}
