import { useState } from 'react';
import { checkRegression } from '../lib/api';

export default function ComparePage() {
  const [baselineId, setBaselineId] = useState('');
  const [newRunId, setNewRunId] = useState('');
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState('');

  async function handleCompare(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setReport(null);
    try {
      const data = await checkRegression(parseInt(baselineId), parseInt(newRunId));
      setReport(data);
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Compare Runs (Regression Check)</h2>
        <p className="text-gray-500">Ensure model or prompt changes don't degrade performance.</p>
      </div>

      <form onSubmit={handleCompare} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-end gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Baseline Run ID (V1)</label>
          <input type="number" required value={baselineId} onChange={e => setBaselineId(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-blue-500" />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">New Run ID (V2)</label>
          <input type="number" required value={newRunId} onChange={e => setNewRunId(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 focus:border-blue-500" />
        </div>
        <button type="submit" className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700">
          Compare
        </button>
      </form>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-md border border-red-200">{error}</div>}

      {report && (
        <div className="space-y-6">
          <div className={`p-6 rounded-lg shadow-md border-2 text-center
            ${report.recommendation.includes('✅') ? 'bg-green-50 border-green-400' : 'bg-red-50 border-red-400'}`}>
            <h3 className="text-3xl font-bold">{report.recommendation}</h3>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded border">
              <p className="text-gray-500 text-sm">Pass Rate</p>
              <p className="text-xl font-bold">{report.baseline_pass_rate}% → {report.new_pass_rate}%</p>
              <p className={`text-sm font-bold ${report.pass_rate_delta < 0 ? 'text-red-500' : 'text-green-500'}`}>
                {report.pass_rate_delta > 0 ? '+' : ''}{report.pass_rate_delta}%
              </p>
            </div>
            <div className="bg-white p-4 rounded border">
              <p className="text-gray-500 text-sm">Avg Latency</p>
              <p className="text-xl font-bold">{Math.round(report.baseline_avg_latency)}ms → {Math.round(report.new_avg_latency)}ms</p>
            </div>
             <div className="bg-white p-4 rounded border">
              <p className="text-gray-500 text-sm">Avg Cost (Est)</p>
              <p className="text-lg font-bold">${report.baseline_avg_cost.toFixed(5)} → ${report.new_avg_cost.toFixed(5)}</p>
            </div>
          </div>

          <div className="bg-white rounded border overflow-hidden mt-6">
            <table className="min-w-full divide-y border-gray-200">
              <thead className="bg-gray-50 uppercase text-xs font-medium text-gray-500">
                <tr>
                  <th className="px-6 py-3 text-left">Test Case ID</th>
                  <th className="px-6 py-3 text-left">Status</th>
                  <th className="px-6 py-3 text-left">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {report.details.map((d: any, idx: number) => (
                  <tr key={idx} className={d.status === 'regression' ? 'bg-red-50' : d.status === 'improvement' ? 'bg-green-50' : ''}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 border-r">{d.test_case_id}</td>
                    <td className="px-6 py-4">
                      {d.status === 'regression' && <span className="text-red-600 font-bold border-red-200 bg-red-100 px-2 py-1 rounded text-xs">REGRESSION</span>}
                      {d.status === 'improvement' && <span className="text-green-600 font-bold border-green-200 bg-green-100 px-2 py-1 rounded text-xs">IMPROVEMENT</span>}
                      {d.status === 'same' && <span className="text-gray-400 font-mono text-xs">UNCHANGED</span>}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {d.failure_reason ? <span className="text-red-500">{d.failure_reason}</span> : 'Passed both or passed new'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}