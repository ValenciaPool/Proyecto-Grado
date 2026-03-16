import React, { useContext, useState } from "react";
import { Context } from "../main";
import { TiHome } from "react-icons/ti";
import { RiLogoutBoxFill } from "react-icons/ri";
import { GiHamburgerMenu } from "react-icons/gi";
import { AiOutlineSearch } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios, { setAuthToken } from "../api";

const Sidebar = () => {
  const [show, setShow] = useState(false);
  const { isAuthenticated, setIsAuthenticated, setUser } = useContext(Context);
  const navigate = useNavigate();

  const gotoHome = () => { navigate('/'); setShow(false); };
  const gotoHistory = () => { navigate('/history'); setShow(false); };

  const handleLogout = async () => {
    try {
      const res = await axios.get('/user/doctor/logout');
      toast.success(res.data.message);
      setIsAuthenticated(false);
      setUser({});
      // clear fallback Authorization token saved in localStorage / axios defaults
      try { setAuthToken(null); } catch (e) { /* ignore */ }
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error cerrando sesión');
    }
  }

  return (
    <>
      <nav style={!isAuthenticated ? { display: 'none' } : { display: 'flex' }} className={show ? 'show sidebar' : 'sidebar'}>
        <div className="links">
          <TiHome onClick={gotoHome} />
          <AiOutlineSearch onClick={gotoHistory} />
          <RiLogoutBoxFill onClick={handleLogout} />
        </div>
      </nav>
      <div style={!isAuthenticated ? { display: 'none' } : { display: 'flex' }} className="wrapper">
        <GiHamburgerMenu className="hamburger" onClick={() => setShow(!show)} />
      </div>
    </>
  )
}

export default Sidebar;
