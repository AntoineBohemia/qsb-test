/* eslint-disable no-unused-vars, react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback } from 'react';

const RoleContext = createContext();

export function RoleProvider({ children }) {
  const [role, setRoleState] = useState(() => {
    try { return localStorage.getItem('qsb_role') || 'admin'; } catch { return 'admin'; }
  });
  const setRole = useCallback((r) => {
    try { localStorage.setItem('qsb_role', r); } catch { /* ignore */ }
    setRoleState(r);
  }, []);
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export function useRole() {
  return useContext(RoleContext);
}
