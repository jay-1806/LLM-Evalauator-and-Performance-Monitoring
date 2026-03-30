import { useState, useEffect } from 'react';
import { fetchPrompts, createPrompt } from '../lib/api';

export default function PromptsPage() {
  const [prompts, setPrompts] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [versionTag, setVersionTag] = useState('v1.0');
  const [template, setTemplate] = useState('You are a helpful AI assistant. Analyze the following support ticket and classify its category and sentiment.');

  useEffect(() => {
    loadPrompts();
  }, []);

  async function loadPrompts() {
    const data = await fetchPrompts();
    setPrompts(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await createPrompt({ name, version_tag: versionTag, template });
    setName('');
    loadPrompts();
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Prompt Versions</h2>
        <p className="text-gray-500">Manage system prompts for the LLM Evaluator</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Prompt Name</label>
            <input type="text" required value={name} onChange={e => setName(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-blue-500 focus:ring-blue-500" 
              placeholder="e.g. Support Ticket Classifier" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Version Tag</label>
            <input type="text" required value={versionTag} onChange={e => setVersionTag(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-blue-500 focus:ring-blue-500" />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">System Prompt Template</label>
          <textarea required value={template} onChange={e => setTemplate(e.target.value)} rows={4}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm" />
        </div>

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
          Save Prompt
        </button>
      </form>

      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y border-gray-200">
          <thead className="bg-gray-50 uppercase text-xs font-medium text-gray-500">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Version</th>
              <th className="px-6 py-3 text-left">Template</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {prompts.map((p: any) => (
              <tr key={p.id}>
                <td className="px-6 py-4 text-sm text-gray-900">{p.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{p.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500"><span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">{p.version_tag}</span></td>
                <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{p.template}</td>
              </tr>
            ))}
            {prompts.length === 0 && (
              <tr><td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">No prompts found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}