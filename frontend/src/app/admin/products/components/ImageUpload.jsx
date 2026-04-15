"use client";

import { FaTrash } from "react-icons/fa";

export default function ImageUpload({
  existingThumb,
  existingGallery = [],
  thumbPreview,
  galleryPreviews,
  onThumbChange,
  onGalleryChange,
  onRemoveThumb,
  onRemoveGalleryImage,
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3">
        <label className="text-sm font-medium text-slate-700">Thumbnail Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={onThumbChange}
          className="w-full rounded-xl border border-slate-300 bg-white p-2 text-sm"
        />
        {existingThumb && !thumbPreview ? (
          <div className="h-36 w-36 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img src={existingThumb} alt="Current thumbnail" className="h-full w-full object-cover" />
          </div>
        ) : null}
        {thumbPreview ? (
          <div className="relative h-36 w-36 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <img src={thumbPreview} alt="Thumbnail preview" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={onRemoveThumb}
              className="absolute right-2 top-2 rounded-lg bg-rose-600 p-1.5 text-white"
            >
              <FaTrash size={12} />
            </button>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3">
        <label className="text-sm font-medium text-slate-700">Gallery Images (Multiple)</label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={onGalleryChange}
          className="w-full rounded-xl border border-slate-300 bg-white p-2 text-sm"
        />
        {existingGallery.length > 0 && galleryPreviews.length === 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {existingGallery.map((img, index) => (
              <div key={`${img}-${index}`} className="h-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img src={img} alt={`Existing gallery ${index + 1}`} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        ) : null}
        {galleryPreviews.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {galleryPreviews.map((img, index) => (
              <div key={`${img}-${index}`} className="relative h-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img src={img} alt={`Gallery ${index + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => onRemoveGalleryImage(index)}
                  className="absolute right-2 top-2 rounded-lg bg-rose-600 p-1.5 text-white"
                >
                  <FaTrash size={10} />
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
