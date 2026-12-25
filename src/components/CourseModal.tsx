import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Course, CourseColorKey, DayOfWeek } from '../types/planner';
import { DAYS_OF_WEEK } from '../types/planner';
import { COURSE_COLOR_KEYS, COURSE_COLOR_STYLES } from '../utils/date';

interface CourseModalProps {
  isOpen: boolean;
  initialCourse?: Course | null;
  defaultDay?: DayOfWeek;
  defaultStartTime?: string;
  onClose: () => void;
  onSave: (data: Omit<Course, 'id'>, existingId?: string) => void;
  onDelete?: (courseId: string) => void;
}

function addOneHour(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const nextH = Math.min((h || 9) + 2, 21);
  return `${String(nextH).padStart(2, '0')}:${String(m || 0).padStart(2, '0')}`;
}

export function CourseModal({
  isOpen,
  initialCourse,
  defaultDay = 1,
  defaultStartTime = '09:00',
  onClose,
  onSave,
  onDelete,
}: CourseModalProps) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>(defaultDay);
  const [startTime, setStartTime] = useState(defaultStartTime);
  const [endTime, setEndTime] = useState(addOneHour(defaultStartTime));
  const [room, setRoom] = useState('');
  const [instructor, setInstructor] = useState('');
  const [color, setColor] = useState<CourseColorKey>('lavender');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialCourse) {
      setName(initialCourse.name);
      setCode(initialCourse.code);
      setDayOfWeek(initialCourse.dayOfWeek);
      setStartTime(initialCourse.startTime);
      setEndTime(initialCourse.endTime);
      setRoom(initialCourse.room);
      setInstructor(initialCourse.instructor ?? '');
      setColor(initialCourse.color);
    } else {
      setName('');
      setCode('');
      setDayOfWeek(defaultDay);
      setStartTime(defaultStartTime);
      setEndTime(addOneHour(defaultStartTime));
      setRoom('');
      setInstructor('');
      setColor('lavender');
    }
    setError('');
    setConfirmDelete(false);
  }, [isOpen, initialCourse, defaultDay, defaultStartTime]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('กรุณากรอกชื่อรายวิชา');
      return;
    }
    if (!startTime || !endTime || startTime >= endTime) {
      setError('เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มเรียน');
      return;
    }
    onSave(
      {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        dayOfWeek,
        startTime,
        endTime,
        room: room.trim() || 'ยังไม่ระบุห้อง',
        instructor: instructor.trim(),
        color,
      },
      initialCourse?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#272233]/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-cream-border bg-cream-surface shadow-[0_20px_50px_-20px_rgba(39,34,51,0.22)]">
        <div className="flex items-center justify-between border-b border-cream-border px-6 py-4">
          <h2 id="course-modal-title" className="text-lg font-semibold text-ink">
            {initialCourse ? 'แก้ไขรายวิชา' : 'เพิ่มรายวิชาใหม่'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-cream-muted hover:text-ink"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="course-name" className="mb-1.5 block text-sm font-medium text-ink">
              ชื่อวิชา <span className="text-[#B91C47]">*</span>
            </label>
            <input
              id="course-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น การออกแบบประสบการณ์ผู้ใช้"
              className="w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-lavender-600 focus:bg-white focus:outline-none"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="course-code" className="mb-1.5 block text-sm font-medium text-ink">
                รหัสวิชา
              </label>
              <input
                id="course-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="เช่น DES204"
                className="w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-lavender-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="course-day" className="mb-1.5 block text-sm font-medium text-ink">
                วันเรียน
              </label>
              <select
                id="course-day"
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value) as DayOfWeek)}
                className="w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-lavender-600 focus:bg-white focus:outline-none"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="course-start" className="mb-1.5 block text-sm font-medium text-ink">
                เวลาเริ่ม
              </label>
              <input
                id="course-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-lavender-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="course-end" className="mb-1.5 block text-sm font-medium text-ink">
                เวลาสิ้นสุด
              </label>
              <input
                id="course-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-lavender-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="course-room" className="mb-1.5 block text-sm font-medium text-ink">
                ห้องเรียน
              </label>
              <input
                id="course-room"
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="เช่น ห้อง 402 หรือ Lab 205"
                className="w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-lavender-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="course-instructor" className="mb-1.5 block text-sm font-medium text-ink">
                ผู้สอน (ไม่บังคับ)
              </label>
              <input
                id="course-instructor"
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="เช่น อ.พิมพ์ชนก"
                className="w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-lavender-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-ink">โทนสีประจำวิชา</span>
            <div className="flex flex-wrap gap-2">
              {COURSE_COLOR_KEYS.map((key) => {
                const style = COURSE_COLOR_STYLES[key];
                const active = color === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColor(key)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-lavender-600 bg-lavender-50 text-lavender-700'
                        : 'border-cream-border bg-white text-ink-muted hover:border-lavender-300'
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-full ${style.swatch}`} aria-hidden="true" />
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-sm font-medium text-[#B91C47]" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-border pt-4">
            <div>
              {initialCourse && onDelete && (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#B91C47]">ยืนยันลบวิชานี้?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(initialCourse.id);
                        onClose();
                      }}
                      className="rounded-lg bg-[#B91C47] px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap"
                    >
                      ลบเลย
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg px-2 py-1.5 text-xs font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                    >
                      ยกเลิก
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#B91C47] transition-colors hover:bg-[#FDF2F4] whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    ลบรายวิชา
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-cream-border bg-white px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-cream-muted hover:text-ink whitespace-nowrap"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="rounded-xl bg-lavender-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-lavender-700 whitespace-nowrap"
              >
                {initialCourse ? 'บันทึกการแก้ไข' : 'เพิ่มรายวิชา'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
