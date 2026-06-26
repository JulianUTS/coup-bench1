import { BrowserRouter, Routes, Route } from "react-router-dom";
import StartPage from "./pages/StartPage";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<StartPage />} />
            </Routes>
        </BrowserRouter>
    );
}

