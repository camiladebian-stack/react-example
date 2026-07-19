import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Film, 
  Gamepad, 
  Heart, 
  Plus, 
  Trash2, 
  User, 
  Calendar, 
  Bookmark, 
  CheckCircle2, 
  Compass, 
  Play, 
  Check,
  Sparkles,
  Pencil
} from "lucide-react";
import { WishlistItem, WishlistCategory, WishlistStatus } from "../types.js";
import { addWishlistItem, updateWishlistItemStatus, deleteWishlistItem, updateWishlistItem } from "../lib/api.js";

interface WishlistProps {
  items: WishlistItem[];
  onRefresh: () => void;
  isAdmin?: boolean;
}

export default function Wishlist({ items, onRefresh, isAdmin = true }: WishlistProps) {
  const [activeCategory, setActiveCategory] = useState<WishlistCategory | "TODOS">("TODOS");
  const [isAdding, setIsAdding] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  
  // Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<WishlistCategory>("PELÍCULAS");
  const [addedBy, setAddedBy] = useState("Él"); // Él / Ella toggle
  const [status, setStatus] = useState<WishlistStatus>("algún día");

  // Edit State
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingCategory, setEditingCategory] = useState<WishlistCategory>("PELÍCULAS");
  const [editingAddedBy, setEditingAddedBy] = useState("Él");

  const handleStartEdit = (item: WishlistItem) => {
    setEditingItemId(item.id);
    setEditingTitle(item.title);
    setEditingCategory(item.category);
    setEditingAddedBy(item.addedBy);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItemId || !editingTitle.trim()) return;

    try {
      await updateWishlistItem(editingItemId, {
        title: editingTitle,
        category: editingCategory,
        addedBy: editingAddedBy,
      });
      onRefresh();
      setEditingItemId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await addWishlistItem({
        title,
        category,
        addedBy,
        status
      });
      onRefresh();
      setTitle("");
      setIsAdding(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: WishlistStatus) => {
    try {
      await updateWishlistItemStatus(id, newStatus);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    setDeletingItemId(id);
  };

  const categories: (WishlistCategory | "TODOS")[] = ["TODOS", "PELÍCULAS", "JUEGOS", "OTRAS COSAS"];

  const filteredItems = items.filter(item => {
    if (activeCategory === "TODOS") return true;
    return item.category === activeCategory;
  });

  const getCategoryIcon = (cat: WishlistCategory) => {
    switch (cat) {
      case "PELÍCULAS":
        return <Film className="w-4 h-4" />;
      case "JUEGOS":
        return <Gamepad className="w-4 h-4" />;
      case "OTRAS COSAS":
        return <Compass className="w-4 h-4" />;
    }
  };

  const getStatusStyle = (status: WishlistStatus) => {
    switch (status) {
      case "algún día":
        return "bg-[#FFF8FB] text-[#C96F8B] border-[#F7DCE5]";
      case "tenemos que hacerlo":
        return "bg-[#FCEEF3] text-[#C96F8B] border-[#E9A9BB] font-semibold";
      case "en progreso":
        return "bg-[#F7DCE5] text-[#3A2930] border-[#C96F8B] animate-pulse";
      case "hecho":
        return "bg-gray-100 text-gray-400 border-gray-200 line-through";
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Header and Add Trigger */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <p className="text-sm text-[#C96F8B] font-serif italic mt-1">
            Planes futuros, películas para ver acurrucados, juegos para compartir y sueños chiquitos.
          </p>
        </div>

        <button
          id="add-wishlist-toggle"
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#FCEEF3] hover:bg-[#C96F8B] hover:text-white text-[#C96F8B] rounded-full transition-all duration-300 font-sans font-semibold text-xs uppercase tracking-wider cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Agregar idea
        </button>
      </div>

      {/* Add New Plan Form Overlay/Dropdown */}
      {isAdding && (
        <motion.form
          id="wishlist-add-form"
          onSubmit={handleAddItem}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-3xl border border-[#E9A9BB] soft-glow-lg mb-8 max-w-2xl mx-auto"
        >
          <h3 className="text-sm font-semibold text-[#3A2930] tracking-wider uppercase mb-4 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#C96F8B]" /> ¿Qué hacemos en el futuro?
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">Nombre del plan / Idea / Título</label>
              <input
                type="text"
                required
                placeholder="Ej. Jugar Stardew Valley hasta tarde, ver Interestelar..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-4 py-2.5 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WishlistCategory)}
                className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-4 py-2.5 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
              >
                <option value="PELÍCULAS">🎬 Película o Serie</option>
                <option value="JUEGOS">🎮 Videojuego</option>
                <option value="OTRAS COSAS">🌟 Otra cosa juntos</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Estado inicial</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as WishlistStatus)}
                className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-4 py-2.5 text-sm text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
              >
                <option value="algún día">Algún día</option>
                <option value="tenemos que hacerlo">¡Tenemos que hacerlo!</option>
                <option value="en progreso">En progreso</option>
                <option value="hecho">¡Hecho!</option>
              </select>
            </div>
          </div>

          {/* Added By Identity Toggle */}
          <div className="flex items-center justify-between border-t border-[#FFF8FB] pt-4 mb-5">
            <span className="text-xs font-medium text-gray-500">¿Quién agrega esta idea?</span>
            <div className="flex gap-2">
              <button
                type="button"
                id="added-by-el"
                onClick={() => setAddedBy("Él")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  addedBy === "Él"
                    ? "bg-[#C96F8B] text-white"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                👤 Él
              </button>
              <button
                type="button"
                id="added-by-ella"
                onClick={() => setAddedBy("Ella")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  addedBy === "Ella"
                    ? "bg-[#E9A9BB] text-white"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                🌸 Ella
              </button>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-[#C96F8B] hover:bg-[#b05a74] text-white font-semibold text-[11px] rounded-xl tracking-widest uppercase transition-all duration-300"
            >
              Agregar a la lista
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-5 py-2 border border-gray-200 text-gray-500 font-semibold text-[11px] rounded-xl tracking-widest uppercase hover:bg-gray-50 transition-all"
            >
              Cancelar
            </button>
          </div>
        </motion.form>
      )}

      {/* Categories Tabs */}
      <div className="flex justify-center flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            id={`tab-category-${cat}`}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2 rounded-full font-sans text-xs tracking-wider uppercase font-semibold transition-all duration-300 cursor-pointer ${
              activeCategory === cat
                ? "bg-[#C96F8B] text-white shadow-sm"
                : "bg-white text-gray-500 hover:bg-[#FCEEF3]/50 border border-transparent"
            }`}
          >
            {cat === "TODOS" ? "Todos los planes" : cat}
          </button>
        ))}
      </div>

      {/* Wishlist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <motion.div
              key={item.id}
              id={`wish-card-${item.id}`}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl p-5 border border-[#FCEEF3] soft-glow flex flex-col justify-between hover:border-[#E9A9BB]/50 transition-colors duration-300 min-h-[180px]"
            >
              {editingItemId === item.id ? (
                <form onSubmit={handleSaveEdit} className="w-full h-full flex flex-col justify-between">
                  <div className="space-y-3 mb-4">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Título</label>
                      <input
                        type="text"
                        required
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-3 py-1.5 text-xs text-[#3A2930] focus:outline-none focus:ring-1 focus:ring-[#C96F8B]"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Categoría</label>
                        <select
                          value={editingCategory}
                          onChange={(e) => setEditingCategory(e.target.value as WishlistCategory)}
                          className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-2 py-1 text-[11px] text-[#3A2930] focus:outline-none"
                        >
                          <option value="PELÍCULAS">🎬 Películas</option>
                          <option value="JUEGOS">🎮 Juegos</option>
                          <option value="OTRAS COSAS">🌟 Otras cosas</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Por</label>
                        <select
                          value={editingAddedBy}
                          onChange={(e) => setEditingAddedBy(e.target.value)}
                          className="w-full bg-[#FFF8FB] border border-[#F7DCE5] rounded-xl px-2 py-1 text-[11px] text-[#3A2930] focus:outline-none"
                        >
                          <option value="Él">🧑 Él</option>
                          <option value="Ella">🌸 Ella</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end border-t border-[#FFF8FB] pt-3">
                    <button
                      type="button"
                      onClick={() => setEditingItemId(null)}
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
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      {/* Category Badge */}
                      <span className="flex items-center gap-1 text-[10px] text-[#C96F8B] font-mono tracking-wider uppercase font-semibold">
                        {getCategoryIcon(item.category)}
                        {item.category.toLowerCase()}
                      </span>

                      {/* Added By Badge */}
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium ${
                        item.addedBy === "Él" ? "bg-[#FCEEF3] text-[#C96F8B]" : "bg-[#F7DCE5] text-[#3A2930]"
                      }`}>
                        {item.addedBy === "Él" ? "👤 Él" : "🌸 Ella"}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 className={`text-base font-sans text-[#3A2930] leading-snug mb-4 ${
                      item.status === "hecho" ? "line-through text-gray-400" : "font-medium"
                    }`}>
                      {item.title}
                    </h4>
                  </div>

                  {/* Status and Action Buttons */}
                  <div className="pt-3 border-t border-[#FFF8FB] flex items-center justify-between">
                    {/* Custom select/status pill */}
                    <div className="relative group">
                      <select
                        id={`status-select-${item.id}`}
                        value={item.status}
                        onChange={(e) => handleUpdateStatus(item.id, e.target.value as WishlistStatus)}
                        className={`text-[11px] px-3 py-1 rounded-full border cursor-pointer outline-none transition-all ${getStatusStyle(item.status)}`}
                      >
                        <option value="algún día" disabled={item.status === "algún día"}>🛋️ Algún día</option>
                        <option value="tenemos que hacerlo" disabled={item.status === "tenemos que hacerlo"}>🔥 ¡Tenemos que hacerlo!</option>
                        <option value="en progreso" disabled={item.status === "en progreso"}>⌛ En progreso</option>
                        <option value="hecho" disabled={item.status === "hecho"}>✅ ¡Hecho!</option>
                      </select>
                    </div>

                    {/* Action buttons */}
                    {isAdmin && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          id={`edit-wishlist-item-${item.id}`}
                          onClick={() => handleStartEdit(item)}
                          className="p-1.5 text-gray-300 hover:text-[#C96F8B] rounded-full hover:bg-[#FCEEF3] transition-colors cursor-pointer"
                          title="Editar plan"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`delete-wishlist-item-${item.id}`}
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 text-gray-300 hover:text-[#C96F8B] rounded-full hover:bg-[#FCEEF3] transition-colors cursor-pointer"
                          title="Borrar plan"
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

        {filteredItems.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-400 bg-white/40 rounded-3xl border border-dashed border-[#E9A9BB]/40">
            <p className="font-serif italic">No hay planes en esta categoría.</p>
            <p className="text-xs mt-1">Hacé clic en "Agregar idea" para proponer algo nuevo.</p>
          </div>
        )}
      </div>

      {/* Elegant Custom Confirmation Modal */}
      <AnimatePresence>
        {deletingItemId && (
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
              <h3 className="text-lg font-serif text-[#3A2930] font-medium mb-2">¿Querés borrar este plan de la lista?</h3>
              <p className="text-xs text-gray-500 mb-6">Esta acción no se puede deshacer.</p>
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setDeletingItemId(null)}
                  className="px-4 py-2 border border-gray-100 rounded-xl text-xs font-semibold text-gray-500 hover:bg-[#FFF8FB] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await deleteWishlistItem(deletingItemId);
                      onRefresh();
                    } catch (err) {
                      console.error(err);
                    } finally {
                      setDeletingItemId(null);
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
