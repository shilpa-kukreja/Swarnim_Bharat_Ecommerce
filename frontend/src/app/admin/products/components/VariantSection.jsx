"use client";

export default function VariantSection({ variants, onAddVariant, onRemoveVariant, onVariantChange }) {
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">Variants</h3>
        <button
          type="button"
          onClick={onAddVariant}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
        >
          + Add Variant
        </button>
      </div>

      {variants.length === 0 ? (
        <p className="text-sm text-slate-500">No variants added yet.</p>
      ) : (
        <div className="space-y-3">
          {variants.map((variant, index) => (
            <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-3 md:grid-cols-5">
              <input
                type="text"
                placeholder="Pack"
                value={variant.pack}
                onChange={(e) => onVariantChange(index, "pack", e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
              />
              <input
                type="number"
                placeholder="Price"
                value={variant.price}
                onChange={(e) => onVariantChange(index, "price", e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
              />
              <input
                type="number"
                placeholder="Discount Price"
                value={variant.discountPrice}
                onChange={(e) => onVariantChange(index, "discountPrice", e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
              />
              <input
                type="number"
                placeholder="Stock"
                value={variant.stock}
                onChange={(e) => onVariantChange(index, "stock", e.target.value)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-400"
              />
              <button
                type="button"
                onClick={() => onRemoveVariant(index)}
                className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
