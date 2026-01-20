
import React, { useState, useMemo } from 'react';
import { Assignment, AssignmentStats, Activity } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

interface ResultsDashboardProps {
  assignments: Assignment[];
  stats: AssignmentStats;
  activities: Activity[];
}

const COLORS = ['#4f46e5', '#818cf8', '#a5b4fc', '#c7d2fe', '#f43f5e'];

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ assignments, stats, activities }) => {
  const [viewMode, setViewMode] = useState<'campers' | 'activities'>('campers');

  const pieData = [
    { name: '1st Choice', value: stats.firstChoiceCount },
    { name: '2nd Choice', value: stats.secondChoiceCount },
    { name: '3rd Choice', value: stats.thirdChoiceCount },
    { name: '4th Choice', value: stats.fourthChoiceCount },
    { name: 'Unassigned', value: stats.unassignedCount },
  ];

  const barData = activities.map(act => ({
    name: act.name,
    assigned: stats.activityLoads[act.name] || 0,
    capacity: act.capacity
  }));

  const sortedAssignments = useMemo(() => [...assignments].sort((a, b) => {
    if (b.camperGrade !== a.camperGrade) return b.camperGrade - a.camperGrade;
    if (a.choiceRank === 'None') return 1;
    if (b.choiceRank === 'None') return -1;
    return (a.choiceRank as number) - (b.choiceRank as number);
  }), [assignments]);

  const attendanceLists = useMemo(() => {
    return activities.map(activity => {
      const assigned = assignments
        .filter(a => a.assignedActivity === activity.name)
        .map(a => a.camperName)
        .sort((a, b) => a.localeCompare(b));
      return {
        name: activity.name,
        campers: assigned,
        capacity: activity.capacity
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [activities, assignments]);

  const exportAttendanceCSV = () => {
    let csvContent = "Activity,Camper Name\n";
    attendanceLists.forEach(list => {
      list.campers.forEach(camper => {
        csvContent += `"${list.name}","${camper}"\n`;
      });
      if (list.campers.length === 0) {
        csvContent += `"${list.name}","(No campers assigned)"\n`;
      }
    });
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'activity_attendance_lists.csv');
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
          <p className="text-indigo-600 text-[10px] font-bold uppercase tracking-wider mb-1">Total</p>
          <p className="text-2xl font-black text-indigo-900">{stats.totalCampers}</p>
        </div>
        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
          <p className="text-emerald-600 text-[10px] font-bold uppercase tracking-wider mb-1">1st Choice</p>
          <p className="text-2xl font-black text-emerald-900">{stats.firstChoiceCount}</p>
          <p className="text-[10px] text-emerald-600">{((stats.firstChoiceCount / stats.totalCampers) * 100).toFixed(0)}% Hit</p>
        </div>
        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
          <p className="text-indigo-600 text-[10px] font-bold uppercase tracking-wider mb-1">2nd Choice</p>
          <p className="text-2xl font-black text-indigo-900">{stats.secondChoiceCount}</p>
        </div>
        <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
          <p className="text-amber-600 text-[10px] font-bold uppercase tracking-wider mb-1">3rd/4th Choice</p>
          <p className="text-2xl font-black text-amber-900">{stats.thirdChoiceCount + stats.fourthChoiceCount}</p>
        </div>
        <div className="bg-rose-50 p-4 rounded-xl border border-rose-100">
          <p className="text-rose-600 text-[10px] font-bold uppercase tracking-wider mb-1">Unassigned</p>
          <p className="text-2xl font-black text-rose-900">{stats.unassignedCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Choice Distribution</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData.filter(d => d.value > 0)}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-lg mb-6">Activity Capacity Usage</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-3 border border-slate-200 shadow-xl rounded-lg text-sm">
                          <p className="font-bold mb-1">{data.name}</p>
                          <p>Assigned: <span className="font-mono">{data.assigned}</span></p>
                          <p>Capacity: <span className="font-mono">{data.capacity}</span></p>
                          <p className={`font-bold mt-1 ${data.assigned >= data.capacity ? 'text-rose-600' : 'text-indigo-600'}`}>
                            {(data.assigned / data.capacity * 100).toFixed(0)}% Full
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="assigned" fill="#4f46e5" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Results View Switcher */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center bg-slate-50/50 gap-4">
          <div className="flex bg-slate-200/50 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('campers')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'campers' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              By Camper
            </button>
            <button
              onClick={() => setViewMode('activities')}
              className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'activities' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              By Activity
            </button>
          </div>

          <div className="flex gap-2">
            {viewMode === 'campers' ? (
              <button 
                onClick={() => {
                  const csv = sortedAssignments.map(a => `"${a.camperName}",${a.camperGrade},"${a.assignedActivity || 'None'}",${a.choiceRank}`).join('\n');
                  const blob = new Blob([`Name,Grade,Activity,Choice Rank\n${csv}`], { type: 'text/csv' });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.setAttribute('href', url);
                  a.setAttribute('download', 'camp_assignments_by_camper.csv');
                  a.click();
                }}
                className="text-xs bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 shadow-sm font-bold"
              >
                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export Camper CSV
              </button>
            ) : (
              <button 
                onClick={exportAttendanceCSV}
                className="text-xs bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 shadow-sm font-bold"
              >
                <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export Attendance CSV
              </button>
            )}
          </div>
        </div>

        {viewMode === 'campers' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                  <th className="px-6 py-4">Camper</th>
                  <th className="px-6 py-4">Grade</th>
                  <th className="px-6 py-4">Assigned Activity</th>
                  <th className="px-6 py-4 text-center">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedAssignments.map((assignment) => (
                  <tr key={assignment.camperId} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-6 py-4 font-semibold text-slate-700">{assignment.camperName}</td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-black group-hover:bg-slate-200 transition-colors">
                        G{assignment.camperGrade}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {assignment.assignedActivity || <span className="text-rose-500 italic">No capacity available</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <span className={`px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border
                          ${assignment.choiceRank === 1 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 
                            assignment.choiceRank === 2 ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                            assignment.choiceRank === 3 ? 'bg-amber-50 text-amber-700 border-amber-100' : 
                            assignment.choiceRank === 4 ? 'bg-slate-100 text-slate-700 border-slate-200' :
                            'bg-rose-50 text-rose-700 border-rose-100'}`}>
                          {assignment.choiceRank === 'None' ? 'Fail' : `${assignment.choiceRank}${assignment.choiceRank === 1 ? 'st' : assignment.choiceRank === 2 ? 'nd' : assignment.choiceRank === 3 ? 'rd' : 'th'} Choice`}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {attendanceLists.map((list) => (
              <div key={list.name} className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex flex-col">
                <div className="bg-white px-4 py-3 border-b border-slate-200 flex justify-between items-center">
                  <h4 className="font-black text-indigo-900 text-sm truncate pr-2">{list.name}</h4>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${list.campers.length >= list.capacity ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                    {list.campers.length}/{list.capacity}
                  </span>
                </div>
                <div className="p-4 flex-1">
                  {list.campers.length > 0 ? (
                    <ul className="space-y-1">
                      {list.campers.map((name, i) => (
                        <li key={i} className="text-xs text-slate-600 font-medium flex items-center gap-2">
                          <div className="w-1 h-1 bg-indigo-400 rounded-full" />
                          {name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No campers assigned.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsDashboard;
