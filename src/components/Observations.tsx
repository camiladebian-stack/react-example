import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Trash2, Heart, Plus, Feather, Calendar, Pencil } from "lucide-react";
import { LittleObservation } from "../types.js";
import { addObservation, deleteObservation, updateObservation } from "../lib/api.js";

interface ObservationsProps {
  observations: LittleObservation[];
  onRefresh: () => void;
  isAdmin: boolean;
}

export default function Observations({ observations, onRefresh, isAdmin }: ObservationsProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [content, setContent] = useState("");
  const [deletingObsId, setDeletingObsId] = useState<string | null>(null);
  const [editingObsId, setEditingObsId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState("");

  const handleStartEdit = (obs: LittleObservation) => {
    setEditingObsId(obs.id);
    setEditingContent(obs.content);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingObsId || !editingContent.trim()) return;

    try {
      await updateObservation(editingObsId, editingContent);
      onRefresh();
      setEditingObsId(null);
      setEditingContent("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      await addObservation(content);
      onRefresh();
      setContent("");
      setIsAdding(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingObsId(id);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <p className="text-sm text-[#C96F8B] font-serif italic mt-1">
            Detalles simples, gestos lindos y pequeñas cosas que voy notando sobre vos.
          </p>
        </div>

        {isAdmin && (
          <button
            id="add-observation-toggle"
            onClick={() => setIsAdding(!isAdding)}
            className="p-3 rounded-full bg-[#FCEEF3] text-[#C96F8B] hover:bg-[#C96F8B] hover:text-white transition-all duration-300 shadow-sm"
            title="Escribir nota"
          >
            <Feather className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Add Observation Form */}
      {isAdding && (
        <motion.form
          id="observation-add-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-[#FCEEF3] p-6 rounded-3xl border border-[#E9A9BB] mb-10 max-w-xl mx-auto"
        >
          <h3 className="text-xs font-semibold text-[#3A2930] tracking-wider uppercase mb-3 flex items-center gap-1">
            <Feather className="w-3.5 h-3.5" /> Anotar algo que noté
          </h3>
          <textarea
            required
            rows={3}
            placeholder="Ej. Me gusta la energía que transmitís cuando hablas de lo que te apasiona..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-white border border-[#F7DCE5] rounded-2xl px-4 py-3 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B] mb-4"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#C96F8B] hover:bg-[#b05a74] text-white font-semibold text-[11px] rounded-xl tracking-widest uppercase transition-all"
            >
              Guardar nota
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-5 py-2 border border-gray-200 text-gray-500 font-semibold text-[11px] rounded-xl tracking-widest uppercase hover:bg-white transition-all"
            >
              Cancelar
            </button>
          </div>
        </motion.form>
      )}

      {/* Grid of elegant, poetic little notes */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        <AnimatePresence mode="popLayout">
          {observations.map((obs, idx) => (
            <motion.div
              key={obs.id}
              id={`obs-card-${obs.id}`}
              layout
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="break-inside-avoid bg-white p-6 rounded-3xl border border-[#FCEEF3] soft-glow flex flex-col justify-between group relative hover:border-[#E9A9BB]/40 transition-all duration-300 hover:-translate-y-1"
            >
              {editingObsId === obs.id ? (
                <form onSubmit={handleSaveEdit} className="w-full flex flex-col justify-between h-full">
                  <div className="pt-2 pb-4">
                    <textarea
                      required
                      rows={3}
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-2xl px-3 py-2 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B] italic resize-none"
                    />
                  </div>
                  <div className="flex gap-2 justify-end border-t border-[#FFF8FB] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingObsId(null)}
                      className="px-3 py-1.5 border border-gray-100 hover:bg-gray-50 rounded-xl text-[10px] font-semibold text-gray-400 transition-colors cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-[#C96F8B] hover:bg-[#b05a74] text-white rounded-xl text-[10px] font-semibold transition-colors cursor-pointer"
                    >
                      Guardar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Subtle visual touch representing organic movement */}
                  <div className="absolute top-4 left-4 text-[#E9A9BB]/40">
                    <Heart className="w-4.5 h-4.5 stroke-[1.5]" />
                  </div>

                  {/* Note Content */}
                  <div className="pt-6 pb-4">
                    <p className="text-[#3A2930] font-sans text-sm font-medium leading-relaxed tracking-wide italic selection:bg-[#F7DCE5]">
                      "{obs.content}"
                    </p>
                  </div>

                  {/* Note Footer */}
                  <div className="flex justify-between items-center border-t border-[#FFF8FB] pt-3 mt-2">
                    <span className="text-[10px] text-gray-400 font-mono tracking-wide flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {obs.date}
                    </span>

                    {isAdmin && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          id={`edit-obs-btn-${obs.id}`}
                          onClick={() => handleStartEdit(obs)}
                          className="p-1.5 text-gray-300 hover:text-[#C96F8B] rounded-full hover:bg-[#FCEEF3] transition-colors cursor-pointer"
                          title="Editar nota"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          id={`delete-obs-btn-${obs.id}`}
                          onClick={() => handleDelete(obs.id)}
                          className="p-1.5 text-gray-300 hover:text-[#C96F8B] rounded-full hover:bg-[#FCEEF3] transition-colors cursor-pointer"
                          title="Borrar nota"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {observations.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-400">
            <p className="font-serif italic">Todavía no hay notas guardadas.</p>
          </div>
        )}
      </div>

      {/* Elegant Custom Confirmation Modal */}
      <AnimatePresence>
        {deletingObsId && (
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
              <h3 className="text-lg font-serif text-[#3A2930] font-medium mb-2">¿Seguro que querés borrar esta nota?</h3>
              <p className="text-xs text-gray-500 mb-6">Esta acción no se puede deshacer.</p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setDeletingObsId(null)}
                  className="px-4 py-2 border border-gray-100 rounded-xl text-xs font-semibold text-gray-500 hover:bg-[#FFF8FB] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await deleteObservation(deletingObsId);
                      onRefresh();
                    } catch (err) {
                      console.error(err);
                    } finally {
                      setDeletingObsId(null);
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
