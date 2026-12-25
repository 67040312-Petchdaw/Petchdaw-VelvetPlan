import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  CheckSquare,
  Download,
  LayoutGrid,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type {
  Assignment,
  AssignmentStatus,
  Course,
  DayOfWeek,
  NavTab,
  PlannerState,
} from './types/planner';
import {
  createId,
  exportPlannerJson,
  loadPlannerState,
  savePlannerState,
} from './data/storage';
import { getTodayKey } from './utils/date';
import { OverviewView } from './components/OverviewView';
import { ScheduleView } from './components/ScheduleView';
import { AssignmentsView } from './components/AssignmentsView';
import { CalendarView } from './components/CalendarView';
import { CourseModal } from './components/CourseModal';
import { AssignmentModal } from './components/AssignmentModal';

interface ToastState {
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: typeof LayoutGrid;
}> = [
  { id: 'overview', label: 'ภาพรวม', shortLabel: 'ภาพรวม', icon: LayoutGrid },
  { id: 'schedule', label: 'ตารางเรียน', shortLabel: 'ตารางเรียน', icon: CalendarDays },
  { id: 'assignments', label: 'จัดการการบ้าน', shortLabel: 'การบ้าน', icon: CheckSquare },
  { id: 'calendar', label: 'ปฏิทินส่งงาน', shortLabel: 'ปฏิทิน', icon: CalendarClock },
];

export default function App() {
  const [state, setState] = useState<PlannerState>(() => loadPlannerState());
  const [activeTab, setActiveTab] = useState<NavTab>('overview');

  // Modals
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseDefaultDay, setCourseDefaultDay] = useState<DayOfWeek>(1);
  const [courseDefaultStart, setCourseDefaultStart] = useState<string>('09:00');

  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [assignmentDefaultDate, setAssignmentDefaultDate] = useState<string>(getTodayKey());

  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    savePlannerState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (nextToast: ToastState) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(nextToast);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Course CRUD
  const openAddCourse = (day: DayOfWeek = 1, startTime = '09:00') => {
    setEditingCourse(null);
    setCourseDefaultDay(day);
    setCourseDefaultStart(startTime);
    setCourseModalOpen(true);
  };

  const openEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseModalOpen(true);
  };

  const handleSaveCourse = (data: Omit<Course, 'id'>, existingId?: string) => {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === existingId ? { ...c, ...data } : c)),
      }));
      showToast({ message: `อัปเดตวิชา "${data.name}" แล้ว` });
    } else {
      const nextCourse: Course = { id: createId('course'), ...data };
      setState((prev) => ({ ...prev, courses: [...prev.courses, nextCourse] }));
      showToast({ message: `เพิ่มวิชา "${data.name}" ลงตารางเรียนแล้ว` });
    }
  };

  const handleDeleteCourse = (courseId: string) => {
    const removed = state.courses.find((c) => c.id === courseId);
    if (!removed) return;
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
    }));
    showToast({
      message: `ลบวิชา "${removed.name}" แล้ว`,
      undoLabel: 'เลิกทำ',
      onUndo: () => {
        setState((prev) => ({
          ...prev,
          courses: [...prev.courses, removed],
        }));
      },
    });
  };

  // Assignment CRUD
  const openAddAssignment = (dueDate?: string) => {
    setEditingAssignment(null);
    setAssignmentDefaultDate(dueDate || getTodayKey());
    setAssignmentModalOpen(true);
  };

  const openEditAssignment = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setAssignmentModalOpen(true);
  };

  const handleSaveAssignment = (
    data: Omit<Assignment, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) =>
          a.id === existingId ? { ...a, ...data } : a
        ),
      }));
      showToast({ message: `อัปเดตงาน "${data.title}" แล้ว` });
    } else {
      const nextAssignment: Assignment = {
        id: createId('task'),
        createdAt: getTodayKey(),
        ...data,
      };
      setState((prev) => ({
        ...prev,
        assignments: [nextAssignment, ...prev.assignments],
      }));
      showToast({ message: `บันทึกงาน "${data.title}" แล้ว` });
    }
  };

  const handleUpdateAssignmentStatus = (
    assignmentId: string,
    status: AssignmentStatus
  ) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId ? { ...a, status } : a
      ),
    }));
  };

  const handleToggleAssignmentDone = (assignmentId: string) => {
    const target = state.assignments.find((a) => a.id === assignmentId);
    if (!target) return;
    const nextStatus: AssignmentStatus = target.status === 'done' ? 'todo' : 'done';
    handleUpdateAssignmentStatus(assignmentId, nextStatus);
    showToast({
      message:
        nextStatus === 'done'
          ? `ทำเครื่องหมายว่าส่งแล้ว: "${target.title}"`
          : `เปลี่ยนสถานะเป็นยังไม่เริ่ม: "${target.title}"`,
    });
  };

  const handleDeleteAssignment = (assignmentId: string) => {
    const removed = state.assignments.find((a) => a.id === assignmentId);
    if (!removed) return;
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== assignmentId),
    }));
    showToast({
      message: `ลบงาน "${removed.title}" แล้ว`,
      undoLabel: 'เลิกทำ',
      onUndo: () => {
        setState((prev) => ({
          ...prev,
          assignments: [removed, ...prev.assignments],
        }));
      },
    });
  };

  const handleExport = () => {
    exportPlannerJson(state);
    showToast({ message: 'ส่งออกไฟล์สำรองข้อมูลเรียบร้อยแล้ว' });
  };

  const handleClearAll = () => {
    const snapshot = state;
    setState({ courses: [], assignments: [] });
    setConfirmClearAll(false);
    showToast({
      message: 'ล้างข้อมูลทั้งหมดเรียบร้อยแล้ว',
      undoLabel: 'กู้คืน',
      onUndo: () => setState(snapshot),
    });
  };

  const pendingCount = state.assignments.filter((a) => a.status !== 'done').length;

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? 'ภาพรวม';

  return (
    <div className="flex min-h-screen bg-cream-canvas text-ink">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[252px] shrink-0 flex-col justify-between border-r border-cream-border bg-cream-surface md:flex">
        <div>
          {/* Brand Zone */}
          <div className="flex h-[68px] items-center gap-2.5 border-b border-cream-border px-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-lavender-100 text-lavender-700">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight text-ink whitespace-nowrap">
              VelvetPlan
            </span>
          </div>

          {/* Primary Menu */}
          <nav className="space-y-1 p-3" aria-label="เมนูหลัก">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-lavender-50 text-lavender-700'
                      : 'text-ink-muted hover:bg-cream-muted/70 hover:text-ink'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${
                        isActive ? 'text-lavender-600' : 'text-ink-subtle'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'assignments' && pendingCount > 0 && (
                    <span className="tabular-nums text-xs text-ink-subtle">
                      {pendingCount}
                    </span>
                  )}
                  {item.id === 'schedule' && state.courses.length > 0 && (
                    <span className="tabular-nums text-xs text-ink-subtle">
                      {state.courses.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Utility Footer */}
        <div className="space-y-1 border-t border-cream-border p-3">
          <button
            type="button"
            onClick={handleExport}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-ink-muted transition-colors hover:bg-cream-muted/70 hover:text-ink whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 text-ink-subtle" />
            ส่งออกข้อมูลสำรอง
          </button>

          {confirmClearAll ? (
            <div className="flex items-center justify-between rounded-xl bg-[#FDF2F4] px-3 py-2 text-xs">
              <span className="text-[#B91C47]">ยืนยันล้างทั้งหมด?</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="font-semibold text-[#B91C47] hover:underline"
                >
                  ล้าง
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="text-ink-muted hover:text-ink"
                >
                  ไม่
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-ink-muted transition-colors hover:bg-[#FDF2F4] hover:text-[#B91C47] whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5 text-ink-subtle" />
              ล้างข้อมูลทั้งหมด
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-4 border-b border-cream-border bg-cream-canvas/90 px-4 backdrop-blur-sm sm:px-8 md:h-[68px]">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Mobile Brand Mark */}
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lavender-100 text-lavender-700 md:hidden">
              <BookOpen className="h-4 w-4" />
            </div>
            <h1 className="truncate text-base font-semibold text-ink sm:text-lg">
              {activeNavLabel}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeTab === 'schedule' ? (
              <button
                type="button"
                onClick={() => openAddCourse(1, '09:00')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-lavender-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                เพิ่มรายวิชา
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAddAssignment()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-lavender-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-lavender-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                เพิ่มการบ้าน
              </button>
            )}
          </div>
        </header>

        {/* Scrollable Viewport */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 pb-24 sm:px-8 sm:py-8 md:pb-10">
          {activeTab === 'overview' && (
            <OverviewView
              courses={state.courses}
              assignments={state.assignments}
              onNavigate={setActiveTab}
              onAddAssignment={() => openAddAssignment()}
              onAddCourse={() => openAddCourse(1, '09:00')}
              onEditAssignment={openEditAssignment}
              onToggleAssignmentDone={handleToggleAssignmentDone}
              onEditCourse={openEditCourse}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              courses={state.courses}
              onAddCourse={openAddCourse}
              onEditCourse={openEditCourse}
              onDeleteCourse={handleDeleteCourse}
            />
          )}

          {activeTab === 'assignments' && (
            <AssignmentsView
              courses={state.courses}
              assignments={state.assignments}
              onAddAssignment={() => openAddAssignment()}
              onEditAssignment={openEditAssignment}
              onDeleteAssignment={handleDeleteAssignment}
              onUpdateStatus={handleUpdateAssignmentStatus}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              courses={state.courses}
              assignments={state.assignments}
              onAddAssignmentForDate={(dateKey) => openAddAssignment(dateKey)}
              onEditAssignment={openEditAssignment}
              onToggleAssignmentDone={handleToggleAssignmentDone}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="เมนูหลักบนมือถือ"
        className="fixed bottom-0 left-0 right-0 z-30 grid h-[64px] grid-cols-4 border-t border-cream-border bg-cream-surface md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                isActive ? 'text-lavender-700' : 'text-ink-muted'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${isActive ? 'text-lavender-600' : 'text-ink-subtle'}`}
              />
              <span className="whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <CourseModal
        isOpen={courseModalOpen}
        initialCourse={editingCourse}
        defaultDay={courseDefaultDay}
        defaultStartTime={courseDefaultStart}
        onClose={() => setCourseModalOpen(false)}
        onSave={handleSaveCourse}
        onDelete={handleDeleteCourse}
      />

      <AssignmentModal
        isOpen={assignmentModalOpen}
        courses={state.courses}
        initialAssignment={editingAssignment}
        defaultDueDate={assignmentDefaultDate}
        onClose={() => setAssignmentModalOpen(false)}
        onSave={handleSaveAssignment}
        onDelete={handleDeleteAssignment}
      />

      {/* Non-blocking Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-3 rounded-xl bg-ink px-4 py-2.5 text-sm text-white shadow-lg md:bottom-6"
        >
          <span className="truncate">{toast.message}</span>
          {toast.undoLabel && toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo?.();
                setToast(null);
              }}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#D6C8F4] transition-colors hover:text-white whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {toast.undoLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
