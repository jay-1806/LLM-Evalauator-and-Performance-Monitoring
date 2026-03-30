import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import TestCasesPage from './pages/TestCases';
import PromptsPage from './pages/Prompts';
import ExperimentsPage from './pages/Experiments';
import RunResultsPage from './pages/RunResults';
import ComparePage from './pages/CompareRuns';

export default function App() {
  return (
    <BrowserRouter>
      <div className='min-h-screen bg-gray-50 flex'>
        <nav className='w-64 bg-white border-r border-gray-200 p-6 space-y-4 shadow-sm'>
          <h1 className='text-xl font-bold text-indigo-600 mb-8'>LLM Release Guard</h1>
          <div className='flex flex-col space-y-2'>
            <Link to='/' className='text-gray-700 hover:text-indigo-600 font-medium py-2'>Test Cases</Link>
            <Link to='/prompts' className='text-gray-700 hover:text-indigo-600 font-medium py-2'>Prompts & Rules</Link>
            <Link to='/runs' className='text-gray-700 hover:text-indigo-600 font-medium py-2'>Experiment Runs</Link>
            <Link to='/compare' className='text-gray-700 hover:text-purple-600 font-medium py-2'>Compare Runs</Link>
          </div>
        </nav>
        <main className='flex-1 overflow-auto'>
          <Routes>
            <Route path='/' element={<TestCasesPage />} />
            <Route path='/prompts' element={<PromptsPage />} />
            <Route path='/runs' element={<ExperimentsPage />} />
            <Route path='/runs/:id' element={<RunResultsPage />} />
            <Route path='/compare' element={<ComparePage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
