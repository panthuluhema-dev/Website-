import React, { useState } from 'react';
import {
  Gavel,
  Phone,
  Mail,
  MapPin,
  Plus,
  Search,
} from 'lucide-react';
import { useNPA } from '../../context/NPAContext';

export const AdvocateDirectoryView: React.FC = () => {
  const { advocates, cases, navigateToCase, addAdvocate } = useNPA();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddAdvocateOpen, setAddAdvocateOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [barReg, setBarReg] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [tribunalsHandled, setTribunalsHandled] = useState('DRT-I & II Mumbai, NCLT Mumbai');
  const [remarks, setRemarks] = useState('');

  const filteredAdvocates = advocates.filter((a) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        a.name.toLowerCase().includes(q) ||
        a.barRegistrationNumber.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAdvocate({
      name,
      barRegistrationNumber: barReg || 'MAH/TEMP/2025',
      contactNumber: phone || '+91 9800000000',
      email: email || 'counsel@law.in',
      officeAddress: officeAddress || city,
      city: city || 'Mumbai',
      tribunalsHandled: tribunalsHandled.split(',').map((s) => s.trim()),
      assignedCaseIds: [],
      pendingWorkCount: 0,
      lastCommunicationDate: new Date().toISOString().split('T')[0],
      remarks: remarks || 'Newly empanelled legal counsel.',
    });
    setAddAdvocateOpen(false);
    setName('');
  };

  return (
    <div className="w-full px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-700 uppercase tracking-wider">
              PANEL COUNSEL DIRECTORY
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono font-semibold">
              {advocates.length} Empanelled Advocates
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">Advocate & Panel Legal Management</h1>
          <p className="text-xs text-slate-600 mt-1 max-w-2xl">
            Track empanelled advocate rosters, bar registration numbers, hearing commitments, and assigned case quotas.
          </p>
        </div>

        <button
          onClick={() => setAddAdvocateOpen(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Empanel Advocate</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by advocate name, bar registration, city..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-white text-xs text-slate-900 placeholder-slate-400 rounded-lg border border-slate-300 focus:outline-none focus:border-blue-500 shadow-xs"
        />
      </div>

      {/* Advocates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAdvocates.map((a) => {
          // Count actual assigned cases from cases array
          const linkedCases = cases.filter(
            (c) => c.advocateName.toLowerCase().includes(a.name.toLowerCase().split(' ')[1] || a.name.toLowerCase())
          );

          return (
            <div
              key={a.id}
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-all space-y-4 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {a.barRegistrationNumber}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {linkedCases.length} Active Cases
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mt-2 flex items-center gap-2">
                  <Gavel className="w-4 h-4 text-slate-700" />
                  <span>{a.name}</span>
                </h3>
                <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{a.city} • {a.officeAddress}</span>
                </div>
              </div>

              <div className="space-y-1 text-xs text-slate-700 font-mono">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{a.contactNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{a.email}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 text-xs">
                <span className="text-[10px] uppercase font-semibold text-slate-500 block mb-1">
                  Tribunals Handled:
                </span>
                <div className="flex flex-wrap gap-1">
                  {a.tribunalsHandled.map((t) => (
                    <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-sans">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Linked cases sample */}
              {linkedCases.length > 0 && (
                <div className="pt-2 border-t border-slate-100 text-[10px]">
                  <span className="text-slate-500 uppercase font-semibold block mb-1">
                    Sample Assigned Matters:
                  </span>
                  <div className="space-y-1">
                    {linkedCases.slice(0, 2).map((c) => (
                      <button
                        key={c.id}
                        onClick={() => navigateToCase(c.id)}
                        className="w-full text-left p-1 bg-slate-50 hover:bg-slate-100 text-blue-700 rounded truncate block border border-slate-200"
                      >
                        {c.caseNumber} - {c.borrowerName}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empanel Modal */}
      {isAddAdvocateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-5 space-y-3 shadow-xl"
          >
            <h3 className="text-sm font-bold text-slate-900">Empanel New Legal Counsel</h3>
            <div>
              <label className="text-xs text-slate-600 block mb-1 font-medium">Advocate Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Adv. Amit Singhania"
                className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-600 block mb-1 font-medium">Bar Reg Number</label>
                <input
                  type="text"
                  value={barReg}
                  onChange={(e) => setBarReg(e.target.value)}
                  placeholder="e.g. D/1824/2012"
                  className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 block mb-1 font-medium">City / Bench</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. New Delhi"
                  className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:bg-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-600 block mb-1 font-medium">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9811..."
                  className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-600 block mb-1 font-medium">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="counsel@chambers.in"
                  className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1 font-medium">Tribunals Handled</label>
              <input
                type="text"
                value={tribunalsHandled}
                onChange={(e) => setTribunalsHandled(e.target.value)}
                className="w-full bg-slate-50 text-xs text-slate-900 p-2 rounded-lg border border-slate-300 focus:outline-none focus:bg-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddAdvocateOpen(false)}
                className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
              >
                Save & Empanel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
