import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import VideoUploader from "../components/VideoUploader";

export default function RoomPage({ socket }) {
  const { roomCode } = useParams();
  const navigate = useNavigate();

  const [players, setPlayers] = useState([]);
  const [videos, setVideos] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Récupère le nom du joueur depuis le localStorage
  const playerName = localStorage.getItem("playerName") || "Anonyme";

  useEffect(() => {
    // Envoie le bon format d'objet pour joinRoom
    socket.emit("joinRoom", { roomCode, name: playerName });

    // Ecoute les données de la room
    socket.on("roomData", ({ players, videos, hostId }) => {
      setPlayers(players);
      setVideos(videos);
      setIsHost(socket.id === hostId);
      // Met à jour l'état ready local si déjà prêt côté serveur
      const me = players.find(p => p.id === socket.id);
      setIsReady(me ? !!me.ready : false);
    });

    // Redirige vers la page de jeu quand la partie commence
    socket.on("gameStarted", () => {
      navigate(`/game/${roomCode}`);
    });

    return () => {
      socket.off("roomData");
      socket.off("gameStarted");
    };
    // eslint-disable-next-line
  }, [socket, roomCode, playerName, navigate]);

  const leaveRoom = () => {
    socket.emit("leaveRoom", { roomCode });
    navigate("/");
  };

  // Met à jour le statut prêt
  const toggleReady = () => {
    socket.emit("setReady", { roomCode, ready: !isReady });
    setIsReady(!isReady);
  };

  // Lancer la partie (host uniquement)
  const startGame = () => {
    socket.emit("startGame", { roomCode });
  };

  // Ajout vidéo (à adapter selon ton upload réel)
  const addVideo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Ici tu dois faire un upload réel via fetch/axios sur /uploadVideo
    // Ceci est un placeholder, à remplacer par un vrai upload
    alert("Upload vidéo à implémenter côté client !");
  };

  const allReady = players.length > 0 && players.every((p) => p.ready);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-900 text-white font-sans p-6">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl p-8 w-full max-w-lg">
        
        {/* Room header */}
        <h1 className="text-3xl font-extrabold mb-6 text-purple-200 text-center">
          Salle {roomCode}
        </h1>

        {/* Leave button */}
        <div className="text-center mb-6">
          <button
            onClick={leaveRoom}
            className="px-4 py-2 bg-gray-400/70 hover:bg-gray-500 transition-all rounded-xl font-semibold"
          >
            Quitter la salle
          </button>
        </div>

        {/* Players list */}
        <h2 className="text-lg font-semibold mb-2">Joueurs :</h2>
        <ul className="mb-6 space-y-2">
          {players.map((p) => (
            <li key={p.id} className="flex justify-between items-center bg-white/10 px-4 py-2 rounded-xl">
              <span>
                {p.name || p.id} {p.ready ? "✅" : "⏳"}
                {p.id === socket.id && " ← vous"}
                {p.id === players[0]?.id && " 👑"}
              </span>
            </li>
          ))}
        </ul>

        {/* Videos list */}
        <h2 className="text-lg font-semibold mb-2">Vidéos :</h2>
        <ul className="mb-6 space-y-2">
          {videos.map((v) => (
            <li key={v.id} className="bg-white/10 px-4 py-2 rounded-xl">
              {v.originalName || v.name} (stop à {v.stopTime}s)
            </li>
          ))}
        </ul>

        {/* Video uploader */}
        <div className="mb-6">
          <VideoUploader socket={socket} roomCode={roomCode} addVideo={addVideo} />
        </div>

        {/* Ready / Start buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={toggleReady}
            className={`px-6 py-3 rounded-xl font-semibold transition-all ${isReady ? "bg-yellow-400 hover:bg-yellow-500" : "bg-green-500 hover:bg-green-600"}`}
          >
            {isReady ? "❌ Pas prêt" : "✅ Prêt"}
          </button>

          {isHost && allReady && videos.length > 0 && (
            <button
              onClick={startGame}
              className="px-6 py-3 rounded-xl font-semibold bg-red-500 hover:bg-red-600 transition-all"
            >
              🚀 Lancer la partie
            </button>
          )}
        </div>
      </div>
    </div>
  );
}