/**
 * context/AttendanceContext.js
 * Global attendance records state
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

// Mock historical attendance data
const MOCK_HISTORY = [
  { id: 1, name: 'Parv Verma',     date: '01 Apr 2026', time: '09:12 AM', status: 'Present' },
  { id: 2, name: 'Aisha',     date: '01 Apr 2026', time: '09:14 AM', status: 'Present' },
  { id: 3, name: 'Rohan Sharma',   date: '01 Apr 2026', time: '09:15 AM', status: 'Present' },
  { id: 4, name: 'Priya Nair',     date: '01 Apr 2026', time: '09:20 AM', status: 'Late'    },
  { id: 5, name: 'Dev Mehta',      date: '31 Mar 2026', time: '10:05 AM', status: 'Present' },
  { id: 6, name: 'Sneha Reddy',    date: '31 Mar 2026', time: '10:07 AM', status: 'Present' },
  { id: 7, name: 'Aryan Gupta',    date: '31 Mar 2026', time: '10:12 AM', status: 'Absent'  },
  { id: 8, name: 'Meera Iyer',     date: '30 Mar 2026', time: '09:55 AM', status: 'Present' },
  { id: 9, name: 'Kabir Singh',    date: '30 Mar 2026', time: '09:58 AM', status: 'Present' },
  { id: 10, name: 'Tanvi Joshi',   date: '30 Mar 2026', time: '10:30 AM', status: 'Late'    },
];

const AttendanceContext = createContext(null);

export function AttendanceProvider({ children }) {
  const [records, setRecords] = useState(MOCK_HISTORY);
  const [lastMarked, setLastMarked] = useState(null);

  const addRecord = useCallback((record) => {
    const newRecord = {
      id: Date.now(),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      ...record,
    };
    setRecords(prev => [newRecord, ...prev]);
    setLastMarked(newRecord);
    return newRecord;
  }, []);

  const totalPresent = records.filter(r => r.status === 'Present').length;
  const totalToday = records.filter(r => {
    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    return r.date === today;
  }).length;

  return (
    <AttendanceContext.Provider value={{
      records,
      addRecord,
      lastMarked,
      totalPresent,
      totalToday,
      totalRecords: records.length,
    }}>
      {children}
    </AttendanceContext.Provider>
  );
}

export const useAttendance = () => {
  const ctx = useContext(AttendanceContext);
  if (!ctx) throw new Error('useAttendance must be used within AttendanceProvider');
  return ctx;
};
