import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Play, 
  Pause, 
  Mic, 
  Square, 
  RotateCcw, 
  Plus, 
  X, 
  ChevronLeft, 
  Music, 
  Volume2, 
  Trash2, 
  Sparkles,
  Check,
  Heart,
  Pencil
} from "lucide-react";
import { Poem } from "../types.js";
import { addPoem, deletePoem, uploadAudio, updatePoem } from "../lib/api.js";

interface PoemsProps {
  poems: Poem[];
  onRefresh: () => void;
  isAdmin: boolean;
}

export default function Poems({ poems, onRefresh, isAdmin }: PoemsProps) {
  const [selectedPoemId, setSelectedPoemId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingPoemId, setDeletingPoemId] = useState<string | null>(null);
  
  // New Poem Form State
  const [newTitle, setNewTitle] = useState("");
  const [newTag, setNewTag] = useState("para vos");
  const [newContent, setNewContent] = useState("");

  // Edit Poem State
  const [isEditingPoem, setIsEditingPoem] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editTag, setEditTag] = useState("para vos");
  const [editContent, setEditContent] = useState("");

  const handleStartEditPoem = () => {
    if (!selectedPoem) return;
    setEditTitle(selectedPoem.title);
    setEditTag(selectedPoem.tag || "para vos");
    setEditContent(selectedPoem.content);
    setIsEditingPoem(true);
  };

  const handleSavePoemEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPoemId || !editTitle.trim() || !editContent.trim()) return;

    try {
      await updatePoem(selectedPoemId, {
        title: editTitle,
        tag: editTag,
        content: editContent
      });
      onRefresh();
      setIsEditingPoem(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Audio Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Audio Recorder State
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [recorderError, setRecorderError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const selectedPoem = poems.find(p => p.id === selectedPoemId);

  // Auto handle active audio element updates
  useEffect(() => {
    if (audioRef.current) {
      const handleTimeUpdate = () => {
        setCurrentTime(audioRef.current?.currentTime || 0);
      };
      const handleLoadedMetadata = () => {
        setDuration(audioRef.current?.duration || 0);
      };
      const handleEnded = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };

      const audio = audioRef.current;
      audio.addEventListener("timeupdate", handleTimeUpdate);
      audio.addEventListener("loadedmetadata", handleLoadedMetadata);
      audio.addEventListener("ended", handleEnded);

      return () => {
        audio.removeEventListener("timeupdate", handleTimeUpdate);
        audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
        audio.removeEventListener("ended", handleEnded);
      };
    }
  }, [selectedPoemId, selectedPoem?.audioUrl]);

  // Reset player when poem changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioBlob(null);
    setRecordedUrl(null);
    setIsRecording(false);
    setIsEditingPoem(false);
    setRecorderError(null);
  }, [selectedPoemId]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => console.error("Play failed:", err));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Recording functionality
  const startRecording = async () => {
    setRecorderError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setAudioBlob(blob);
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access denied:", err);
      setRecorderError("Por favor permite el acceso al micrófono en el navegador.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const saveRecordedVoice = async () => {
    if (!audioBlob || !selectedPoemId) return;
    setIsUploading(true);
    setRecorderError(null);

    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      try {
        const base64Data = reader.result as string;
        await uploadAudio(base64Data, selectedPoemId);
        onRefresh();
        setAudioBlob(null);
        setRecordedUrl(null);
      } catch (err) {
        console.error("Upload failed:", err);
        setRecorderError("Hubo un error guardando el audio.");
      } finally {
        setIsUploading(false);
      }
    };
  };

  const handleCreatePoem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    try {
      await addPoem({
        title: newTitle,
        tag: newTag,
        content: newContent,
        date: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long" }),
        audioUrl: "",
        isVoiceRecorded: false
      });
      onRefresh();
      setNewTitle("");
      setNewContent("");
      setIsAdding(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePoem = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeletingPoemId(id);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      <AnimatePresence mode="wait">
        {!selectedPoemId ? (
          // POEM LIST VIEW
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex justify-between items-center mb-10">
              <div>
                <p className="text-sm text-[#C96F8B] font-serif italic mt-1">
                  Pequeñas letras nacidas del pensamiento constante.
                </p>
              </div>

              {isAdmin && (
                <button
                  id="add-poem-toggle-btn"
                  onClick={() => setIsAdding(true)}
                  className="p-3 rounded-full bg-[#FCEEF3] text-[#C96F8B] hover:bg-[#C96F8B] hover:text-white transition-all duration-300 shadow-sm"
                >
                  <Plus className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Inline Add Poem Form */}
            {isAdding && (
              <motion.form
                id="add-poem-form"
                onSubmit={handleCreatePoem}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-[#FCEEF3] p-6 rounded-2xl mb-8 border border-[#E9A9BB] overflow-hidden"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-semibold text-[#3A2930] tracking-wider uppercase">Nuevo Poema</h3>
                  <button 
                    type="button" 
                    onClick={() => setIsAdding(false)} 
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Título</label>
                    <input
                      type="text"
                      required
                      placeholder="Escribe el título..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-white border border-[#F7DCE5] rounded-xl px-4 py-2 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Etiqueta</label>
                    <select
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      className="w-full bg-white border border-[#F7DCE5] rounded-xl px-4 py-2 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                    >
                      <option value="para vos">Para vos</option>
                      <option value="sobre vos">Sobre vos</option>
                      <option value="sin que lo sepas">Sin que lo sepas</option>
                      <option value="todavía no dicho">Todavía no dicho</option>
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-medium text-gray-500 mb-1">Cuerpo del Poema</label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Escribe el poema aquí, usa saltos de línea para las estrofas..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="w-full bg-white border border-[#F7DCE5] rounded-xl px-4 py-2 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-[#C96F8B] hover:bg-[#b05a74] text-white font-medium text-xs rounded-xl tracking-widest uppercase transition-all duration-300"
                >
                  Guardar Poema
                </button>
              </motion.form>
            )}

            {/* List of Poems */}
            <div className="space-y-4">
              {poems.map((poem, idx) => (
                <motion.div
                  key={poem.id}
                  id={`poem-item-${poem.id}`}
                  onClick={() => setSelectedPoemId(poem.id)}
                  className="group bg-white p-6 rounded-2xl hover:bg-[#FCEEF3]/40 border border-[#FCEEF3] transition-all duration-300 cursor-pointer flex items-center justify-between soft-glow hover:translate-x-1"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center gap-6">
                    <span className="text-xl font-mono text-[#E9A9BB]/70 font-light">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-lg font-serif text-[#3A2930] group-hover:text-[#C96F8B] transition-colors duration-300">
                        {poem.title}
                      </h3>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-[10px] text-gray-400 font-mono tracking-wide">
                          {poem.date}
                        </span>
                        {poem.tag && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FCEEF3] text-[#C96F8B] text-[10px] tracking-wide font-medium uppercase scale-90">
                            {poem.tag}
                          </span>
                        )}
                        {poem.audioUrl && (
                          <span className="flex items-center gap-1 text-[10px] text-[#C96F8B] font-mono">
                            <Music className="w-3 h-3" /> con voz
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isAdmin && (
                      <button
                        id={`delete-poem-${poem.id}`}
                        onClick={(e) => handleDeletePoem(poem.id, e)}
                        className="p-2 text-gray-300 hover:text-[#C96F8B] rounded-full hover:bg-[#FCEEF3] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <ChevronLeft className="w-5 h-5 text-[#E9A9BB] rotate-180 group-hover:translate-x-1 transition-transform" />
                  </div>
                </motion.div>
              ))}

              {poems.length === 0 && (
                <div className="text-center py-16 text-gray-400">
                  <p className="font-serif italic">Aún no hay poemas guardados.</p>
                  <p className="text-xs mt-1">Activa el modo de edición para crear tu primer poema.</p>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          // DETAILED INDIVIDUAL POEM VIEW
          <motion.div
            key="detail"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4 }}
            className="bg-white p-8 md:p-12 rounded-3xl border border-[#FCEEF3] soft-glow-lg max-w-2xl mx-auto"
          >
            <div className="flex justify-between items-center mb-8 border-b border-[#FFF8FB] pb-4">
              <button
                id="back-to-poems-btn"
                onClick={() => setSelectedPoemId(null)}
                className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-gray-400 hover:text-[#C96F8B] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> volver a la lista
              </button>

              {isAdmin && !isEditingPoem && (
                <button
                  id="edit-poem-btn"
                  onClick={handleStartEditPoem}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FCEEF3] hover:bg-[#C96F8B] hover:text-white text-[#C96F8B] rounded-full transition-all duration-300 font-sans font-semibold text-[10px] uppercase tracking-wider cursor-pointer shadow-sm"
                  title="Editar este poema"
                >
                  <Pencil className="w-3.5 h-3.5" /> Editar Poema
                </button>
              )}
            </div>

            {isEditingPoem ? (
              <form id="edit-poem-form" onSubmit={handleSavePoemEdit} className="space-y-5">
                <h3 className="text-sm font-semibold text-[#3A2930] tracking-wider uppercase mb-2 flex items-center gap-1.5">
                  <Pencil className="w-4 h-4 text-[#C96F8B]" /> Editar Letras
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Título</label>
                    <input
                      type="text"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-4 py-2.5 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Etiqueta</label>
                    <select
                      value={editTag}
                      onChange={(e) => setEditTag(e.target.value)}
                      className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-4 py-2.5 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                    >
                      <option value="para vos">Para vos</option>
                      <option value="sobre vos">Sobre vos</option>
                      <option value="sin que lo sepas">Sin que lo sepas</option>
                      <option value="todavía no dicho">Todavía no dicho</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Cuerpo del Poema</label>
                  <textarea
                    required
                    rows={10}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-4 py-2.5 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B] font-serif leading-relaxed"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2 border-t border-[#FFF8FB]">
                  <button
                    type="button"
                    onClick={() => setIsEditingPoem(false)}
                    className="px-5 py-2 border border-gray-200 text-gray-500 font-semibold text-[11px] rounded-xl tracking-widest uppercase hover:bg-gray-50 transition-all cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#C96F8B] hover:bg-[#b05a74] text-white font-semibold text-[11px] rounded-xl tracking-widest uppercase transition-all duration-300 cursor-pointer"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="text-center mb-10">
                  {selectedPoem.tag && (
                    <span className="px-3 py-1 rounded-full bg-[#FCEEF3] text-[#C96F8B] text-[10px] tracking-widest font-semibold uppercase">
                      {selectedPoem.tag}
                    </span>
                  )}
                  <h2 className="text-3xl md:text-4xl font-serif text-[#3A2930] font-light mt-4 mb-2 leading-tight">
                    {selectedPoem.title}
                  </h2>
                  <p className="text-xs text-gray-400 font-mono tracking-wider">
                    {selectedPoem.date}
                  </p>
                </div>

                {/* Dynamic Custom Audio Player Block */}
                <div className="mb-10 max-w-md mx-auto">
                  {selectedPoem.audioUrl ? (
                    // Beautiful interactive player
                    <div className="bg-[#FFF8FB] rounded-2xl p-4 border border-[#F7DCE5] flex flex-col gap-2.5 soft-glow">
                      <audio
                        ref={audioRef}
                        src={selectedPoem.audioUrl}
                        preload="metadata"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#C96F8B] font-mono uppercase tracking-wider flex items-center gap-1.5 font-semibold">
                          <Volume2 className="w-3.5 h-3.5 animate-pulse" /> recitando en voz alta
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          id="audio-play-pause-btn"
                          onClick={handlePlayPause}
                          className="w-10 h-10 rounded-full bg-[#C96F8B] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-sm"
                        >
                          {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 translate-x-0.5" />}
                        </button>

                        <input
                          type="range"
                          min={0}
                          max={duration || 100}
                          value={currentTime}
                          onChange={handleSeek}
                          className="flex-1 accent-[#C96F8B] h-1 bg-[#F7DCE5] rounded-lg appearance-none cursor-pointer"
                        />

                        <button
                          id="audio-reset-btn"
                          onClick={() => {
                            if (audioRef.current) {
                              audioRef.current.currentTime = 0;
                              setCurrentTime(0);
                            }
                          }}
                          className="p-2 text-gray-400 hover:text-[#C96F8B] transition-colors"
                          title="Reiniciar"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Voice recorder for admin to record recitations
                    <div className="bg-[#FFF8FB] rounded-2xl p-6 border border-dashed border-[#E9A9BB] flex flex-col items-center text-center">
                      <p className="text-xs text-gray-500 font-serif mb-4 italic">
                        {isAdmin 
                          ? "Aún no grabaste tu voz recitando este poema. Podés grabarla directamente desde acá."
                          : "Aún no hay una grabación de voz disponible para este poema."}
                      </p>

                      {isAdmin && (
                        <div className="flex flex-col items-center w-full">
                          {recorderError && (
                            <p className="text-[11px] text-red-500 font-semibold mb-3 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">
                              ⚠️ {recorderError}
                            </p>
                          )}
                          {!recordedUrl ? (
                            <button
                              id="mic-record-btn"
                              onClick={isRecording ? stopRecording : startRecording}
                              className={`flex items-center gap-2.5 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                                isRecording
                                  ? "bg-red-500 text-white animate-pulse"
                                  : "bg-[#FCEEF3] text-[#C96F8B] hover:bg-[#C96F8B] hover:text-white"
                              }`}
                            >
                              {isRecording ? (
                                <>
                                  <Square className="w-3.5 h-3.5" /> Detener grabación
                                </>
                              ) : (
                                <>
                                  <Mic className="w-3.5 h-3.5" /> Grabar mi voz
                                </>
                              )}
                            </button>
                          ) : (
                            <div className="flex flex-col items-center gap-3 w-full">
                              <p className="text-[10px] text-green-600 font-mono flex items-center gap-1 font-semibold">
                                <Sparkles className="w-3 h-3 animate-spin" /> Grabación completada con éxito
                              </p>
                              <audio src={recordedUrl} controls className="w-full max-w-xs h-8 scale-90 mb-2" />
                              <div className="flex gap-2">
                                <button
                                  id="discard-recording-btn"
                                  onClick={() => {
                                    setRecordedUrl(null);
                                    setAudioBlob(null);
                                  }}
                                  className="px-4 py-1.5 border border-[#E9A9BB] rounded-xl text-[11px] text-gray-500 hover:bg-[#FCEEF3] transition-colors"
                                >
                                  Volver a grabar
                                </button>
                                <button
                                  id="upload-recording-btn"
                                  onClick={saveRecordedVoice}
                                  disabled={isUploading}
                                  className="px-4 py-1.5 bg-[#C96F8B] hover:bg-[#b05a74] text-white font-medium text-[11px] rounded-xl flex items-center gap-1 transition-all disabled:opacity-50"
                                >
                                  {isUploading ? "Subiendo..." : "Subir grabación"}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Poem written text styled with high precision */}
                <div className="text-center font-serif text-[#3A2930]/90 text-lg md:text-xl leading-relaxed whitespace-pre-line tracking-wide italic selection:bg-[#F7DCE5]">
                  {selectedPoem.content}
                </div>

                <div className="mt-14 pt-8 border-t border-[#FCEEF3] flex justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E9A9BB] mx-1" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E9A9BB] mx-1 opacity-60" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E9A9BB] mx-1 opacity-30" />
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Elegant Custom Confirmation Modal */}
      <AnimatePresence>
        {deletingPoemId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#3A2930]/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full border border-[#FCEEF3] shadow-xl text-center"
            >
              <Heart className="w-10 h-10 text-[#C96F8B] mx-auto mb-4 fill-[#FCEEF3]" />
              <h3 className="text-lg font-serif text-[#3A2930] font-medium mb-2">¿Seguro que querés borrar este poema?</h3>
              <p className="text-xs text-gray-500 mb-6">Esta acción no se puede deshacer.</p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setDeletingPoemId(null)}
                  className="px-4 py-2 border border-gray-100 rounded-xl text-xs font-semibold text-gray-500 hover:bg-[#FFF8FB] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await deletePoem(deletingPoemId);
                      if (selectedPoemId === deletingPoemId) setSelectedPoemId(null);
                      onRefresh();
                    } catch (err) {
                      console.error(err);
                    } finally {
                      setDeletingPoemId(null);
                    }
                  }}
                  className="px-4 py-2 bg-[#C96F8B] hover:bg-[#b05a74] text-white rounded-xl text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Sí, borrar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
