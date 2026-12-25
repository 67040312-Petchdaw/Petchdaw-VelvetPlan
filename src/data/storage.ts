import type { Assignment, Course, PlannerState } from '../types/planner';
import { addDays, getTodayDayOfWeek, toDateKey } from '../utils/date';

const STORAGE_KEY = 'velvetplan_student_planner_v1';

function createInitialData(): PlannerState {
  const today = new Date();
  const todayDay = getTodayDayOfWeek();

  // Ensure at least two classes are visible on today's schedule (even on weekends, keep sensible layout)
  const secondaryTodayDay = todayDay;
  const courses: Course[] = [
    {
      id: 'c-ux',
      name: 'การออกแบบประสบการณ์ผู้ใช้',
      code: 'DES204',
      dayOfWeek: 1,
      startTime: '09:00',
      endTime: '12:00',
      room: 'ห้อง 402',
      color: 'lavender',
      instructor: 'อ.พิมพ์ชนก',
    },
    {
      id: 'c-web',
      name: 'การพัฒนาเว็บแอปพลิเคชัน',
      code: 'CS301',
      dayOfWeek: 2,
      startTime: '13:00',
      endTime: '16:00',
      room: 'Lab 205',
      color: 'periwinkle',
      instructor: 'อ.ธนากร',
    },
    {
      id: 'c-stat',
      name: 'สถิติเพื่อการวิเคราะห์ข้อมูล',
      code: 'STA210',
      dayOfWeek: 3,
      startTime: '10:00',
      endTime: '12:00',
      room: 'ห้อง 311',
      color: 'sage',
      instructor: 'อ.ศิริพร',
    },
    {
      id: 'c-db',
      name: 'ระบบฐานข้อมูลเบื้องต้น',
      code: 'CS214',
      dayOfWeek: 4,
      startTime: '09:30',
      endTime: '11:30',
      room: 'ห้อง 508',
      color: 'mist',
      instructor: 'อ.กิตติศักดิ์',
    },
    {
      id: 'c-eng',
      name: 'ภาษาอังกฤษเพื่อการสื่อสารวิชาชีพ',
      code: 'ENG108',
      dayOfWeek: secondaryTodayDay === 5 ? 5 : 5,
      startTime: '13:30',
      endTime: '15:30',
      room: 'ห้อง 104',
      color: 'peach',
      instructor: 'Aj. Emily',
    },
    {
      id: 'c-media',
      name: 'การเล่าเรื่องด้วยสื่อดิจิทัล',
      code: 'COM115',
      dayOfWeek: todayDay === 6 || todayDay === 7 ? todayDay : 2,
      startTime: '09:00',
      endTime: '11:00',
      room: 'Studio B',
      color: 'rose',
      instructor: 'อ.ณัฐวดี',
    },
  ];

  // If today is Friday, Tuesday, Wednesday, Thursday, Monday already have classes; keep schedule crisp
  if (todayDay === 5 && !courses.some((c) => c.dayOfWeek === 5 && c.id === 'c-ux-lab')) {
    courses.push({
      id: 'c-ux-lab',
      name: 'ปฏิบัติการออกแบบต้นแบบ',
      code: 'DES205',
      dayOfWeek: 5,
      startTime: '09:30',
      endTime: '11:30',
      room: 'Design Studio 1',
      color: 'lavender',
      instructor: 'อ.พิมพ์ชนก',
    });
  }

  const assignments: Assignment[] = [
    {
      id: 'a-1',
      courseId: 'c-ux',
      title: 'ส่งแบบร่าง Wireframe แอปพลิเคชัน',
      description: 'ออกแบบหน้าจอหลัก 5 หน้า พร้อมคำอธิบาย User Flow ในรูปแบบ PDF',
      dueDate: toDateKey(addDays(today, 1)),
      status: 'in_progress',
      createdAt: toDateKey(addDays(today, -5)),
    },
    {
      id: 'a-2',
      courseId: 'c-eng',
      title: 'เตรียมสไลด์นำเสนอหัวข้อ Career Plan',
      description: 'ความยาว 5–7 สไลด์ ใช้เวลาพูดไม่เกิน 4 นาทีต่อคน',
      dueDate: toDateKey(addDays(today, 2)),
      status: 'todo',
      createdAt: toDateKey(addDays(today, -4)),
    },
    {
      id: 'a-3',
      courseId: 'c-stat',
      title: 'แบบฝึกหัดบทที่ 4 การแจกแจงความน่าจะเป็น',
      description: 'ทำข้อ 1–10 แสดงวิธีทำละเอียดและตรวจสอบคำตอบก่อนส่ง',
      dueDate: toDateKey(addDays(today, 0)),
      status: 'todo',
      createdAt: toDateKey(addDays(today, -3)),
    },
    {
      id: 'a-4',
      courseId: 'c-web',
      title: 'โปรเจกต์ย่อย: หน้า Portfolio ด้วย React',
      description: 'รองรับการแสดงผลทั้งมือถือและคอมพิวเตอร์ พร้อม Deploy ลิงก์ตัวอย่าง',
      dueDate: toDateKey(addDays(today, 6)),
      status: 'in_progress',
      createdAt: toDateKey(addDays(today, -7)),
    },
    {
      id: 'a-5',
      courseId: 'c-db',
      title: 'ออกแบบ ER Diagram ระบบห้องสมุด',
      description: 'ระบุ Entity, Attribute และ Relationship ให้ครบถ้วนพร้อม Primary Key',
      dueDate: toDateKey(addDays(today, 10)),
      status: 'todo',
      createdAt: toDateKey(addDays(today, -2)),
    },
    {
      id: 'a-6',
      courseId: 'c-media',
      title: 'สรุปบทความกรณีศึกษาแคมเปญโฆษณา',
      description: 'เขียนสรุป 1 หน้ากระดาษ A4 วิเคราะห์จุดเด่นและกลุ่มเป้าหมาย',
      dueDate: toDateKey(addDays(today, -2)),
      status: 'done',
      createdAt: toDateKey(addDays(today, -9)),
    },
    {
      id: 'a-7',
      courseId: 'c-web',
      title: 'ทบทวนคำสั่ง Flexbox และ Grid Layout',
      description: 'ส่งไฟล์แบบฝึกหัดในระบบรายวิชาก่อนเที่ยงคืน',
      dueDate: toDateKey(addDays(today, -4)),
      status: 'done',
      createdAt: toDateKey(addDays(today, -11)),
    },
  ];

  return { courses, assignments };
}

export function loadPlannerState(): PlannerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialData();
      savePlannerState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PlannerState>;
    if (!Array.isArray(parsed.courses) || !Array.isArray(parsed.assignments)) {
      const initial = createInitialData();
      savePlannerState(initial);
      return initial;
    }
    return {
      courses: parsed.courses as Course[],
      assignments: parsed.assignments as Assignment[],
    };
  } catch {
    return createInitialData();
  }
}

export function savePlannerState(state: PlannerState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully in restricted browsing modes
  }
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function exportPlannerJson(state: PlannerState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `velvetplan-backup-${toDateKey(new Date())}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
