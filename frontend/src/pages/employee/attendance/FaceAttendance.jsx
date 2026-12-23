
import React, { useEffect, useRef, useState } from "react";
import "./FaceAttendance.css";

const FaceAttendance = () => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [method, setMethod] = useState("face");
  const [cameraStatus, setCameraStatus] = useState("idle");
  const [message, setMessage] = useState(
    "Choose an attendance method to get started."
  );

  const [attendanceType, setAttendanceType] = useState("check-in");

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraStatus("idle");
  };

  const startCamera = async () => {
    try {
      setMessage("Requesting camera permission...");
      setCameraStatus("loading");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraStatus("active");
      setMessage("Camera is active. Face recognition integration is next.");
    } catch (error) {
      console.error("Camera error:", error);

      setCameraStatus("error");
      setMessage(
        "Camera access failed. Please allow camera permission in your browser."
      );
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleMethodChange = (selectedMethod) => {
    stopCamera();
    setMethod(selectedMethod);

    if (selectedMethod === "face") {
      setMessage("Start your camera to continue.");
    } else if (selectedMethod === "fingerprint") {
      setMessage("Fingerprint scanner integration is prepared.");
    } else {
      setMessage("NFC card reader integration is prepared.");
    }
  };

  const handleVerification = () => {
    if (method === "face") {
      setMessage(
        "Camera preview is working, but actual face matching is not connected yet. Attendance has not been recorded."
      );
    } else if (method === "fingerprint") {
      setMessage(
        "Connect a compatible fingerprint scanner and its verification service to continue. Attendance has not been recorded."
      );
    } else {
      setMessage(
        "Connect an NFC reader and card verification service to continue. Attendance has not been recorded."
      );
    }
  };

  return (
    <div className="smart-attendance">

      <div className="attendance-heading">
        <div>
          <span className="attendance-tag">NEXORA SMART SYSTEM</span>
          <h1>Smart Attendance</h1>
          <p>
            Secure attendance with intelligent biometric
            and contactless verification.
          </p>
        </div>

        <div className="attendance-live">
          <span></span>
          Attendance Portal
        </div>
      </div>

      <div className="attendance-methods">

        <button
          className={`method-card ${method === "face" ? "selected" : ""}`}
          onClick={() => handleMethodChange("face")}
        >
          <div className="method-icon">◉</div>
          <div>
            <h3>Face Recognition</h3>
            <p>Laptop camera</p>
          </div>
          <span className="method-status">Camera</span>
        </button>

        <button
          className={`method-card ${method === "fingerprint" ? "selected" : ""}`}
          onClick={() => handleMethodChange("fingerprint")}
        >
          <div className="method-icon">◎</div>
          <div>
            <h3>Fingerprint</h3>
            <p>Biometric scanner</p>
          </div>
          <span className="method-status">Prepared</span>
        </button>

        <button
          className={`method-card ${method === "nfc" ? "selected" : ""}`}
          onClick={() => handleMethodChange("nfc")}
        >
          <div className="method-icon">⌁</div>
          <div>
            <h3>NFC Card</h3>
            <p>Contactless access</p>
          </div>
          <span className="method-status">Prepared</span>
        </button>

      </div>

      <div className="attendance-main">

        <div className="camera-panel">

          <div className="panel-heading">
            <div>
              <h2>
                {method === "face"
                  ? "Face Verification"
                  : method === "fingerprint"
                  ? "Fingerprint Verification"
                  : "NFC Card Verification"}
              </h2>

              <p>
                {method === "face"
                  ? "Position your face in front of the camera."
                  : method === "fingerprint"
                  ? "Use your registered fingerprint scanner."
                  : "Tap your registered NFC employee card."}
              </p>
            </div>

            <span className="secure-label">SECURE</span>
          </div>

          {method === "face" && (
            <>
              <div className="camera-screen">

                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                />

                {cameraStatus !== "active" && (
                  <div className="camera-placeholder">
                    <div className="camera-symbol">◉</div>
                    <h3>
                      {cameraStatus === "loading"
                        ? "Starting camera..."
                        : cameraStatus === "error"
                        ? "Camera unavailable"
                        : "Camera is not started"}
                    </h3>
                    <p>
                      Allow camera access to see the live preview.
                    </p>
                  </div>
                )}

                <div className="camera-corners">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                {cameraStatus === "active" && (
                  <div className="camera-indicator">
                    <span></span> LIVE CAMERA
                  </div>
                )}

              </div>

              <div className="camera-actions">
                <button
                  className="primary-attendance-btn"
                  onClick={startCamera}
                  disabled={cameraStatus === "loading" || cameraStatus === "active"}
                >
                  Start Camera
                </button>

                <button
                  className="secondary-attendance-btn"
                  onClick={stopCamera}
                  disabled={cameraStatus !== "active"}
                >
                  Stop Camera
                </button>
              </div>
            </>
          )}

          {method === "fingerprint" && (
            <div className="device-placeholder">
              <div className="large-method-icon">◎</div>
              <h2>Fingerprint Scanner</h2>
              <p>
                NEXORA is prepared for external fingerprint
                device integration.
              </p>
              <span className="device-badge">DEVICE INTEGRATION REQUIRED</span>
            </div>
          )}

          {method === "nfc" && (
            <div className="device-placeholder">
              <div className="large-method-icon">⌁</div>
              <h2>NFC Card Reader</h2>
              <p>
                NEXORA is prepared for employee NFC card
                verification.
              </p>
              <span className="device-badge">DEVICE INTEGRATION REQUIRED</span>
            </div>
          )}

          <div className="verification-message">
            <span className="message-dot"></span>
            {message}
          </div>

        </div>

        <div className="attendance-side">

          <div className="attendance-action-card">
            <h2>Mark Attendance</h2>
            <p>Select the attendance action.</p>

            <div className="attendance-type-switch">
              <button
                className={attendanceType === "check-in" ? "active" : ""}
                onClick={() => setAttendanceType("check-in")}
              >
                Check In
              </button>

              <button
                className={attendanceType === "check-out" ? "active" : ""}
                onClick={() => setAttendanceType("check-out")}
              >
                Check Out
              </button>
            </div>

            <div className="attendance-selection">
              <span>Selected method</span>
              <strong>
                {method === "face"
                  ? "Face Recognition"
                  : method === "fingerprint"
                  ? "Fingerprint"
                  : "NFC Card"}
              </strong>
            </div>

            <button
              className="verify-attendance-btn"
              onClick={handleVerification}
            >
              {attendanceType === "check-in"
                ? "Verify & Check In"
                : "Verify & Check Out"}
            </button>

            <p className="attendance-security-note">
              <span>♢</span>
              Attendance is recorded only after successful
              identity verification.
            </p>
          </div>

          <div className="attendance-info-card">
            <h3>Security Information</h3>

            <div className="security-item">
              <span>✓</span>
              Identity verification required
            </div>

            <div className="security-item">
              <span>✓</span>
              Duplicate attendance protection
            </div>

            <div className="security-item">
              <span>✓</span>
              Secure attendance records
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default FaceAttendance;
