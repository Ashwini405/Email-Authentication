import React, { useState } from "react";
import axios from "axios";

export default function EmailOtp() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");

  const sendOtp = async () => {
    if (!email) { setMessage("Enter email"); return; }
    try {
      const res = await axios.post("http://localhost:4000/send-otp", { email });
      setMessage(res.data.message || "OTP sent");
      setStep(2);
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to send OTP");
    }
  };

  const verifyOtp = async () => {
    try {
      const res = await axios.post("http://localhost:4000/verify-otp", { email, otp });
      setMessage(res.data.message || "Verified");
      if (res.data.success) setStep(3);
    } catch (err) {
      setMessage(err.response?.data?.message || "Invalid OTP");
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '40px auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
      <h2>Email OTP Authentication</h2>
      {step === 1 && (
        <div>
          <input type="email" placeholder="Enter email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <br /><br />
          <button onClick={sendOtp}>Send OTP</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <input type="text" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
          <br /><br />
          <button onClick={verifyOtp}>Verify OTP</button>
        </div>
      )}

      {step === 3 && <div><strong>Email verified </strong></div>}

      <p style={{ color: 'green' }}>{message}</p>
      <hr />
      
    </div>
  );
}
