import React, { useContext, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./components/Dashboard";
import Messages from "./components/Messages";
import AddNewDoctor from "./components/AddNewDoctor";
import AddNewAdmin from "./components/AddNewAdmin";
import Login from "./components/Login";
import Doctors from "./components/Doctors";
import Patients from "./components/Patients";
import AddNewPatient from "./components/AddNewPatient";
import EditDoctor from "./components/EditDoctor";
import EditPatient from "./components/EditPatient";
import Sidebar from "./components/Sidebar";
import RoleSelector from "./components/RoleSelector";
import UnauthorizedAccess from "./components/UnauthorizedAccess";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Context } from "./main";
import axios from "axios";
import Loading from "./components/loading";
import "./App.css";


const App = () => {
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);
  const [loading, setLoading] = useState(true);

  // Setup axios interceptor for handling authentication errors globally
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, clear authentication
          sessionStorage.removeItem('authToken');
          delete axios.defaults.headers.common['Authorization'];
          setIsAuthenticated(false);
          setUser({});
        }
        return Promise.reject(new Error(error.message || 'Request failed'));
      }
    );

    // Cleanup interceptor on unmount
    return () => axios.interceptors.response.eject(interceptor);
  }, [setIsAuthenticated, setUser]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // Check if token exists before making the request
        const token = sessionStorage.getItem('authToken');
        if (!token) {
          // No token found, user is not authenticated
          setIsAuthenticated(false);
          setUser({});
          setLoading(false);
          return;
        }
        
        // Set Authorization header with the token
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const response = await axios.get("/api/v1/user/admin/me");
        setIsAuthenticated(true);
        setUser(response.data.user);
      } catch (error) {
        // If token is invalid or expired, remove it and reset auth state
        console.warn('Token validation failed:', error.message);
        sessionStorage.removeItem('authToken');
        delete axios.defaults.headers.common['Authorization'];
        setIsAuthenticated(false);
        setUser({});
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
    // run once on mount
  }, []);


  if (loading) {
    return <Loading />
  }

  return (
    <Router>
      <Routes>
          {/* Role Selector as main entry point */}
          <Route path="/" element={<RoleSelector />} />
          
          {/* Admin routes with authentication */}
          <Route path="/admin-login" element={<Login />} />
          <Route path="/admin/*" element={
            <>
              <Sidebar />
              <Routes>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="doctor/addnew" element={<AddNewDoctor />} />
                <Route path="admin/addnew" element={<AddNewAdmin />} />
                <Route path="patients" element={<Patients />} />
                <Route path="patient/addnew" element={<AddNewPatient />} />
                <Route path="doctor/edit/:id" element={<EditDoctor />} />
                <Route path="patient/edit/:id" element={<EditPatient />} />
                <Route path="messages" element={<Messages />} />
                <Route path="doctors" element={<Doctors />} />
              </Routes>
            </>
          } />
          
          {/* Legacy routes for backward compatibility */}
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={isAuthenticated ? <><Sidebar /><Dashboard /></> : <UnauthorizedAccess />} />
          <Route path="/doctor/addnew" element={isAuthenticated ? <><Sidebar /><AddNewDoctor /></> : <UnauthorizedAccess />} />
          <Route path="/admin/addnew" element={isAuthenticated ? <><Sidebar /><AddNewAdmin /></> : <UnauthorizedAccess />} />
          <Route path="/patients" element={isAuthenticated ? <><Sidebar /><Patients /></> : <UnauthorizedAccess />} />
          <Route path="/patient/addnew" element={isAuthenticated ? <><Sidebar /><AddNewPatient /></> : <UnauthorizedAccess />} />
          <Route path="/doctor/edit/:id" element={isAuthenticated ? <><Sidebar /><EditDoctor /></> : <UnauthorizedAccess />} />
          <Route path="/patient/edit/:id" element={isAuthenticated ? <><Sidebar /><EditPatient /></> : <UnauthorizedAccess />} />
          <Route path="/messages" element={isAuthenticated ? <><Sidebar /><Messages /></> : <UnauthorizedAccess />} />
          <Route path="/doctors" element={isAuthenticated ? <><Sidebar /><Doctors /></> : <UnauthorizedAccess />} />
        </Routes>
        <ToastContainer position="top-center" />
      </Router>
  );
};

export default App;
