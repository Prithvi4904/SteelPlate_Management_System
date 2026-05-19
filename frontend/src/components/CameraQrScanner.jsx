import React, { useEffect, useRef, useState } from "react";

export function CameraQrScanner({ title, description, onDetected, loading = false }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const frameRef = useRef(null);
  const [status, setStatus] = useState("Requesting camera access...");
  const [supported, setSupported] = useState(true);
  const [detector, setDetector] = useState(null);
  const [manualValue, setManualValue] = useState("");

  useEffect(() => {
    let active = true;

    async function start() {
      if (!("BarcodeDetector" in window)) {
        setSupported(false);
        setStatus("Camera scanning is not supported in this browser. Please enter your token manually below.");
        return;
      }

      try {
        const nextDetector = new window.BarcodeDetector({ formats: ["qr_code"] });
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false
        });

        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        setDetector(nextDetector);
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        setStatus("Point the camera at the QR code.");
      } catch (error) {
        setStatus(error.message || "Unable to start the camera.");
      }
    }

    start();

    return () => {
      active = false;
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!detector || !videoRef.current) {
      return undefined;
    }

    let cancelled = false;

    async function scan() {
      if (cancelled || !videoRef.current || videoRef.current.readyState < 2) {
        frameRef.current = window.requestAnimationFrame(scan);
        return;
      }

      try {
        const codes = await detector.detect(videoRef.current);
        if (codes.length > 0 && codes[0]?.rawValue) {
          setStatus(`QR detected: ${codes[0].rawValue}`);
          onDetected(codes[0].rawValue);
          return;
        }
      } catch (_error) {
        setStatus("Scanning... hold the QR steadily inside the frame.");
      }

      frameRef.current = window.requestAnimationFrame(scan);
    }

    frameRef.current = window.requestAnimationFrame(scan);

    return () => {
      cancelled = true;
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, [detector, onDetected]);

  function submitManual(event) {
    event.preventDefault();
    if (!manualValue.trim()) return;
    onDetected(manualValue.trim());
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">Live QR Scanner</p>
        <h2>{title}</h2>
      </div>
      {description && <p className="hero-copy">{description}</p>}
      
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <img 
          src="/branding/Untitled QR code.png" 
          alt="Demo QR Code" 
          style={{ width: "180px", height: "180px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.1)", background: "white", padding: "10px" }} 
        />
        <p className="eyebrow" style={{ marginTop: "12px", marginBottom: 0 }}>Demo Token QR</p>
      </div>

      <div className="scanner-shell">
        <video ref={videoRef} className="scanner-video" muted playsInline />
      </div>
      <p className={supported ? "success-text" : "error-text"} style={{ fontSize: '0.85rem', marginTop: '10px' }}>{status}</p>
    </section>
  );
}
