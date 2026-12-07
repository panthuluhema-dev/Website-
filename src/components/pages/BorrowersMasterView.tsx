import React, { useState, useMemo } from 'react';
import {
  Search,
  Building,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';
import { formatINRCompact } from '../../utils/calculations';

export const BorrowersMasterView: React.FC = () => {
  const { cases, navigateToCase } = useNPA();
  const [searchQuery, setSearchQuery] = useState('');

  // Group cases by borrowerName
  const borrowers = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        companyName: string;
        phone: string;
        email: string;
        address: string;
        totalOutstanding: number;
        totalSanctioned: number;
        totalRecovered: number;
        caseCount: number;
        cases: typeof cases;
      }
    >();

    cases.forEach((c) => {
      const key = c.borrowerName;
      if (!map.has(key)) {
        map.set(key, {
          id: c.borrowerId,
          name: c.borrowerName,
          companyName: c.companyName,
          phone: c.borrowerPhone,
          email: c.borrowerEmail,
          address: c.borrowerAddress,
          totalOutstanding: 0,
          totalSanctioned: 0,
          totalRecovered: 0,
          caseCount: 0,
          cases: [],
        });
      }
      const b = map.get(key)!;
      b.totalOutstanding += c.totalOutstanding;
      b.totalSanctioned += c.sanctionedAmount;
      b.totalRecovered += c.recoveredAmount;
      b.caseCount += 1;
      b.cases.push(c);
    });

    return Array.from(map.values());
  }, [cases]);

  const filteredBorrowers = useMemo(() => {
    return borrowers.filter((b) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.name.toLowerCase().includes(q) ||
          b.companyName.toLowerCase().includes(q) ||
          b.phone.includes(q) ||
          b.email.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => b.totalOutstanding - a.totalOutstanding);
  }, [borrowers, searchQuery]);

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              CENTRAL BORROWER REGISTRY
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono font-semibold">
              {borrowers.length} Primary Borrowers
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Borrower Master & Multi-Facility Exposure</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Single view of borrower exposures across multiple accounts, co-obligants, and parallel tribunal proceedings.
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by borrower name, enterprise, telephone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-white text-xs text-slate-900 placeholder-slate-400 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 shadow-xs"
        />
      </div>

      {/* Grid of Borrowers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBorrowers.map((b) => (
          <div
            key={b.id}
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-all space-y-4 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500">ID: {b.id}</span>
                <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200 px-2 py-0.5 rounded">
                  {b.caseCount} {b.caseCount === 1 ? 'Case' : 'Cases'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-1">{b.name}</h3>
              <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{b.companyName}</span>
              </div>
            </div>

            <div className="space-y-1 text-xs text-slate-600 pt-1">
              <div className="flex items-center gap-1.5 font-mono">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{b.phone}</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span className="truncate">{b.email}</span>
              </div>
              <div className="flex items-start gap-1.5 pt-1 text-[11px] leading-tight">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-2">{b.address}</span>
              </div>
            </div>

            {/* Financials */}
            <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-2 text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-500 block font-sans">Total Debt</span>
                <span className="font-bold text-slate-900">{formatINRCompact(b.totalOutstanding)}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block font-sans">Total Recovered</span>
                <span className="font-bold text-emerald-700">{formatINRCompact(b.totalRecovered)}</span>
              </div>
            </div>

            {/* Linked Cases List */}
            <div className="pt-2 border-t border-slate-200 space-y-1">
              <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                Linked Proceedings:
              </span>
              <div className="space-y-1 max-h-24 overflow-y-auto">
                {b.cases.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => navigateToCase(c.id)}
                    className="w-full text-left p-1.5 rounded bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] flex items-center justify-between group transition-colors shadow-2xs"
                  >
                    <span className="font-mono text-blue-700 group-hover:underline truncate max-w-[150px]">
                      {c.caseNumber}
                    </span>
                    <span className="text-[9px] font-mono px-1 rounded bg-slate-100 text-slate-600 border border-slate-200">
                      {c.caseCategory}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
