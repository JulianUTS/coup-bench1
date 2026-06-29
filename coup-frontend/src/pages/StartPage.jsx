import React, { useState } from "react";
import axios from "axios";
import useGameMemoryStream from "../ws/useGameMemoryStream";

const PROVIDERS = ["openai", "claude", "deepseek", "grok", "gemini"];
const PERSONALITIES = ["aggressive", "defensive", "analytical", "chaotic", "default", "opportunistic"];

export default function StartPage() {
    const [loading, setLoading] = useState(false);
    const [running, setRunning] = useState(false);
    const [agentCount, setAgentCount] = useState(2);

    const [agents, setAgents] = useState([
        { provider: "openai", personality: "default" },
        { provider: "claude", personality: "default" }
    ]);

    const { memory, clearMemory } = useGameMemoryStream();

    // Update agent list when agentCount changes
    function handleAgentCountChange(e) {
        const count = Number(e.target.value);
        setAgentCount(count);

        setAgents(prev => {
            const updated = [...prev];

            // Add new agents with unused providers
            while (updated.length < count) {
                const usedProviders = updated.map(a => a.provider);
                const available = PROVIDERS.find(p => !usedProviders.includes(p));

                updated.push({
                    provider: available || PROVIDERS[0],
                    personality: "default"
                });
            }

            // Remove extra agents
            return updated.slice(0, count);
        });
    }


    // Update provider/personality for a specific agent
    function updateAgent(index, field, value) {
        setAgents(prev => {
            const updated = [...prev];
            updated[index][field] = value;
            return updated;
        });
    }

    async function handleStartStop() {
        // If already running → stop simulation
        if (running) {
            await axios.post("http://localhost:8080/ai/stop");
            clearMemory();
            setRunning(false);
            return;
        }

        // Otherwise → start simulation
        clearMemory();
        setLoading(true);
        setRunning(true);

        const body = {
            simulationRequests: [
                {
                    games: 1,
                    gamesCompleted: 0,
                    seed: 0,
                    trial: "front_end_test",
                    players: agents
                }
            ]
        };

        await axios.post("http://localhost:8080/ai/simulate", body);

        setLoading(false);
    }

    return (
        <div style={{ padding: 20 }}>
            <h2>Simulation Setup</h2>

            {/* Number of agents */}
            <div style={{ marginBottom: 20 }}>
                <label>Number of Agents: </label>
                <select value={agentCount} onChange={handleAgentCountChange}>
                    {[2, 3, 4, 5].map(n => (
                        <option key={n} value={n}>{n}</option>
                    ))}
                </select>
            </div>

            {/* Agent rows */}
            {agents.map((agent, i) => (
                <div key={i} style={{ marginBottom: 15, padding: 10, border: "1px solid #ccc", borderRadius: 6 }}>
                    <strong>Agent {i + 1}</strong>

                    <div style={{ marginTop: 8 }}>
                        <label>Provider: </label>
                        <select
                            value={agent.provider}
                            onChange={(e) => updateAgent(i, "provider", e.target.value)}
                        >
                            {PROVIDERS.map(p => {
                                const isTaken = agents.some((a, idx) => idx !== i && a.provider === p);
                                return (
                                    <option key={p} value={p} disabled={isTaken}>
                                        {p}
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    <div style={{ marginTop: 8 }}>
                        <label>Personality: </label>
                        <select
                            value={agent.personality}
                            onChange={(e) => updateAgent(i, "personality", e.target.value)}
                        >
                            {PERSONALITIES.map(p => (
                                <option key={p} value={p}>{p}</option>
                            ))}
                        </select>
                    </div>
                </div>
            ))}

            {/* Start/Stop button */}
            <button onClick={handleStartStop} disabled={loading && !running}>
                {loading ? "Simulating..." : running ? "Stop Simulation" : "Start Simulation"}
            </button>


            {/* Memory log */}
            <div style={{ marginTop: 20 }}>
                {memory.map((m, i) => (
                    <div key={i} style={{ marginBottom: 6 }}>
                        {m}
                    </div>
                ))}
            </div>
        </div>
    );
}


