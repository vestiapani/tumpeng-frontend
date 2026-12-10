import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
} from "framer-motion";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Check,
  X,
  Image as ImageIcon,
  ChevronDown,
} from "lucide-react";
import { formatRupiah } from "../../utils/formatRupiah";
import { LOCAL_MENU_IMAGES } from "../../data/adminMockData";
import { AdminSelect } from "./AdminFormControls";

const DEFAULT_CATEGORIES = [
  "Tumpeng Kuning",
  "Nasi Spesial",
  "Puding & Buah",
  "Tampah Jajanan",
];

const EMPTY_FORM = {
  name: "",
  category: "Tumpeng Kuning",
  customCategory: "",
  price: "",
  portions: "10",
  portionsLabel: "",
  badge: "",
  image_url: "/images/menu/pilihan_02.webp",
  itemsText: "",
  is_available: true,
};

export default function AdminMenusTab({
  menus,
  loading,
  onCreateMenu,
  onUpdateMenu,
  onDeleteMenu,
}) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");

  const [editingPriceId, setEditingPriceId] = useState(null);
  const [quickPriceVal, setQuickPriceVal] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const sheetY = useMotionValue(0);
  const dragRef = useRef({ active: false, startY: 0, startTime: 0 });

  // Kunci scroll halaman belakang, reset posisi drag & dukung Esc saat modal terbuka
  useEffect(() => {
    if (!modalOpen) return;
    sheetY.set(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !saving) setModalOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen, saving, sheetY]);

  const categories = useMemo(() => {
    const existing = (menus || []).map((m) => m.category).filter(Boolean);
    return Array.from(new Set([...DEFAULT_CATEGORIES, ...existing]));
  }, [menus]);

  const filterCategoryOptions = useMemo(
    () => [
      { value: "Semua", label: `Semua Kategori (${menus?.length || 0})` },
      ...categories.map((cat) => ({ value: cat, label: cat })),
    ],
    [categories, menus?.length],
  );

  const modalCategoryOptions = useMemo(
    () => [
      ...categories.map((cat) => ({ value: cat, label: cat })),
      { value: "__custom__", label: "+ Kategori Baru..." },
    ],
    [categories],
  );

  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (menus || []).filter((item) => {
      const matchCat =
        categoryFilter === "Semua" || item.category === categoryFilter;
      const matchQuery =
        !q ||
        String(item.name || "")
          .toLowerCase()
          .includes(q) ||
        String(item.category || "")
          .toLowerCase()
          .includes(q);
      return matchCat && matchQuery;
    });
  }, [menus, search, categoryFilter]);

  const parsedItemsCount = useMemo(
    () =>
      form.itemsText
        .split(/\n|,/)
        .map((s) => s.trim())
        .filter(Boolean).length,
    [form.itemsText],
  );

  const openCreateModal = () => {
    setEditingMenu(null);
    setForm(EMPTY_FORM);
    setPhotoPickerOpen(true);
    setModalOpen(true);
  };

  const openEditModal = (menu) => {
    const dishList = Array.isArray(menu.items)
      ? menu.items
      : Array.isArray(menu.includes)
        ? menu.includes
        : [];
    const inDefault = categories.includes(menu.category);

    setEditingMenu(menu);
    setForm({
      name: menu.name || "",
      category: inDefault ? menu.category : "__custom__",
      customCategory: inDefault ? "" : menu.category || "",
      price: String(menu.price ?? ""),
      portions: String(menu.portions ?? 1),
      portionsLabel: menu.portionsLabel || "",
      badge: menu.badge || "",
      image_url: menu.image_url || "/images/menu/pilihan_02.webp",
      itemsText: dishList.join("\n"),
      is_available: menu.is_available !== false,
    });
    setPhotoPickerOpen(false);
    setModalOpen(true);
  };

  const handleSaveForm = async (e) => {
    e.preventDefault();
    const resolvedCategory =
      form.category === "__custom__"
        ? form.customCategory.trim() || "Lainnya"
        : form.category;

    const itemsArray = form.itemsText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      category: resolvedCategory,
      price: Math.round(Number(form.price) || 0),
      portions: Number(form.portions) || 1,
      portionsLabel:
        form.portionsLabel.trim() ||
        (Number(form.portions) > 1 ? `${form.portions} Porsi` : "1 Tampah"),
      badge: form.badge.trim() || null,
      image_url: form.image_url.trim() || "/images/menu/pilihan_02.webp",
      items: itemsArray,
      is_available: Boolean(form.is_available),
    };

    try {
      setSaving(true);
      if (editingMenu) {
        await onUpdateMenu(editingMenu.id, payload);
      } else {
        await onCreateMenu(payload);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveQuickPrice = async (menuId) => {
    const num = Math.round(Number(quickPriceVal));
    if (!Number.isFinite(num) || num <= 0) return;
    await onUpdateMenu(menuId, { price: num });
    setEditingPriceId(null);
  };

  const handleDelete = async (menu) => {
    const confirmed = window.confirm(
      `Hapus menu "${menu.name}" dari katalog? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;
    await onDeleteMenu(menu.id);
  };

  // Pointer capture manual untuk swipe-to-close yang mulus di sentuhan jari & mouse
  const handleSheetPointerDown = (e) => {
    if (saving || e.target.closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startY: e.clientY,
      startTime: performance.now(),
    };
  };

  const handleSheetPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dy = e.clientY - dragRef.current.startY;
    sheetY.set(dy < 0 ? dy * 0.14 : dy);
  };

  const handleSheetPointerUp = (e) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Abaikan jika pointer sudah lepas
    }
    const dy = e.clientY - dragRef.current.startY;
    const elapsed = Math.max(1, performance.now() - dragRef.current.startTime);
    const velocity = dy / elapsed;

    if (dy > 90 || velocity > 0.42) {
      setModalOpen(false);
    } else {
      animate(sheetY, 0, { type: "spring", stiffness: 450, damping: 34 });
    }
  };

  const handleSheetPointerCancel = () => {
    dragRef.current.active = false;
    animate(sheetY, 0, { type: "spring", stiffness: 450, damping: 34 });
  };

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Toolbar — Grid Rapi di Mobile, 1 Baris di Desktop */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#666E68]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama menu atau kategori..."
                className="min-h-[40px] w-full rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] py-2 pr-8 pl-9 text-xs text-[#1F2421] outline-none focus:border-[#1F3324] focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Hapus pencarian"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#7D857F] hover:bg-[#E5E0D5]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 sm:w-[195px] sm:flex-none">
                <AdminSelect
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  options={filterCategoryOptions}
                  className="w-full"
                />
              </div>

              {/* Tombol Tambah Ringkas Sejajar Filter di Mobile */}
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#1F3324] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2E4A35] active:scale-[0.98] sm:hidden"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah</span>
              </button>
            </div>
          </div>

          {/* Tombol Tambah Desktop */}
          <button
            type="button"
            onClick={openCreateModal}
            className="hidden items-center gap-1.5 rounded-full bg-[#1F3324] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2E4A35] sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Menu Baru</span>
          </button>
        </div>
      </div>

      {/* State Loading / Kosong */}
      {loading ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Memuat katalog menu...
        </div>
      ) : filteredMenus.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-10 text-center text-sm text-[#666E68]">
          Tidak ada menu yang ditemukan.
        </div>
      ) : (
        <>
          {/* =================================================== */}
          {/* MOBILE VIEW (< lg): KARTU MENU VERTIKAL             */}
          {/* =================================================== */}
          <div className="space-y-3 lg:hidden">
            {filteredMenus.map((menu) => {
              const isAvailable = menu.is_available !== false;
              const isEditingPrice = editingPriceId === menu.id;

              return (
                <article
                  key={menu.id}
                  className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E5E0D5] bg-[#F5F2EA] p-1">
                      <img
                        src={menu.image_url || "/images/menu/pilihan_02.webp"}
                        alt={menu.name}
                        className="h-full w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.src = "/images/menu/pilihan_02.webp";
                        }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm leading-snug font-bold text-[#1F2421]">
                          {menu.name}
                        </h3>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateMenu(menu.id, {
                              is_available: !isAvailable,
                            })
                          }
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold transition active:scale-95 ${
                            isAvailable
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-rose-200 bg-rose-50 text-rose-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isAvailable ? "bg-emerald-600" : "bg-rose-600"
                            }`}
                          />
                          {isAvailable ? "Tersedia" : "Habis"}
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#666E68]">
                        <span className="font-semibold text-[#3D473F]">
                          {menu.category}
                        </span>
                        <span className="text-[#C7C1B5]">•</span>
                        <span>
                          {menu.portionsLabel ||
                            (menu.portions ? `${menu.portions} Porsi` : "-")}
                        </span>
                      </div>

                      {menu.badge && (
                        <span className="mt-1.5 inline-block rounded-full bg-[#E6ECE6] px-2 py-0.5 text-[10px] font-bold text-[#1F3324]">
                          {menu.badge}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F0ECE3] pt-3">
                    {isEditingPrice ? (
                      <div className="flex flex-1 items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          step={5000}
                          value={quickPriceVal}
                          onChange={(e) => setQuickPriceVal(e.target.value)}
                          className="min-h-[36px] w-28 rounded-xl border border-[#1F3324] bg-[#F9F7F2] px-2.5 py-1 text-xs font-bold text-[#1F2421] outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveQuickPrice(menu.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1F3324] text-white active:scale-95"
                          title="Simpan harga"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DFD9CE] text-[#5A625C]"
                          title="Batal"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(menu.id);
                          setQuickPriceVal(String(menu.price || 0));
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#F9F7F2] px-3 py-1.5 text-left transition active:bg-[#EFECE3]"
                      >
                        <span className="font-serif text-base font-bold text-[#1F3324] tabular-nums">
                          {formatRupiah(menu.price)}
                        </span>
                        <Pencil className="h-3 w-3 text-[#8D7B5A]" />
                      </button>
                    )}

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(menu)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DFD9CE] bg-white px-3 text-xs font-semibold text-[#1F2421] transition active:bg-[#F2EFE7]"
                      >
                        <Pencil className="h-3 w-3 text-[#666E68]" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(menu)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition active:bg-rose-100"
                        title="Hapus menu"
                        aria-label={`Hapus ${menu.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* =================================================== */}
          {/* DESKTOP VIEW (>= lg): TABEL LENGKAP                 */}
          {/* =================================================== */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white lg:block">
            <div className="admin-scrollbar overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E0D5] bg-[#F9F7F2] text-[11px] font-bold tracking-wider text-[#666E68] uppercase">
                    <th className="px-4 py-3.5">Menu</th>
                    <th className="px-4 py-3.5">Kategori & Porsi</th>
                    <th className="px-4 py-3.5">
                      Harga (Klik untuk Edit Cepat)
                    </th>
                    <th className="px-4 py-3.5">Ketersediaan</th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE3]">
                  {filteredMenus.map((menu) => {
                    const isAvailable = menu.is_available !== false;
                    const isEditingPrice = editingPriceId === menu.id;

                    return (
                      <tr key={menu.id} className="hover:bg-[#FCFBF8]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E5E0D5] bg-[#F5F2EA] p-1">
                              <img
                                src={
                                  menu.image_url ||
                                  "/images/menu/pilihan_02.webp"
                                }
                                alt={menu.name}
                                className="h-full w-full object-contain"
                                onError={(e) => {
                                  e.currentTarget.src =
                                    "/images/menu/pilihan_02.webp";
                                }}
                              />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[#1F2421]">
                                {menu.name}
                              </p>
                              {menu.badge && (
                                <span className="mt-0.5 inline-block rounded-full bg-[#E6ECE6] px-2 py-0.5 text-[10px] font-bold text-[#1F3324]">
                                  {menu.badge}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#1F2421]">
                            {menu.category}
                          </p>
                          <p className="text-[11px] text-[#666E68]">
                            {menu.portionsLabel ||
                              (menu.portions ? `${menu.portions} Porsi` : "-")}
                          </p>
                        </td>

                        <td className="px-4 py-3">
                          {isEditingPrice ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                step={5000}
                                value={quickPriceVal}
                                onChange={(e) =>
                                  setQuickPriceVal(e.target.value)
                                }
                                className="w-28 rounded-lg border border-[#1F3324] bg-white px-2 py-1 text-xs font-bold text-[#1F2421] outline-none"
                                autoFocus
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveQuickPrice(menu.id)}
                                className="rounded-lg bg-[#1F3324] p-1.5 text-white hover:bg-[#2E4A35]"
                                title="Simpan harga"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPriceId(null)}
                                className="rounded-lg border border-[#DFD9CE] p-1.5 text-[#5A625C] hover:bg-[#F2EFE7]"
                                title="Batal"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPriceId(menu.id);
                                setQuickPriceVal(String(menu.price || 0));
                              }}
                              className="group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-bold text-[#1F3324] transition hover:bg-[#EFECE3]"
                            >
                              <span className="text-sm tabular-nums">
                                {formatRupiah(menu.price)}
                              </span>
                              <Pencil className="h-3 w-3 opacity-40 group-hover:opacity-100" />
                            </button>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateMenu(menu.id, {
                                is_available: !isAvailable,
                              })
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                              isAvailable
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isAvailable ? "bg-emerald-600" : "bg-rose-600"
                              }`}
                            />
                            {isAvailable ? "Tersedia" : "Habis"}
                          </button>
                        </td>

                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(menu)}
                              className="rounded-lg border border-[#DFD9CE] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1F2421] transition hover:border-[#1F3324]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(menu)}
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-100"
                              title="Hapus menu"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ============================================================= */}
      {/* MODAL TAMBAH / EDIT MENU (SWIPE-TO-CLOSE BOTTOM SHEET)        */}
      {/* ============================================================= */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            key="menu-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={() => !saving && setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#142018]/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
          >
            <motion.div
              key="menu-modal-sheet"
              initial={{ opacity: 0, y: 64 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 260 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl"
            >
              <motion.div
                style={{ y: sheetY }}
                className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-[#E5E0D5] bg-[#F9F7F2] shadow-[0_24px_60px_rgba(18,32,22,0.28)] sm:max-h-[88vh] sm:rounded-3xl"
              >
                {/* Header & Drag Handle Aktif (Swipe Turun untuk Menutup) */}
                <div
                  onPointerDown={handleSheetPointerDown}
                  onPointerMove={handleSheetPointerMove}
                  onPointerUp={handleSheetPointerUp}
                  onPointerCancel={handleSheetPointerCancel}
                  className="shrink-0 cursor-grab touch-none select-none border-b border-[#EAE5DA] bg-white px-5 pt-2.5 pb-4 active:cursor-grabbing sm:px-6 sm:pt-4"
                >
                  <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-[#D6CFC2]" />

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold tracking-[0.14em] text-[#8D7B5A] uppercase">
                        {editingMenu ? "Perbarui Katalog" : "Menu Baru"}
                      </p>
                      <h3 className="mt-0.5 font-serif text-lg font-bold text-[#1F3324] sm:text-xl">
                        {editingMenu ? "Edit Menu Katalog" : "Tambah Menu Baru"}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => !saving && setModalOpen(false)}
                      aria-label="Tutup modal"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E0D5] bg-[#F9F7F2] text-[#5A625C] transition hover:border-[#1F3324]/40 hover:text-[#1F3324] active:scale-95"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <form
                  onSubmit={handleSaveForm}
                  className="flex min-h-0 flex-1 flex-col"
                >
                  {/* Body Scrollable Terkelompok */}
                  <div className="admin-scrollbar flex-1 space-y-3.5 overflow-y-auto px-4 py-4 text-xs sm:px-6 sm:py-5">
                    {/* SECTION 1: PREVIEW FOTO + INFO UTAMA */}
                    <div className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 sm:p-4">
                      <div className="flex items-center gap-3.5">
                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E5E0D5] bg-[#F5F2EA] p-1.5">
                          <img
                            src={
                              form.image_url || "/images/menu/pilihan_02.webp"
                            }
                            alt="Preview menu"
                            className="h-full w-full object-contain"
                            onError={(e) => {
                              e.currentTarget.src =
                                "/images/menu/pilihan_02.webp";
                            }}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#1F3324]">
                            {form.name.trim() || "Nama Menu Baru"}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#666E68]">
                            {form.category === "__custom__"
                              ? form.customCategory.trim() || "Kategori Baru"
                              : form.category}{" "}
                            •{" "}
                            <span className="font-semibold text-[#1F3324] tabular-nums">
                              {Number(form.price) > 0
                                ? formatRupiah(Number(form.price))
                                : "Rp 0"}
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() => setPhotoPickerOpen((prev) => !prev)}
                            className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-[#F2EFE7] px-2.5 py-1 text-[11px] font-semibold text-[#1F3324] transition hover:bg-[#E6ECE6] active:scale-95"
                          >
                            <ImageIcon className="h-3 w-3" />
                            <span>
                              {photoPickerOpen
                                ? "Tutup Pilihan Foto"
                                : "Ganti Foto"}
                            </span>
                            <ChevronDown
                              className={`h-3 w-3 transition-transform duration-200 ${
                                photoPickerOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Laci Pilihan Foto Animatif */}
                      <AnimatePresence initial={false}>
                        {photoPickerOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              height: {
                                duration: 0.24,
                                ease: [0.22, 1, 0.36, 1],
                              },
                              opacity: { duration: 0.18 },
                            }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3.5 space-y-2.5 border-t border-[#EFECE3] pt-3.5">
                              <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#5A625C]">
                                  URL Foto Menu
                                </label>
                                <input
                                  type="text"
                                  value={form.image_url}
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      image_url: e.target.value,
                                    })
                                  }
                                  placeholder="https://... atau /images/menu/pilihan_02.webp"
                                  className="w-full rounded-xl border border-[#DFD9CE] bg-[#F9F7F2] px-3 py-2 text-xs outline-none transition focus:border-[#1F3324] focus:bg-white"
                                />
                              </div>

                              <div>
                                <p className="mb-1.5 text-[10px] font-semibold text-[#7D857F]">
                                  Atau pilih cepat dari 10 aset lokal:
                                </p>
                                <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                                  {LOCAL_MENU_IMAGES.map((img) => {
                                    const active = form.image_url === img.url;
                                    return (
                                      <button
                                        key={img.url}
                                        type="button"
                                        onClick={() =>
                                          setForm({
                                            ...form,
                                            image_url: img.url,
                                          })
                                        }
                                        title={img.label}
                                        className={`overflow-hidden rounded-xl border bg-[#F5F2EA] p-1 transition active:scale-95 ${
                                          active
                                            ? "border-[#1F3324] ring-2 ring-[#1F3324]/30"
                                            : "border-[#E5E0D5] hover:border-[#8D7B5A]"
                                        }`}
                                      >
                                        <img
                                          src={img.url}
                                          alt={img.label}
                                          className="h-9 w-full object-contain"
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Input Nama & Kategori */}
                      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#EFECE3] pt-3.5 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#3D473F]">
                            Nama Menu *
                          </label>
                          <input
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) =>
                              setForm({ ...form, name: e.target.value })
                            }
                            placeholder="Misal: Tumpeng 15 Porsi"
                            className="min-h-[42px] w-full rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1F2421] outline-none transition focus:border-[#1F3324] focus:bg-white focus:ring-2 focus:ring-[#1F3324]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#3D473F]">
                            Kategori *
                          </label>
                          <AdminSelect
                            value={form.category}
                            onChange={(val) =>
                              setForm({ ...form, category: val })
                            }
                            options={modalCategoryOptions}
                            className="w-full"
                            buttonClassName="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] px-3.5 py-2 text-sm font-medium text-[#1F2421] transition hover:border-[#1F3324]/50"
                          />
                        </div>

                        {form.category === "__custom__" && (
                          <div className="sm:col-span-2">
                            <label className="mb-1 block text-[11px] font-semibold text-[#3D473F]">
                              Nama Kategori Baru *
                            </label>
                            <input
                              type="text"
                              required
                              value={form.customCategory}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  customCategory: e.target.value,
                                })
                              }
                              placeholder="Misal: Paket Prasmanan"
                              className="min-h-[42px] w-full rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] px-3.5 py-2 text-sm outline-none transition focus:border-[#1F3324] focus:bg-white focus:ring-2 focus:ring-[#1F3324]/10"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* SECTION 2: HARGA, PORSI, BADGE & KETERSEDIAAN */}
                    <div className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 sm:p-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#3D473F]">
                            Harga *
                          </label>
                          <div className="relative">
                            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-[#7D857F]">
                              Rp
                            </span>
                            <input
                              type="number"
                              required
                              min={0}
                              value={form.price}
                              onChange={(e) =>
                                setForm({ ...form, price: e.target.value })
                              }
                              placeholder="180000"
                              className="min-h-[42px] w-full rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] py-2 pr-3 pl-9 text-sm font-semibold text-[#1F2421] tabular-nums outline-none transition focus:border-[#1F3324] focus:bg-white focus:ring-2 focus:ring-[#1F3324]/10"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-[11px] font-semibold text-[#3D473F]">
                            Porsi / Ukuran
                          </label>
                          <input
                            type="text"
                            value={form.portionsLabel}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                portionsLabel: e.target.value,
                              })
                            }
                            placeholder="1 Tampah / 10 Porsi"
                            className="min-h-[42px] w-full rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1F2421] outline-none transition focus:border-[#1F3324] focus:bg-white focus:ring-2 focus:ring-[#1F3324]/10"
                          />
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <label className="mb-1 block text-[11px] font-semibold text-[#3D473F]">
                            Badge (Opsional)
                          </label>
                          <input
                            type="text"
                            value={form.badge}
                            onChange={(e) =>
                              setForm({ ...form, badge: e.target.value })
                            }
                            placeholder="Favorit / Best Seller"
                            className="min-h-[42px] w-full rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] px-3 py-2 text-sm text-[#1F2421] outline-none transition focus:border-[#1F3324] focus:bg-white focus:ring-2 focus:ring-[#1F3324]/10"
                          />
                        </div>

                        <div className="col-span-2 sm:col-span-1">
                          <label className="mb-1 block text-[11px] font-semibold text-[#3D473F]">
                            Status Stok
                          </label>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={form.is_available}
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                is_available: !prev.is_available,
                              }))
                            }
                            className={`flex min-h-[42px] w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-1.5 text-left transition ${
                              form.is_available
                                ? "border-emerald-200 bg-emerald-50/70"
                                : "border-rose-200 bg-rose-50/60"
                            }`}
                          >
                            <div className="min-w-0">
                              <p
                                className={`text-xs font-bold ${
                                  form.is_available
                                    ? "text-emerald-900"
                                    : "text-rose-800"
                                }`}
                              >
                                {form.is_available ? "Tersedia" : "Stok Habis"}
                              </p>
                              <p
                                className={`truncate text-[10px] ${
                                  form.is_available
                                    ? "text-emerald-700/80"
                                    : "text-rose-700/80"
                                }`}
                              >
                                {form.is_available
                                  ? "Bisa dipesan"
                                  : "Nonaktif sementara"}
                              </p>
                            </div>

                            <span
                              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
                                form.is_available
                                  ? "bg-[#1F3324]"
                                  : "bg-[#CFC8BC]"
                              }`}
                            >
                              <span
                                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                  form.is_available
                                    ? "translate-x-5"
                                    : "translate-x-0"
                                }`}
                              />
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* SECTION 3: DAFTAR LAUK / ISIAN */}
                    <div className="rounded-2xl border border-[#E5E0D5] bg-white p-3.5 sm:p-4">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label className="text-[11px] font-semibold text-[#3D473F]">
                          Daftar Lauk / Isian (1 item per baris)
                        </label>
                        <span className="rounded-full bg-[#F2EFE7] px-2 py-0.5 text-[10px] font-bold text-[#5A625C] tabular-nums">
                          {parsedItemsCount} item
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        value={form.itemsText}
                        onChange={(e) =>
                          setForm({ ...form, itemsText: e.target.value })
                        }
                        placeholder={
                          "Nasi Kuning\nAyam Panggang\nTempe Orek\nPerkedel Kentang"
                        }
                        className="admin-scrollbar w-full resize-none rounded-xl border border-[#DFD9CE] bg-[#FAF9F6] p-3 text-sm leading-relaxed text-[#1F2421] outline-none transition focus:border-[#1F3324] focus:bg-white focus:ring-2 focus:ring-[#1F3324]/10"
                      />
                    </div>
                  </div>

                  {/* Footer Sticky Ergonomis */}
                  <div className="grid shrink-0 grid-cols-3 gap-2.5 border-t border-[#EAE5DA] bg-white px-4 pt-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] sm:flex sm:items-center sm:justify-end sm:px-6 sm:py-3.5">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => setModalOpen(false)}
                      className="col-span-1 min-h-[44px] rounded-xl border border-[#DFD9CE] bg-white px-4 py-2.5 text-xs font-semibold text-[#5A625C] transition hover:bg-[#F2EFE7] active:scale-[0.98] sm:min-h-0 sm:rounded-full sm:px-5"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="col-span-2 min-h-[44px] rounded-xl bg-[#1F3324] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#2E4A35] active:scale-[0.98] disabled:opacity-60 sm:min-h-0 sm:rounded-full sm:px-6"
                    >
                      {saving
                        ? "Menyimpan..."
                        : editingMenu
                          ? "Simpan Perubahan"
                          : "Tambahkan Menu"}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
