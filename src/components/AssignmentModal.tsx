import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Assignment, AssignmentStatus, Course } from '../types/planner';
import { STATUS_OPTIONS } from '../types/planner';
import { getTodayKey } from '../utils/date';

interface AssignmentModalProps {
  isOpen: boolean;
  courses: Course[];
  initialAssignment?: Assignment | null;
  defaultDueDate?: string;
  onClose: () => void;
  onSave: (data: Omit<Assignment, 'id' | 'createdAt'>, existingId?: string) => void;
  onDelete?: (assignmentId: string) => void;
}

export function AssignmentModal({
  isOpen,
  courses,
  initialAssignment,
  defaultDueDate,
  onClose,
  onSave,
  onDelete,
}: AssignmentModalProps) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayKey());
  const [status, setStatus] = useState<AssignmentStatus>('todo');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialAssignment) {
      setTitle(initialAssignment.title);
      setCourseId(initialAssignment.courseId);
      setDescription(initialAssignment.description);
      setDueDate(initialAssignment.dueDate);
      setStatus(initialAssignment.status);
    } else {
      setTitle('');
      setCourseId(courses[0]?.id ?? '');
      setDescription('');
      setDueDate(defaultDueDate || getTodayKey());
      setStatus('todo');
    }
    setError('');
    setConfirmDelete(false);
  }, [isOpen, initialAssignment, defaultDueDate, courses]);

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
    if (!title.trim()) {
      setError('กรุณากรอกชื่องานหรือการบ้าน');
      return;
    }
    if (!dueDate) {
      setError('กรุณาระบุวันกำหนดส่ง');
      return;
    }
    onSave(
      {
        title: title.trim(),
        courseId: courseId || 'general',
        description: description.trim(),
        dueDate,
        status,
      },
      initialAssignment?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#272233]/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-cream-border bg-cream-surface shadow-[0_20px_50px_-20px_rgba(39,34,51,0.22)]">
        <div className="flex items-center justify-between border-b border-cream-border px-6 py-4">
          <h2 id="assignment-modal-title" className="text-lg font-semibold text-ink">
            {initialAssignment ? 'แก้ไขรายการการบ้าน' : 'เพิ่มการบ้านหรืองานใหม่'}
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
            <label htmlFor="assignment-title" className="mb-1.5 block text-sm font-medium text-ink">
              ชื่องาน / การบ้าน <span className="text-[#B91C47]">*</span>
            </label>
            <input
              id="assignment-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ส่งรายงานสรุปบทที่ 3"
              className="w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-lavender-600 focus:bg-white focus:outline-none"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="assignment-course" className="mb-1.5 block text-sm font-medium text-ink">
                รายวิชา
              </label>
              <select
                id="assignment-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-lavender-600 focus:bg-white focus:outline-none"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code ? `${course.code} · ` : ''}
                    {course.name}
                  </option>
                ))}
                <option value="general">ทั่วไป / ไม่ระบุวิชา</option>
              </select>
            </div>

            <div>
              <label htmlFor="assignment-due" className="mb-1.5 block text-sm font-medium text-ink">
                วันกำหนดส่ง <span className="text-[#B91C47]">*</span>
              </label>
              <input
                id="assignment-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink focus:border-lavender-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink">สถานะงาน</span>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-cream-muted/80 p-1">
              {STATUS_OPTIONS.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-lavender-700 shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="assignment-desc" className="mb-1.5 block text-sm font-medium text-ink">
              รายละเอียดงาน
            </label>
            <textarea
              id="assignment-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="จดบันทึกหัวข้อ รูปแบบไฟล์ที่ส่ง หรือสิ่งที่ต้องเตรียม..."
              className="w-full resize-none rounded-xl border border-cream-border bg-cream-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-lavender-600 focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-[#B91C47]" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-border pt-4">
            <div>
              {initialAssignment && onDelete && (
                confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#B91C47]">ยืนยันลบงานนี้?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(initialAssignment.id);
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
                    ลบรายการ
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
                {initialAssignment ? 'บันทึกการแก้ไข' : 'บันทึกการบ้าน'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
