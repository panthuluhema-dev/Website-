import React, { useState, useMemo } from 'react';
import {
  Scale,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { Hearing } from '../../types';

export const CalendarView: React.FC = () => {
  const {
    hearings,
    navigateToCase,
    setNewHearingModalOpen,
  } = useNPA();

  const [viewMode, setViewMode] = useState<'month' | 'list'>('month');
  const [currentYear, setCurrentYear] = useState(2025);
  const [currentMonth, setCurrentMonth] = useState(4); // 0-indexed, 4 = May 2025
  const [tribunalFilter, setTribunalFilter] = useState('ALL');

  // Month navigation
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  // Tribunals for filter
  const uniqueTribunals = useMemo(() => {
    return Array.from(new Set(hearings.map((h) => h.tribunalName)));
  }, [hearings]);

  // Filtered hearings
  const filteredHearings = useMemo(() => {
    return hearings.filter((h) => {
      if (tribunalFilter !== 'ALL' && h.tribunalName !== tribunalFilter) return false;
      return true;
    }).sort((a, b) => a.hearingDate.localeCompare(b.hearingDate));
  }, [hearings, tribunalFilter]);

  // Calendar days generation
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun

  const calendarDays = useMemo(() => {
    const days: { dayNumber: number; dateStr: string; hearings: Hearing[] }[] = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayHearings = filteredHearings.filter((h) => h.hearingDate === dateStr);
      days.push({
        dayNumber: i,
        dateStr,
        hearings: dayHearings,
      });
    }
    return days;
  }, [currentYear, currentMonth, daysInMonth, filteredHearings]);

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              JUDICIAL CALENDAR
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono font-semibold">
              {hearings.length} Scheduled Hearings
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Tribunal Hearing & Calendar Management</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Live docket across DRT-I/II/III Benches, NCLT Benches, and Securitisation Applications.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                viewMode === 'month' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Month Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Docket List
            </button>
          </div>

          <button
            onClick={() => setNewHearingModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Hearing</span>
          </button>
        </div>
      </div>

      {/* Filter and Month Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
        {/* Month Navigation */}
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-colors"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-sm font-bold text-slate-900 font-mono">
            {monthNames[currentMonth]} {currentYear}
          </div>
          <button
            onClick={nextMonth}
            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 transition-colors"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setCurrentYear(2025);
              setCurrentMonth(4);
            }}
            className="text-[11px] text-blue-600 font-medium hover:underline px-2"
          >
            Go to May 2025
          </button>
        </div>

        {/* Tribunal Filter */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-600 font-medium">Filter Tribunal:</span>
          <select
            value={tribunalFilter}
            onChange={(e) => setTribunalFilter(e.target.value)}
            className="bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:bg-white"
          >
            <option value="ALL">All Tribunals</option>
            {uniqueTribunals.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* View Mode: Month Calendar Grid */}
      {viewMode === 'month' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold uppercase text-slate-600 py-2.5">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-200 font-sans">
            {/* Blank offset days */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[110px] bg-slate-50/50 p-2 text-slate-400" />
            ))}

            {/* Active Days */}
            {calendarDays.map((d) => {
              const hasHearings = d.hearings.length > 0;
              return (
                <div
                  key={d.dateStr}
                  className={`min-h-[110px] p-2 transition-colors ${
                    hasHearings ? 'bg-blue-50/30 hover:bg-blue-50/60' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-bold ${
                        hasHearings ? 'text-blue-700' : 'text-slate-500'
                      }`}
                    >
                      {d.dayNumber}
                    </span>
                    {hasHearings && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                  </div>

                  {/* Hearing Chips */}
                  <div className="mt-1.5 space-y-1">
                    {d.hearings.map((h) => (
                      <div
                        key={h.id}
                        onClick={() => navigateToCase(h.caseId)}
                        className="p-1 rounded bg-slate-50 hover:bg-blue-50 border border-slate-200 cursor-pointer text-[10px] transition-colors shadow-2xs"
                        title={`${h.borrowerName} (${h.caseNumber}) at ${h.tribunalName} - ${h.hearingPurpose}`}
                      >
                        <div className="font-semibold text-slate-900 truncate">{h.borrowerName}</div>
                        <div className="text-[9px] text-blue-700 font-mono flex items-center justify-between">
                          <span>{h.hearingTime}</span>
                          <span className="truncate max-w-[60px]">{h.caseCategory}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View Mode: Docket List */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          {filteredHearings.map((h) => (
            <div
              key={h.id}
              onClick={() => navigateToCase(h.caseId)}
              className="p-4 bg-white border border-slate-200 rounded-xl hover:border-blue-400 cursor-pointer transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">{h.borrowerName}</span>
                  <span className="text-xs font-mono text-blue-700">({h.caseNumber})</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {h.caseCategory}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-semibold">
                    {h.status}
                  </span>
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-2">
                  <Scale className="w-3.5 h-3.5 text-blue-600" />
                  <span>{h.tribunalName} ({h.bench})</span>
                  <span>•</span>
                  <span>Counsel: <strong className="text-slate-800">{h.advocateName}</strong></span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  <strong>Purpose:</strong> {h.hearingPurpose}
                </p>
                {h.nextAction && (
                  <div className="text-xs text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200 w-fit">
                    <strong>Next Action:</strong> {h.nextAction}
                  </div>
                )}
              </div>

              <div className="text-right shrink-0">
                <div className="text-sm font-mono font-bold text-slate-900">{h.hearingDate}</div>
                <div className="text-xs text-slate-500 font-mono mt-0.5">{h.hearingTime}</div>
                <span className="text-[11px] text-blue-600 hover:underline inline-block mt-2 font-medium">
                  Open Case File →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
