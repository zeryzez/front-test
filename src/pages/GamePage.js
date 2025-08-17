import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import ClassementPage from "./ClassementPage";

export default function GamePage({ socket }) {
  const { roomCode } = useParams();
  const [video, setVideo] = useState(null);
  const [turnOrder, setTurnOrder] = useState([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [phase, setPhase] = useState("wait");
  const [players, setPlayers] = useState([]);
  const [scores, setScores] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [observationStarted, setObservationStarted] = useState(false);
  const [readyToPlay, setReadyToPlay] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [sliding, setSliding] = useState(false);
  const [results, setResults] = useState({});
  const videoRef = useRef();
  const myId = socket.id;
  const currentPlayer = turnOrder[turnIndex] || null;
  const currentPlayerObj = players.find(p => p.id === currentPlayer);

  useEffect(() => {
    socket.emit("getRoomData", { roomCode });

    socket.on("roundResult", (result) => {
      setResults(prev => ({
        ...prev,
        [result.playerId]: [
          ...(prev[result.playerId] || []),
          { time: result.time, diff: result.diff }
        ]
      }));
    });

    socket.on("gameStarted", ({ video, turnOrder, turnIndex }) => {
      setVideo(video);
      setTurnOrder(turnOrder);
      setTurnIndex(turnIndex);
      setPhase("observe");
      setObservationStarted(false);
    });

    socket.on("forcePauseVideo", () => {
      if (videoRef.current) videoRef.current.pause();
    });

    socket.on("roomData", ({ players, hostId }) => {
      setPlayers(players);
      setIsHost(hostId === myId);
    });

    socket.emit("getGameState", { roomCode });

    socket.on("startObservation", () => {
      setObservationStarted(true);
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play();
      }
    });

    socket.on("startTurn", ({ turnIndex, syncAt }) => {
      setTurnIndex(turnIndex);
      setPhase("play");
      setObservationStarted(false);
      setReadyToPlay(false); // attend le clic du joueur
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.pause();
      }
    });

    socket.on("newRound", ({ turnIndex }) => {
      setTurnIndex(turnIndex);
      setPhase("play");
      setObservationStarted(false);
      setReadyToPlay(false); // attend le clic du joueur
      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.pause();
      }
    });

      socket.on("playAttempt", () => {
    setReadyToPlay(true);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
  });


    socket.on("observePhase", () => {
      setPhase("observe");
      setObservationStarted(false);
      if (videoRef.current) videoRef.current.currentTime = 0;
    });

    socket.on("gameOver", ({ scores, players, points }) => {
      setScores({ scores, players, points });
      setPhase("gameover");
    });

    return () => {
      socket.off("gameStarted");
      socket.off("startTurn");
      socket.off("newRound");
      socket.off("observePhase");
      socket.off("roundResult");
      socket.off("roomData");
      socket.off("startObservation");
      socket.off("forcePauseVideo");
      socket.off("playAttempt");
    };
  }, [socket, roomCode, myId]);

  const sliderRef = useRef();

useEffect(() => {
  let raf;
  const updateSlider = () => {
    if (videoRef.current && sliderRef.current && !sliding) {
      sliderRef.current.value = videoRef.current.currentTime;
    }
    raf = requestAnimationFrame(updateSlider);
  };
  raf = requestAnimationFrame(updateSlider);
  return () => cancelAnimationFrame(raf);
}, [sliding, video]);


  // Host lance l'observation
  const handleStartObservation = () => {
    socket.emit("startObservation", { roomCode });
  };

  // Quand la vidéo d'observation se termine, seul l'host doit déclencher la phase de jeu
  const onObservationEnd = () => {
    if (phase === "observe" && isHost) {
      socket.emit("observationDone", { roomCode });
    }
  };

  if (phase === "gameover" && scores) {
    return <ClassementPage scores={scores.scores} players={scores.players} points={scores.points} />;
  }

  const stopAt = () => {
    const currentTime = videoRef.current.currentTime;
    socket.emit("stopVideo", { roomCode, time: currentTime });
    setPhase("wait");
    if (videoRef.current) {
      videoRef.current.pause(); // <-- Ajoute cette ligne pour stopper la vidéo localement
    }
  };

  if (!video) return <div>En attente du lancement de la partie...</div>;
  

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-900 text-white font-sans p-6">
  <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl p-6 w-full max-w-6xl flex gap-6">

    {/* Colonne gauche : vidéo + slider + contrôles */}
    <div className="flex-1 flex flex-col space-y-4">

      {/* Titre */}
      <h1 className="text-2xl font-extrabold text-purple-200 text-center">Partie en cours 🎬</h1>

      {/* Vidéo */}
      <div className="relative flex justify-center">
        <video
          ref={videoRef}
          controls={false}
          autoPlay={false}
          className="w-full max-w-3xl rounded-lg shadow-lg pointer-events-none select-none"
          onLoadedMetadata={() => {
            if (videoRef.current) setDuration(videoRef.current.duration);
          }}
          onTimeUpdate={() => {
            if (!sliding && videoRef.current) setCurrentTime(videoRef.current.currentTime);
          }}
          onEnded={phase === "observe" ? onObservationEnd : undefined}
          onContextMenu={(e) => e.preventDefault()}
          tabIndex={-1}
          style={{ userSelect: "none" }}
        >
          <source src={video.url} type="video/mp4" />
        </video>

        {/* Overlay transparent pour bloquer clic */}
        <div className="absolute inset-0 z-10" tabIndex={-1} />
      </div>

      {/* Slider remplaçant le bloc vidéo / phase */}
      <input
        type="range"
        ref={sliderRef}
        min={0}
        max={duration}
        step={0.001}
        defaultValue={0}
        disabled
        className="w-full"
    />
    <div className="flex justify-between text-xs text-purple-200 mt-1">
      <span>
        {(videoRef.current?.currentTime || 0).toFixed(3)}s&nbsp;
      </span>
      <span>
        {duration ? duration.toFixed(3) + "s" : ""} 
      </span>
    </div>


      {/* Contrôles observation / play */}
      <div className="flex flex-col items-center gap-4">
        {phase === "observe" && isHost && !observationStarted && (
          <button
            onClick={handleStartObservation}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 transition-all rounded-xl font-semibold"
          >
            ▶️ Lancer l'observation
          </button>
        )}
        {phase === "observe" && !observationStarted && !isHost && (
          <div className="text-center text-gray-300">
            En attente que l'host lance l'observation...
          </div>
        )}
        {phase === "observe" && observationStarted && (
          <div className="text-center text-gray-300">Observation en cours...</div>
        )}

        {phase === "play" && currentPlayer === myId && (
          !readyToPlay ? (
            <button
              onClick={() => {
                socket.emit("playAttempt", { roomCode });
              }}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 transition-all rounded-xl font-semibold"
            >
              ▶️ Démarrer la vidéo
            </button>
          ) : (
            <button
              onClick={stopAt}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 transition-all rounded-xl font-semibold"
            >
              ⏸ Stopper
            </button>
          )
        )}

        {phase === "play" && currentPlayer !== myId && (
          <div className="text-gray-300 text-center">
            En attente de {currentPlayerObj ? currentPlayerObj.name : "l'autre joueur"}...
          </div>
        )}
      </div>

    </div>

    {/* Colonne droite : liste des joueurs */}
    <div className="w-64 flex-shrink-0 bg-white/10 rounded-xl p-4 space-y-4">
      <h2 className="font-semibold mb-2 text-center">Joueurs</h2>
      <ul className="space-y-2">
        {players.map((p) => {
          const isYou = p.id === myId;
          // Cherche le dernier essai de ce joueur
          const playerResults = results[p.id] || [];
          const lastResult = playerResults[playerResults.length - 1];
          return (
            <li
              key={p.id}
              className={`px-3 py-2 rounded-xl ${
                isYou ? "bg-white/30 font-bold" : "bg-white/10 text-white/70"
              }`}
            >
              {p.name} {isYou && "(vous)"} {p.id === players[0]?.id && "👑"}
              {lastResult && (
                <span className="ml-2 text-xs text-purple-200">
                  | {Number(lastResult.time * 1000).toFixed(0)} ms
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>

  </div>
</div>


  );
}