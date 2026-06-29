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

    const { memory, clearMemory, summary, clearSummary } = useGameMemoryStream();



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
            clearSummary();
            setRunning(false);
            return;
        }

        // Otherwise → start simulation
        clearMemory();
        clearSummary();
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
        <div style={{
            padding: "32px",
            maxWidth: "900px",
            margin: "0 auto",
            fontFamily: "Inter, sans-serif",
            color: "#1F2937"
        }}>

            <h2 style={{
                fontSize: "30px",
                marginBottom: "20px",
                fontWeight: 700,
                color: "#3B82F6"
            }}>
                AI Coup Simulation
            </h2>

            {/* Agent Count */}
            <div style={{
                marginBottom: "24px",
                padding: "16px",
                borderRadius: "10px",
                background: "#F3F4F6",
                border: "1px solid #E5E7EB"
            }}>
                <label style={{ fontWeight: 600 }}>Number of Agents:</label>
                <select
                    value={agentCount}
                    onChange={handleAgentCountChange}
                    style={{
                        marginLeft: "12px",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #CBD5E1",
                        fontSize: "14px",
                        background: "white"
                    }}
                >
                    {[2, 3, 4, 5].map(n => (
                        <option key={n} value={n}>{n}</option>
                    ))}
                </select>
            </div>

            {/* Agent Grid */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: "16px"
            }}>
                {agents.map((agent, i) => (
                    <div key={i} style={{
                        padding: "16px",
                        borderRadius: "12px",
                        border: "1px solid #E5E7EB",
                        background: "white",
                        boxShadow: "0 4px 8px rgba(0,0,0,0.08)"
                    }}>
                        <strong style={{ fontSize: "17px", color: "#3B82F6" }}>
                            Agent {i + 1}
                        </strong>

                        <div style={{ marginTop: "12px" }}>
                            <label style={{ fontWeight: 500 }}>Provider:</label>
                            <select
                                value={agent.provider}
                                onChange={(e) => updateAgent(i, "provider", e.target.value)}
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "8px 10px",
                                    borderRadius: "6px",
                                    border: "1px solid #CBD5E1",
                                    fontSize: "14px",
                                    background: "white"
                                }}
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

                        <div style={{ marginTop: "12px" }}>
                            <label style={{ fontWeight: 500 }}>Personality:</label>
                            <select
                                value={agent.personality}
                                onChange={(e) => updateAgent(i, "personality", e.target.value)}
                                style={{
                                    width: "100%",
                                    marginTop: "6px",
                                    padding: "8px 10px",
                                    borderRadius: "6px",
                                    border: "1px solid #CBD5E1",
                                    fontSize: "14px",
                                    background: "white"
                                }}
                            >
                                {PERSONALITIES.map(p => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                ))}
            </div>

            {/* Start/Stop Button */}
            <button
                onClick={handleStartStop}
                disabled={loading && !running}
                style={{
                    marginTop: "28px",
                    padding: "14px 22px",
                    fontSize: "16px",
                    fontWeight: 600,
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    background: running ? "#EF4444" : "#3B82F6",
                    color: "white",
                    boxShadow: "0 3px 6px rgba(0,0,0,0.15)",
                    transition: "0.2s"
                }}
            >
                {loading ? "In progress... Click to Stop" : running ? "Restart Simulation" : "Start Simulation"}
            </button>

            {/* Memory Log */}
            <div style={{
                marginTop: "32px",
                padding: "16px",
                background: "#F9FAFB",
                borderRadius: "10px",
                border: "1px solid #E5E7EB",
                maxHeight: "400px",
                overflowY: "auto"
            }}>
                <h3 style={{ marginBottom: "12px", fontSize: "20px", color: "#3B82F6" }}>
                    Game Log
                </h3>

                {memory.map((m, i) => (
                    <div key={i} style={{
                        padding: "8px 0",
                        borderBottom: "1px solid #E5E7EB",
                        fontSize: "15px"
                    }}>
                        {m}
                    </div>
                ))}
            </div>
            {/* Turn Snapshots */}

                <div style={{
                    marginTop: "32px",
                    padding: "16px",
                    background: "#F9FAFB",
                    borderRadius: "10px",
                    border: "1px solid #E5E7EB",
                    maxHeight: "400px",
                    overflowY: "auto"
                }}>
                    <h3 style={{
                        fontSize: "22px",
                        color: "#3B82F6",
                        marginBottom: "16px"
                    }}>
                        Turn Snapshots
                    </h3>

                    {summary.map((snap, i) => (
                        <div key={i} style={{
                            marginBottom: "20px",
                            padding: "16px",
                            background: "white",
                            borderRadius: "10px",
                            border: "1px solid #E5E7EB",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.05)"
                        }}>

                            <strong style={{
                                fontSize: "18px",
                                color: "#3B82F6"
                            }}>
                                Turn {snap.turnNumber}
                            </strong>

                            <div style={{ marginTop: "10px" }}>
                                {/* Action */}
                                <div style={{ marginTop: "10px" }}>
                                    <strong>Action:</strong>
                                    {snap.action ? (
                                        <div style={{ marginTop: "6px" }}>
                                            <div><strong>Player:</strong> {snap.action.playerId}</div>
                                            <div><strong>Action:</strong> {snap.action.action}</div>
                                            <div><strong>Target:</strong> {snap.action.targetId || "None"}</div>
                                            <div><strong>Bluff:</strong> {snap.action.actionIsBluff ? "Yes" : "No"}</div>
                                        </div>
                                    ) : (
                                        <div>None</div>
                                    )}
                                </div>

                                {/* Block */}
                                <div style={{ marginTop: "10px" }}>
                                    <strong>Block:</strong>
                                    {snap.block ? (
                                        <div style={{ marginTop: "6px" }}>
                                            <div><strong>Player:</strong> {snap.block.playerId}</div>
                                            <div><strong>Action:</strong> {snap.block.action}</div>
                                            <div><strong>Target:</strong> {snap.block.targetId || "None"}</div>
                                            <div><strong>Bluff:</strong> {snap.block.actionIsBluff ? "Yes" : "No"}</div>
                                        </div>
                                    ) : (
                                        <div>None</div>
                                    )}
                                </div>

                                {/* Challenge */}
                                <div style={{ marginTop: "10px" }}>
                                    <strong>Challenge:</strong>
                                    {snap.challenge ? (
                                        <div style={{ marginTop: "6px" }}>
                                            <div><strong>Player:</strong> {snap.challenge.playerId}</div>
                                            <div><strong>Action:</strong> {snap.challenge.action}</div>
                                            <div><strong>Target:</strong> {snap.challenge.targetId || "None"}</div>
                                            <div><strong>Bluff:</strong> {snap.challenge.actionIsBluff ? "Yes" : "No"}</div>
                                        </div>
                                    ) : (
                                        <div>None</div>
                                    )}
                                </div>

                            </div>

                            <div style={{
                                marginTop: "16px",
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                                gap: "12px"
                            }}>
                                {Object.keys(snap.coins).map(playerId => (
                                    <div key={playerId} style={{
                                        padding: "12px",
                                        background: "#F9FAFB",
                                        borderRadius: "8px",
                                        border: "1px solid #E5E7EB"
                                    }}>
                                        <strong style={{ color: "#3B82F6" }}>{playerId}</strong>

                                        <div>Coins: {snap.coins[playerId]}</div>
                                        <div>Influence: {snap.influence[playerId]}</div>

                                        <div style={{ marginTop: "6px" }}>
                                            Cards:
                                            {snap.cards[playerId].map((c, idx) => (
                                                <div key={idx} style={{
                                                    padding: "4px 6px",
                                                    background: "#E0F2FE",
                                                    borderRadius: "6px",
                                                    marginTop: "4px",
                                                    fontSize: "13px"
                                                }}>
                                                    {c}
                                                </div>
                                            ))}
                                        </div>

                                        <div style={{ marginTop: "6px" }}>
                                            Alive: {snap.aliveStatus[playerId] ? "Yes" : "No"}
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </div>
                    ))}
                </div>



        </div>
    );

}


