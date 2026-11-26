import React from 'react';
import { Link } from 'react-router-dom';
import { User, Award, BookOpen, GraduationCap, ChevronRight } from 'lucide-react';
import { useStudent } from '../contexts/StudentContext';
import { buildCalendarUrl, buildProcedureUrl } from '../utils/crossTabLinks';

interface Props {
  compact?: boolean;
}

export const AcademicStatusStrip: React.FC<Props> = ({ compact = false }) => {
  const { student } = useStudent();

  if (compact) {
    return (
      <div className="bg-white border-b border-dut-outline-variant py-1.5 px-4 sm:px-6 text-xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-700 min-w-0">
            <User className="w-3.5 h-3.5 text-dut-700 shrink-0" />
            <span className="font-semibold text-slate-900 truncate">{student.fullName}</span>
            <span className="font-mono text-[11.5px] text-slate-500 tabular-nums">
              ({student.studentCode})
            </span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <Link
              to={buildCalendarUrl()}
              className="hidden sm:inline text-slate-600 hover:text-dut-800 hover:underline truncate"
            >
              {student.className} — {student.faculty}
            </Link>
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <Link
              to={buildProcedureUrl(1)}
              title="Xem đối soát tiêu chuẩn học bổng"
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-dut-800 transition-colors"
            >
              <span>ĐTBCHK:</span>
              <strong className="font-mono text-dut-800">{Number(student.gpa).toFixed(2)}</strong>
              <span className="text-slate-300">•</span>
              <span>ĐRL:</span>
              <strong className="font-mono text-emerald-700">{student.trainingPoint}</strong>
            </Link>
            <span className="text-slate-300">|</span>
            <span className="text-slate-600">
              TC:{' '}
              <strong className="font-mono text-slate-900">
                {student.accumulatedCredits}/{student.totalCredits}
              </strong>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-dut-outline-variant py-2.5 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-y-2 gap-x-4 text-xs">
        {/* Student Info -> Calendar link */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-dut-surface-container border border-dut-outline-variant text-dut-800 flex items-center justify-center shrink-0">
            <User className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-slate-900 text-[13px]">{student.fullName}</span>
            <span className="text-slate-500 ml-1.5 font-mono text-[11.5px] tabular-nums">
              ({student.studentCode})
            </span>
            <span className="hidden sm:inline text-slate-300 mx-2">•</span>
            <Link
              to={buildCalendarUrl()}
              title="Xem lịch học vụ theo lớp & khoa"
              className="hidden sm:inline-flex items-center gap-0.5 text-slate-600 hover:text-dut-800 hover:underline font-medium"
            >
              <span>
                {student.className} — {student.faculty}
              </span>
            </Link>
          </div>
        </div>

        {/* Academic metrics -> Scholarship check shortcut */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-slate-700 tabular-nums">
          <Link
            to={buildProcedureUrl(1)}
            title="Đối soát điều kiện học bổng với điểm hiện tại"
            className="group flex items-center gap-1.5 hover:text-dut-800 transition-colors"
          >
            <Award className="w-3.5 h-3.5 text-dut-700" />
            <span className="text-slate-500">ĐTBCHK:</span>
            <span className="font-mono font-semibold text-dut-800 bg-dut-50 border border-dut-200/80 px-1.5 py-0.5 rounded text-[11.5px]">
              {Number(student.gpa).toFixed(2)}
            </span>
          </Link>

          <Link
            to={buildProcedureUrl(1)}
            title="Đối soát điều kiện học bổng với điểm rèn luyện"
            className="flex items-center gap-1.5 hover:text-emerald-800 transition-colors"
          >
            <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
            <span className="text-slate-500">ĐRL:</span>
            <span className="font-mono font-semibold text-emerald-800 bg-emerald-50/80 border border-emerald-200/80 px-1.5 py-0.5 rounded text-[11.5px]">
              {student.trainingPoint} đ
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-500">Tín chỉ:</span>
            <span className="font-mono font-semibold text-slate-900 text-[12px]">
              {student.accumulatedCredits}/{student.totalCredits}
            </span>
          </div>

          <Link
            to={buildProcedureUrl(1)}
            className="hidden md:inline-flex items-center gap-0.5 text-xs font-semibold text-dut-700 hover:text-dut-900 hover:underline"
          >
            <span>Xét học bổng</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
