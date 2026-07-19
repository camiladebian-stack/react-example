import React, { useState } from "react";
import { motion } from "motion/react";
import { Music as MusicIcon, Disc, Heart, Settings, Check, ExternalLink, X } from "lucide-react";
import { SpotifyPlaylists } from "../types.js";
import { updatePlaylists } from "../lib/api.js";

interface MusicProps {
  playlists: SpotifyPlaylists;
  onRefresh: () => void;
  isAdmin: boolean;
}

// Smart converter to turn standard Spotify URLs into embed URLs
function convertToSpotifyEmbed(url: string): string {
  if (!url) return "";
  
  // If it's already an embed URL, return as is
  if (url.includes("/embed/")) return url;

  // Pattern to extract playlist ID: open.spotify.com/playlist/ID
  const playlistMatch = url.match(/playlist\/([a-zA-Z0-9]+)/);
  if (playlistMatch && playlistMatch[1]) {
    return `https://open.spotify.com/embed/playlist/${playlistMatch[1]}?utm_source=generator`;
  }

  // Pattern to extract album ID
  const albumMatch = url.match(/album\/([a-zA-Z0-9]+)/);
  if (albumMatch && albumMatch[1]) {
    return `https://open.spotify.com/embed/album/${albumMatch[1]}?utm_source=generator`;
  }

  // Pattern to extract track ID
  const trackMatch = url.match(/track\/([a-zA-Z0-9]+)/);
  if (trackMatch && trackMatch[1]) {
    return `https://open.spotify.com/embed/track/${trackMatch[1]}?utm_source=generator`;
  }

  return url;
}

export default function Music({ playlists, onRefresh, isAdmin }: MusicProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [miUrl, setMiUrl] = useState(playlists.mi || "");
  const [suUrl, setSuUrl] = useState(playlists.su || "");
  const [nuestraUrl, setNuestraUrl] = useState(playlists.nuestra || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"mi" | "su" | "nuestra">("nuestra");

  // Sync state with incoming props on refresh
  React.useEffect(() => {
    setMiUrl(playlists.mi || "");
    setSuUrl(playlists.su || "");
    setNuestraUrl(playlists.nuestra || "");
  }, [playlists]);

  const handleSavePlaylists = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const formattedMi = convertToSpotifyEmbed(miUrl);
      const formattedSu = convertToSpotifyEmbed(suUrl);
      const formattedNuestra = convertToSpotifyEmbed(nuestraUrl);

      await updatePlaylists({
        mi: formattedMi,
        su: formattedSu,
        nuestra: formattedNuestra
      });
      onRefresh();
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setError("Error al actualizar las listas de música.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {isAdmin && (
        <div className="flex justify-end mb-6">
          <button
            id="playlists-settings-btn"
            onClick={() => setIsEditing(!isEditing)}
            className="p-3 rounded-full bg-[#FCEEF3] text-[#C96F8B] hover:bg-[#C96F8B] hover:text-white transition-all duration-300 shadow-sm"
            title="Editar playlists"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      )}

      {isEditing && (
        <motion.form
          id="playlists-edit-form"
          onSubmit={handleSavePlaylists}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="bg-[#FCEEF3] p-6 rounded-2xl mb-10 border border-[#E9A9BB] overflow-hidden"
        >
          <h3 className="text-sm font-semibold text-[#3A2930] tracking-wider uppercase mb-4">Configurar Playlists de Spotify</h3>
          
          {error && (
            <div className="mb-4 text-xs font-semibold text-red-500 bg-red-50 border border-red-100 px-4 py-2.5 rounded-xl">
              ⚠️ {error}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-5">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Mi Playlist (Él)</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Pegar link de playlist..."
                  value={miUrl}
                  onChange={(e) => setMiUrl(e.target.value)}
                  className="w-full bg-white border border-[#F7DCE5] rounded-xl pl-4 pr-10 py-2.5 text-xs text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                />
                {miUrl && (
                  <button
                    type="button"
                    onClick={() => setMiUrl("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#C96F8B] transition-colors cursor-pointer"
                    title="Borrar link"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Su Playlist (Ella)</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Pegar link de playlist..."
                  value={suUrl}
                  onChange={(e) => setSuUrl(e.target.value)}
                  className="w-full bg-white border border-[#F7DCE5] rounded-xl pl-4 pr-10 py-2.5 text-xs text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                />
                {suUrl && (
                  <button
                    type="button"
                    onClick={() => setSuUrl("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#C96F8B] transition-colors cursor-pointer"
                    title="Borrar link"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Nuestra Playlist (Compartida)</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Pegar link de playlist..."
                  value={nuestraUrl}
                  onChange={(e) => setNuestraUrl(e.target.value)}
                  className="w-full bg-white border border-[#F7DCE5] rounded-xl pl-4 pr-10 py-2.5 text-xs text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                />
                {nuestraUrl && (
                  <button
                    type="button"
                    onClick={() => setNuestraUrl("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#C96F8B] transition-colors cursor-pointer"
                    title="Borrar link"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 bg-[#C96F8B] hover:bg-[#b05a74] text-white font-semibold text-[11px] rounded-xl tracking-widest uppercase transition-all duration-300 disabled:opacity-50"
            >
              {isSaving ? "Guardando..." : "Guardar cambios"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-5 py-2 border border-[#E9A9BB] text-gray-500 font-semibold text-[11px] rounded-xl tracking-widest uppercase hover:bg-white transition-all duration-300"
            >
              Cancelar
            </button>
          </div>
        </motion.form>
      )}

      {/* Playlists Tabs */}
      <div className="flex justify-center gap-2 mb-8 max-w-sm mx-auto bg-white p-1 rounded-2xl border border-[#FCEEF3] shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab("mi")}
          className={`flex-1 py-2.5 rounded-xl text-[11px] font-sans font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
            activeTab === "mi"
              ? "bg-[#C96F8B] text-white shadow-sm"
              : "text-gray-400 hover:text-[#3A2930]"
          }`}
        >
          Él 🧑
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("nuestra")}
          className={`flex-1 py-2.5 rounded-xl text-[11px] font-sans font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
            activeTab === "nuestra"
              ? "bg-[#C96F8B] text-white shadow-sm"
              : "text-gray-400 hover:text-[#3A2930]"
          }`}
        >
          Nuestra ✨
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("su")}
          className={`flex-1 py-2.5 rounded-xl text-[11px] font-sans font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
            activeTab === "su"
              ? "bg-[#C96F8B] text-white shadow-sm"
              : "text-gray-400 hover:text-[#3A2930]"
          }`}
        >
          Ella 🌸
        </button>
      </div>

      {/* Playlists card - Centered single playlist based on activeTab */}
      <div className="max-w-2xl mx-auto">
        <motion.div
          id="playlist-card-container"
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-gradient-to-b from-white to-[#FCEEF3]/50 p-6 rounded-3xl border border-[#E9A9BB]/60 soft-glow-lg flex flex-col relative"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F7DCE5] flex items-center justify-center text-[#C96F8B]">
                {activeTab === "mi" ? (
                  <Disc className="w-5 h-5 text-[#C96F8B] animate-spin-slow" />
                ) : activeTab === "su" ? (
                  <Heart className="w-5 h-5 fill-current text-[#C96F8B]" />
                ) : (
                  <MusicIcon className="w-5 h-5 text-[#C96F8B]" />
                )}
              </div>
              <span className="font-sans font-extrabold text-sm text-[#3A2930] tracking-widest uppercase">
                {activeTab === "mi"
                  ? "Su música (Él) 🎧"
                  : activeTab === "su"
                  ? "Su música (Ella) 🌸"
                  : "Nuestra melodía 💖"}
              </span>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-2xl overflow-hidden min-h-[420px] relative border border-[#F7DCE5]">
            {playlists[activeTab] ? (
              <iframe
                src={playlists[activeTab]}
                width="100%"
                height="420px"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title={`${activeTab} playlist`}
                className="absolute inset-0 rounded-2xl"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 text-gray-400 bg-white">
                <Heart className="w-8 h-8 text-[#E9A9BB]/60 mb-3 fill-current animate-pulse" />
                <p className="text-xs font-serif italic mb-1">Aún no hay playlist configurada para este espacio.</p>
                {isAdmin && (
                  <p className="text-[10px] text-gray-400 font-sans">
                    Hacé clic en el engranaje de arriba para pegar el enlace de Spotify.
                  </p>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
