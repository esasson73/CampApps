
import React, { useState } from 'react';
import { Activity } from '../types';
import { parseActivityData } from '../services/gemini';

interface ActivityInputProps {
  onActivitiesUpdate: (activities: Activity[]) => void;
}

const ActivityInput: React.FC<ActivityInputProps> = ({ onActivitiesUpdate }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleParse = async () => {
    if (!text.trim()) return;
    setLoading(true);
    const parsed = await parseActivityData(text);
    onActivitiesUpdate(parsed);
    setLoading(false);
  };

  const defaultExample = `Archery: 20 spots
Canoeing: 15 spots
Arts & Crafts: 25 spots
Soccer: 30 spots
Hiking: 20 spots`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
        1. Define Activities
      </h2>
      <p className="text-slate-500 text-sm mb-4 italic">
        Paste a list of activities and their capacities (e.g., "Archery: 20")
      </p>
      <textarea
        className="w-full h-32 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-mono text-sm"
        placeholder={defaultExample}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={handleParse}
        disabled={loading || !text.trim()}
        className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
        ) : 'Process Activities'}
      </button>
    </div>
  );
};

export default ActivityInput;
