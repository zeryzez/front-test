import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import RoomPage from "./pages/RoomPage";
import GamePage from "./pages/GamePage";
import io from "socket.io-client";

const socket = io("https://backend-test-bcxr.onrender.com/");

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage socket={socket} />} />
        <Route path="/room/:roomCode" element={<RoomPage socket={socket} />} />
        <Route path="/game/:roomCode" element={<GamePage socket={socket} />} />
      </Routes>
    </Router>
  );
}

export default App;
