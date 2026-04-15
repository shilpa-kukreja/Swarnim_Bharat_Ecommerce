"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import ImageUpload from "./ImageUpload";
import VariantSection from "./VariantSection";

const initialForm = {
  name: "",
  shortDescription: "",
  description: "",
  additionalInformation: "",
  category: "",
  subcategories: [],
  sku: "",
  productType: "simple",
  type: "simple",
  pack: "",
  price: "",
  discountPrice: "",
  stock: "",
  status: "active",
  width: "",
  height: "",
  weight: "",
  length: "",
  metatitle: "",
  metadescription: "",
  thumbImg: null,
  galleryImg: [],
};

const toStringOrEmpty = (value) => (value === undefined || value === null ? "" : String(value));

export default function ProductForm({
  categories,
  subcategories,
  initialProduct = null,
  mode = "create",
  onSuccess,
}) {
  const [form, setForm] = useState(initialForm);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [existingThumb, setExistingThumb] = useState("");
  const [existingGallery, setExistingGallery] = useState([]);

  useEffect(() => {
    if (!initialProduct) return;

    const categoryId = Array.isArray(initialProduct.category)
      ? initialProduct.category[0]?._id || initialProduct.category[0] || ""
      : initialProduct.category
      ? initialProduct.category?._id || initialProduct.category
      : "";

    const subcategoryId = Array.isArray(initialProduct.subcategories)
      ? initialProduct.subcategories.map((sub) => sub?._id || sub).filter(Boolean)
      : initialProduct.subcategories
      ? [initialProduct.subcategories?._id || initialProduct.subcategories]
      : [];

    setForm({
      name: initialProduct.name || "",
      shortDescription: initialProduct.shortDescription || "",
      description: initialProduct.description || "",
      additionalInformation: initialProduct.additionalInformation || "",
      category: toStringOrEmpty(categoryId),
      subcategories: subcategoryId.map((id) => toStringOrEmpty(id)),
      sku: initialProduct.sku || "",
      productType: initialProduct.productType || "simple",
      type: initialProduct.type || "simple",
      pack: initialProduct.pack || "",
      price: toStringOrEmpty(initialProduct.price),
      discountPrice: toStringOrEmpty(initialProduct.discountPrice),
      stock: toStringOrEmpty(initialProduct.stock),
      status: initialProduct.status || "active",
      width: toStringOrEmpty(initialProduct.width),
      height: toStringOrEmpty(initialProduct.height),
      weight: toStringOrEmpty(initialProduct.weight),
      length: toStringOrEmpty(initialProduct.length),
      metatitle: initialProduct.metatitle || "",
      metadescription: initialProduct.metadescription || "",
      thumbImg: null,
      galleryImg: [],
    });

    setVariants(
      Array.isArray(initialProduct.variant)
        ? initialProduct.variant.map((v) => ({
            pack: v.pack || "",
            price: toStringOrEmpty(v.price),
            discountPrice: toStringOrEmpty(v.discountPrice),
            stock: toStringOrEmpty(v.stock),
          }))
        : []
    );

    setExistingThumb(
      initialProduct.thumbImg ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${initialProduct.thumbImg}` : ""
    );
    setExistingGallery(
      Array.isArray(initialProduct.galleryImg)
        ? initialProduct.galleryImg.map((img) => `${process.env.NEXT_PUBLIC_BACKEND_URL}/${img}`)
        : []
    );
  }, [initialProduct]);

  const filteredSubcategories = useMemo(() => {
    if (!form.category) return [];
    return subcategories.filter((sub) => {
      if (Array.isArray(sub.categories)) {
        return sub.categories.some((cat) => {
          const catId = typeof cat === "string" ? cat : cat?._id;
          return catId === form.category;
        });
      }
      // Backward compatibility if some payload still has single `category`.
      if (typeof sub.category === "string") return sub.category === form.category;
      return sub.category?._id === form.category;
    });
  }, [subcategories, form.category]);

  const thumbPreview = form.thumbImg ? URL.createObjectURL(form.thumbImg) : "";
  const galleryPreviews = useMemo(
    () => form.galleryImg.map((file) => URL.createObjectURL(file)),
    [form.galleryImg]
  );

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onChangeText = (e) => {
    const { name, value } = e.target;
    setField(name, value);
  };

  const onChangeCategory = (e) => {
    const selectedCategory = e.target.value;
    setForm((prev) => ({
      ...prev,
      category: selectedCategory,
      subcategories: prev.subcategories.filter((subId) =>
        subcategories.some((sub) => {
          const subCatIds = Array.isArray(sub.categories)
            ? sub.categories.map((cat) => (typeof cat === "string" ? cat : cat?._id))
            : sub.category
            ? [typeof sub.category === "string" ? sub.category : sub.category?._id]
            : [];
          return sub._id === subId && subCatIds.some((id) => id === selectedCategory);
        })
      ),
    }));
  };

  const onToggleSubcategory = (subId) => {
    setForm((prev) => {
      if (prev.subcategories.includes(subId)) {
        return { ...prev, subcategories: prev.subcategories.filter((id) => id !== subId) };
      }
      return { ...prev, subcategories: [...prev.subcategories, subId] };
    });
  };

  const onThumbChange = (e) => {
    const file = e.target.files?.[0] || null;
    setField("thumbImg", file);
  };

  const onGalleryChange = (e) => {
    const files = Array.from(e.target.files || []);
    setField("galleryImg", files);
  };

  const onSetType = (value) => {
    setForm((prev) => ({
      ...prev,
      productType: value,
      pack: value === "simple" ? prev.pack : "",
      price: value === "simple" ? prev.price : "",
      discountPrice: value === "simple" ? prev.discountPrice : "",
      stock: value === "simple" ? prev.stock : "",
    }));
    if (value === "simple") setVariants([]);
  };

  const addVariant = () => {
    setVariants((prev) => [...prev, { pack: "", price: "", discountPrice: "", stock: "" }]);
  };

  const removeVariant = (index) => {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const onVariantChange = (index, field, value) => {
    setVariants((prev) => {
      const updated = [...prev];
      updated[index][field] = value;
      return updated;
    });
  };

  const validate = () => {
    if (!form.name || !form.shortDescription || !form.description || !form.additionalInformation) {
      return "Please fill all required text fields.";
    }
    if (!form.category) return "Please select category.";
    if (!Array.isArray(form.subcategories) || form.subcategories.length === 0) return "Please select subcategory.";
    if (mode === "create" && !form.thumbImg) return "Please upload thumbnail image.";
    if (mode === "create" && form.galleryImg.length === 0) return "Please upload at least one gallery image.";

    if (form.productType === "simple") {
      if (!form.price || !form.discountPrice) {
        return "Simple product needs price and discounted price.";
      }
    } else if (variants.length === 0) {
      return "Add at least one variant for variable product.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const error = validate();
    if (error) {
      alert(error);
      return;
    }

    const data = new FormData();
    const fields = { ...form };

    Object.entries(fields).forEach(([key, value]) => {
      if (key === "thumbImg" || key === "galleryImg") return;
      if (form.productType === "variable" && (key === "price" || key === "discountPrice")) return;
      if (key === "category") {
        data.append("category", JSON.stringify([value]));
        return;
      }
      if (key === "subcategories") {
        data.append("subcategories", JSON.stringify(value));
        return;
      }
      data.append(key, value ?? "");
    });

    if (form.thumbImg) data.append("thumbImg", form.thumbImg);
    form.galleryImg.forEach((file) => data.append("galleryImg", file));

    if (form.productType === "variable") {
      data.append("variant", JSON.stringify(variants));
      data.append("price", "0");
      data.append("discountPrice", "0");
    } else {
      data.append("variant", JSON.stringify([]));
    }

    try {
      setLoading(true);
      if (mode === "edit" && initialProduct?._id) {
        await axios.put(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/product/update/${initialProduct._id}`, data);
      } else {
        await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/product/add`, data);
      }
      setForm(initialForm);
      setVariants([]);
      setExistingThumb("");
      setExistingGallery([]);
      if (onSuccess) onSuccess();
      alert(mode === "edit" ? "Product updated successfully." : "Product created successfully.");
    } catch (err) {
      alert(err?.response?.data?.message || `Failed to ${mode === "edit" ? "update" : "create"} product.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Basic Information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Product Name" name="name"  value={form.name} onChange={onChangeText} required />
          <Input label="SKU" name="sku" value={form.sku} onChange={onChangeText} />
          <Textarea
            label="Short Description"
            name="shortDescription"
            value={form.shortDescription}
            onChange={onChangeText}
            required
          />
          <Textarea label="Description" name="description" value={form.description} onChange={onChangeText} required />
          <Textarea
            label="Additional Information"
            name="additionalInformation"
            value={form.additionalInformation}
            onChange={onChangeText}
            required
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Category Mapping</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={onChangeCategory}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
              required
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Subcategory</label>
            <div className="max-h-48 space-y-2 overflow-y-auto rounded-xl border border-slate-300 bg-white p-3">
              {!form.category ? (
                <p className="text-sm text-slate-500">Select category first.</p>
              ) : filteredSubcategories.length === 0 ? (
                <p className="text-sm text-slate-500">No subcategories found for this category.</p>
              ) : (
                filteredSubcategories.map((sub) => (
                  <label key={sub._id} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={form.subcategories.includes(sub._id)}
                      onChange={() => onToggleSubcategory(sub._id)}
                      className="h-4 w-4 accent-slate-700"
                    />
                    <span>{sub.name}</span>
                  </label>
                ))
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">You can select multiple subcategories.</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Product Type</h2>
        <div className="mb-4 max-w-sm">
          <label className="mb-1 block text-sm font-medium text-slate-700">Type</label>
          <select
            name="type"
            value={form.type}
            onChange={onChangeText}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
          >
            <option value="simple">Simple</option>
            <option value="best-seller">Best Seller</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        <div className="mb-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onSetType("simple")}
            className={`rounded-xl px-4 py-2 text-sm font-medium ${
              form.productType === "simple" ? "bg-slate-900 text-white" : "border border-slate-300 bg-white text-slate-700"
            }`}
          >
            Simple
          </button>
          <button
            type="button"
            onClick={() => onSetType("variable")}
            className={`rounded-xl px-4 py-2 text-sm font-medium ${
              form.productType === "variable" ? "bg-slate-900 text-white" : "border border-slate-300 bg-white text-slate-700"
            }`}
          >
            Variant
          </button>
        </div>

        {form.productType === "simple" ? (
          <div className="grid gap-4 md:grid-cols-4">
            <Input label="Pack" name="pack" value={form.pack} onChange={onChangeText} />
            <Input label="Price" name="price" type="number" value={form.price} onChange={onChangeText} required />
            <Input
              label="Discounted Price"
              name="discountPrice"
              type="number"
              value={form.discountPrice}
              onChange={onChangeText}
              required
            />
            <Input label="Stock" name="stock" type="number" value={form.stock} onChange={onChangeText} />
          </div>
        ) : (
          <VariantSection
            variants={variants}
            onAddVariant={addVariant}
            onRemoveVariant={removeVariant}
            onVariantChange={onVariantChange}
          />
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Dimensions & SEO</h2>
        <div className="grid gap-4 md:grid-cols-4">
          <Input label="Width" name="width" type="number" value={form.width} onChange={onChangeText} />
          <Input label="Height" name="height" type="number" value={form.height} onChange={onChangeText} />
          <Input label="Weight" name="weight" type="number" value={form.weight} onChange={onChangeText} />
          <Input label="Length" name="length" type="number" value={form.length} onChange={onChangeText} />
          <Input label="Meta Title" name="metatitle" value={form.metatitle} onChange={onChangeText} />
          <Textarea
            label="Meta Description"
            name="metadescription"
            value={form.metadescription}
            onChange={onChangeText}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Product Images</h2>
        <ImageUpload
          existingThumb={existingThumb}
          existingGallery={existingGallery}
          thumbPreview={thumbPreview}
          galleryPreviews={galleryPreviews}
          onThumbChange={onThumbChange}
          onGalleryChange={onGalleryChange}
          onRemoveThumb={() => setField("thumbImg", null)}
          onRemoveGalleryImage={(index) =>
            setForm((prev) => ({
              ...prev,
              galleryImg: prev.galleryImg.filter((_, i) => i !== index),
            }))
          }
        />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50/40 p-5">
        <h2 className="mb-4 text-lg font-semibold text-slate-800">Status</h2>
        <select
          name="status"
          value={form.status}
          onChange={onChangeText}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400 md:w-64"
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading ? (mode === "edit" ? "Updating..." : "Creating...") : mode === "edit" ? "Update Product" : "Create Product"}
        </button>
      </div>
    </form>
  );
}

function Input({ label, name, value, onChange, type = "text", required = false }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
      />
    </div>
  );
}

function Textarea({ label, name, value, onChange, required = false }) {
  return (
    <div className="md:col-span-2">
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        rows={4}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
      />
    </div>
  );
}
