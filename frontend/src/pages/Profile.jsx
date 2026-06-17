import { useEffect, useState } from "react";
import axios from "axios";
import "./Profile.css";

function Profile() {

  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState("profile");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [password, setPassword] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {

    const id = localStorage.getItem("adminId");

    const res = await axios.get(
      `http://localhost:9000/api/auth/profile/${id}`
    );

    setProfile(res.data);

    setName(res.data.name);
    setEmail(res.data.email);
    setPhone(res.data.phone);

    setPreview(res.data.profileImage);
  };

  const handleImageChange = (e) => {

    const selected = e.target.files[0];

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const updateProfile = async () => {

    const id = localStorage.getItem("adminId");

    const formData = new FormData();

    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);

    if (file) {
      formData.append("file", file);
    }

    await axios.put(
      `http://localhost:9000/api/auth/update/${id}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }
    );

    alert("Profile Updated");
    fetchProfile();
  };

  const changePassword = async () => {

    const id = localStorage.getItem("adminId");

    await axios.put(
      `http://localhost:9000/api/auth/change-password/${id}`,
      { password }
    );

    alert("Password Updated");
    setPassword("");
  };

  if (!profile) return <h1>Loading...</h1>;

  return (

    <div className="profile-page">

      <div className="profile-card">

        {/* HEADER */}
        <div className="header">

          <div className="image-box">

            <img
              src={preview || "https://via.placeholder.com/150"}
              className="profile-image"
            />

            <label className="upload-btn">
              📷
              <input
                type="file"
                hidden
                onChange={handleImageChange}
              />
            </label>

          </div>

          <h2>{name}</h2>
          <p className="device">
            Device ID: {profile.deviceId}
          </p>

        </div>

        {/* TABS */}
        <div className="tabs">

          <button
            className={tab === "profile" ? "active" : ""}
            onClick={() => setTab("profile")}
          >
            Profile
          </button>

          <button
            className={tab === "security" ? "active" : ""}
            onClick={() => setTab("security")}
          >
            Security
          </button>

        </div>

        {/* PROFILE TAB */}
        {tab === "profile" && (

          <div className="form">

            <input value={name}
              onChange={(e) => setName(e.target.value)} />

            <input value={email}
              onChange={(e) => setEmail(e.target.value)} />

            <input value={phone}
              onChange={(e) => setPhone(e.target.value)} />

            <button onClick={updateProfile}>
              💾 Save Changes
            </button>

          </div>
        )}

        {/* SECURITY TAB */}
        {tab === "security" && (

          <div className="form">

            <input
              type="password"
              placeholder="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button onClick={changePassword}>
              🔒 Update Password
            </button>

          </div>
        )}

      </div>

    </div>
  );
}

export default Profile;