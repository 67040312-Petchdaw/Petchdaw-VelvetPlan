import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { Assignment, AssignmentStatus, Course } from '../types/planner';
import { STATUS_OPTIONS } from '../types/planner';
import {
  COURSE_COLOR_STYLES,
  formatThaiDateShort,
  getDaysDifferenceFromToday,
  getDueHintText,
} from '../utils/date';

type FilterMode = 'all' | 'todo' | 'in_progress' | 'soon' | 'done';
type SortMode = 'due_asc' | 'due_desc' | 'status';

interface AssignmentsViewProps {
  courses: Course[];
  assignments: Assignment[];
  onAddAssignment: () => void;
  onEditAssignment: (assignment: Assignment) => void;
  onDeleteAssignment: (assignmentId: string) => void;
  onUpdateStatus: (assignmentId: string, status: AssignmentStatus) => void;
}

const FILTER_TABS: Array<{ value: FilterMode; label: string }> = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'todo', label: 'ยังไม่เริ่ม' },
  { value: 'in_progress', label: 'กำลังทำ' },
  { value: 'soon', label: 'ใกล้ส่ง' },
  { value: 'done', label: 'เสร็จแล้ว' },
];

const STATUS_ORDER: Record<AssignmentStatus, number> = {
  in_progress: 0,
  todo: 1,
  done: 2,
};

export function AssignmentsView({
  courses,
  assignments,
  onAddAssignment,
  onEditAssignment,
  onDeleteAssignment,
  onUpdateStatus,
}: AssignmentsViewProps) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('due_asc');

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const counts = useMemo(() => {
    const todo = assignments.filter((a) => a.status === 'todo').length;
    const inProgress = assignments.filter((a) => a.status === 'in_progress').length;
    const done = assignments.filter((a) => a.status === 'done').length;
    const soon = assignments.filter((a) => {
      if (a.status === 'done') return false;
      return getDaysDifferenceFromToday(a.dueDate) <= 3;
    }).length;
    return { all: assignments.length, todo, in_progress: inProgress, soon, done };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...assignments]
      .filter((a) => {
        if (filterMode === 'todo' && a.status !== 'todo') return false;
        if (filterMode === 'in_progress' && a.status !== 'in_progress') return false;
        if (filterMode === 'done' && a.status !== 'done') return false;
        if (filterMode === 'soon') {
          if (a.status === 'done') return false;
          if (getDaysDifferenceFromToday(a.dueDate) > 3) return false;
        }
        if (courseFilter !== 'all' && a.courseId !== courseFilter) return false;
        if (q) {
          const courseName = courseMap.get(a.courseId)?.name ?? '';
          const haystack = `${a.title} ${a.description} ${courseName}`.toLowerCase();
          return haystack.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortMode === 'due_asc') {
          if (a.status === 'done' && b.status !== 'done') return 1;
          if (a.status !== 'done' && b.status === 'done') return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortMode === 'due_desc') {
          return b.dueDate.localeCompare(a.dueDate);
        }
        const diff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
        return diff !== 0 ? diff : a.dueDate.localeCompare(b.dueDate);
      });
  }, [assignments, filterMode, courseFilter, search, sortMode, courseMap]);

  return (
    <div className="space-y-6">
      {/* Header summary */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-semibold text-ink">จัดการการบ้านและงานที่ต้องส่ง</h2>
          <p className="tabular-nums mt-0.5 text-sm text-ink-muted">
            ทั้งหมด {counts.all} รายการ · ต้องทำ {counts.todo + counts.in_progress} · ใกล้ส่ง/เลยกำหนด{' '}
            {counts.soon} · เสร็จแล้ว {counts.done}
          </p>
        </div>
      </div>

      {/* Controls: Filter tabs + Search + Course Filter + Sort */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-cream-muted/85 p-1 w-fit max-w-full overflow-x-auto">
          {FILTER_TABS.map((tab) => {
            const active = filterMode === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilterMode(tab.value)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-lavender-700 shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-70">{counts[tab.value]}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่องาน รายละเอียด หรือรายวิชา..."
              aria-label="ค้นหาการบ้าน"
              className="w-full rounded-xl border border-cream-border bg-cream-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-lavender-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="กรองตามรายวิชา"
              className="rounded-xl border border-cream-border bg-cream-surface px-3.5 py-2.5 text-sm text-ink focus:border-lavender-600 focus:outline-none"
            >
              <option value="all">ทุกวิชา</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              <option value="general">ทั่วไป / ไม่ระบุวิชา</option>
            </select>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="เรียงลำดับงาน"
              className="rounded-xl border border-cream-border bg-cream-surface px-3.5 py-2.5 text-sm text-ink focus:border-lavender-600 focus:outline-none"
            >
              <option value="due_asc">วันส่งใกล้สุดก่อน</option>
              <option value="due_desc">วันส่งล่าสุดก่อน</option>
              <option value="status">เรียงตามสถานะ</option>
            </select>
          </div>
        </div>
      </div>

      {/* Assignment List */}
      <section className="overflow-hidden rounded-2xl border border-cream-border bg-cream-surface">
        {assignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <CheckCircle2 className="h-10 w-10 text-lavender-500" />
            <p className="mt-3 text-base font-medium text-ink">ยังไม่มีรายการการบ้าน</p>
            <p className="mt-1 text-sm text-ink-muted">
              เพิ่มการบ้านหรือโปรเจกต์เพื่อเริ่มติดตามกำหนดส่งอย่างเป็นระบบ
            </p>
            <button
              type="button"
              onClick={onAddAssignment}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-lavender-700 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              เพิ่มการบ้านแรก
            </button>
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <Search className="h-8 w-8 text-ink-subtle" />
            <p className="mt-3 text-sm font-medium text-ink">ไม่พบรายการที่ตรงกับเงื่อนไข</p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterMode('all');
                setCourseFilter('all');
              }}
              className="mt-3 text-sm font-medium text-lavender-700 hover:underline"
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-cream-border">
            {filteredAssignments.map((task) => {
              const isDone = task.status === 'done';
              const course = courseMap.get(task.courseId);
              const colorStyle = course ? COURSE_COLOR_STYLES[course.color] : null;
              const hint = getDueHintText(task.dueDate, isDone);

              return (
                <li
                  key={task.id}
                  className={`flex flex-col gap-4 px-5 py-4 transition-colors sm:flex-row sm:items-start sm:justify-between sm:px-6 ${
                    isDone ? 'bg-cream-canvas/35' : 'hover:bg-lavender-50/35'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStatus(task.id, isDone ? 'todo' : 'done')
                      }
                      aria-label={isDone ? `เปลี่ยนเป็นยังไม่เสร็จ: ${task.title}` : `ทำเสร็จแล้ว: ${task.title}`}
                      className={`mt-0.5 shrink-0 transition-colors ${
                        isDone
                          ? 'text-[#2E7D5B]'
                          : 'text-ink-subtle hover:text-lavender-600'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onEditAssignment(task)}
                        className="text-left"
                      >
                        <p
                          className={`text-sm font-semibold leading-snug ${
                            isDone ? 'text-ink-muted line-through' : 'text-ink hover:text-lavender-700'
                          }`}
                        >
                          {task.title}
                        </p>
                      </button>

                      {task.description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                          {task.description}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1.5">
                          {colorStyle && (
                            <span
                              className={`h-2 w-2 rounded-full ${colorStyle.dot}`}
                              aria-hidden="true"
                            />
                          )}
                          <span>{course ? course.name : 'ทั่วไป'}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          กำหนดส่ง {formatThaiDateShort(task.dueDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`tabular-nums inline-flex items-center gap-1 font-medium ${
                            hint.tone === 'overdue'
                              ? 'text-[#B91C47]'
                              : hint.tone === 'soon'
                                ? 'text-[#A04E09]'
                                : hint.tone === 'done'
                                  ? 'text-[#2A6F52]'
                                  : 'text-ink-muted'
                          }`}
                        >
                          {(hint.tone === 'overdue' || hint.tone === 'soon') && (
                            <AlertCircle className="h-3.5 w-3.5" />
                          )}
                          {hint.text}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick status selector + edit/delete */}
                  <div className="flex items-center justify-end gap-2 sm:shrink-0">
                    <select
                      value={task.status}
                      onChange={(e) =>
                        onUpdateStatus(task.id, e.target.value as AssignmentStatus)
                      }
                      aria-label={`เปลี่ยนสถานะงาน ${task.title}`}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:outline-none ${
                        task.status === 'done'
                          ? 'border-[#C5E0D1] bg-[#EEF7F2] text-[#255A41]'
                          : task.status === 'in_progress'
                            ? 'border-lavender-200 bg-lavender-50 text-lavender-700'
                            : 'border-cream-border bg-white text-ink-muted'
                      }`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => onEditAssignment(task)}
                      aria-label={`แก้ไข ${task.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-lavender-50 hover:text-lavender-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAssignment(task.id)}
                      aria-label={`ลบ ${task.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-[#FDF2F4] hover:text-[#B91C47]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
