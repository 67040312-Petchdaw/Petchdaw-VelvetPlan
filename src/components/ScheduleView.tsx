import { useMemo, useState } from 'react';
import { CalendarDays, Clock, List, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Course, DayOfWeek } from '../types/planner';
import { DAYS_OF_WEEK } from '../types/planner';
import {
  COURSE_COLOR_STYLES,
  getDayLabel,
  getTodayDayOfWeek,
  timeToMinutes,
} from '../utils/date';

interface ScheduleViewProps {
  courses: Course[];
  onAddCourse: (defaultDay?: DayOfWeek, defaultStartTime?: string) => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
}

const START_HOUR = 8;
const END_HOUR = 20;
const HOUR_HEIGHT = 60; // px per hour
const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);

export function ScheduleView({
  courses,
  onAddCourse,
  onEditCourse,
  onDeleteCourse,
}: ScheduleViewProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showWeekend, setShowWeekend] = useState<boolean>(() =>
    courses.some((c) => c.dayOfWeek === 6 || c.dayOfWeek === 7)
  );
  const todayDay = getTodayDayOfWeek();

  const visibleDays = useMemo(
    () =>
      showWeekend || todayDay >= 6
        ? DAYS_OF_WEEK
        : DAYS_OF_WEEK.filter((d) => d.value <= 5),
    [showWeekend, todayDay]
  );

  const groupedByDay = useMemo(() => {
    const map = new Map<DayOfWeek, Course[]>();
    for (const d of DAYS_OF_WEEK) {
      map.set(
        d.value,
        courses
          .filter((c) => c.dayOfWeek === d.value)
          .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
      );
    }
    return map;
  }, [courses]);

  const sortedAllCourses = useMemo(
    () =>
      [...courses].sort((a, b) => {
        if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      }),
    [courses]
  );

  const totalWeeklyHours = useMemo(() => {
    const mins = courses.reduce((sum, c) => {
      const diff = Math.max(0, timeToMinutes(c.endTime) - timeToMinutes(c.startTime));
      return sum + diff;
    }, 0);
    return Math.round((mins / 60) * 10) / 10;
  }, [courses]);

  const gridHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-ink">ตารางเรียนรายสัปดาห์</h2>
          <p className="tabular-nums mt-0.5 text-sm text-ink-muted">
            ทั้งหมด {courses.length} วิชา · รวม {totalWeeklyHours} ชั่วโมงต่อสัปดาห์
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {viewMode === 'grid' && todayDay < 6 && (
            <button
              type="button"
              onClick={() => setShowWeekend((prev) => !prev)}
              className="rounded-xl border border-cream-border bg-white px-3 py-2 text-xs font-medium text-ink-muted transition-colors hover:bg-cream-muted hover:text-ink whitespace-nowrap shrink-0"
            >
              {showWeekend ? 'ซ่อนเสาร์–อาทิตย์' : 'แสดงเสาร์–อาทิตย์'}
            </button>
          )}

          <div
            className="inline-flex items-center rounded-xl bg-cream-muted/90 p-1"
            role="group"
            aria-label="รูปแบบการแสดงตารางเรียน"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'grid'
                  ? 'bg-white text-lavender-700 shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              ตาราง
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-white text-lavender-700 shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              รายการ
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-cream-border bg-cream-surface px-6 py-16 text-center">
          <CalendarDays className="h-10 w-10 text-lavender-500" />
          <p className="mt-3 text-base font-medium text-ink">ยังไม่มีรายวิชาในตารางเรียน</p>
          <p className="mt-1 max-w-sm text-sm text-ink-muted">
            เพิ่มชื่อวิชา วันและเวลาเรียน รวมถึงห้องเรียนเพื่อจัดตารางเรียนของคุณ
          </p>
          <button
            type="button"
            onClick={() => onAddCourse(1, '09:00')}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-lavender-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            เพิ่มรายวิชาแรก
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Weekly Visual Grid */
        <div className="overflow-hidden rounded-2xl border border-cream-border bg-cream-surface">
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              {/* Day Header Row */}
              <div
                className="grid border-b border-cream-border bg-cream-canvas/50"
                style={{
                  gridTemplateColumns: `64px repeat(${visibleDays.length}, minmax(0, 1fr))`,
                }}
              >
                <div className="px-2 py-3 text-center text-xs font-medium text-ink-subtle">
                  เวลา
                </div>
                {visibleDays.map((day) => {
                  const isToday = day.value === todayDay;
                  return (
                    <div
                      key={day.value}
                      className={`border-l border-cream-border px-2 py-3 text-center text-xs font-semibold ${
                        isToday ? 'bg-lavender-50/90 text-lavender-700' : 'text-ink'
                      }`}
                    >
                      <span>{day.label}</span>
                      {isToday && (
                        <span className="ml-1.5 text-[11px] font-normal text-lavender-600">
                          (วันนี้)
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Time Body */}
              <div
                className="relative grid"
                style={{
                  gridTemplateColumns: `64px repeat(${visibleDays.length}, minmax(0, 1fr))`,
                  height: `${gridHeight}px`,
                }}
              >
                {/* Time Labels Column */}
                <div className="relative select-none">
                  {HOURS.slice(0, -1).map((hour, index) => (
                    <div
                      key={hour}
                      className="tabular-nums absolute right-2 text-[11px] text-ink-subtle"
                      style={{ top: `${index * HOUR_HEIGHT + 4}px` }}
                    >
                      {String(hour).padStart(2, '0')}:00
                    </div>
                  ))}
                </div>

                {/* Day Columns */}
                {visibleDays.map((day) => {
                  const dayCourses = groupedByDay.get(day.value) ?? [];
                  const isToday = day.value === todayDay;

                  return (
                    <div
                      key={day.value}
                      className={`relative border-l border-cream-border ${
                        isToday ? 'bg-lavender-50/25' : ''
                      }`}
                    >
                      {/* Clickable hour slots */}
                      {HOURS.slice(0, -1).map((hour, index) => (
                        <button
                          key={hour}
                          type="button"
                          onClick={() =>
                            onAddCourse(day.value, `${String(hour).padStart(2, '0')}:00`)
                          }
                          aria-label={`เพิ่มวิชา${day.label} เวลา ${String(hour).padStart(2, '0')}:00`}
                          className="group absolute left-0 right-0 flex items-center justify-center border-b border-cream-border/70 transition-colors hover:bg-lavender-50/70"
                          style={{
                            top: `${index * HOUR_HEIGHT}px`,
                            height: `${HOUR_HEIGHT}px`,
                          }}
                        >
                          <span className="text-[11px] font-medium text-lavender-600 opacity-0 transition-opacity group-hover:opacity-100">
                            + เพิ่มวิชา
                          </span>
                        </button>
                      ))}

                      {/* Course Blocks */}
                      {dayCourses.map((course) => {
                        const startMin = Math.max(
                          START_HOUR * 60,
                          timeToMinutes(course.startTime)
                        );
                        const endMin = Math.min(END_HOUR * 60, timeToMinutes(course.endTime));
                        const top = ((startMin - START_HOUR * 60) / 60) * HOUR_HEIGHT + 3;
                        const height = Math.max(
                          42,
                          ((endMin - startMin) / 60) * HOUR_HEIGHT - 6
                        );
                        const style = COURSE_COLOR_STYLES[course.color];

                        return (
                          <button
                            key={course.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditCourse(course);
                            }}
                            style={{ top: `${top}px`, height: `${height}px` }}
                            className={`absolute left-1.5 right-1.5 z-10 flex flex-col justify-start overflow-hidden rounded-xl border p-2.5 text-left transition-transform duration-150 hover:z-20 hover:-translate-y-0.5 ${style.bg} ${style.border} ${style.text}`}
                          >
                            <p className="line-clamp-2 text-xs font-semibold leading-snug">
                              {course.name}
                            </p>
                            <p className="tabular-nums mt-1 text-[11px] opacity-85">
                              {course.startTime}–{course.endTime}
                            </p>
                            {height >= 72 && (
                              <p className="mt-0.5 truncate text-[11px] opacity-80">
                                {course.room}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <p className="border-t border-cream-border bg-cream-canvas/40 px-4 py-2.5 text-xs text-ink-subtle">
            คลิกที่ช่องว่างเพื่อเพิ่มรายวิชาในวันและเวลานั้น หรือคลิกที่การ์ดวิชาเพื่อแก้ไขหรือลบ
          </p>
        </div>
      ) : (
        /* Day-by-Day List View */
        <div className="space-y-4">
          {DAYS_OF_WEEK.map((day) => {
            const dayCourses = groupedByDay.get(day.value) ?? [];
            if (dayCourses.length === 0) return null;
            return (
              <section
                key={day.value}
                className="overflow-hidden rounded-2xl border border-cream-border bg-cream-surface"
              >
                <div className="flex items-center justify-between border-b border-cream-border bg-cream-canvas/40 px-6 py-3">
                  <h3 className="text-sm font-semibold text-ink">
                    {day.label}
                    {day.value === todayDay && (
                      <span className="ml-2 text-xs font-normal text-lavender-600">(วันนี้)</span>
                    )}
                  </h3>
                  <span className="tabular-nums text-xs text-ink-muted">
                    {dayCourses.length} วิชา
                  </span>
                </div>
                <ul className="divide-y divide-cream-border">
                  {dayCourses.map((course) => {
                    const style = COURSE_COLOR_STYLES[course.color];
                    return (
                      <li
                        key={course.id}
                        className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-lavender-50/35"
                      >
                        <div className="flex min-w-0 items-start gap-3.5">
                          <span
                            className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${style.dot}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">
                              {course.name}
                              {course.code && (
                                <span className="ml-2 text-xs font-normal text-ink-muted">
                                  {course.code}
                                </span>
                              )}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-ink-muted">
                              <span className="tabular-nums inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {course.startTime} – {course.endTime}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" />
                                {course.room}
                              </span>
                              {course.instructor && <span>{course.instructor}</span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditCourse(course)}
                            aria-label={`แก้ไข ${course.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-lavender-50 hover:text-lavender-700"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCourse(course.id)}
                            aria-label={`ลบ ${course.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-[#FDF2F4] hover:text-[#B91C47]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {/* Compact All-Courses Summary Table when in grid mode */}
      {courses.length > 0 && viewMode === 'grid' && (
        <section className="overflow-hidden rounded-2xl border border-cream-border bg-cream-surface">
          <div className="border-b border-cream-border px-6 py-4">
            <h3 className="text-sm font-semibold text-ink">รายวิชาทั้งหมดที่ลงทะเบียน</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-cream-border bg-cream-canvas/40 text-xs font-medium text-ink-muted">
                  <th className="px-6 py-3">รายวิชา</th>
                  <th className="px-4 py-3">วันเรียน</th>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">ห้องเรียน</th>
                  <th className="px-6 py-3 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-border">
                {sortedAllCourses.map((course) => {
                  const style = COURSE_COLOR_STYLES[course.color];
                  return (
                    <tr
                      key={course.id}
                      className="transition-colors hover:bg-lavender-50/35"
                    >
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
                            aria-hidden="true"
                          />
                          <div>
                            <p className="font-medium text-ink">{course.name}</p>
                            {course.code && (
                              <p className="tabular-nums text-xs text-ink-subtle">{course.code}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">{getDayLabel(course.dayOfWeek)}</td>
                      <td className="tabular-nums px-4 py-3.5 text-ink-muted">
                        {course.startTime} – {course.endTime}
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">{course.room}</td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditCourse(course)}
                            aria-label={`แก้ไข ${course.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-lavender-50 hover:text-lavender-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCourse(course.id)}
                            aria-label={`ลบ ${course.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-[#FDF2F4] hover:text-[#B91C47]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
