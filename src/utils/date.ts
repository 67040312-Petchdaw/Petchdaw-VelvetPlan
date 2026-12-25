import type { CourseColorKey, DayOfWeek } from '../types/planner';
import { DAYS_OF_WEEK } from '../types/planner';

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

const THAI_MONTHS_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

const THAI_WEEKDAYS_FULL = [
  'วันอาทิตย์',
  'วันจันทร์',
  'วันอังคาร',
  'วันพุธ',
  'วันพฤหัสบดี',
  'วันศุกร์',
  'วันเสาร์',
];

export const CALENDAR_WEEKDAYS_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function addDays(baseDate: Date, days: number): Date {
  const next = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function getDaysDifferenceFromToday(dateKey: string): number {
  const today = parseDateKey(getTodayKey());
  const target = parseDateKey(dateKey);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getTodayDayOfWeek(): DayOfWeek {
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  return (jsDay === 0 ? 7 : jsDay) as DayOfWeek;
}

export function getDayLabel(day: DayOfWeek): string {
  return DAYS_OF_WEEK.find((d) => d.value === day)?.label ?? '';
}

export function getDayShort(day: DayOfWeek): string {
  return DAYS_OF_WEEK.find((d) => d.value === day)?.short ?? '';
}

export function formatThaiDateShort(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return `${date.getDate()} ${THAI_MONTHS_SHORT[date.getMonth()]} ${date.getFullYear() + 543}`;
}

export function formatThaiDateCompact(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return `${date.getDate()} ${THAI_MONTHS_SHORT[date.getMonth()]}`;
}

export function formatThaiDateFull(date: Date): string {
  return `${THAI_WEEKDAYS_FULL[date.getDay()]}ที่ ${date.getDate()} ${THAI_MONTHS_FULL[date.getMonth()]} ${date.getFullYear() + 543}`;
}

export function formatThaiMonthYear(year: number, monthIndex: number): string {
  return `${THAI_MONTHS_FULL[monthIndex]} ${year + 543}`;
}

export function getDueHintText(dateKey: string, isDone: boolean): {
  text: string;
  tone: 'done' | 'overdue' | 'soon' | 'normal';
} {
  if (isDone) {
    return { text: 'ส่งแล้ว', tone: 'done' };
  }
  const diff = getDaysDifferenceFromToday(dateKey);
  if (diff < 0) {
    return { text: `เลยกำหนด ${Math.abs(diff)} วัน`, tone: 'overdue' };
  }
  if (diff === 0) {
    return { text: 'ครบกำหนดวันนี้', tone: 'soon' };
  }
  if (diff === 1) {
    return { text: 'พรุ่งนี้', tone: 'soon' };
  }
  if (diff <= 3) {
    return { text: `อีก ${diff} วัน`, tone: 'soon' };
  }
  return { text: `อีก ${diff} วัน`, tone: 'normal' };
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function getCalendarCells(year: number, monthIndex: number): Array<{
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
}> {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthIndex, 0).getDate();

  const cells: Array<{ dateKey: string; dayNumber: number; isCurrentMonth: boolean }> = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    const dt = new Date(year, monthIndex - 1, d);
    cells.push({ dateKey: toDateKey(dt), dayNumber: d, isCurrentMonth: false });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthIndex, d);
    cells.push({ dateKey: toDateKey(dt), dayNumber: d, isCurrentMonth: true });
  }

  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const dt = new Date(year, monthIndex + 1, d);
    cells.push({ dateKey: toDateKey(dt), dayNumber: d, isCurrentMonth: false });
  }

  return cells;
}

export interface CourseColorStyle {
  label: string;
  bg: string;
  border: string;
  text: string;
  swatch: string;
  dot: string;
}

export const COURSE_COLOR_STYLES: Record<CourseColorKey, CourseColorStyle> = {
  lavender: {
    label: 'ม่วงอ่อน',
    bg: 'bg-[#F0EAF8]',
    border: 'border-[#D8CAED]',
    text: 'text-[#443173]',
    swatch: 'bg-[#C8B4E8]',
    dot: 'bg-[#7A61B8]',
  },
  peach: {
    label: 'ครีมพีช',
    bg: 'bg-[#FBF1E8]',
    border: 'border-[#EBD3BE]',
    text: 'text-[#6A4322]',
    swatch: 'bg-[#EAC4A2]',
    dot: 'bg-[#C28450]',
  },
  sage: {
    label: 'เขียวเซจ',
    bg: 'bg-[#ECF5EF]',
    border: 'border-[#C9E0D1]',
    text: 'text-[#25543E]',
    swatch: 'bg-[#B1D4BE]',
    dot: 'bg-[#468C6B]',
  },
  mist: {
    label: 'ฟ้าหมอก',
    bg: 'bg-[#ECF2F8]',
    border: 'border-[#C8D9EA]',
    text: 'text-[#26486B]',
    swatch: 'bg-[#B0CCE6]',
    dot: 'bg-[#4E7FA8]',
  },
  rose: {
    label: 'ชมพูตุ่น',
    bg: 'bg-[#FAEDF1]',
    border: 'border-[#EAC9D3]',
    text: 'text-[#6E3044]',
    swatch: 'bg-[#E5B5C5]',
    dot: 'bg-[#B3607D]',
  },
  periwinkle: {
    label: 'ม่วงคราม',
    bg: 'bg-[#ECEEF8]',
    border: 'border-[#CED3EB]',
    text: 'text-[#313B6B]',
    swatch: 'bg-[#B6BFE6]',
    dot: 'bg-[#5B68B0]',
  },
};

export const COURSE_COLOR_KEYS: CourseColorKey[] = [
  'lavender',
  'peach',
  'sage',
  'mist',
  'rose',
  'periwinkle',
];
