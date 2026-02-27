const { useState, useEffect } = React;

function App() {
    // 1. STATE (OUR MEMORY)
    const [message, setMessage] = useState("");
    const [isSent, setIsSent] = useState(false);

    // NEW: Memory for our Impulse Buffer!
    const [isBuffering, setIsBuffering] = useState(false);
    const [timeLeft, setTimeLeft] = useState(10); // 10 seconds to cancel

    // 2. CONTROLLING TIME (THE TIMER)
    useEffect(() => {
        let timer;
        // If the buffer is active and we still have time left...
        if (isBuffering && timeLeft > 0) {
            // Count down 1 second at a time
            timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
        }
        // If the buffer is active but time hit zero... SEND IT!
        else if (isBuffering && timeLeft === 0) {
            setIsSent(true);
            setIsBuffering(false);
        }

        // Cleanup the timer so it doesn't glitch
        return () => clearTimeout(timer);
    }, [isBuffering, timeLeft]);

    // 3. UI: SCREEN 1 (SUCCESSFULLY SENT)
    if (isSent) {
        return (
            <div style={styles.page}>
                <div style={styles.successBox}>
                    <h2>✅ Message Sent Successfully!</h2>
                    <button onClick={() => {
                        setIsSent(false);
                        setMessage(""); // Clear the message
                        setTimeLeft(10); // Reset timer
                    }} style={styles.btnReset}>
                        Write Another Message
                    </button>
                </div>
            </div>
        );
    }

    // 4. UI: SCREEN 2 (THE IMPULSE BUFFER)
    if (isBuffering) {
        return (
            <div style={styles.page}>
                <div style={styles.warningBox}>
                    <h2 style={{ color: "#991b1b" }}>High Stress Detected</h2>
                    <p>Your message has been caught by the Impulse Buffer.</p>

                    <div style={styles.timerCircle}>
                        {timeLeft}
                    </div>

                    <p style={{ fontStyle: "italic", color: "#7f1d1d" }}>Take a deep breath. Are you sure you want to send this?</p>

                    <div style={styles.actionAreaCenter}>
                        {/* The magic CANCEL button */}
                        <button
                            onClick={() => {
                                setIsBuffering(false);
                                setTimeLeft(10); // Reset the timer
                            }}
                            style={styles.btnCancel}
                        >
                            🛑 Undo / Return to Draft
                        </button>

                        {/* A button to bypass the timer if they are absolutely sure */}
                        <button
                            onClick={() => {
                                setIsBuffering(false);
                                setIsSent(true);
                            }}
                            style={styles.btnForceSend}
                        >
                            Send Now
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // 5. UI: SCREEN 3 (DRAFTING)
    return (
        <div style={styles.page}>
            <div style={styles.emailApp}>
                <h2 style={{ marginTop: 0 }}>Corporate Comm-Link</h2>
                <p style={{ color: '#64748b' }}>Draft your message to your manager below:</p>

                <textarea
                    style={styles.textArea}
                    placeholder="Type your message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                />

                <div style={styles.actionArea}>
                    <button
                        style={styles.btnSend}
                        // NOW, clicking send triggers the buffer, NOT the actual send!
                        onClick={() => setIsBuffering(true)}
                        disabled={message.length === 0}
                    >
                        Send Message
                    </button>
                </div>
            </div>
        </div>
    );
}

// 6. STYLES
const styles = {
    page: { height: "100vh", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#f1f5f9", fontFamily: "sans-serif" },
    emailApp: { width: "500px", padding: "30px", backgroundColor: "white", borderRadius: "15px", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" },
    textArea: { width: "100%", boxSizing: "border-box", height: "150px", padding: "15px", borderRadius: "8px", border: "2px solid #cbd5e1", fontSize: "16px", marginBottom: "20px", resize: "none", outline: "none" },
    actionArea: { display: "flex", justifyContent: "flex-end" },
    actionAreaCenter: { display: "flex", justifyContent: "center", gap: "15px", marginTop: "20px" },
    btnSend: { padding: "12px 24px", backgroundColor: "#3b82f6", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "bold", cursor: "pointer" },

    // New Styles for the Buffer
    warningBox: { width: "500px", padding: "40px", backgroundColor: "#fef2f2", borderRadius: "15px", textAlign: "center", border: "2px solid #f87171", boxShadow: "0 10px 25px rgba(248,113,113,0.2)" },
    timerCircle: { width: "80px", height: "80px", borderRadius: "50%", backgroundColor: "#ef4444", color: "white", fontSize: "36px", fontWeight: "bold", display: "flex", justifyContent: "center", alignItems: "center", margin: "20px auto", boxShadow: "0 0 15px rgba(239,68,68,0.5)" },
    btnCancel: { padding: "12px 24px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", fontWeight: "bold", cursor: "pointer", transition: "transform 0.1s" },
    btnForceSend: { padding: "12px 24px", backgroundColor: "transparent", color: "#64748b", border: "1px solid #cbd5e1", borderRadius: "8px", fontSize: "16px", cursor: "pointer" },

    successBox: { padding: "40px", backgroundColor: "#dcfce3", color: "#166534", borderRadius: "15px", textAlign: "center", border: "2px solid #22c55e" },
    btnReset: { marginTop: "20px", padding: "10px 20px", backgroundColor: "#166534", color: "white", border: "none", borderRadius: "8px", cursor: "pointer" }
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);