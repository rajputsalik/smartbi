import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import AlertPanel from './AlertPanel';

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <Outlet />
      </main>
      <AlertPanel />
    </div>
  );
}
