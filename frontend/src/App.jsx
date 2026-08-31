import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import LinkStatsPage from './pages/LinkStatsPage';

export default function App() {
    return (
        <div className='min-h-screen bg-slate-50'>
            <Header/>
            <Routes>
                <Route path="/" element={<HomePage/>}/>
                <Route path="/link/:code" element={<LinkStatsPage/>}/>
            </Routes>
        </div>
    )
}