const { useState, useEffect, useRef } = React;

const OS_DATA = {
  systemName: "NEXUS NeuroOS",
  apps: [
    { id: "EMAIL", icon: "✉️", title: "Comm-Link", desc: "Anti-RSD Buffer" },
    { id: "TUNNEL", icon: "🌀", title: "Deep Tunnel", desc: "Monotropism Focus" },
    { id: "CHRONOS", icon: "⏳", title: "Chronos", desc: "Time-Blindness Engine" },
    { id: "SPOTLIGHT", icon: "🔦", title: "Spotlight", desc: "Sensory Regulation" }
  ],
  tunnelConfig: {
    taskTitle: "Strategic Deep Work Node",
    taskPlaceholder: "Commence high-focus drafting. All peripheral systems will be suppressed...",
    btnEnter: "🌀 Initiate Monotropism Tunnel",
    btnExit: "👁️ Disengage Tunnel",
    btnBack: "⬅ Return to OS",
    leftSidebarTitle: "🚨 Priority Overrides",
    rightSidebarTitle: "💬 Comm-Channels",
    urgentNotifications: [
      { id: 1, source: "Director", message: "Q3 Metrics required immediately.", time: "2m ago", isUrgent: true },
      { id: 2, source: "Security", message: "Mandatory compliance module pending.", time: "1h ago", isUrgent: false },
      { id: 3, source: "Calendar", message: "Client sync in 05:00.", time: "Now", isUrgent: true }
    ],
    chatMessages: [
      { id: 1, user: "Alex", text: "Are we still deploying today?", avatar: "A" },
      { id: 2, user: "Sarah", text: "📎 architecture_v4.pdf", avatar: "S" },
      { id: 3, user: "System", text: "Build #4092 failed. Check logs.", avatar: "⚙️" }
    ]
  }
};

// ==========================================
// THE BIOMETRIC IMPULSE BUFFER
// ==========================================
function ImpulseBuffer({ onExit }) {
  const [message, setMessage] = useState("");
  const [isBuffering, setIsBuffering] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const [isSent, setIsSent] = useState(false);

  const videoRef = useRef(null);
  const [stressLevel, setStressLevel] = useState(10);
  const [hasCamera, setHasCamera] = useState(false);
  const [isAILoading, setIsAILoading] = useState(true);
  const [aiError, setAiError] = useState(null);

  const [stressHistory, setStressHistory] = useState([]);

  useEffect(() => {
    const loadAI = async () => {
      try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
        // REVERTING TO TINY: SSD MobileNet often fails to load weights in unaccelerated or local environments.
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
        setIsAILoading(false);
      } catch (error) {
        console.error("Failed to load AI:", error);
        setAiError("Neural Net Weights Failed to Load. Check Console/Network.");
        setIsAILoading(false);
      }
    };
    loadAI();
  }, []);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then((stream) => { setHasCamera(true); if (videoRef.current) videoRef.current.srcObject = stream; })
      .catch((err) => {
        console.error("Camera denied!", err);
        setAiError("Camera Access Denied or Missing.");
      });
    return () => { if (videoRef.current && videoRef.current.srcObject) videoRef.current.srcObject.getTracks().forEach(track => track.stop()); };
  }, []);

  useEffect(() => {
    if (isAILoading || !hasCamera || aiError) return;
    const interval = setInterval(async () => {
      if (videoRef.current) {
        try {
          const detections = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.3 })).withFaceExpressions();
          if (detections) {
            const emotions = detections.expressions;
            // ADVANCED WEIGHTING: Angry is highly weighted. Sad/Fearful moderate. Disgust moderate.
            let stressScore = (emotions.angry * 150) + (emotions.fearful * 120) + (emotions.sad * 100) + (emotions.disgusted * 80);

            setStressHistory(prev => {
              const newHist = [...prev, stressScore].slice(-10); // Smoother rolling average
              const avg = newHist.reduce((a, b) => a + b, 0) / newHist.length;
              // Baseline is 5%. Max is 100%.
              setStressLevel(Math.min(100, Math.round(avg + 5)));
              return newHist;
            });
          }
        } catch (e) {
          console.error("Detection Frame Error", e);
        }
      }
    }, 500); // 500ms is safer for tinyFaceDetector performance
    return () => clearInterval(interval);
  }, [isAILoading, hasCamera, aiError]);

  useEffect(() => {
    let timer;
    if (isBuffering && timeLeft > 0) timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    else if (isBuffering && timeLeft === 0) { setIsSent(true); setIsBuffering(false); }
    return () => clearTimeout(timer);
  }, [isBuffering, timeLeft]);

  const handleSmartSend = () => { if (stressLevel > 60) setIsBuffering(true); else setIsSent(true); };

  if (isSent) return <div className="fade-in" style={styles.pageCenter}><div className="glass-card" style={styles.appCard}><h2 style={{ color: "#10b981", fontWeight: "400", letterSpacing: "1px" }}>✅ Secure Transmission Complete</h2><p style={{ color: "#94a3b8", marginBottom: "30px", fontSize: "15px", lineHeight: "1.6" }}>Your communication has been securely sent. System biometrics recorded a calm state during drafting.</p><button onClick={onExit} className="btn-primary-glow" style={styles.btnPrimary}>⬅ Return to Nexus</button></div></div>;
  if (isBuffering) return <div className="fade-in" style={styles.pageCenter}><div className="glass-card" style={styles.warningBox}><h2 style={{ color: "#ef4444", fontWeight: "400", fontSize: "24px", letterSpacing: "1px" }}>Neurological Stress Detected</h2><p style={{ color: "#cbd5e1", fontSize: "14px", lineHeight: "1.6" }}>Facial tension vector exceeds safe baseline parameter.</p><div style={styles.timerCircle}>{timeLeft}</div><p style={{ color: "#94a3b8", fontStyle: "italic", marginBottom: "25px", fontSize: "14px" }}>Cognitive Interception engaged. Breathe. Recalibrate.</p><button onClick={() => { setIsBuffering(false); setTimeLeft(10); }} className="btn-danger-glow" style={{ ...styles.btnDanger, display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}><span>🛑</span> Undo & Refine Draft</button></div></div>;

  return (
    <div className="fade-in" style={styles.pageCenter}>
      <div className="glass-card" style={{ ...styles.appCard, position: "relative", zIndex: 10, width: "520px" }}>
        <button onClick={onExit} className="glass-btn" style={styles.btnBack}>⬅ Back to OS</button>
        <h2 style={{ color: "white", marginTop: "10px", marginBottom: "20px", fontWeight: "300", letterSpacing: "1px", fontSize: "28px" }}>Corporate Comm-Link</h2>

        <div style={styles.biometricPanel}>
          <div style={styles.cameraBox}>
            <video ref={videoRef} autoPlay playsInline muted style={styles.videoStream} />
            {isAILoading && <p style={{ fontSize: "9px", color: "white", position: "absolute", textTransform: "uppercase", letterSpacing: "1px", animation: "pulse 1.5s infinite" }}>Booting...</p>}
            {aiError && <p style={{ fontSize: "24px", color: "white", position: "absolute" }}>⚠️</p>}
          </div>
          <div style={styles.meterBox}>
            <p style={{ margin: "0 0 10px 0", fontSize: "13px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase", color: aiError ? "#ef4444" : (stressLevel > 60 ? "#ef4444" : "#10b981"), transition: "color 0.5s ease" }}>
              {aiError ? "SYSTEM FAILURE" : (isAILoading ? "⚙️ Initializing Neural Net..." : (stressLevel > 60 ? "⚠️ High Tension Vector Detected" : "✅ Biometric State: Calm"))}
            </p>
            {aiError ? (
              <p style={{ margin: 0, fontSize: "11px", color: "#f87171" }}>{aiError}</p>
            ) : (
              <div style={{ width: "100%", height: "8px", backgroundColor: "rgba(0,0,0,0.5)", borderRadius: "4px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.05)", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.8)" }}>
                <div style={{ height: "100%", width: `${Math.max(3, stressLevel)}%`, background: stressLevel > 60 ? "linear-gradient(90deg, #dc2626, #ef4444, #f87171)" : "linear-gradient(90deg, #047857, #10b981, #34d399)", transition: "width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background 0.8s ease", borderRadius: "4px", boxShadow: stressLevel > 60 ? "0 0 10px rgba(239, 68, 68, 0.5)" : "0 0 10px rgba(16, 185, 129, 0.5)" }}></div>
              </div>
            )}
          </div>
        </div>

        <textarea className="glass-input" style={{ ...styles.textArea, height: "160px", fontSize: "15px", lineHeight: "1.7" }} value={message} onChange={e => setMessage(e.target.value)} placeholder="Draft your secure message to leadership here. We will monitor your baseline..." />
        <button onClick={handleSmartSend} disabled={!message || isAILoading || aiError} className="btn-primary-glow" style={{ ...styles.btnPrimary, opacity: (!message || isAILoading || aiError) ? 0.4 : 1, transition: "all 0.3s ease", display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
          <span>✉️</span> {isAILoading ? "Connecting Neural Link..." : (aiError ? "System Offline" : "Transmit Securely")}
        </button>
      </div>
    </div>
  );
}

// ==========================================
// CHRONOS TIME-BLINDNESS ENGINE
// ==========================================
function ChronosEngine({ onExit }) {
  const [taskName, setTaskName] = useState("");
  const [estTime, setEstTime] = useState("");
  const [activeTask, setActiveTask] = useState(null);

  const startTask = () => {
    const timeNum = parseFloat(estTime);
    if (!taskName || isNaN(timeNum) || timeNum <= 0) return;
    const protectedTime = timeNum * 1.5;
    setActiveTask({ name: taskName, originalTime: timeNum, protectedTime, startTime: Date.now() });
  };

  if (activeTask) return <LiquidTimer task={activeTask} onComplete={() => { setActiveTask(null); setTaskName(""); setEstTime(""); }} onExit={onExit} />;

  return (
    <div className="fade-in" style={styles.pageCenter}>
      <div className="glass-card" style={{ ...styles.appCard, width: "500px" }}>
        <button onClick={onExit} className="glass-btn" style={styles.btnBack}>⬅ Return to Nexus</button>
        <h2 style={{ color: "white", marginTop: "10px", fontWeight: "300", display: 'flex', alignItems: 'center', gap: '15px', letterSpacing: "2px", fontSize: "32px" }}>
          <span style={{ fontSize: '32px', filter: "drop-shadow(0 0 15px rgba(56, 189, 248, 0.6))" }}>⏳</span> Chronos Engine
        </h2>
        <p style={{ color: "#94a3b8", fontSize: "15px", marginBottom: "40px", lineHeight: "1.7", fontWeight: "300" }}>
          Combat Time-Blindness natively. The system automatically injects a <strong style={{ color: "#38bdf8", fontWeight: "500", textShadow: "0 0 8px rgba(56,189,248,0.4)" }}>1.5x Cognitive Buffer</strong> to your estimates, replacing frantic countdowns with a flowing gradient timer.
        </p>

        <div style={{ marginBottom: "25px" }}>
          <label style={styles.inputLabel}>Task Designation</label>
          <input className="glass-input" style={styles.inputField} value={taskName} onChange={e => setTaskName(e.target.value)} placeholder="e.g., Code Review for Backend API" />
        </div>

        <div style={{ marginBottom: "40px" }}>
          <label style={styles.inputLabel}>Estimated Base Duration (Minutes)</label>
          <input type="number" min="1" className="glass-input" style={styles.inputField} value={estTime} onChange={e => setEstTime(e.target.value)} placeholder="e.g., 30" />
        </div>

        <button onClick={startTask} disabled={!taskName || !estTime} className="btn-primary-glow" style={{ ...styles.btnPrimary, opacity: (!taskName || !estTime) ? 0.4 : 1, padding: "18px", fontSize: "17px" }}>
          Engage Protected Timestream
        </button>
      </div>
    </div>
  );
}

function LiquidTimer({ task, onComplete, onExit }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const durationMs = task.protectedTime * 60 * 1000;
    const start = performance.now();
    let animId;

    const animate = (time) => {
      const elapsed = time - start;
      const currentProgress = Math.min((elapsed / durationMs) * 100, 100);
      setProgress(currentProgress);
      if (currentProgress < 100) animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [task]);

  return (
    <div className="fade-in" style={{ ...styles.pageCenter, flexDirection: "column" }}>
      <button onClick={onExit} className="glass-btn" style={{ ...styles.btnBack, position: 'absolute', top: '50px', left: '50px', zIndex: 100, background: "rgba(0,0,0,0.5)", padding: "12px 20px", fontSize: "14px" }}>⬅ Abort Mission Segment</button>

      <div style={{ textAlign: "center", marginBottom: "80px", zIndex: 10 }}>
        <h2 style={{ color: "white", fontWeight: "300", letterSpacing: "4px", fontSize: "40px", marginBottom: "25px", textTransform: "uppercase", textShadow: "0 0 20px rgba(255,255,255,0.2)" }}>{task.name}</h2>
        <div style={{ display: "inline-flex", gap: "25px", alignItems: "center", backgroundColor: "rgba(15, 23, 42, 0.6)", padding: "12px 35px", borderRadius: "40px", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(10px)", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
          <span style={{ color: "#94a3b8", fontSize: "15px", letterSpacing: "1px" }}>Estimate: {task.originalTime}m</span>
          <div style={{ width: "1px", height: "15px", backgroundColor: "rgba(255,255,255,0.2)" }}></div>
          <span style={{ color: "#818cf8", fontSize: "15px", fontWeight: "600", textShadow: "0 0 15px rgba(129, 140, 248, 0.6)", letterSpacing: "1px" }}>Protected Flow: {Math.round(task.protectedTime)}m</span>
        </div>
      </div>

      <div style={{ width: "65vw", height: "35px", backgroundColor: "rgba(0,0,0,0.6)", borderRadius: "20px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 15px 40px rgba(0,0,0,0.7) inset", position: "relative", zIndex: 10 }}>
        <div style={{
          height: "100%",
          width: `${Math.max(0.5, progress)}%`,
          background: "linear-gradient(90deg, #0ea5e9, #6366f1, #3b82f6, #0ea5e9)",
          backgroundSize: "200% 100%",
          animation: "gradientFlow 4s linear infinite",
          boxShadow: "0 0 35px rgba(99, 102, 241, 0.8), inset 0 0 10px rgba(255,255,255,0.4)",
          borderRadius: "20px",
          transition: "width 0.1s linear"
        }}></div>
      </div>

      <div style={{ marginTop: "50px", color: "#64748b", fontStyle: "italic", fontSize: "16px", letterSpacing: "2px", zIndex: 10, animation: "pulse 4s infinite ease-in-out" }}>
        Time is flowing automatically. Focus on the task.
      </div>

      {progress >= 100 && (
        <button onClick={onComplete} className="fade-in btn-primary-glow" style={{ ...styles.btnPrimary, marginTop: "60px", width: "auto", padding: "16px 50px", fontSize: "18px", letterSpacing: "2px", zIndex: 10, animation: "bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)" }}>
          Session Mastered
        </button>
      )}
    </div>
  );
}

// ==========================================
// THE MONOTROPISM TUNNEL 
// ==========================================
function MonotropismTunnel({ onExit }) {
  const [isTunnelActive, setIsTunnelActive] = useState(false);
  const [taskText, setTaskText] = useState("");
  const { tunnelConfig } = OS_DATA;

  return (
    <div className="fade-in" style={{ ...styles.noisyWorkspace, backgroundColor: isTunnelActive ? "#000" : "transparent" }}>

      <div className="glass-card" style={{ ...styles.professionalSidebar, opacity: isTunnelActive ? 0 : 1, pointerEvents: isTunnelActive ? 'none' : 'auto', zIndex: 10, transform: isTunnelActive ? "translateX(-60px)" : "translateX(0)" }}>
        <h3 style={styles.sidebarTitle}>{tunnelConfig.leftSidebarTitle}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          {tunnelConfig.urgentNotifications.map(n => (
            <div key={n.id} style={{ ...styles.notificationItem, borderLeft: n.isUrgent ? "4px solid #ef4444" : "4px solid #475569" }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: "600", color: n.isUrgent ? "#ef4444" : "#e2e8f0", fontSize: "13px", letterSpacing: "0.5px" }}>{n.source}</span>
                <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "500" }}>{n.time}</span>
              </div>
              <p style={{ margin: "6px 0 0 0", color: "#cbd5e1", fontSize: "13px", lineHeight: "1.6" }}>{n.message}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card" style={{ ...styles.mainTaskArea, zIndex: isTunnelActive ? 100 : 10, transform: isTunnelActive ? "scale(1.04)" : "scale(1)", border: isTunnelActive ? "1px solid rgba(129, 140, 248, 0.4)" : "1px solid rgba(255,255,255,0.08)", boxShadow: isTunnelActive ? "0 0 120px rgba(99, 102, 241, 0.2)" : "0 15px 50px 0 rgba(0, 0, 0, 0.5)", width: "100%", maxWidth: "850px" }}>
        {!isTunnelActive && <button onClick={onExit} className="glass-btn" style={styles.btnBack}>{tunnelConfig.btnBack}</button>}

        <h2 style={{ color: "white", marginBottom: "30px", fontWeight: "300", letterSpacing: "2px", fontSize: "32px", textShadow: isTunnelActive ? "0 0 25px rgba(255,255,255,0.3)" : "none", transition: "all 0.6s ease" }}>{tunnelConfig.taskTitle}</h2>
        <textarea className="glass-input" style={{ ...styles.textArea, height: "500px", fontSize: "17px", lineHeight: "1.8", color: "#f8fafc", backgroundColor: isTunnelActive ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.3)" }} value={taskText} onChange={e => setTaskText(e.target.value)} placeholder={tunnelConfig.taskPlaceholder} />

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "20px" }}>
          <button onClick={() => setIsTunnelActive(!isTunnelActive)} className={isTunnelActive ? "btn-danger-glow" : "btn-primary-glow"} style={{ ...styles.btnPrimary, width: "auto", padding: "16px 32px", display: "flex", alignItems: "center", gap: "12px", fontSize: "16px" }}>
            <span>{isTunnelActive ? "👁️" : "🌀"}</span> {isTunnelActive ? tunnelConfig.btnExit : tunnelConfig.btnEnter}
          </button>
        </div>
      </div>

      <div className="glass-card" style={{ ...styles.professionalSidebar, opacity: isTunnelActive ? 0 : 1, pointerEvents: isTunnelActive ? 'none' : 'auto', zIndex: 10, transform: isTunnelActive ? "translateX(60px)" : "translateX(0)" }}>
        <h3 style={styles.sidebarTitle}>{tunnelConfig.rightSidebarTitle}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {tunnelConfig.chatMessages.map(c => (
            <div key={c.id} style={styles.chatItem}>
              <div style={styles.avatarCircle}>{c.avatar}</div>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: "600", color: "#38bdf8", fontSize: "14px", letterSpacing: "0.5px" }}>{c.user}</span>
                <p style={{ margin: "4px 0 0 0", color: "#e2e8f0", fontSize: "14px", lineHeight: "1.6" }}>{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isTunnelActive && <div className="fade-in" style={styles.blackHoleOverlay}></div>}
    </div>
  );
}


// ==========================================
// MAIN MENU & GLOBAL SENSORY ORCHESTRATOR 
// (NOW WITH SPOTLIGHT ENGINE)
// ==========================================
function App() {
  const [currentApp, setCurrentApp] = useState("MENU");
  const [ripples, setRipples] = useState([]);
  const [trail, setTrail] = useState([]);

  // SPOTLIGHT GLOBAL STATE
  const [isSpotlightActive, setIsSpotlightActive] = useState(false);
  const [mousePos, setMousePos] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  useEffect(() => {
    const handleMouseMove = e => {
      setMousePos({ x: e.clientX, y: e.clientY });
      // Only generate trails if not in spotlight mode to reduce visual clutter
      if (!isSpotlightActive) {
        setTrail(prev => [...prev, { id: Date.now() + Math.random(), x: e.clientX, y: e.clientY }]);
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isSpotlightActive]);

  const handleGlobalClick = e => {
    if (!isSpotlightActive) {
      setRipples(prev => [...prev, { id: Date.now(), x: e.clientX, y: e.clientY }]);
    }
  };

  useEffect(() => { if (ripples.length > 0) { const t = setTimeout(() => setRipples(prev => prev.slice(1)), 1500); return () => clearTimeout(t); } }, [ripples]);
  useEffect(() => { if (trail.length > 0) { const t = setTimeout(() => setTrail(prev => prev.slice(1)), 500); return () => clearTimeout(t); } }, [trail]);

  return (
    <div className="fade-in" style={styles.osBackground} onClick={handleGlobalClick}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap');
        body { margin: 0; font-family: 'Outfit', sans-serif; background-color: #020617; color: white; overflow: hidden; }
        
        .glass-card { background: rgba(30, 41, 59, 0.4); backdrop-filter: blur(25px); -webkit-backdrop-filter: blur(25px); border: 1px solid rgba(255, 255, 255, 0.1); box-shadow: 0 15px 50px 0 rgba(0, 0, 0, 0.5); border-radius: 24px; }
        .app-icon-hover:hover { transform: translateY(-12px); background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(56, 189, 248, 0.6); box-shadow: 0 25px 50px rgba(56, 189, 248, 0.2); }
        .btn-primary-glow { background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%); color: white; border: none; transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); box-shadow: 0 6px 20px rgba(37, 99, 235, 0.4); }
        .btn-primary-glow:hover { box-shadow: 0 0 30px rgba(59, 130, 246, 0.8); transform: translateY(-3px); cursor: pointer; }
        .btn-danger-glow { background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); color: white; border: none; transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4); }
        .btn-danger-glow:hover { box-shadow: 0 0 30px rgba(239, 68, 68, 0.8); transform: translateY(-3px); cursor: pointer; }
        .glass-btn { background: rgba(255,255,255,0.04); color: #94a3b8; border: 1px solid rgba(255,255,255,0.1); transition: all 0.3s ease; }
        .glass-btn:hover { background: rgba(255,255,255,0.12); color: white; cursor: pointer; transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.3); }
        .glass-input { background: rgba(0,0,0,0.4) !important; color: white !important; border: 1px solid rgba(255,255,255,0.15) !important; transition: all 0.4s ease; }
        .glass-input:focus { border: 1px solid #38bdf8 !important; outline: none; box-shadow: 0 0 20px rgba(56,189,248,0.3); background: rgba(0,0,0,0.6) !important; }
        
        .fade-in { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes fadeIn { 0% { opacity: 0; transform: translateY(15px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes ripple { 0% { transform: scale(0.1); opacity: 0.9; border-width: 5px; } 100% { transform: scale(9); opacity: 0; border-width: 0px; filter: blur(8px); } } 
        @keyframes trail { 0% { transform: scale(1.6); opacity: 0.6; filter: blur(3px); } 100% { transform: scale(0.1); opacity: 0; filter: blur(6px); } }
        @keyframes gradientFlow { 0% { background-position: 0% 50%; } 100% { background-position: 300% 50%; } }
        @keyframes pulse { 0% { opacity: 0.5; } 50% { opacity: 1; } 100% { opacity: 0.5; } }
        @keyframes bounceIn { 0% { transform: scale(0.85); opacity: 0; } 50% { transform: scale(1.05); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        
        /* Spotlight Toggle Animation */
        .spotlight-toggle-on { border-color: #38bdf8 !important; background: rgba(56, 189, 248, 0.15) !important; box-shadow: 0 0 20px rgba(56,189,248,0.4); }
      `}</style>

      {/* THE SPOTLIGHT OVERLAY (ABSOLUTE MAGIC) */}
      <div style={{
        position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 9998, pointerEvents: "none",
        backgroundColor: "rgba(0, 0, 0, 0.95)", /* Deep shadows */
        /* Radial gradient mask cuts a hole out of the black background, tracking the mouse */
        maskImage: `radial-gradient(circle 250px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(0,0,0,1) 90%)`,
        WebkitMaskImage: `radial-gradient(circle 250px at ${mousePos.x}px ${mousePos.y}px, transparent 0%, rgba(0,0,0,1) 90%)`,
        opacity: isSpotlightActive ? 1 : 0,
        transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
      }}></div>

      {/* GLOW RING AROUND THE SPOTLIGHT */}
      <div style={{
        position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 9998, pointerEvents: "none",
        background: `radial-gradient(circle 250px at ${mousePos.x}px ${mousePos.y}px, rgba(56, 189, 248, 0.15) 0%, transparent 60%)`,
        opacity: isSpotlightActive ? 1 : 0,
        transition: "opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
      }}></div>

      {/* GLOBAL SENSORY LAYER (Trails disabled under Spotlight) */}
      {!isSpotlightActive && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 9997 }}>
          {trail.map(dot => <div key={dot.id} style={{ ...styles.trailDot, left: dot.x - 6, top: dot.y - 6 }} />)}
          {ripples.map(rip => <div key={rip.id} style={{ ...styles.rippleCircle, left: rip.x - 30, top: rip.y - 30 }} />)}
        </div>
      )}

      {/* Global Apps that respect Spotlight */}
      <div style={{ position: "relative", zIndex: 1, width: "100%", height: "100%" }}>
        {currentApp === "EMAIL" && <ImpulseBuffer onExit={() => setCurrentApp("MENU")} />}
        {currentApp === "TUNNEL" && <MonotropismTunnel onExit={() => setCurrentApp("MENU")} />}
        {currentApp === "CHRONOS" && <ChronosEngine onExit={() => setCurrentApp("MENU")} />}
        {currentApp === "SPOTLIGHT" && (
          <div className="fade-in" style={styles.pageCenter}>
            <div className="glass-card" style={{ ...styles.appCard, width: "500px", textAlign: "center" }}>
              <button onClick={() => setCurrentApp("MENU")} className="glass-btn" style={{ ...styles.btnBack, alignSelf: "flex-start", marginBottom: "30px" }}>⬅ Return to Nexus</button>
              <div style={{ fontSize: "64px", marginBottom: "20px", textShadow: "0 0 30px rgba(255,255,255,0.4)" }}>🔦</div>
              <h2 style={{ color: "white", fontWeight: "300", letterSpacing: "3px", fontSize: "36px", margin: "0 0 15px 0" }}>Visual Spotlight</h2>
              <p style={{ color: "#94a3b8", marginBottom: "40px", fontSize: "16px", lineHeight: "1.7", fontWeight: "300" }}>
                Neurodivergent sensory regulation. When active, the entire Operating System dims into shadow. A soft circle of light follows your cursor, forcing absolute Focus on one sector at a time.
              </p>
              <button
                onClick={() => setIsSpotlightActive(!isSpotlightActive)}
                className={`glass-btn ${isSpotlightActive ? 'spotlight-toggle-on' : ''}`}
                style={{ padding: "20px 40px", fontSize: "18px", letterSpacing: "2px", width: "100%", borderRadius: "15px", display: "flex", justifyContent: "center", alignItems: "center", gap: "15px", transition: "all 0.4s ease" }}
              >
                <span>{isSpotlightActive ? "🟢" : "⚪"}</span> {isSpotlightActive ? "Spotlight is Active" : "Engage Spotlight Mode"}
              </button>
            </div>
          </div>
        )}

        {currentApp === "MENU" && (
          <div style={{ height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <h1 style={{ color: "white", marginBottom: "70px", fontWeight: "300", letterSpacing: "8px", fontSize: "48px", textShadow: "0 0 40px rgba(56, 189, 248, 0.4)" }}>
              {OS_DATA.systemName}
            </h1>
            <div style={styles.menuGrid}>
              {OS_DATA.apps.map(app => (
                <div key={app.id} className="glass-card app-icon-hover" style={{ ...styles.appIcon, border: (isSpotlightActive && app.id === "SPOTLIGHT") ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.08)", boxShadow: (isSpotlightActive && app.id === "SPOTLIGHT") ? "0 0 30px rgba(56,189,248,0.3)" : "none" }} onClick={() => setCurrentApp(app.id)}>
                  <div style={{ fontSize: "54px", filter: "drop-shadow(0px 10px 20px rgba(0,0,0,0.6))", marginBottom: "18px" }}>{app.icon}</div>
                  <h3 style={styles.iconTitle}>{app.title}</h3>
                  <p style={styles.iconSub}>{app.desc}</p>
                  {(isSpotlightActive && app.id === "SPOTLIGHT") && <div style={{ width: "8px", height: "8px", backgroundColor: "#38bdf8", borderRadius: "50%", marginTop: "15px", boxShadow: "0 0 10px #38bdf8", animation: "pulse 1.5s infinite" }} />}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// PREMIUM STYLES 
// ==========================================
const styles = {
  osBackground: { height: "100vh", width: "100vw", background: "linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)", position: "relative", overflow: "hidden" },
  menuGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "40px" },
  appIcon: { width: "190px", height: "210px", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", cursor: "pointer", transition: "all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)", position: "relative", overflow: "hidden" },
  iconTitle: { color: "white", margin: "0", fontWeight: "600", letterSpacing: "1px", fontSize: "17px" },
  iconSub: { color: "#94a3b8", fontSize: "13px", margin: "10px 0 0 0", textAlign: "center", padding: "0 15px", lineHeight: "1.5", fontWeight: "400" },

  pageCenter: { height: "100vh", width: "100vw", display: "flex", justifyContent: "center", alignItems: "center", position: "absolute", top: 0, left: 0 },
  appCard: { width: "460px", padding: "50px", display: "flex", flexDirection: "column" },
  textArea: { width: "100%", boxSizing: "border-box", height: "140px", padding: "20px", borderRadius: "14px", fontSize: "16px", marginBottom: "25px", resize: "none", fontFamily: "inherit" },

  inputLabel: { display: "block", color: "#94a3b8", fontSize: "14px", marginBottom: "10px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "1.5px" },
  inputField: { width: "100%", boxSizing: "border-box", padding: "16px 20px", borderRadius: "12px", fontSize: "16px", fontFamily: "inherit" },

  btnPrimary: { padding: "18px", borderRadius: "14px", width: "100%", fontWeight: "600", fontSize: "17px", letterSpacing: "1.5px" },
  btnDanger: { padding: "18px", borderRadius: "14px", width: "100%", fontWeight: "600", fontSize: "17px", letterSpacing: "1.5px" },
  btnBack: { padding: "12px 18px", borderRadius: "10px", fontSize: "13px", marginBottom: "25px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase" },

  warningBox: { width: "460px", padding: "50px", textAlign: "center", border: "1px solid rgba(248, 113, 113, 0.5)", zIndex: 10, background: "rgba(30, 41, 59, 0.85)" },
  timerCircle: { width: "110px", height: "110px", borderRadius: "50%", background: "rgba(239, 68, 68, 0.08)", border: "3px solid #ef4444", color: "#ef4444", fontSize: "48px", fontWeight: "300", display: "flex", justifyContent: "center", alignItems: "center", margin: "35px auto", boxShadow: "0 0 40px rgba(239,68,68,0.25), inset 0 0 20px rgba(239,68,68,0.25)" },

  biometricPanel: { display: "flex", alignItems: "center", gap: "25px", background: "rgba(0,0,0,0.4)", padding: "20px", borderRadius: "16px", marginBottom: "30px", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "inset 0 4px 15px rgba(0,0,0,0.6)" },
  cameraBox: { width: "75px", height: "75px", borderRadius: "50%", overflow: "hidden", backgroundColor: "#000", display: "flex", justifyContent: "center", alignItems: "center", flexShrink: 0, border: "2px solid rgba(255,255,255,0.2)", boxShadow: "0 6px 20px rgba(0,0,0,0.5)" },
  videoStream: { width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" },
  meterBox: { flex: 1 },

  rippleCircle: { position: "absolute", width: "70px", height: "70px", border: "solid #c7d2fe", borderRadius: "50%", animation: "ripple 1.5s cubic-bezier(0.1, 0.8, 0.3, 1) forwards", boxShadow: "0 0 40px rgba(129, 140, 248, 0.8), inset 0 0 25px rgba(129, 140, 248, 0.5)" },
  trailDot: { position: "absolute", width: "12px", height: "12px", backgroundColor: "#e0e7ff", borderRadius: "50%", animation: "trail 0.5s ease-out forwards", boxShadow: "0 0 20px rgba(199, 210, 254, 0.9)" },

  noisyWorkspace: { width: "100vw", height: "100vh", display: "flex", justifyContent: "space-between", padding: "25px", boxSizing: "border-box", position: "absolute", top: 0, left: 0, overflow: "hidden" },
  mainTaskArea: { flex: 1, margin: "0 30px", padding: "50px", display: "flex", flexDirection: "column", position: "relative", transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)" },
  blackHoleOverlay: { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "#000", zIndex: 50 },

  professionalSidebar: { width: "310px", padding: "35px", display: "flex", flexDirection: "column", gap: "28px", transition: "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)" },
  sidebarTitle: { margin: "0 0 15px 0", fontSize: "14px", textTransform: "uppercase", letterSpacing: "2.5px", color: "#94a3b8", fontWeight: "600" },
  notificationItem: { padding: "16px 20px", backgroundColor: "rgba(0,0,0,0.4)", borderRadius: "0 12px 12px 0", transition: "background 0.3s ease", border: "1px solid rgba(255,255,255,0.05)", borderLeft: "none" },
  chatItem: { display: "flex", gap: "16px", alignItems: "flex-start", padding: "14px", borderRadius: "12px", backgroundColor: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.06)", boxShadow: "0 4px 15px rgba(0,0,0,0.2)" },
  avatarCircle: { width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "rgba(56, 189, 248, 0.15)", border: "1px solid rgba(56, 189, 248, 0.5)", display: "flex", justifyContent: "center", alignItems: "center", color: "#38bdf8", fontSize: "15px", fontWeight: "600", flexShrink: 0, boxShadow: "0 0 20px rgba(56,189,248,0.3)" }
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);