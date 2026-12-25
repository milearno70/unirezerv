import type { Priority } from '../types/reservation'

export type UserRole = 'rector' | 'vice_rector' | 'dean' | 'department' | 'student_org' | 'superadmin'

export const rolePriority: Record<UserRole, Priority | null> = {
  rector: 'P1',
  vice_rector: 'P2',
  dean: 'P3',
  department: 'P4',
  student_org: 'P5',
  superadmin: null,
}

export interface DemoUser {
  name: string
  email: string
  password: string
  initials: string
  department: string
  role: UserRole
}

export type AuthUser = Omit<DemoUser, 'password'> & { priority: Priority | null; systemRole?: string }

export const demoUsers: DemoUser[] = [
  {
    name: 'Rəşad Quliyev',
    email: 'rector@unirezerv.az',
    password: 'demo123',
    initials: 'RQ',
    department: 'Rektorluq',
    role: 'rector',
  },
  {
    name: 'Nərgiz Əliyeva',
    email: 'prorektor@unirezerv.az',
    password: 'demo123',
    initials: 'NƏ',
    department: 'Tədris işləri üzrə prorektorluq',
    role: 'vice_rector',
  },
  {
    name: 'Elvin Məmmədov',
    email: 'dekan@unirezerv.az',
    password: 'demo123',
    initials: 'EM',
    department: 'Mühəndislik fakültəsi',
    role: 'dean',
  },
  {
    name: 'Emin Məmmədov',
    email: 'department@unirezerv.az',
    password: 'demo123',
    initials: 'EM',
    department: 'İT kafedrası',
    role: 'department',
  },
  {
    name: 'Leyla Həsənova',
    email: 'students@unirezerv.az',
    password: 'demo123',
    initials: 'LH',
    department: 'Tələbə Gənclər Təşkilatı',
    role: 'student_org',
  },
  {
    name: 'Kamran Abbasov',
    email: 'admin@unirezerv.az',
    password: 'demo123',
    initials: 'KA',
    department: 'İnzibati idarəetmə',
    role: 'superadmin',
  },
]
