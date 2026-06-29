import { useEffect, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

export default function useGameMemoryStream() {
    const [memory, setMemory] = useState([]);
    const [summary, setSummary] = useState([]);


    function clearMemory() {
        setMemory([]);
    }

    function clearSummary() {
        setSummary([]);
    }


    useEffect(() => {
        const socket = new SockJS("http://localhost:8080/ws");

        const client = new Client({
            webSocketFactory: () => socket,
            reconnectDelay: 500,
            onConnect: () => {
                console.log("Connected to WS");

                client.subscribe("/topic/game-memory", (msg) => {
                    const newEntry = JSON.parse(msg.body);
                    console.log("Received:", newEntry);

                    setMemory((prev) => [...prev, newEntry.text]);
                });

                client.subscribe("/topic/turn-snapshot", (msg) => {
                    const snap = JSON.parse(msg.body);
                    setSummary(prev => [...prev, snap]);
                });

            },
            onStompError: (frame) => {
                console.error("Broker error:", frame.headers["message"]);
            },
        });

        client.activate();

        return () => client.deactivate();
    }, []);

    return { memory, clearMemory, summary, clearSummary };
}




