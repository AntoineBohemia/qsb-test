import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { T, buildVars } from '../data/theme';

export default function AppLayout({ crumbs, band, current, children }) {
  return (
    <div style={{ ...buildVars(T), fontFamily: T.font, height: '100vh', display: 'flex', overflow: 'hidden', background: 'var(--surface-app)' }}>
      <Sidebar current={current} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Topbar crumbs={crumbs || []} />
        {band}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {children || <Outlet />}
        </div>
      </div>
    </div>
  );
}
