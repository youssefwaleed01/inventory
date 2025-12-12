import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import ProtectedModuleRoute from './components/ProtectedModuleRoute';
import ProtectedDashboardRoute from './components/ProtectedDashboardRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import InventoryDashboard from './pages/Inventory/Dashboard';
import InventoryProducts from './pages/Inventory/Products';
import RawMaterials from './pages/Inventory/RawMaterials';
import FinishedProducts from './pages/Inventory/FinishedProducts';

// Redirect users to inventory dashboard
const DashboardRedirect = () => {
  const { user } = useAuth();
  
  if (user?.role === 'admin' || user?.role === 'manager') {
    return <Navigate to="/app/inventory/dashboard" replace />;
  }
  
  // Employees get redirected to inventory products
  return <Navigate to="/app/inventory/products" replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <Toaster position="top-right" />
            <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/app" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<DashboardRedirect />} />
              
              {/* Inventory Routes */}
              <Route path="inventory/dashboard" element={
                <ProtectedDashboardRoute module="inventory">
                  <InventoryDashboard />
                </ProtectedDashboardRoute>
              } />
              <Route path="inventory/products" element={
                <ProtectedModuleRoute module="inventory">
                  <InventoryProducts />
                </ProtectedModuleRoute>
              } />
              <Route path="inventory/raw-materials" element={
                <ProtectedModuleRoute module="inventory">
                  <RawMaterials />
                </ProtectedModuleRoute>
              } />
              <Route path="inventory/finished-products" element={
                <ProtectedModuleRoute module="inventory">
                  <FinishedProducts />
                </ProtectedModuleRoute>
              } />
            </Route>
          </Routes>
        </div>
      </Router>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
