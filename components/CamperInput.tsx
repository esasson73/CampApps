
import React, { useState } from 'react';
import { Camper } from '../types';
import { parseCamperData } from '../services/gemini';

interface CamperInputProps {
  onCampersUpdate: (campers: Camper[]) => void;
}

const CamperInput: React.FC<CamperInputProps> = ({ onCampersUpdate }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleParse = async () => {
    if (!text.trim()) return;
    setLoading(true);
    const parsed = await parseCamperData(text);
    onCampersUpdate(parsed);
    setLoading(false);
  };

  const defaultExample = `ID: 001, Name: John Smith, Grade: 10, Choices: Archery, Canoeing, Soccer, Hiking
ID: 002, Name: Sarah Jane, Grade: 4, Choices: Soccer, Arts & Crafts, Hiking, Canoeing
ID: 003, Name: Mike Ross, Grade: 8, Choices: Canoeing, Archery, Hiking, Soccer`;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        2. Enter Campers & 4 Choices
      </h2>
      <p className="text-slate-500 text-sm mb-4 italic">
        Paste your spreadsheet data. Each camper MUST have 4 choices. Grade (4-10) determines priority.
      </p>
      <textarea
        className="w-full h-48 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-mono text-sm"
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
        ) : 'Process Campers'}
      </button>
    </div>
  );
};

export default CamperInput;
