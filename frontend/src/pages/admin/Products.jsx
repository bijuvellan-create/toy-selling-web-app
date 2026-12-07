import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import api, { getErrorMessage, resolveImage } from "../../lib/api";
import { inr, formatDate } from "../../lib/format";
import { useToast } from "../../context/ToastContext";
import AdminPageHeader from "../../components/admin/AdminPageHeader";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import Pagination from "../../components/Pagination";

const EMPTY_FORM = {
  name: "",
  category: "",
  sku: "",
  shortDescription: "",
  description: "",
  price: "",
  discountPrice: "",
  stock: "",
  ageRange: "3+ years",
  brand: "PlayNest",
  tags: "",
  images: [],
  specs: [{ label: "", value: "" }],
  isFeatured: false,
  isBestSeller: false,
  isActive: true,
};

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Hidden" },
  { key: "low-stock", label: "Low stock" },
];

export default function AdminProducts() {
  const toast = useToast();
  const fileRef = useRef(null);
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1, page: 1 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.set("search", search);
      if (status !== "all") params.set("status", status);
      const { data } = await api.get(`/products/admin/all?${params.toString()}`);
      setProducts(data.products || []);
      setMeta({ total: data.total || 0, pages: data.pages || 1, page: data.page || 1 });
    } catch (err) {
      setError(getErrorMessage(err, "Could not load products."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, search]);

  useEffect(() => {
    api
      .get("/categories?all=true")
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const resetForm = (product = null) => {
    if (product) {
      setForm({
        name: product.name || "",
        category: product.category?._id || product.category || "",
        sku: product.sku || "",
        shortDescription: product.shortDescription || "",
        description: product.description || "",
        price: product.price ?? "",
        discountPrice: product.discountPrice ?? "",
        stock: product.stock ?? "",
        ageRange: product.ageRange || "3+ years",
        brand: product.brand || "PlayNest",
        tags: (product.tags || []).join(", "),
        images: [...(product.images || [])],
        specs: product.specs?.length ? product.specs.map((s) => ({ label: s.label, value: s.value })) : [{ label: "", value: "" }],
        isFeatured: Boolean(product.isFeatured),
        isBestSeller: Boolean(product.isBestSeller),
        isActive: Boolean(product.isActive),
      });
    } else {
      setForm({ ...EMPTY_FORM, category: categories[0]?._id || "", specs: [{ label: "", value: "" }], images: [] });
    }
    setFormError("");
    setImageUrl("");
  };

  const openCreate = () => {
    setEditing(null);
    resetForm();
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    resetForm(product);
    setModalOpen(true);
  };

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.category) {
      setFormError("Please choose a category.");
      return;
    }
    if (Number(form.price) <= 0) {
      setFormError("Price must be greater than zero.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : 0,
        stock: Number(form.stock) || 0,
        tags: form.tags,
        specs: form.specs.filter((s) => s.label.trim() && s.value.trim()),
      };
      if (editing) {
        await api.put(`/products/${editing._id}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/products", payload);
        toast.success("Product created");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save the product."));
    } finally {
      setSaving(false);
    }
  };

  const uploadImages = async (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    if (files.length > 6) {
      toast.error("Please upload up to 6 images at a time");
      return;
    }
    const data = new FormData();
    files.forEach((file) => data.append("images", file));
    setUploading(true);
    try {
      const res = await api.post("/uploads", data, { headers: { "Content-Type": "multipart/form-data" } });
      setForm((prev) => ({ ...prev, images: [...prev.images, ...res.data.urls].slice(0, 8) }));
      toast.success(res.data.message);
    } catch (err) {
      toast.error(getErrorMessage(err, "Image upload failed."));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, url].slice(0, 8) }));
    setImageUrl("");
  };

  const removeImage = (index) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  const toggleActive = async (product) => {
    setTogglingId(product._id);
    try {
      await api.put(`/products/${product._id}`, { isActive: !product.isActive });
      setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, isActive: !p.isActive } : p)));
      toast.info(`${product.name} ${product.isActive ? "hidden from" : "visible in"} the store`);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update availability."));
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      toast.success("Product deleted");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this product."));
    } finally {
      setDeleting(false);
    }
  };

  const specRows = useMemo(() => form.specs, [form.specs]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Add new toys, update stock and keep the shelf looking its best."
      >
        <button type="button" onClick={openCreate} className="btn-gold btn-sm">
          <Plus className="h-3.5 w-3.5" /> Add product
        </button>
      </AdminPageHeader>

      <div className="rounded-2xl border border-navy-900/[0.07] bg-white">
        <div className="flex flex-col gap-3 border-b border-navy-900/[0.06] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1 rounded-full bg-cream p-1">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatus(tab.key);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  status === tab.key ? "bg-navy-900 text-cream" : "text-navy-500 hover:text-navy-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(searchDraft.trim());
              setPage(1);
            }}
            className="flex w-full items-center gap-2 lg:w-auto"
          >
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-400" />
              <input
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Search products or SKU"
                className="admin-input py-2 pl-9 text-xs"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchDraft("");
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-navy-300 hover:text-navy-600"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <button type="submit" className="btn-navy btn-sm py-2">Search</button>
          </form>
        </div>

        {error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-rose-600">{error}</p>
            <button type="button" onClick={load} className="btn-navy btn-sm mt-3">Retry</button>
          </div>
        ) : loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-xl text-navy-900">No products found</p>
            <p className="mt-1 text-xs text-navy-500">Try a different filter or add a new toy to the shelf.</p>
            <button type="button" onClick={openCreate} className="btn-gold btn-sm mt-4">Add product</button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Availability</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImage(product.images?.[0])}
                          alt={product.name}
                          className="h-11 w-11 shrink-0 rounded-xl bg-sand object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "/images/placeholder.svg";
                          }}
                        />
                        <div className="min-w-0">
                          <p className="line-clamp-1 max-w-[220px] text-[12px] font-bold text-navy-900">{product.name}</p>
                          <p className="text-[10px] text-navy-400">{product.sku || "No SKU"}</p>
                          <div className="mt-0.5 flex items-center gap-1.5">
                            {product.isFeatured && <span className="text-[9px] font-bold text-gold-600">Featured</span>}
                            {product.isBestSeller && <span className="flex items-center gap-0.5 text-[9px] font-bold text-navy-500"><Star className="h-2.5 w-2.5 fill-gold-400 text-gold-400" /> Bestseller</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="text-[11.5px]">{product.category?.name || "—"}</td>
                    <td>
                      <p className="text-[12px] font-bold text-navy-900">{inr(product.finalPrice ?? product.price)}</p>
                      {product.discountPrice > 0 && (
                        <p className="text-[10px] text-navy-400 line-through">{inr(product.price)}</p>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${product.stock === 0 ? "bg-rose-50 text-rose-600" : product.stock <= 5 ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}`}>
                        {product.stock === 0 ? "Out" : `${product.stock} left`}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleActive(product)}
                        disabled={togglingId === product._id}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${product.isActive ? "bg-emerald-500" : "bg-navy-200"}`}
                        aria-label={product.isActive ? "Hide product" : "Show product"}
                      >
                        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${product.isActive ? "translate-x-4.5" : "translate-x-1"}`} />
                      </button>
                      <span className="ml-2 text-[10px] font-semibold text-navy-400">{product.isActive ? "Active" : "Hidden"}</span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button type="button" onClick={() => openEdit(product)} className="rounded-lg p-2 text-navy-400 transition hover:bg-navy-900/5 hover:text-navy-800" aria-label={`Edit ${product.name}`}>
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(product)} className="rounded-lg p-2 text-navy-300 transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${product.name}`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-navy-900/[0.06] px-4 py-3 sm:flex-row">
          <p className="text-[10.5px] text-navy-400">
            Showing {products.length} of {meta.total} products
          </p>
          <Pagination page={page} pages={meta.pages} onChange={setPage} />
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={editing ? "Edit product" : "Add a new product"}
        subtitle={editing ? `Updating ${editing.name}` : "Fill in the details for the shelf."}
        onClose={() => setModalOpen(false)}
        size="lg"
      >
        <form onSubmit={handleSubmit}>
          {formError && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] font-semibold text-rose-700">{formError}</div>}

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="admin-label">Product name</label>
              <input required value={form.name} onChange={set("name")} className="admin-input" placeholder="e.g. Maple the Wooden Stacker" />
            </div>
            <div>
              <label className="admin-label">Category</label>
              <select required value={form.category} onChange={set("category")} className="admin-input">
                <option value="">Choose a category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="admin-label">SKU</label>
              <input value={form.sku} onChange={set("sku")} className="admin-input" placeholder="PN-0000001" />
            </div>
            <div>
              <label className="admin-label">Price (₹)</label>
              <input type="number" min="0" step="1" required value={form.price} onChange={set("price")} className="admin-input" placeholder="1299" />
            </div>
            <div>
              <label className="admin-label">Discount price (₹) <span className="normal-case tracking-normal text-navy-300">optional</span></label>
              <input type="number" min="0" step="1" value={form.discountPrice} onChange={set("discountPrice")} className="admin-input" placeholder="1049" />
            </div>
            <div>
              <label className="admin-label">Stock</label>
              <input type="number" min="0" required value={form.stock} onChange={set("stock")} className="admin-input" placeholder="20" />
            </div>
            <div>
              <label className="admin-label">Age range</label>
              <input value={form.ageRange} onChange={set("ageRange")} className="admin-input" placeholder="3+ years" />
            </div>
            <div>
              <label className="admin-label">Brand</label>
              <input value={form.brand} onChange={set("brand")} className="admin-input" placeholder="PlayNest" />
            </div>
            <div>
              <label className="admin-label">Tags <span className="normal-case tracking-normal text-navy-300">comma separated</span></label>
              <input value={form.tags} onChange={set("tags")} className="admin-input" placeholder="wooden, montessori, gift" />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label">Short description</label>
              <input value={form.shortDescription} onChange={set("shortDescription")} className="admin-input" placeholder="One lovely line that sells the toy." maxLength={200} />
            </div>
            <div className="sm:col-span-2">
              <label className="admin-label">Full description</label>
              <textarea required rows={4} value={form.description} onChange={set("description")} className="admin-input resize-none" placeholder="Describe the toy, materials, play value and care..." minLength={10} />
            </div>
          </div>

          {/* IMAGES */}
          <div className="mt-5 border-t border-navy-900/[0.07] pt-4">
            <div className="flex items-center justify-between">
              <label className="admin-label mb-0">Product images</label>
              <span className="text-[10px] text-navy-400">{form.images.length}/8</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {form.images.map((image, i) => (
                <div key={`${image}-${i}`} className="relative h-16 w-16 overflow-hidden rounded-xl border border-navy-900/10 bg-sand">
                  <img src={resolveImage(image)} alt="" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = "/images/placeholder.svg"; }} />
                  {i === 0 && <span className="absolute left-1 top-1 rounded bg-navy-900/80 px-1 text-[7px] font-bold text-cream">MAIN</span>}
                  <button type="button" onClick={() => removeImage(i)} className="absolute right-0.5 top-0.5 rounded-full bg-navy-950/80 p-0.5 text-cream hover:bg-rose-600" aria-label="Remove image">
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading || form.images.length >= 8}
                className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-navy-900/20 bg-cream text-navy-400 transition hover:border-gold-400 hover:text-gold-600 disabled:opacity-50"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                <span className="text-[8px] font-bold">Upload</span>
              </button>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={uploadImages} />
            </div>
            <div className="mt-2 flex gap-2">
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste an image URL"
                className="admin-input py-2 text-xs"
              />
              <button type="button" onClick={addImageUrl} className="btn-outline btn-sm shrink-0 py-2">Add</button>
            </div>
            <p className="mt-1.5 text-[9.5px] text-navy-400">JPG, PNG or WEBP up to 5MB each. First image is used as the product thumbnail.</p>
          </div>

          {/* SPECS */}
          <div className="mt-5 border-t border-navy-900/[0.07] pt-4">
            <div className="flex items-center justify-between">
              <label className="admin-label mb-0">Specifications</label>
              <button type="button" onClick={() => setForm((p) => ({ ...p, specs: [...p.specs, { label: "", value: "" }] }))} className="text-[10.5px] font-bold text-gold-700 hover:text-gold-600">
                + Add row
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {specRows.map((row, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={row.label}
                    onChange={(e) => setForm((p) => ({ ...p, specs: p.specs.map((s, idx) => (idx === i ? { ...s, label: e.target.value } : s)) }))}
                    placeholder="Material"
                    className="admin-input flex-1 py-2 text-xs"
                  />
                  <input
                    value={row.value}
                    onChange={(e) => setForm((p) => ({ ...p, specs: p.specs.map((s, idx) => (idx === i ? { ...s, value: e.target.value } : s)) }))}
                    placeholder="FSC-certified birch"
                    className="admin-input flex-[1.4] py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, specs: p.specs.length > 1 ? p.specs.filter((_, idx) => idx !== i) : [{ label: "", value: "" }] }))}
                    className="rounded-lg p-2 text-navy-300 hover:bg-rose-50 hover:text-rose-500"
                    aria-label="Remove spec"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* FLAGS */}
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-navy-900/[0.07] pt-4">
            {[
              { key: "isActive", label: "Visible in store" },
              { key: "isFeatured", label: "Featured product" },
              { key: "isBestSeller", label: "Bestseller" },
            ].map(({ key, label }) => (
              <label key={key} className="flex cursor-pointer items-center gap-2 text-[11.5px] font-semibold text-navy-600">
                <input type="checkbox" checked={form[key]} onChange={set(key)} className="h-4 w-4 rounded border-navy-900/20 text-gold-500 focus:ring-gold-400" />
                {label}
              </label>
            ))}
          </div>

          <div className="mt-5 flex justify-end gap-2 border-t border-navy-900/[0.07] pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline btn-sm">Cancel</button>
            <button type="submit" disabled={saving} className="btn-gold btn-sm">
              {saving ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</> : <><Check className="h-3.5 w-3.5" /> {editing ? "Save changes" : "Create product"}</>}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this product?"
        message={`“${deleteTarget?.name}” will be removed from the store, along with its reviews. This cannot be undone.`}
        confirmLabel="Delete product"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
