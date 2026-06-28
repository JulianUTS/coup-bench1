import React, { useState } from "react";
import axios from "axios";
import useGameMemoryStream from "../ws/useGameMemoryStream";

export default function StartPage() {
    const [loading, setLoading] = useState(false);
    const memory = useGameMemoryStream();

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

        await axios.post("http://localhost:8080/ai/simulate", body);
        setLoading(false);
    }

    return (
        <div>
            <button onClick={handleStart}>
                {loading ? "Simulating..." : "Start"}
            </button>

            <h2>Game Memory Stream</h2>
            <pre>{JSON.stringify(memory, null, 2)}</pre>
        </div>
    );
}


