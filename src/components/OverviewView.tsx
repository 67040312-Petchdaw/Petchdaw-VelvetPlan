import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  Plus,
} from 'lucide-react';
import type { Assignment, AssignmentStatus, Course, NavTab } from '../types/planner';
import {
  COURSE_COLOR_STYLES,
  formatThaiDateCompact,
  formatThaiDateFull,
  getDayLabel,
  getDaysDifferenceFromToday,
  getDueHintText,
  getTodayDayOfWeek,
  timeToMinutes,
} from '../utils/date';

interface OverviewViewProps {
  courses: Course[];
  assignments: Assignment[];
  onNavigate: (tab: NavTab) => void;
  onAddAssignment: () => void;
  onAddCourse: () => void;
  onEditAssignment: (assignment: Assignment) => void;
  onToggleAssignmentDone: (assignmentId: string) => void;
  onEditCourse: (course: Course) => void;
}

const STATUS_LABEL: Record<AssignmentStatus, string> = {
  todo: 'ยังไม่เริ่ม',
  in_progress: 'กำลังทำ',
  done: 'เสร็จแล้ว',
};

export function OverviewView({
  courses,
  assignments,
  onNavigate,
  onAddAssignment,
  onAddCourse,
  onEditAssignment,
  onToggleAssignmentDone,
  onEditCourse,
}: OverviewViewProps) {
  const today = new Date();
  const todayDay = getTodayDayOfWeek();

  const totalCount = assignments.length;
  const doneCount = assignments.filter((a) => a.status === 'done').length;
  const pendingCount = assignments.filter((a) => a.status !== 'done').length;
  const dueSoonCount = assignments.filter((a) => {
    if (a.status === 'done') return false;
    const diff = getDaysDifferenceFromToday(a.dueDate);
    return diff >= 0 && diff <= 3;
  }).length;
  const overdueCount = assignments.filter((a) => {
    if (a.status === 'done') return false;
    return getDaysDifferenceFromToday(a.dueDate) < 0;
  }).length;

  const completionPct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const courseMap = new Map(courses.map((c) => [c.id, c]));

  const upcomingAssignments = [...assignments]
    .filter((a) => a.status !== 'done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const todayCourses = courses
    .filter((c) => c.dayOfWeek === todayDay)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  return (
    <div className="space-y-8">
      {/* Quiet Editorial Intro */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <p className="text-sm text-ink-muted">{formatThaiDateFull(today)}</p>
          <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px] [text-wrap:balance]">
            ภาพรวมการเรียนของคุณ
          </h2>
          <p className="text-sm text-ink-muted">
            {pendingCount === 0
              ? 'ไม่มีงานค้างในตอนนี้ พักผ่อนหรือวางแผนสัปดาห์หน้าได้เลย'
              : `มีงานที่ต้องทำ ${pendingCount} รายการ · ใกล้กำหนดส่ง ${dueSoonCount} รายการ${overdueCount > 0 ? ` · เลยกำหนด ${overdueCount} รายการ` : ''}`}
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigate.bind(null, 'calendar')}
          className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-lavender-700 transition-colors hover:text-lavender-600 sm:self-auto whitespace-nowrap"
        >
          ดูปฏิทินกำหนดส่ง
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Single-elevation 4-column summary strip */}
      <section
        aria-label="สรุปจำนวนงาน"
        className="grid grid-cols-2 divide-y divide-cream-border overflow-hidden rounded-2xl border border-cream-border bg-cream-surface sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-ink-muted">งานทั้งหมด</p>
          <p className="tabular-nums mt-2 text-3xl font-semibold tracking-tight text-ink">
            {totalCount}
          </p>
          <p className="mt-1 text-xs text-ink-subtle">{courses.length} รายวิชาในตาราง</p>
        </div>
        <div className="border-l border-cream-border p-5 sm:border-l-0 sm:p-6">
          <p className="text-xs font-medium text-ink-muted">ต้องทำ</p>
          <p className="tabular-nums mt-2 text-3xl font-semibold tracking-tight text-ink">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-ink-subtle">
            กำลังทำ {assignments.filter((a) => a.status === 'in_progress').length} รายการ
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-[#9A4A0A]">ใกล้ส่ง (3 วัน)</p>
          <p className="tabular-nums mt-2 text-3xl font-semibold tracking-tight text-[#9A4A0A]">
            {dueSoonCount + overdueCount}
          </p>
          <p className="mt-1 text-xs text-ink-subtle">
            {overdueCount > 0 ? `รวมเลยกำหนด ${overdueCount} รายการ` : 'ภายใน 72 ชั่วโมงนี้'}
          </p>
        </div>
        <div className="border-l border-cream-border p-5 sm:border-l-0 sm:p-6">
          <p className="text-xs font-medium text-[#2A6F52]">เสร็จแล้ว</p>
          <p className="tabular-nums mt-2 text-3xl font-semibold tracking-tight text-[#2A6F52]">
            {doneCount}
          </p>
          <p className="tabular-nums mt-1 text-xs text-ink-subtle">สำเร็จแล้ว {completionPct}%</p>
        </div>
      </section>

      {/* Progress Strip */}
      {totalCount > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>ความคืบหน้าการส่งงานทั้งหมด</span>
            <span className="tabular-nums font-medium text-ink">
              {doneCount} / {totalCount} รายการ ({completionPct}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-lavender-100">
            <div
              className="h-full rounded-full bg-lavender-600 transition-transform duration-300 ease-out"
              style={{
                width: '100%',
                transform: `scaleX(${completionPct / 100})`,
                transformOrigin: 'left center',
              }}
            />
          </div>
        </section>
      )}

      {/* Main 2-column split: Upcoming Homework + Today's Classes */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Upcoming Assignments */}
        <section className="rounded-2xl border border-cream-border bg-cream-surface lg:col-span-7">
          <div className="flex items-center justify-between border-b border-cream-border px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-ink">งานที่ใกล้กำหนดส่ง</h3>
              <p className="mt-0.5 text-xs text-ink-muted">เรียงตามวันส่งใกล้สุดก่อน</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assignments')}
              className="text-xs font-medium text-lavender-700 transition-colors hover:text-lavender-600 whitespace-nowrap"
            >
              ดูทั้งหมด ({totalCount})
            </button>
          </div>

          {upcomingAssignments.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <CheckCircle2 className="h-8 w-8 text-lavender-500" />
              <p className="mt-3 text-sm font-medium text-ink">ส่งงานครบหมดแล้ว</p>
              <p className="mt-1 text-xs text-ink-muted">
                เพิ่มการบ้านหรือโปรเจกต์ใหม่เพื่อวางแผนล่วงหน้า
              </p>
              <button
                type="button"
                onClick={onAddAssignment}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-lavender-700 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                เพิ่มการบ้าน
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-cream-border">
              {upcomingAssignments.map((task) => {
                const course = courseMap.get(task.courseId);
                const hint = getDueHintText(task.dueDate, task.status === 'done');
                return (
                  <li
                    key={task.id}
                    className="group flex items-start gap-3.5 px-6 py-4 transition-colors hover:bg-lavender-50/40"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleAssignmentDone(task.id)}
                      aria-label={`ทำเครื่องหมายว่าเสร็จแล้วสำหรับ ${task.title}`}
                      className="mt-0.5 shrink-0 text-ink-subtle transition-colors hover:text-lavender-600"
                    >
                      <Circle className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditAssignment(task)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-medium text-ink group-hover:text-lavender-700">
                          {task.title}
                        </p>
                        <span
                          className={`tabular-nums inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${
                            hint.tone === 'overdue'
                              ? 'text-[#B91C47]'
                              : hint.tone === 'soon'
                                ? 'text-[#A04E09]'
                                : 'text-ink-muted'
                          }`}
                        >
                          {(hint.tone === 'overdue' || hint.tone === 'soon') && (
                            <AlertCircle className="h-3.5 w-3.5" />
                          )}
                          {hint.text}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                        <span>{course ? course.name : 'ทั่วไป'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          ส่ง {formatThaiDateCompact(task.dueDate)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{STATUS_LABEL[task.status]}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right: Today's Schedule */}
        <section className="rounded-2xl border border-cream-border bg-cream-surface lg:col-span-5">
          <div className="flex items-center justify-between border-b border-cream-border px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-ink">
                ตารางเรียน{getDayLabel(todayDay)}
              </h3>
              <p className="tabular-nums mt-0.5 text-xs text-ink-muted">
                {todayCourses.length > 0
                  ? `มีเรียน ${todayCourses.length} วิชาในวันนี้`
                  : 'ไม่มีวิชาเรียนในวันนี้'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs font-medium text-lavender-700 transition-colors hover:text-lavender-600 whitespace-nowrap"
            >
              ตารางเต็ม
            </button>
          </div>

          {todayCourses.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <Clock className="h-8 w-8 text-lavender-500" />
              <p className="mt-3 text-sm font-medium text-ink">วันนี้ไม่มีคลาสเรียน</p>
              <p className="mt-1 text-xs text-ink-muted">
                เหมาะสำหรับทบทวนบทเรียนหรือเคลียร์งานที่ใกล้ส่ง
              </p>
              <button
                type="button"
                onClick={onAddCourse}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-cream-border bg-cream-canvas px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-lavender-50 hover:text-lavender-700 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                เพิ่มรายวิชา
              </button>
            </div>
          ) : (
            <ul className="space-y-3 p-5">
              {todayCourses.map((course) => {
                const style = COURSE_COLOR_STYLES[course.color];
                return (
                  <li key={course.id}>
                    <button
                      type="button"
                      onClick={() => onEditCourse(course)}
                      className={`w-full rounded-xl border p-4 text-left transition-transform duration-150 hover:-translate-y-0.5 ${style.bg} ${style.border}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm font-semibold ${style.text}`}>{course.name}</p>
                        {course.code && (
                          <span className={`tabular-nums text-xs font-medium opacity-80 ${style.text}`}>
                            {course.code}
                          </span>
                        )}
                      </div>
                      <div
                        className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs opacity-90 ${style.text}`}
                      >
                        <span className="tabular-nums inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {course.startTime} – {course.endTime}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {course.room}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
