import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { canAccessDashboardRoute } from '../config/permissions';

const ProtectedDashboardRoute = ({ children, module, fallbackPath = '/app/login' }) => {
  const { user, loading } = useAuth();

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Admin always has access to all dashboards
  if (user.role === 'admin') {
    return children;
  }

  // Check if user can access this module dashboard
  if (!canAccessDashboardRoute(user, module)) {
    // Redirect employees to their department's main page
    const departmentMap = {
      'Inventory': '/app/inventory/products',
    };
    
    const redirectPath = departmentMap[user?.department] || '/app/inventory/products';
    return <Navigate to={redirectPath} replace />;
  }

  // User has permission, render the component
  return children;
};

export default ProtectedDashboardRoute;

