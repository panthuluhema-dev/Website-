import React, { useState } from 'react';
import {
  Plus,
  Trash2,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { TaskItem } from '../../types';

export const TaskBoardView: React.FC = () => {
  const {
    tasks,
    updateTaskStatus,
    deleteTask,
    setNewTaskModalOpen,
    navigateToCase,
    currentUser,
  } = useNPA();

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  const columns: { status: TaskItem['status']; label: string; color: string; badgeColor: string }[] = [
    { status: 'Not Started', label: 'Not Started', color: 'border-slate-200 bg-slate-100/60', badgeColor: 'bg-slate-200 text-slate-700' },
    { status: 'In Progress', label: 'In Progress', color: 'border-blue-200 bg-blue-50/50', badgeColor: 'bg-blue-100 text-blue-800' },
    { status: 'Waiting', label: 'Waiting / Registry', color: 'border-amber-200 bg-amber-50/50', badgeColor: 'bg-amber-100 text-amber-900' },
    { status: 'Completed', label: 'Completed', color: 'border-emerald-200 bg-emerald-50/50', badgeColor: 'bg-emerald-100 text-emerald-800' },
  ];

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              OPERATIONS KANBAN
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono font-semibold">
              {tasks.length} Action Items
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Recovery Task & Workflow Management</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Track statutory compliance tasks, valuation surveys, advocate drafts, and DRT recovery certificate filings.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Board
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              List
            </button>
          </div>

          <button
            onClick={() => setNewTaskModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status);
            return (
              <div
                key={col.status}
                className={`rounded-xl border ${col.color} p-4 flex flex-col min-h-[500px] shadow-xs`}
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800">
                    {col.label}
                  </h3>
                  <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${col.badgeColor}`}>
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {colTasks.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400 font-mono">
                      No tasks
                    </div>
                  ) : (
                    colTasks.map((t) => (
                      <div
                        key={t.id}
                        className="p-3.5 bg-white border border-slate-200 hover:border-slate-300 rounded-lg shadow-xs space-y-2 transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-900 leading-snug">{t.title}</h4>
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold uppercase shrink-0 ${
                              t.priority === 'Critical'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : t.priority === 'High'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {t.priority}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed font-sans">
                          {t.description}
                        </p>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                          <button
                            onClick={() => navigateToCase(t.caseId)}
                            className="text-blue-600 hover:underline font-medium truncate max-w-[120px]"
                          >
                            {t.borrowerName}
                          </button>
                          <span className="font-mono">{t.deadline}</span>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-slate-500">
                            {t.assignedOfficer.split(' ')[0]}
                          </span>
                          <select
                            value={t.status}
                            onChange={(e) => updateTaskStatus(t.id, e.target.value as any)}
                            className="bg-slate-50 text-[10px] text-slate-800 border border-slate-300 rounded px-1.5 py-0.5 focus:outline-none focus:bg-white"
                          >
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Waiting">Waiting</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-semibold">
                <th className="py-3 px-4">Task Details</th>
                <th className="py-3 px-4">Case / Borrower</th>
                <th className="py-3 px-4">Assigned Officer</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-sans">
              {tasks.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-bold text-slate-900 text-xs">{t.title}</div>
                    <div className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">{t.description}</div>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => navigateToCase(t.caseId)}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      {t.borrowerName}
                    </button>
                    <div className="text-[10px] text-slate-500 font-mono">{t.caseNumber}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{t.assignedOfficer}</td>
                  <td className="py-3 px-4 font-mono text-slate-700">{t.deadline}</td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {t.priority}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={t.status}
                      onChange={(e) => updateTaskStatus(t.id, e.target.value as any)}
                      className="bg-slate-50 text-xs text-slate-800 border border-slate-300 rounded px-2 py-1 focus:bg-white"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Waiting">Waiting</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {currentUser.role === 'Super Admin' && (
                      <button
                        onClick={() => deleteTask(t.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
