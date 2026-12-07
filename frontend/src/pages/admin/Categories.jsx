import { useEffect, useState } from "react";
import { Check, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../../lib/api";
import { useToast } from "../../context/ToastContext";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";

const EMPTY = {
  name: "",
  tagline: "",
  description: "",
  image: "",
  icon: "🧸",
  color: "#F2E9DA",
  sortOrder: 0,
  isActive: true,
};

export default function AdminCategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/categories?all=true");
      setCategories(data.categories || []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load categories."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY, sortOrder: categories.length });
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name || "",
      tagline: category.tagline || "",
      description: category.description || "",
      image: category.image || "",
      icon: category.icon || "🧸",
      color: category.color || "#F2E9DA",
      sortOrder: category.sortOrder || 0,
      isActive: Boolean(category.isActive),
    });
    setFormError("");
    setModalOpen(true);
  };

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing._id}`, { ...form, sortOrder: Number(form.sortOrder) || 0 });
        toast.success("Category updated");
      } else {
        await api.post("/categories", { ...form, sortOrder: Number(form.sortOrder) || 0 });
        toast.success("Category created");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save this category."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete(`/categories/${deleteTarget._id}`);
      toast.success("Category deleted");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this category."));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = categories.filter((c) =>
    `${c.name} ${c.tagline || ""} ${c.slug}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Organise the shelf"
        title="Categories"
        description="Group toys into collections that make browsing a joy. Inactive categories are hidden from the storefront."
      >
        <button type="button" onClick={openCreate} className="btn-gold btn-sm">
          <Plus className="h-3.5 w-3.5" /> Add category
        </button>
      </AdminPageHeader>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories" className="admin-input py-2 pl-9 text-xs" />
        </div>
        <p className="text-[10.5px] text-navy-400">{filtered.length} categories · {categories.reduce((s, c) => s + (c.productCount || 0), 0)} active products</p>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center">
          <p className="text-sm text-rose-600">{error}</p>
          <button type="button" onClick={load} className="btn-navy btn-sm mt-3">Retry</button>
        </div>
      ) : loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-900/15 bg-white p-10 text-center">
          <p className="font-display text-xl text-navy-900">No categories found</p>
          <p className="mt-1 text-xs text-navy-500">Add a category to start grouping your toys.</p>
          <button type="button" onClick={openCreate} className="btn-gold btn-sm mt-4">Add category</button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((category) => (
            <article key={category._id} className="group overflow-hidden rounded-2xl border border-navy-900/[0.07] bg-white">
              <div className="relative h-32 overflow-hidden" style={{ backgroundColor: category.color || "#F2E9DA" }}>
                <img
                  src={resolveImage(category.image)}
                  alt={category.name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "/images/placeholder.svg";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 to-transparent" />
                <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-base shadow-sm">
                  {category.icon || "🧸"}
                </span>
                {!category.isActive && <span className="absolute right-3 top-3 rounded-full bg-navy-950/80 px-2 py-0.5 text-[9px] font-bold text-cream">Hidden</span>}
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                  <div>
                    <h3 className="text-[15px] font-semibold text-cream">{category.name}</h3>
                    <p className="text-[9.5px] text-cream/65">{category.productCount || 0} active toys</p>
                  </div>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-bold text-cream backdrop-blur">{category.slug}</span>
                </div>
              </div>
              <div className="p-3.5">
                <p className="line-clamp-2 text-[11px] leading-relaxed text-navy-500">{category.description || category.tagline || "No description yet."}</p>
                <div className="mt-2.5 flex items-center justify-between border-t border-navy-900/[0.06] pt-2.5">
                  <span className="text-[10px] text-navy-400">Order #{category.sortOrder}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => openEdit(category)} className="rounded-lg p-1.5 text-navy-400 hover:bg-navy-900/5 hover:text-navy-800" aria-label="Edit category">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteTarget(category)} className="rounded-lg p-1.5 text-navy-300 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete category">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editing ? "Edit category" : "Add a category"}
        subtitle="Categories power the storefront navigation and filters."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={save}>
          {formError && <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] font-semibold text-rose-700">{formError}</div>}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="admin-label">Name</label>
              <input required minLength={2} value={form.name} onChange={set("name")} className="admin-input" placeholder="e.g. Soft Toys" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label">Tagline</label>
              <input value={form.tagline} onChange={set("tagline")} className="admin-input" placeholder="Huggable friends" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label">Description</label>
              <textarea rows={3} value={form.description} onChange={set("description")} className="admin-input resize-none" placeholder="What makes this collection special?" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label">Image URL</label>
              <input value={form.image} onChange={set("image")} className="admin-input" placeholder="/images/bear.jpg or https://..." />
              {form.image && (
                <div className="mt-2 h-24 w-full overflow-hidden rounded-xl bg-sand">
                  <img src={resolveImage(form.image)} alt="Preview" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.opacity = 0.3; }} />
                </div>
              )}
            </div>
            <div>
              <label className="admin-label">Icon emoji</label>
              <input value={form.icon} onChange={set("icon")} className="admin-input" placeholder="🧸" maxLength={4} />
            </div>
            <div>
              <label className="admin-label">Colour</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.color} onChange={set("color")} className="h-10 w-12 cursor-pointer rounded-lg border border-navy-900/10 bg-white p-0.5" />
                <input value={form.color} onChange={set("color")} className="admin-input flex-1" />
              </div>
            </div>
            <div>
              <label className="admin-label">Sort order</label>
              <input type="number" value={form.sortOrder} onChange={set("sortOrder")} className="admin-input" />
            </div>
            <label className="flex items-end gap-2 pb-2 text-[11.5px] font-semibold text-navy-600">
              <input type="checkbox" checked={form.isActive} onChange={set("isActive")} className="h-4 w-4 rounded border-navy-900/20 text-gold-500 focus:ring-gold-400" />
              Visible in store
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-2 border-t border-navy-900/[0.07] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline btn-sm">Cancel</button>
            <button type="submit" disabled={saving} className="btn-gold btn-sm">
              {saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</> : <><Check className="h-3.5 w-3.5" /> {editing ? "Save changes" : "Create category"}</>}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this category?"
        message={`“${deleteTarget?.name}” can only be deleted when it has no products. This cannot be undone.`}
        confirmLabel="Delete category"
        loading={deleting}
        onConfirm={remove}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
