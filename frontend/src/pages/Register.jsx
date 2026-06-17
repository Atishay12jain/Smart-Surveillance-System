import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import "./common.css";
import "./register.css";

function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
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

    if (!form.name || !form.email || !form.phone || !form.password) {
      return "All fields required";
    }

    if (form.phone.length !== 10) {
      return "Phone must be 10 digits";
    }

    if (!form.email.includes("@")) {
      return "Invalid email";
    }

    if (form.password.length < 6) {
      return "Password must be at least 6 characters";
    }

    return null;
  };

  const handleRegister = async () => {

    const error = validateForm();

    if (error) return toast.error(error);

    try {

      await axios.post(
        "http://localhost:9000/api/auth/register",
        form
      );

      toast.success("Registered Successfully");

      setTimeout(() => navigate("/"), 1000);

    } catch {
      toast.error("Registration Failed");
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <h1 className="app-title">
          Smart Surveillance System
        </h1>

        <h2>Register</h2>

        <div className="input-group">
          <input name="name" placeholder=" " onChange={handleChange}/>
          <label>Name</label>
        </div>

        <div className="input-group">
          <input name="email" placeholder=" " onChange={handleChange}/>
          <label>Email</label>
        </div>

        <div className="input-group">
          <input name="phone" placeholder=" " onChange={handleChange}/>
          <label>Phone</label>
        </div>

        <div className="input-group">
          <input type="password" name="password" placeholder=" " onChange={handleChange}/>
          <label>Password</label>
        </div>

        <button onClick={handleRegister}>
          Register
        </button>

        <p>
          Already registered?
          <span onClick={() => navigate("/")}>
            Login
          </span>
        </p>

      </div>

    </div>
  );
}

export default Register;