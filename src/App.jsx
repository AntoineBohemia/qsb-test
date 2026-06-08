import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RoleProvider } from './data/roleContext';
import ListeAffaires from './pages/ListeAffaires';
import FicheAffaire from './pages/FicheAffaire';
import ListeUtilisateurs from './pages/ListeUtilisateurs';
import Contacts from './pages/Contacts';
import Parametrage from './pages/Parametrage';

export default function App() {
  return (
    <RoleProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ListeAffaires />} />
          <Route path="/affaires" element={<ListeAffaires />} />
          <Route path="/affaires/:id" element={<FicheAffaire />} />
          <Route path="/utilisateurs" element={<ListeUtilisateurs />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/parametrage" element={<Parametrage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </RoleProvider>
  );
}
