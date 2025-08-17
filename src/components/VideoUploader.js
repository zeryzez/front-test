import React, { useState, useRef, useEffect } from "react";

export default function VideoUploader({ roomCode, myName }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const videoRef = useRef(null);
  const [duration, setDuration] = useState(0);
  const [stopTime, setStopTime] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [sliding, setSliding] = useState(false);
  const [playing, setPlaying] = useState(false);

  // --- FLUIDE: Animation frame pour suivre la vidéo ---
  useEffect(() => {
    let raf;
    const syncSlider = () => {
      if (
        videoRef.current &&
        !sliding &&
        playing &&
        !videoRef.current.ended
      ) {
        setStopTime(videoRef.current.currentTime);
        raf = requestAnimationFrame(syncSlider);
      }
    };
    if (videoRef.current && !sliding && !videoRef.current.paused) {
      raf = requestAnimationFrame(syncSlider);
    }
    return () => raf && cancelAnimationFrame(raf);
  }, [sliding, previewUrl,playing]);

  useEffect(() => {
    return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
  }, [previewUrl]);

  const onFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!f.type.includes("video")) return alert("Choisis un fichier vidéo");
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreviewUrl(url);
    setStopTime(0);
  };

  const onLoadedMetadata = () => {
    const d = videoRef.current.duration;
    setDuration(d);
    setStopTime(0);
  };

  // Quand on slide, on met à jour la vidéo aussi
  const onSliderChange = (e) => {
    const t = Number(e.target.value);
    setStopTime(t);
    if (videoRef.current) {
      videoRef.current.currentTime = t;
    }
  };

  const setStopHere = () => {
    if (videoRef.current) {
      const t = videoRef.current.currentTime;
      videoRef.current.currentTime = t;
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

  const upload = async () => {
    if (!file) return alert("Choisis une vidéo d'abord");
    if (!roomCode) return alert("Tu n'es pas dans une salle");
    if (stopTime === 0) return alert("Merci de placer le stop (différent de 0s) !");
    const relStop = Math.max(0, Math.min(stopTime, duration));
    const fd = new FormData();
    fd.append("file", file);
    fd.append("roomCode", roomCode);
    fd.append("uploaderName", myName || "Anonyme");
    fd.append("stopTime", String(relStop));
    try {
      setUploading(true);
      const res = await fetch("http://localhost:3001/uploadVideo", {
        method: "POST",
        body: fd
      });
      const j = await res.json();
      setUploading(false);
      if (!j.ok) return alert("Erreur upload: " + (j.error || JSON.stringify(j)));
      setFile(null); setPreviewUrl(""); setDuration(0); setStopTime(0);
    } catch (err) {
      setUploading(false);
      console.error(err);
      alert("Erreur upload");
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl p-6 mt-4 w-full max-w-md text-white">
      <h3 className="text-xl font-bold mb-4">Ajouter une vidéo</h3>
      <input
        type="file"
        accept="video/*"
        onChange={onFileChange}
        className="mb-4 w-full px-3 py-2 rounded-xl bg-white/20 border border-purple-300 text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
      />

      {previewUrl && (
        <div className="mt-4">
          <video
            ref={videoRef}
            src={previewUrl}
            controls
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onLoadedMetadata={onLoadedMetadata}
            className="w-full max-w-full rounded-lg mb-4"
          />

          {/* Barre de slide synchronisée */}
          <div className="mb-4 flex flex-col gap-2">
            <input
              type="range"
              min={0}
              max={duration}
              step={0.001}
              value={stopTime}
              onChange={onSliderChange}
              onMouseDown={() => setSliding(true)}
              onMouseUp={() => setSliding(false)}
              onTouchStart={() => setSliding(true)}
              onTouchEnd={() => setSliding(false)}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-purple-200">
              <span>0.000s</span>
              <span>{duration ? duration.toFixed(3) + "s" : ""}</span>
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <button
              onClick={setStopHere}
              className="flex-1 bg-purple-500  py-2 rounded-xl font-semibold"
            >
              Set stop at {stopTime.toFixed(3)}s
            </button>
          </div>

          <div>
            <button
              onClick={upload}
              disabled={uploading}
              className="w-full bg-green-500 hover:bg-green-600 transition py-2 rounded-xl font-semibold"
            >
              {uploading ? "Upload..." : "Uploader la vidéo"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}