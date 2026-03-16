import React, { useContext, useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AssignedAppointments from "./components/AssignedAppointments";
import HistorySearch from "./components/HistorySearch";
import Login from "./components/Login";
import Sidebar from "./components/Sidebar";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Context } from "./main";
import axios from "./api";
import Loading from "./components/loading";
import "./App.css";

const App = () => {
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        // prefer per-tab token stored in sessionStorage
        const token = sessionStorage.getItem("authToken");
        if (token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        } else {
          delete axios.defaults.headers.common["Authorization"];
        }

        const response = await axios.get(`/user/doctor/me`);
        setIsAuthenticated(true);
        setUser(response.data.user);
      } catch (error) {
        setIsAuthenticated(false);
        setUser({});
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [isAuthenticated, setIsAuthenticated, setUser]);

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      <Router>
        <Sidebar />
        <Routes>
          <Route path="/" element={isAuthenticated ? <AssignedAppointments /> : <Navigate to="/login" />} />
          <Route path="/history" element={<HistorySearch />} />
          <Route path="/login" element={<Login />} />
        </Routes>
        <ToastContainer position="top-center" />
      </Router>
    </>
  );
};

export default App;
