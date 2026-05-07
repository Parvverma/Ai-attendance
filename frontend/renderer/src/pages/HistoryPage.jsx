/**
 * pages/HistoryPage.jsx
 * Attendance history table with search and filter
 */

import React, { useState, useMemo } from 'react';
import { useAttendance } from '../context/AttendanceContext';
import './HistoryPage.css';

const STATUS_FILTERS = ['All', 'Present', 'Late', 'Absent'];

export default function HistoryPage() {
  const { records, totalPresent, totalRecords } = useAttendance();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('desc'); // newest first

  const filtered = useMemo(() => {
    let data = [...records];

    // Search by name or date
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.date.toLowerCase().includes(q)
      );
    }

    // Status filter
    if (statusFilter !== 'All') {
      data = data.filter(r => r.status === statusFilter);
    }

    // Sort by ID as proxy for time (IDs are timestamps for new, sequential for old mock)
    data.sort((a, b) => sortOrder === 'desc' ? b.id - a.id : a.id - b.id);

    return data;
  }, [records, search, statusFilter, sortOrder]);

  // Quick stats
  const absent  = records.filter(r => r.status === 'Absent').length;
  const late    = records.filter(r => r.status === 'Late').length;
  const pct     = totalRecords ? Math.round((totalPresent / totalRecords) * 100) : 0;

  return (
    <div className="history-root">
      {/* Header */}
      <div className="history-header animate-fadeInUp">
        <div>
          <h1 className="history-title">Attendance History</h1>
          <p className="history-subtitle">Complete log of all attendance records</p>
        </div>
        <div className="history-quick-stats">
          <div className="qs-item">
            <span className="qs-val">{totalRecords}</span>
            <span className="qs-lbl">Total</span>
          </div>
          <div className="qs-divider" />
          <div className="qs-item">
            <span className="qs-val qs-green">{totalPresent}</span>
            <span className="qs-lbl">Present</span>
          </div>
          <div className="qs-divider" />
          <div className="qs-item">
            <span className="qs-val qs-yellow">{late}</span>
            <span className="qs-lbl">Late</span>
          </div>
          <div className="qs-divider" />
          <div className="qs-item">
            <span className="qs-val qs-red">{absent}</span>
            <span className="qs-lbl">Absent</span>
          </div>
          <div className="qs-divider" />
          <div className="qs-item">
            <span className="qs-val qs-blue">{pct}%</span>
            <span className="qs-lbl">Rate</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="history-toolbar animate-fadeInUp" style={{ animationDelay: '80ms' }}>
        {/* Search */}
        <div className="search-wrap">
          <span className="search-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </span>
          <input
            className="search-input"
            placeholder="Search by name or date..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}>×</button>
          )}
        </div>

        {/* Status filter chips */}
        <div className="filter-chips">
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              className={`filter-chip ${statusFilter === s ? 'active' : ''} chip-${s.toLowerCase()}`}
              onClick={() => setStatusFilter(s)}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Sort toggle */}
        <button
          className="sort-btn"
          onClick={() => setSortOrder(o => o === 'desc' ? 'asc' : 'desc')}
          title="Toggle sort order"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {sortOrder === 'desc'
              ? <><path d="M3 9l4-4 4 4"/><path d="M7 5v14"/><path d="M21 15l-4 4-4-4"/><path d="M17 19V5"/></>
              : <><path d="M3 15l4 4 4-4"/><path d="M7 19V5"/><path d="M21 9l-4-4-4 4"/><path d="M17 5v14"/></>
            }
          </svg>
          {sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}
        </button>
      </div>

      {/* Table */}
      <div className="table-wrap animate-fadeInUp" style={{ animationDelay: '160ms' }}>
        {filtered.length === 0 ? (
          <div className="table-empty">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <p>No records match your filters</p>
            <button className="cam-btn secondary" onClick={() => { setSearch(''); setStatusFilter('All'); }}>
              Clear filters
            </button>
          </div>
        ) : (
          <table className="att-table">
            <thead>
              <tr>
                <th className="col-num">#</th>
                <th className="col-name">Student Name</th>
                <th className="col-date">Date</th>
                <th className="col-time">Time</th>
                <th className="col-status">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, idx) => (
                <tr
                  key={r.id}
                  className="table-row animate-fadeInUp"
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <td className="col-num">
                    <span className="row-num">{idx + 1}</span>
                  </td>
                  <td className="col-name">
                    <div className="name-cell">
                      <div className="name-avatar">{r.name.charAt(0)}</div>
                      <span className="name-text">{r.name}</span>
                    </div>
                  </td>
                  <td className="col-date">
                    <span className="mono-text">{r.date}</span>
                  </td>
                  <td className="col-time">
                    <span className="mono-text">{r.time}</span>
                  </td>
                  <td className="col-status">
                    <span className={`status-badge status-${r.status.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer count */}
      <div className="table-footer animate-fadeIn">
        Showing {filtered.length} of {records.length} records
      </div>
    </div>
  );
}
