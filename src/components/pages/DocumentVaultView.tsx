import React, { useState, useMemo } from 'react';
import {
  Search,
  Download,
  Plus,
  Trash2,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';

export const DocumentVaultView: React.FC = () => {
  const { documents, setUploadDocModalOpen, deleteDocument, navigateToCase, currentUser } = useNPA();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  const categories = useMemo(() => {
    return Array.from(new Set(documents.map((d) => d.category)));
  }, [documents]);

  const filteredDocs = useMemo(() => {
    return documents.filter((d) => {
      if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          d.title.toLowerCase().includes(q) ||
          d.borrowerName.toLowerCase().includes(q) ||
          d.caseNumber.toLowerCase().includes(q) ||
          d.fileName.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => b.uploadDate.localeCompare(a.uploadDate));
  }, [documents, categoryFilter, searchQuery]);

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              LEGAL DOCUMENT REPOSITORY
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono font-semibold">
              {documents.length} Encrypted Files
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Document Vault & Pleadings Management</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Central repository for loan agreements, SARFAESI notices, written statements, tribunal orders, and OTS sanction letters.
          </p>
        </div>

        <button
          onClick={() => setUploadDocModalOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search documents by title, borrower, file name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 text-xs text-slate-900 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-600 font-medium">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-50 text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:bg-white"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map((d) => (
          <div
            key={d.id}
            className="p-4 bg-white border border-slate-200 rounded-xl space-y-3 hover:border-slate-300 transition-all flex flex-col justify-between shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {d.category}
                </span>
                <span className="text-[10px] font-mono text-slate-500">{d.fileSize}</span>
              </div>
              <h3 className="text-xs font-bold text-slate-900 mt-2 leading-snug">{d.title}</h3>
              <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                {d.description}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 text-[10px] space-y-1">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => navigateToCase(d.caseId)}
                  className="text-blue-600 hover:underline truncate max-w-[160px] font-medium"
                >
                  {d.borrowerName}
                </button>
                <span className="font-mono text-slate-500">{d.uploadDate}</span>
              </div>
              <div className="text-slate-500 flex items-center justify-between pt-1">
                <span>By: {d.uploadedBy}</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      const blob = new Blob([`Statutory Recovery Document: ${d.title}\nCase: ${d.caseNumber}\nBorrower: ${d.borrowerName}\nCategory: ${d.category}\nSecurity: Institutional Encrypted Archive`], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = d.fileName;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors"
                    title="Download document copy"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  {currentUser.role === 'Super Admin' && (
                    <button
                      onClick={() => deleteDocument(d.id)}
                      className="p-1 bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 rounded transition-colors"
                      title="Delete document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
