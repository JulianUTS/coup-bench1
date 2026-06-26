import axios from "axios";

const API = "http://localhost:8080/api/game";

export const createGame = (name) => axios.post(`${API}/create`, { name });
export const joinGame = (gameId, name) => axios.post(`${API}/${gameId}/join`, { name });
export const startGame = (gameId) => axios.post(`${API}/${gameId}/start`);
export const declareAction = (gameId, action) => axios.post(`${API}/${gameId}/action`, action);
