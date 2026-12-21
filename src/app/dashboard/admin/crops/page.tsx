'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { CROP_CATEGORIES } from '@/lib/districts';
import { ConfirmModal } from '@/components/dashboard/ConfirmModal';
import type { Crop, CropCategory } from '@/types';

const INPUT_CLASS =
  'rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#787F80] focus:border-[#1B5E63]';

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<Crop | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<CropCategory>('Fruit');
  const [season, setSeason] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; crops: Crop[] }>('/api/crops?includeInactive=true')
      .then((res) => {
        if (active) setCrops(res.crops || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setCategory('Fruit');
    setSeason('');
    setImage('');
    setDescription('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiFetch(`/api/crops/${editing._id}`, {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify({ name, category, season, image, description }),
        });
        toast.success('Crop updated');
      } else {
        await apiFetch('/api/crops', {
          method: 'POST',
          auth: true,
          body: JSON.stringify({ name, category, season, image, description }),
        });
        toast.success('Crop added');
      }
      resetForm();
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const toggleActive = async (crop: Crop) => {
    try {
      await apiFetch(`/api/crops/${crop._id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      toast.success(crop.isActive ? 'Crop deactivated' : 'Crop activated');
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleDelete = async (cropId: string) => {
    try {
      await apiFetch(`/api/crops/${cropId}`, { method: 'DELETE', auth: true });
      toast.success('Crop deleted');
      setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const startEdit = (c: Crop) => {
    setEditing(c);
    setName(c.name);
    setCategory(c.category);
    setSeason(c.season);
    setImage(c.image);
    setDescription(c.description);
  };

  return (
    <div>
      <div>
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
          <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
          Catalog
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
          Manage Crops
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 grid gap-3 rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] p-5 shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)] sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          required
          placeholder="Crop Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={INPUT_CLASS}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as CropCategory)}
          className={INPUT_CLASS}
        >
          {CROP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Season (e.g. May to July)"
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          className={INPUT_CLASS}
        />
        <input
          required
          type="url"
          placeholder="Image URL"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className={INPUT_CLASS}
        />
        <input
          required
          placeholder="Short description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={`${INPUT_CLASS} sm:col-span-2 lg:col-span-4`}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-full bg-[#E07A2F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018]"
          >
            {editing ? 'Update' : 'Add Crop'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-[#E3B877]/70 bg-white px-4 py-2 text-xs font-semibold text-[#525859] transition-colors hover:border-[#1B5E63] hover:text-[#124246]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Mobile cards (zero horizontal scroll) */}
      <div className="mt-6 space-y-3 md:hidden">
        {crops.map((c) => (
          <div
            key={c._id}
            className="rounded-2xl border border-[#E3B877]/65 bg-[#FFFDF8] p-4 shadow-[0_8px_20px_-18px_rgba(150,90,30,0.4)]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold text-[#1A1A1A]">{c.name}</p>
                <p className="mt-0.5 text-xs text-[#525859]">
                  {c.category} · {c.season}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                  c.isActive ? 'bg-[#EAF2F2] text-[#1B5E63]' : 'bg-[#ECEAE4] text-[#6B6F70]'
                }`}
              >
                {c.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2 border-t border-dashed border-[#E3B877]/50 pt-3">
              <button
                type="button"
                onClick={() => startEdit(c)}
                className="rounded-full border border-[#E3B877]/70 bg-white px-3 py-1.5 text-xs font-semibold text-[#124246]"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => toggleActive(c)}
                className="rounded-full bg-[#1B5E63] px-3 py-1.5 text-xs font-semibold text-white"
              >
                {c.isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(c)}
                className="rounded-full border border-[#B9382C]/40 bg-[#FDECE9]/70 px-3 py-1.5 text-xs font-semibold text-[#B9382C]"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop/tablet table */}
      <div className="mt-6 hidden overflow-hidden rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)] md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-dashed border-[#E3B877]/65 bg-[#FFF8EA]/80 text-xs font-semibold uppercase tracking-[0.08em] text-[#1B5E63]">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Season</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dashed divide-[#E3B877]/45">
            {crops.map((c) => (
              <tr key={c._id} className="transition-colors hover:bg-[#FFF8EA]/40">
                <td className="px-5 py-3.5 font-semibold text-[#1A1A1A]">{c.name}</td>
                <td className="px-5 py-3.5 text-[#3D5254]">{c.category}</td>
                <td className="px-5 py-3.5 text-[#525859]">{c.season}</td>
                <td className="px-5 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      c.isActive
                        ? 'bg-[#EAF2F2] text-[#1B5E63]'
                        : 'bg-[#ECEAE4] text-[#6B6F70]'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      className="rounded-full border border-[#E3B877]/70 bg-white px-3 py-1 text-xs font-semibold text-[#124246] transition-colors hover:border-[#1B5E63] hover:bg-[#EAF2F2]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className="rounded-full bg-[#1B5E63] px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-[#124246]"
                    >
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="rounded-full border border-[#B9382C]/40 bg-[#FDECE9]/70 px-3 py-1 text-xs font-semibold text-[#B9382C] transition-colors hover:bg-[#FDECE9]"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        danger
        title="Delete Crop?"
        message="Crops already used in harvest batches cannot be deleted."
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget._id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}