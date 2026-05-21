import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, requiredRole }) {
  const currentUserStr = sessionStorage.getItem('currentUser');
  const token = sessionStorage.getItem('jwt_token');
  
  if (!currentUserStr || !token) {
    // User is not logged in or missing token, redirect to login page
    return <Navigate to="/login" replace />;
  }

  try {
    const currentUser = JSON.parse(currentUserStr);
    
    if (requiredRole && currentUser.role !== requiredRole) {
      // User has logged in but has the wrong role for this dashboard, redirect to home
      return <Navigate to="/" replace />;
    }
  } catch (err) {
    console.warn("ProtectedRoute: failed parsing user session:", err);
    return <Navigate to="/login" replace />;
  }

  return children;
}
