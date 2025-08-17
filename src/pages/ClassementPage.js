import React from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function ClassementPage({ scores, players, points }) {
  const navigate = useNavigate();
  const { roomCode } = useParams();

  // Assure-toi que points est bien passé en props (depuis GamePage)
  const playerScores = players.map(p => ({
    name: p.name,
    points: points?.[p.id] ?? 0
  })).sort((a, b) => b.points - a.points);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-900 text-white font-sans p-6">
      <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl p-6 w-full max-w-lg space-y-4">
        <h1 className="text-2xl font-extrabold text-purple-200 text-center">Classement final 🏆</h1>
        <ol className="bg-white/10 rounded-xl p-4 space-y-2">
          {playerScores.map((p, i) => (
            <li key={p.name} className="px-3 py-2 rounded-xl bg-white/20">
              {i + 1}. {p.name} — Points : {p.points}
            </li>
          ))}
        </ol>
        <div className="flex justify-center">
          <button
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 transition-all rounded-xl font-semibold"
            onClick={() => navigate(`/room/${roomCode}`)}
          >
            Retour à la salle
          </button>
        </div>
      </div>
    </div>
  );
}