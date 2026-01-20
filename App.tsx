
import React, { useState, useCallback } from 'react';
import { Activity, Camper, Assignment, AssignmentStats } from './types';
import ActivityInput from './components/ActivityInput';
import CamperInput from './components/CamperInput';
import ResultsDashboard from './components/ResultsDashboard';
import { performAssignment } from './utils/assignmentLogic';

const App: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [campers, setCampers] = useState<Camper[]>([]);
  const [results, setResults] = useState<{ assignments: Assignment[]; stats: AssignmentStats } | null>(null);
  const [activeTab, setActiveTab] = useState<'setup' | 'results'>('setup');

  const handleRunAssignment = useCallback(() => {
    if (campers.length === 0 || activities.length === 0) return;
    const assignmentResults = performAssignment(campers, activities);
    setResults(assignmentResults);
    setActiveTab('results');
  }, [campers, activities]);

  const resetAll = () => {
    if (window.confirm("Are you sure you want to clear all data?")) {
      setActivities([]);
      setCampers([]);
      setResults(null);
      setActiveTab('setup');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                CampAssign <span className="text-indigo-600">Pro</span>
              </h1>
            </div>

            <button onClick={resetAll} className="text-slate-400 hover:text-rose-600 transition-colors p-2">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex gap-2 mb-8 bg-slate-200/50 p-1 rounded-xl w-fit">
          <button
            onClick={() => setActiveTab('setup')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'setup' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
          >
            1. Setup Data
          </button>
          <button
            onClick={() => results && setActiveTab('results')}
            disabled={!results}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'results' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 disabled:opacity-30'}`}
          >
            2. View Results
          </button>
        </div>

        {activeTab === 'setup' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-8">
              <ActivityInput onActivitiesUpdate={setActivities} />
              {activities.length > 0 && <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-emerald-800 text-sm font-bold flex items-center gap-2"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>{activities.length} activities loaded.</div>}
              <CamperInput onCampersUpdate={setCampers} />
              {campers.length > 0 && <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-emerald-800 text-sm font-bold flex items-center gap-2"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>{campers.length} campers loaded.</div>}
            </div>

            <div className="sticky top-24">
              <div className="bg-indigo-900 rounded-2xl p-8 text-white shadow-2xl">
                <h3 className="text-2xl font-black mb-4">4-Choice Guarantee</h3>
                <p className="text-indigo-200 mb-8 leading-relaxed">
                  Every camper will be assigned to one of their top 4 choices. Priority is given to older campers (higher grade level). 
                  If a preferred choice is full, we move down the preference list to ensure 100% placement.
                </p>
                <ul className="space-y-4 mb-8">
                  {["Ensures every camper is assigned", "Uses top 4 preference list", "Seniority (Grade) priority", "Capacity-constrained optimization"].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm font-medium">
                      <div className="w-5 h-5 bg-indigo-500/30 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={handleRunAssignment}
                  disabled={campers.length === 0 || activities.length === 0}
                  className="w-full bg-white text-indigo-900 font-black py-4 rounded-xl hover:bg-indigo-50 transition-all disabled:opacity-50 text-lg flex items-center justify-center gap-3 group"
                >
                  Generate Assignments
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                </button>
              </div>
            </div>
          </div>
        ) : (
          results && <ResultsDashboard assignments={results.assignments} stats={results.stats} activities={activities} />
        )}
      </main>
    </div>
  );
};

export default App;
