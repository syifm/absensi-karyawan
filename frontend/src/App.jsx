import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import EmployeeDetail from './pages/EmployeeDetail';
import EditEmployee from './pages/EditEmployee';
import CreateEmployee from './pages/CreateEmployee';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/employee/create"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <CreateEmployee />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/employee/:id"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <EmployeeDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/employee/:id/edit"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <EditEmployee />
            </ProtectedRoute>
          }
        />

        <Route
          path="/karyawan"
          element={
            <ProtectedRoute allowedRole="EMPLOYEE">
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
