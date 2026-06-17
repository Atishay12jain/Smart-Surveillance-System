import { useRef, useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {

  const videoRef = useRef();
  const navigate = useNavigate();
  const alarmAudio = useRef(new Audio("/alarm.mp3"));

  const [darkMode, setDarkMode] =
    useState(localStorage.getItem("darkMode") === "true");

  const [startTime, setStartTime] = useState("00");
  const [endTime, setEndTime] = useState("23");

  const [status, setStatus] =
    useState("🟢 System Active");

  const [cameraStarted, setCameraStarted] =
    useState(false);

  const [recentLogs, setRecentLogs] =
    useState([]);

  const [alarmPlaying, setAlarmPlaying] =
    useState(false);

  const [notifications, setNotifications] =
    useState([]);

  // THEME
  const toggleTheme = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    localStorage.setItem("darkMode", newTheme);
  };

  // CAMERA
  const toggleCamera = async () => {

    if (cameraStarted) {

      const stream = videoRef.current.srcObject;

      stream.getTracks().forEach(track => track.stop());

      videoRef.current.srcObject = null;

      setCameraStarted(false);
      setStatus("🔴 Camera Stopped");
      return;
    }

    try {

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true
        });

      videoRef.current.srcObject = stream;

      setCameraStarted(true);
      setStatus("🟢 Camera Started");

    } catch (error) {
      console.log(error);
    }
  };

  // STOP ALARM
  const stopAlarm = () => {

    alarmAudio.current.pause();
    alarmAudio.current.currentTime = 0;

    setAlarmPlaying(false);
  };

  // FETCH LOGS
  const fetchRecentLogs = async () => {

    const res =
      await axios.get(
        "http://localhost:9000/api/surveillance/recent-logs"
      );

    setRecentLogs(res.data);
  };

  // DETECT
  const captureFrame = async () => {

    if (!cameraStarted) return;

    const canvas = document.createElement("canvas");

    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const ctx = canvas.getContext("2d");

    ctx.drawImage(videoRef.current, 0, 0);

    const image =
      canvas.toDataURL("image/jpeg").split(",")[1];

    const res =
      await axios.post(
        "http://localhost:9000/api/surveillance/detect",
        {
          image,
          startTime: Number(startTime),
          endTime: Number(endTime)
        }
      );

    if (res.data.personDetected) {

      const message =
        `🚨 ${res.data.personCount} Person Detected`;

      setStatus(message);

      // AUTO CLOSE NOTIFICATIONS
      const id = Date.now();

      setNotifications(prev => [
        { id, text: message },
        ...prev
      ]);

      setTimeout(() => {
        setNotifications(prev =>
          prev.filter(n => n.id !== id)
        );
      }, 3000);

      if (!alarmPlaying) {
        alarmAudio.current.play();
        setAlarmPlaying(true);
      }

      fetchRecentLogs();

    } else {

      setStatus("🟢 Safe Zone");
    }
  };

  useEffect(() => {

    if (!cameraStarted) return;

    fetchRecentLogs();

    const interval =
      setInterval(captureFrame, 5000);

    return () => clearInterval(interval);

  }, [cameraStarted, startTime, endTime]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (

    <div className={darkMode ? "dashboard dark" : "dashboard"}>

      {/* Notifications */}
      <div className="notification-box">
        {notifications.map(n => (
          <div key={n.id} className="notification">
            {n.text}
          </div>
        ))}
      </div>

      {/* NAVBAR */}
      <div className="navbar">

        <h1 className="dashboard-title">
          🛡️ Smart Surveillance System</h1>

        <div>
          <button onClick={toggleTheme}>
            {darkMode ? "☀" : "🌙"}
          </button>
          <button onClick={() => navigate("/profile")}>👤</button>
          <button onClick={() => navigate("/logs")}>📜</button>
          <button onClick={handleLogout}>🚪</button>
        </div>

      </div>

      {/* GRID */}
      <div className="dashboard-grid">

        {/* CAMERA */}
        <div className="card">

          <h2>📷 Live Camera</h2>

          <video ref={videoRef} autoPlay />

          <button className="camera-btn" onClick={toggleCamera}>
            {cameraStarted ? "⏸ Stop Camera" : "▶ Start Camera"}
          </button>

          {alarmPlaying && (
            <button className="stop-btn" onClick={stopAlarm}>
              🔕 Stop Alarm
            </button>
          )}

        </div>

        {/* SCHEDULE */}
        <div className="card schedule-card">

          <h2>⏰ Surveillance Schedule</h2>

          <div className="time-row">

            <div>
              <label>Start Time</label>
              <input
                type="time"
                value={`${startTime}:00`}
                onChange={(e) =>
                  setStartTime(e.target.value.split(":")[0])
                }
              />
            </div>

            <div>
              <label>End Time</label>
              <input
                type="time"
                value={`${endTime}:00`}
                onChange={(e) =>
                  setEndTime(e.target.value.split(":")[0])
                }
              />
            </div>

          </div>

          <button className="save-schedule">
            💾 Save Schedule
          </button>

          <div className="safe-box">
            <p>Monitoring Active Between:</p>
            <h3>{startTime}:00 → {endTime}:00</h3>
          </div>

        </div>

      </div>

      {/* STATUS */}
      <div className="card">

        <h3>📡 Status</h3>

        <p className={
          status.includes("🔴")
            ? "status-danger"
            : "status-safe"
        }>
          {status}
        </p>

      </div>

      {/* LOGS */}
      <div className="card">

        <h2>📜 Recent Logs</h2>

        {recentLogs.map(log => (

          <div key={log._id} className="log-item">

            {log.personDetected
              ? `🔴 ${log.personCount}`
              : "🟢 Safe"}

            <p>{log.time}</p>

          </div>

        ))}

      </div>

    </div>
  );
}

export default Dashboard;