"use client";

export default function VariantSection({ variants, onAddVariant, onRemoveVariant, onVariantChange }) {
  return (
    <div className="space-y-3 rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800">Variants</h3>
        <button
          type="button"
          onClick={onAddVariant}
          className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
        >
          + Add Variant
        </button>
      </div>

      {variants.length === 0 ? (
        <p className="text-sm text-gray-500">No variants added yet.</p>
      ) : (
        <div className="space-y-3">
          {variants.map((variant, index) => (
            <div key={index} className="grid gap-3 rounded-lg border border-gray-200 p-3 md:grid-cols-5">
              <input
                type="text"
                placeholder="Pack"
                value={variant.pack}
                onChange={(e) => onVariantChange(index, "pack", e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Price"
                value={variant.price}
                onChange={(e) => onVariantChange(index, "price", e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Discount Price"
                value={variant.discountPrice}
                onChange={(e) => onVariantChange(index, "discountPrice", e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Stock"
                value={variant.stock}
                onChange={(e) => onVariantChange(index, "stock", e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => onRemoveVariant(index)}
                className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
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
