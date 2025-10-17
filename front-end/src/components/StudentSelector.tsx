import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Loader2, Search, UserRound } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getStudentsList } from '@/lib/api';

interface Student {
  id: string;
  name: string;
  parentId: string;
}

interface StudentSelectorProps {
  value?: string;
  onValueChange: (studentId: string, student: Student) => void;
  placeholder?: string;
}

export function StudentSelector({
  value,
  onValueChange,
  placeholder = '选择学员',
}: StudentSelectorProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuPosition, setMenuPosition] = useState<
    | {
        top: number;
        left: number;
        width: number;
        placement: 'top' | 'bottom';
        availableHeight: number;
      }
    | null
  >(null);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const studentsList = await getStudentsList();
        setStudents(studentsList);
      } catch (err) {
        console.error('加载学员列表失败:', err);
        setError('学员列表获取失败，请检查网络或稍后再试');
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeydown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) {
      setMenuPosition(null);
      return;
    }

    const updatePosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const gap = 8;
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom - gap;
      const spaceAbove = rect.top - gap;

      let placement: 'top' | 'bottom' = 'bottom';
      if (spaceBelow < 260 && spaceAbove > spaceBelow) {
        placement = 'top';
      }

      const desiredMin = 240;
      const desiredMax = 360;
      const availableHeightBase = placement === 'bottom' ? spaceBelow : spaceAbove;
      const clampedHeight = Math.min(Math.max(availableHeightBase, desiredMin), desiredMax);

      setMenuPosition({
        top: placement === 'bottom' ? rect.bottom + gap : rect.top - gap,
        left: rect.left,
        width: rect.width,
        placement,
        availableHeight: clampedHeight,
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === value) ?? null,
    [students, value],
  );

  const filteredStudents = useMemo(() => {
    if (!search.trim()) return students;
    return students.filter((student) =>
      student.name.toLowerCase().includes(search.trim().toLowerCase()),
    );
  }, [students, search]);

  const handleSelect = (student: Student) => {
    onValueChange(student.id, student);
    setOpen(false);
  };

  const renderContent = (maxHeight: number) => {
    if (loading) {
      return (
        <div className="flex items-center justify-center gap-2 py-4 text-sm text-cyan-300">
          <Loader2 className="h-4 w-4 animate-spin" />
          正在加载学员…
        </div>
      );
    }

    if (error) {
      return <div className="px-3 py-4 text-sm text-rose-400">{error}</div>;
    }

    if (students.length === 0) {
      return <div className="px-3 py-4 text-sm text-cyan-300/70">暂未录入学员，请先完成建档。</div>;
    }

    if (filteredStudents.length === 0) {
      return <div className="px-3 py-4 text-sm text-cyan-300/70">未找到匹配的学员。</div>;
    }

    return (
      <ScrollArea style={{ maxHeight }}>
        <div className="py-1">
          {filteredStudents.map((student) => (
            <button
              key={student.id}
              type="button"
              onClick={() => handleSelect(student)}
              className={`flex w-full items-center gap-3 px-3 py-3 text-left text-sm transition-all hover:bg-cyan-500/20 ${
                value === student.id ? 'bg-cyan-500/30 text-cyan-100' : 'text-cyan-200/80 hover:text-cyan-100'
              }`}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300">
                <UserRound className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{student.name}</p>
                <p className="text-xs text-cyan-400/70">家长编号：{student.parentId}</p>
              </div>
            </button>
          ))}
        </div>
      </ScrollArea>
    );
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        ref={triggerRef}
        className="flex w-full items-center justify-between rounded-xl border border-cyan-500/50 bg-slate-800/80 px-4 py-3 text-sm font-medium text-cyan-100 shadow-lg shadow-cyan-500/20 backdrop-blur transition-all hover:border-cyan-400/70 hover:bg-slate-700/90 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/30"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300">
            <UserRound className="h-4 w-4" />
          </div>
          <span className="truncate">{selectedStudent ? selectedStudent.name : placeholder}</span>
        </div>
        <ChevronDown className={`h-4 w-4 text-cyan-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: menuPosition.top,
              left: menuPosition.left,
              width: menuPosition.width,
              transform: menuPosition.placement === 'top' ? 'translateY(-100%)' : undefined,
            }}
            className="z-50 rounded-xl border border-cyan-500/50 bg-slate-800/95 shadow-2xl shadow-cyan-500/30 backdrop-blur"
          >
            <div className="flex items-center gap-2 border-b border-cyan-500/30 px-3 py-2">
              <Search className="h-4 w-4 text-cyan-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="搜索学员姓名"
                className="h-8 border-0 bg-transparent px-0 text-sm text-cyan-100 placeholder:text-cyan-500 focus-visible:ring-0"
              />
            </div>
            <div style={{ maxHeight: Math.max(menuPosition.availableHeight - 44, 160) }}>
              {renderContent(Math.max(menuPosition.availableHeight - 44, 160))}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

