import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
} from 'lucide-react';
import type { Assignment, Course } from '../types/planner';
import {
  CALENDAR_WEEKDAYS_SHORT,
  COURSE_COLOR_STYLES,
  formatThaiDateFull,
  formatThaiMonthYear,
  getCalendarCells,
  getDaysDifferenceFromToday,
  getDueHintText,
  getTodayKey,
  parseDateKey,
} from '../utils/date';

interface CalendarViewProps {
  courses: Course[];
  assignments: Assignment[];
  onAddAssignmentForDate: (dateKey: string) => void;
  onEditAssignment: (assignment: Assignment) => void;
  onToggleAssignmentDone: (assignmentId: string) => void;
}

export function CalendarView({
  courses,
  assignments,
  onAddAssignmentForDate,
  onEditAssignment,
  onToggleAssignmentDone,
}: CalendarViewProps) {
  const today = new Date();
  const todayKey = getTodayKey();

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const cells = useMemo(() => getCalendarCells(viewYear, viewMonth), [viewYear, viewMonth]);

  const assignmentsByDate = useMemo(() => {
    const map = new Map<string, Assignment[]>();
    for (const task of assignments) {
      const list = map.get(task.dueDate) ?? [];
      list.push(task);
      map.set(task.dueDate, list);
    }
    return map;
  }, [assignments]);

  const monthStats = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    const inMonth = assignments.filter((a) => a.dueDate.startsWith(prefix));
    const done = inMonth.filter((a) => a.status === 'done').length;
    const pending = inMonth.length - done;
    const soon = inMonth.filter(
      (a) => a.status !== 'done' && getDaysDifferenceFromToday(a.dueDate) <= 3
    ).length;
    return { total: inMonth.length, pending, done, soon };
  }, [assignments, viewYear, viewMonth]);

  const selectedTasks = assignmentsByDate.get(selectedDateKey) ?? [];

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(getTodayKey());
  };

  return (
    <div className="space-y-6">
      {/* Monthly Summary Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-semibold text-ink">ปฏิทินกำหนดส่งงาน</h2>
          <p className="tabular-nums mt-0.5 text-sm text-ink-muted">
            เดือน{formatThaiMonthYear(viewYear, viewMonth)} · ต้องทำ {monthStats.pending} · ใกล้ส่ง{' '}
            {monthStats.soon} · เสร็จแล้ว {monthStats.done}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="เดือนก่อนหน้า"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cream-border bg-white text-ink-muted transition-colors hover:bg-cream-muted hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="rounded-xl border border-cream-border bg-white px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-lavender-50 hover:text-lavender-700 whitespace-nowrap"
          >
            วันนี้
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="เดือนถัดไป"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cream-border bg-white text-ink-muted transition-colors hover:bg-cream-muted hover:text-ink"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Split: Calendar Grid + Selected Date Detail */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Calendar Grid */}
        <section className="overflow-hidden rounded-2xl border border-cream-border bg-cream-surface lg:col-span-8">
          <div className="flex items-center justify-between border-b border-cream-border px-5 py-3.5">
            <h3 className="text-base font-semibold text-ink">
              {formatThaiMonthYear(viewYear, viewMonth)}
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-lavender-600" aria-hidden="true" />
                ต้องทำ
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#C96B16]" aria-hidden="true" />
                ใกล้ส่ง
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#3A8463]" aria-hidden="true" />
                เสร็จแล้ว
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-cream-border bg-cream-canvas/50">
            {CALENDAR_WEEKDAYS_SHORT.map((label) => (
              <div
                key={label}
                className="py-2.5 text-center text-xs font-medium text-ink-muted"
              >
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-cream-border/80">
            {cells.map((cell) => {
              const dayTasks = assignmentsByDate.get(cell.dateKey) ?? [];
              const isSelected = cell.dateKey === selectedDateKey;
              const isToday = cell.dateKey === todayKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(cell.dateKey)}
                  className={`flex min-h-[78px] flex-col items-start justify-start p-2 text-left transition-colors sm:min-h-[96px] sm:p-2.5 ${
                    isSelected
                      ? 'bg-lavender-100/70'
                      : cell.isCurrentMonth
                        ? 'bg-white hover:bg-lavender-50/45'
                        : 'bg-cream-canvas/45 text-ink-subtle hover:bg-cream-muted/50'
                  }`}
                >
                  <span
                    className={`tabular-nums inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                      isToday
                        ? 'bg-lavender-600 text-white'
                        : isSelected
                          ? 'font-semibold text-lavender-700'
                          : cell.isCurrentMonth
                            ? 'text-ink'
                            : 'text-ink-subtle'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {/* Desktop compact titles */}
                  {dayTasks.length > 0 && (
                    <div className="mt-1.5 hidden w-full space-y-1 sm:block">
                      {dayTasks.slice(0, 2).map((task) => {
                        const isDone = task.status === 'done';
                        const diff = getDaysDifferenceFromToday(task.dueDate);
                        const isUrgent = !isDone && diff <= 3;

                        return (
                          <div
                            key={task.id}
                            className={`flex items-center gap-1 truncate rounded px-1.5 py-0.5 text-[11px] leading-tight ${
                              isDone
                                ? 'bg-[#EEF7F2] text-[#2A6F52] line-through opacity-80'
                                : isUrgent
                                  ? 'bg-[#FEF4E8] text-[#9A4A0A]'
                                  : 'bg-lavender-50 text-lavender-700'
                            }`}
                          >
                            <span className="truncate">{task.title}</span>
                          </div>
                        );
                      })}
                      {dayTasks.length > 2 && (
                        <p className="tabular-nums pl-1 text-[10px] font-medium text-ink-muted">
                          +{dayTasks.length - 2} รายการ
                        </p>
                      )}
                    </div>
                  )}

                  {/* Mobile dots */}
                  {dayTasks.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-1 pt-2 sm:hidden">
                      {dayTasks.slice(0, 4).map((task) => {
                        const isDone = task.status === 'done';
                        const diff = getDaysDifferenceFromToday(task.dueDate);
                        const dotColor = isDone
                          ? 'bg-[#3A8463]'
                          : diff <= 3
                            ? 'bg-[#C96B16]'
                            : 'bg-lavender-600';
                        return (
                          <span
                            key={task.id}
                            className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                            aria-hidden="true"
                          />
                        );
                      })}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Selected Date Panel */}
        <aside className="rounded-2xl border border-cream-border bg-cream-surface lg:col-span-4">
          <div className="flex items-start justify-between gap-2 border-b border-cream-border px-5 py-4">
            <div>
              <p className="text-xs text-ink-muted">งานที่ครบกำหนดส่ง</p>
              <h3 className="mt-0.5 text-sm font-semibold text-ink">
                {formatThaiDateFull(parseDateKey(selectedDateKey))}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onAddAssignmentForDate(selectedDateKey)}
              aria-label="เพิ่มงานในวันนี้"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lavender-50 text-lavender-700 transition-colors hover:bg-lavender-100"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {selectedTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <p className="text-sm font-medium text-ink">ไม่มีงานครบกำหนดวันนี้</p>
              <p className="mt-1 text-xs text-ink-muted">
                เลือกวันอื่นบนปฏิทิน หรือเพิ่มงานสำหรับวันนี้
              </p>
              <button
                type="button"
                onClick={() => onAddAssignmentForDate(selectedDateKey)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-cream-border bg-cream-canvas px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-lavender-50 hover:text-lavender-700 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                เพิ่มงานวันนี้
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-cream-border">
              {selectedTasks.map((task) => {
                const isDone = task.status === 'done';
                const course = courseMap.get(task.courseId);
                const colorStyle = course ? COURSE_COLOR_STYLES[course.color] : null;
                const hint = getDueHintText(task.dueDate, isDone);

                return (
                  <li
                    key={task.id}
                    className="flex items-start gap-3 px-5 py-4 transition-colors hover:bg-lavender-50/35"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleAssignmentDone(task.id)}
                      aria-label={isDone ? `เปลี่ยนเป็นยังไม่เสร็จ: ${task.title}` : `ทำเสร็จแล้ว: ${task.title}`}
                      className={`mt-0.5 shrink-0 transition-colors ${
                        isDone ? 'text-[#2E7D5B]' : 'text-ink-subtle hover:text-lavender-600'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4.5 w-4.5" />
                      ) : (
                        <Circle className="h-4.5 w-4.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditAssignment(task)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p
                        className={`text-sm font-medium ${
                          isDone ? 'text-ink-muted line-through' : 'text-ink'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-ink-muted">
                          {task.description}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1.5">
                          {colorStyle && (
                            <span
                              className={`h-2 w-2 rounded-full ${colorStyle.dot}`}
                              aria-hidden="true"
                            />
                          )}
                          {course ? course.name : 'ทั่วไป'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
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
                            <AlertCircle className="h-3 w-3" />
                          )}
                          {hint.text}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Monthly Breakdown Footer */}
          <div className="grid grid-cols-3 divide-x divide-cream-border border-t border-cream-border bg-cream-canvas/40 text-center">
            <div className="py-3">
              <p className="tabular-nums text-sm font-semibold text-ink">{monthStats.pending}</p>
              <p className="text-[11px] text-ink-muted">ต้องทำ</p>
            </div>
            <div className="py-3">
              <p className="tabular-nums text-sm font-semibold text-[#A04E09]">{monthStats.soon}</p>
              <p className="text-[11px] text-ink-muted">ใกล้ส่ง</p>
            </div>
            <div className="py-3">
              <p className="tabular-nums text-sm font-semibold text-[#2A6F52]">{monthStats.done}</p>
              <p className="text-[11px] text-ink-muted">เสร็จแล้ว</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
