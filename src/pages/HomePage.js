import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function HomePage({ socket }) {
  const [name, setName] = useState("");
  const [roomInput, setRoomInput] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    socket.on("roomCreated", (code) => {
      navigate(`/room/${code}`);
    });

    socket.on("errorMessage", (msg) => {
      setError(msg);
      setTimeout(() => setError(""), 3500);
    });

    return () => {
      socket.off("roomCreated");
      socket.off("errorMessage");
    };
  }, [socket, navigate]);

  const handleCreate = () => {
    const playerName = name.trim() ? name : "Gros fdp";
    socket.emit("createRoom", { name:playerName });
  };

  const handleJoin = () => {
    if (!roomInput) return;
    socket.emit("joinRoom", { roomCode: roomInput.toUpperCase(), name: name || "Gros fdp" });
    navigate(`/room/${roomInput.toUpperCase()}`);
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-900 text-white font-sans">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl p-10 w-full max-w-md">
        
        {/* Title */}
        <h1 className="text-4xl font-extrabold text-center text-purple-200 mb-8">
          Escape The N**** 🎮
        </h1>

        {/* Name input */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Ton nom"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/20 border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-200 text-white"
          />
        </div>

        {/* Create room button */}
        <div className="mb-6">
          <button
            onClick={handleCreate}
            className="w-full bg-purple-500 hover:bg-purple-700 transition-all py-3 rounded-xl font-semibold text-lg"
          >
            Créer une salle
          </button>
        </div>

        {/* Join room */}
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            placeholder="Code de la salle"
            value={roomInput}
            onChange={(e) => setRoomInput(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl bg-white/20 border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-400 placeholder-gray-200 text-white"
          />
          <button
            onClick={handleJoin}
            className="bg-purple-500 hover:bg-purple-700 transition-all px-5 rounded-xl font-semibold"
          >
            Rejoindre
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="text-red-400 text-center mt-4 font-medium">
            {error}
          </div>
        )}
      </div>
    </div>
  );


}