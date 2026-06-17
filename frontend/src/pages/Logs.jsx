import { useEffect, useState } from "react";
import axios from "axios";
import "./Logs.css";

function Logs() {

  const [logs, setLogs] =
    useState([]);

  const [selectedImage, setSelectedImage] =
    useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {

    try {

      const response =
        await axios.get(
          "http://localhost:9000/api/surveillance/logs"
        );

      setLogs(response.data);

    } catch (error) {

      console.log(error);
    }
  };

  return (

    <div className="logs-page">

      <h1>
        📜 Detection Logs
      </h1>

      <div className="logs-grid">

        {logs.map((log) => (

          <div
            className="log-card"
            key={log._id}
            onClick={() =>
              setSelectedImage(log)
            }
          >

            <h3>
              {log.personDetected
                ? `🔴 ${log.personCount || 1} Person(s)`
                : "🟢 Safe"}
            </h3>

            <p>{log.time}</p>

            <button>
              View Log
            </button>

          </div>

        ))}

      </div>

      {/* Modal */}
      {selectedImage && (

        <div
          className="modal-overlay"
          onClick={() =>
            setSelectedImage(null)
          }
        >

          <div
            className="modal-content"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <img
              src={selectedImage.image}
              alt="log"
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/300";
              }}
            />

            <h2>
              {selectedImage.personDetected
                ? `🔴 ${selectedImage.personCount || 1} Person(s)`
                : "🟢 Safe"}
            </h2>

            <p>
              {selectedImage.time}
            </p>

            <button
              onClick={() =>
                setSelectedImage(null)
              }
            >
              Close
            </button>

          </div>

        </div>
      )}

    </div>
  );
}

export default Logs;