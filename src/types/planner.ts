export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = Monday ... 7 = Sunday

export type CourseColorKey = 'lavender' | 'peach' | 'sage' | 'mist' | 'rose' | 'periwinkle';

export type AssignmentStatus = 'todo' | 'in_progress' | 'done';

export type NavTab = 'overview' | 'schedule' | 'assignments' | 'calendar';

export interface Course {
  id: string;
  name: string;
  code: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  room: string;
  color: CourseColorKey;
  instructor?: string;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  status: AssignmentStatus;
  createdAt: string;
}

export interface PlannerState {
  courses: Course[];
  assignments: Assignment[];
}

export const DAYS_OF_WEEK: Array<{ value: DayOfWeek; label: string; short: string }> = [
  { value: 1, label: 'วันจันทร์', short: 'จ.' },
  { value: 2, label: 'วันอังคาร', short: 'อ.' },
  { value: 3, label: 'วันพุธ', short: 'พ.' },
  { value: 4, label: 'วันพฤหัสบดี', short: 'พฤ.' },
  { value: 5, label: 'วันศุกร์', short: 'ศ.' },
  { value: 6, label: 'วันเสาร์', short: 'ส.' },
  { value: 7, label: 'วันอาทิตย์', short: 'อา.' },
];

export const STATUS_OPTIONS: Array<{ value: AssignmentStatus; label: string }> = [
  { value: 'todo', label: 'ยังไม่เริ่ม' },
  { value: 'in_progress', label: 'กำลังทำ' },
  { value: 'done', label: 'เสร็จแล้ว' },
];
