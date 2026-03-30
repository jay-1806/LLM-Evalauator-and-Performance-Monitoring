import { useState, useEffect } from 'react';
import { fetchExperiments, fetchPrompts, runExperiment } from '../lib/api';
import { Link } from 'react-router-dom';

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState<any[]>([]);
  const [prompts, setPrompts] = useState<any[]>([]);
  
  const [selectedPrompt, setSelectedPrompt] = useState<string>('');
  const [modelName, setModelName] = useState('llama3-8b-8192');
  const [isStarting, setIsStarting] = useState(false);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Poll every 5s for MVP
    return () => clearInterval(interval);
  }, []);

  async function loadData() {
    const expData = await fetchExperiments();
    setExperiments(expData);
    
    const promptData = await fetchPrompts();
    setPrompts(promptData);
    if (promptData.length > 0 && !selectedPrompt) {
      setSelectedPrompt(promptData[0].id.toString());
    }
  }

  async function handleRun(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPrompt) return;
    setIsStarting(true);
    await runExperiment({ 
      prompt_version_id: parseInt(selectedPrompt), 
      model_name: modelName 
    });
    setIsStarting(false);
    loadData();
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Experiment Runner</h2>
        <p className="text-gray-500">Run evaluations on your test cases using a specific prompt and model</p>
      </div>

      <form onSubmit={handleRun} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-end gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Prompt Version</label>
          <select value={selectedPrompt} onChange={e => setSelectedPrompt(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-blue-500 focus:ring-blue-500">
            {prompts.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.version_tag})</option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Model Name (Groq)</label>
          <input type="text" required value={modelName} onChange={e => setModelName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-blue-500 focus:ring-blue-500" />
        </div>
        <div>
          <button type="submit" disabled={isStarting || prompts.length === 0}
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50">
            {isStarting ? 'Starting...' : 'Execute Run'}
          </button>
        </div>
      </form>

      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y border-gray-200">
          <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3 text-left">Run ID</th>
              <th className="px-6 py-3 text-left">Model</th>
              <th className="px-6 py-3 text-left">Status</th>
              <th className="px-6 py-3 text-left">Pass Rate</th>
              <th className="px-6 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {experiments.map((exp: any) => (
              <tr key={exp.id}>
                <td className="px-6 py-4 text-sm text-gray-900">#{exp.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{exp.model_name}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded text-xs font-semibold
                    ${exp.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {exp.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-mono">
                  {exp.pass_rate !== null ? `${exp.pass_rate.toFixed(1)}%` : '-'}
                </td>
                <td className="px-6 py-4 text-sm">
                  <Link to={`/runs/${exp.id}`} className="text-blue-600 hover:text-blue-900 font-medium">View Results →</Link>
                </td>
              </tr>
            ))}
            {experiments.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">No runs yet. Start one above!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}