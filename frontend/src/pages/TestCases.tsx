import { useState, useEffect } from 'react';
import { fetchTestCases, createTestCase } from '../lib/api';

export default function TestCasesPage() {
  const [testCases, setTestCases] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [inputData, setInputData] = useState('{\n  "ticket_text": "The app keeps crashing when I upload a photo!"\n}');
  const [expectedOutput, setExpectedOutput] = useState('{\n  "category": "bug",\n  "severity": "high"\n}');

  useEffect(() => {
    loadTestCases();
  }, []);

  async function loadTestCases() {
    const data = await fetchTestCases();
    setTestCases(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createTestCase({
        name,
        input_data: JSON.parse(inputData),
        expected_output: JSON.parse(expectedOutput)
      });
      setName('');
      loadTestCases();
    } catch (err) {
      alert("Invalid JSON format!");
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Test Cases</h2>
        <p className="text-gray-500">Manage evaluation data sets</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700">Test Case Name</label>
          <input 
            type="text" required value={name} onChange={e => setName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-blue-500 focus:ring-blue-500" 
            placeholder="e.g. Angry user photo crash" />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Input Data (JSON)</label>
          <textarea required value={inputData} onChange={e => setInputData(e.target.value)} rows={5}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 font-mono text-sm" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Expected Output (JSON)</label>
          <textarea required value={expectedOutput} onChange={e => setExpectedOutput(e.target.value)} rows={5}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 font-mono text-sm" />
        </div>

        <div className="col-span-2">
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            Add Test Case
          </button>
        </div>
      </form>

      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y border-gray-200">
          <thead className="bg-gray-50 uppercase text-xs font-medium text-gray-500">
            <tr>
              <th className="px-6 py-3 text-left">ID</th>
              <th className="px-6 py-3 text-left">Name</th>
              <th className="px-6 py-3 text-left">Input</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {testCases.map((tc: any) => (
              <tr key={tc.id}>
                <td className="px-6 py-4 text-sm text-gray-900">{tc.id}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{tc.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500 font-mono truncate max-w-xs">{JSON.stringify(tc.input_data)}</td>
              </tr>
            ))}
            {testCases.length === 0 && (
              <tr><td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">No test cases found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}