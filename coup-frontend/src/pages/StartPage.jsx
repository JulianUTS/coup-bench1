import React, { useState } from "react";
import axios from "axios";

export default function StartPage() {
    const [loading, setLoading] = useState(false);

    async function handleStart() {
        setLoading(true);

        const body = {
            simulationRequests: [
                {
                    games: 1,
                    gamesCompleted: 0,
                    seed: 0,
                    trial: "front_end_test",
                    players: [
                        { provider: "claude", personality: "aggressive" },
                        { provider: "openai", personality: "aggressive" }
                    ]
                }
            ]
        };

        try {
            const res = await axios.post("http://localhost:8080/ai/simulate", body);
            console.log("Simulation result:", res.data);
            alert("Simulation complete! Check console.");
        } catch (err) {
            console.error("Simulation failed:", err);
            alert("Simulation failed. Check console.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={styles.container}>
            <button style={styles.button} onClick={handleStart} disabled={loading}>
                {loading ? "Simulating..." : "Start"}
            </button>
        </div>
    );
}

const styles = {
    container: {
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f5f5",
    },
    button: {
        padding: "16px 40px",
        fontSize: "24px",
        cursor: "pointer",
        border: "none",
        borderRadius: "8px",
        background: "#333",
        color: "white",
    },
};

