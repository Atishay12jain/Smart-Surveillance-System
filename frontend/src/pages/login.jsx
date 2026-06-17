import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import "./common.css";
import "./login.css";

function Login() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    phone: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {

    if (!form.phone || !form.password) {
      return "All fields required";
    }

    if (form.phone.length !== 10) {
      return "Phone must be 10 digits";
    }

    return null;
  };

  const handleLogin = async () => {

    const error = validateForm();
    if (error) return toast.error(error);

    try {

      const res = await axios.post(
        "http://localhost:9000/api/auth/login",
        form
      );

      if (res.data.token) {

        localStorage.setItem("token", res.data.token);
        localStorage.setItem("adminId", res.data.adminId);

        toast.success("Login Successful");

        setTimeout(() => navigate("/dashboard"), 1000);

      } else {
        toast.error(res.data.message);
      }

    } catch {
      toast.error("Login Failed");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) navigate("/dashboard");
  }, []);

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1 className="app-title">
          Smart Surveillance System
        </h1>

        <h2>Login</h2>

        {/* ✅ SAME STRUCTURE AS REGISTER */}

        <div className="input-group">
          <input
            name="phone"
            placeholder=" "
            value={form.phone}
            onChange={handleChange}
          />
          <label>Phone</label>
        </div>

        <div className="input-group">
          <input
            type="password"
            name="password"
            placeholder=" "
            value={form.password}
            onChange={handleChange}
          />
          <label>Password</label>
        </div>

        <button className="primary-btn" onClick={handleLogin}>
          🚀 Login
        </button>

        <p className="switch-text">
          New user?
          <span onClick={() => navigate("/register")}>
            Register
          </span>
        </p>

      </div>

    </div>
  );
}

export default Login;