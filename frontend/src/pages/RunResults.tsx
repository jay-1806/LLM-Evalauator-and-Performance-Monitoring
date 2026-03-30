import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchExperimentResults } from '../lib/api';

export default function RunResultsPage() {
  const { id } = useParams();
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (id) {
      loadResults(parseInt(id));
    }
  }, [id]);

  async function loadResults(expId: number) {
    const data = await fetchExperimentResults(expId);
    setResults(data);
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/runs" className="text-gray-500 hover:text-gray-900 border px-3 py-1 rounded bg-white">← Back</Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Run Results #{id}</h2>
          <p className="text-gray-500">Detailed breakdown of evaluation for this execution</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm text-gray-500 font-medium">Total Cases Evaluated</p>
          <p className="text-2xl font-bold">{results.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-l-green-500">
          <p className="text-sm text-gray-500 font-medium">Passed</p>
          <p className="text-2xl font-bold text-green-600">{results.filter(r => r.passed).length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border-l-4 border-l-red-500">
          <p className="text-sm text-gray-500 font-medium">Failed</p>
          <p className="text-2xl font-bold text-red-600">{results.filter(r => !r.passed).length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm text-gray-500 font-medium">Avg Latency (ms)</p>
          <p className="text-2xl font-bold text-blue-600">
            {results.length > 0 ? Math.round(results.reduce((acc, r) => acc + r.latency_ms, 0) / results.length) : 0}ms
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {results.map(r => (
          <div key={r.id} className={`bg-white border rounded-lg p-4 shadow-sm ${r.passed ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'}`}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-bold text-gray-400">TEST CASE #{r.test_case_id}</span>
                <h3 className="font-semibold text-lg">{r.passed ? '✅ Passed Evaluation' : '❌ Failed Evaluation'}</h3>
                {!r.passed && <p className="text-red-500 text-sm mt-1">{r.failure_reason}</p>}
              </div>
              <div className="text-right text-xs text-gray-500 space-y-1">
                <p>Tokens: {r.total_tokens}</p>
                <p>Latency: {r.latency_ms}ms</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-3 rounded border text-sm font-mono whitespace-pre-wrap overflow-x-auto text-gray-700">
              <span className="text-xs text-gray-400 font-bold uppercase mb-1 block">Output Payload:</span>
              {JSON.stringify(r.parsed_output, null, 2)}
            </div>
          </div>
        ))}
        {results.length === 0 && <p className="text-gray-500">Loading results or no test cases run...</p>}
      </div>
    </div>
  );
}