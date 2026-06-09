import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function AppLayout({ crumbs, band, current, children }) {
  return (
    <div className="h-screen flex overflow-hidden bg-surface-app font-sans">
      <Sidebar current={current} />
      <div className="flex-1 min-w-0 flex flex-col min-h-0">
        <Topbar crumbs={crumbs || []} />
        {band}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {children || <Outlet />}
        </div>
      </div>
    </div>
  );
}
