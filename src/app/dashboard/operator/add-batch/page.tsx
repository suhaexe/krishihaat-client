'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { uploadImageToImgBB } from '@/lib/imgbb';
import { useAuth } from '@/context/AuthContext';
import { BANGLADESH_DISTRICTS } from '@/lib/districts';
import type { Crop } from '@/types';

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#787F80] focus:border-[#1B5E63]';

export default function AddBatchPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [crops, setCrops] = useState<Crop[]>([]);

  const [cropId, setCropId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [district, setDistrict] = useState(user?.district || 'Rajshahi');
  const [harvestDate, setHarvestDate] = useState('');
  const [totalKg, setTotalKg] = useState('500');
  const [pricePerKg, setPricePerKg] = useState('120');
  const [minOrderKg, setMinOrderKg] = useState('5');
  const [deliveryCharge, setDeliveryCharge] = useState('80');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; crops: Crop[] }>('/api/crops')
      .then((res) => {
        if (!active) return;
        const list = res.crops || [];
        setCrops(list);
        if (list.length > 0) setCropId(list[0]._id);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!user?.isVerified) {
    return (
      <div className="max-w-xl rounded-3xl border border-dashed border-[#E3B877] bg-[#FFF8EA] p-6 text-[#6E4412]">
        <h1 className="text-xl font-bold text-[#1A1A1A]">Account Verification Required</h1>
        <p className="mt-2 text-sm">
          Your account is waiting for admin verification. You can create batches after you are verified.
        </p>
      </div>
    );
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success('Batch image uploaded!');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/api/batches', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          cropId,
          title,
          description,
          image,
          district,
          harvestDate,
          totalKg: Number(totalKg),
          pricePerKg: Number(pricePerKg),
          minOrderKg: Number(minOrderKg),
          deliveryCharge: Number(deliveryCharge),
        }),
      });
      toast.success('Harvest batch published!');
      router.push('/dashboard/operator/my-batches');
    } catch (err) {
      toast.error((err as Error).message || 'Failed to create batch');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div>
        <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#C46018]">
          <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
          New Listing
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#1A1A1A]">
          Add Harvest Batch
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5 rounded-3xl border border-[#E3B877]/65 bg-[#FFFDF8] p-5 shadow-[0_12px_28px_-24px_rgba(150,90,30,0.45)] sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">Crop</label>
            <select
              required
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className={INPUT_CLASS}
            >
              {crops.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.category})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className={INPUT_CLASS}
            >
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-[#3D5254]">Batch Title</label>
          <input
            type="text"
            required
            placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-[#3D5254]">Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-[#3D5254]">Batch Image</label>
          <div className="flex flex-wrap items-center gap-3">
            <label
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-[#E3B877] bg-[#FFF8EA] px-4 py-2 text-xs font-semibold text-[#124246] transition-colors hover:border-[#1B5E63] hover:bg-[#EAF2F2] ${
                uploading ? 'opacity-60' : ''
              }`}
            >
              <Upload className="h-3.5 w-3.5 text-[#C46018]" />
              <span>{uploading ? 'Uploading...' : 'Upload photo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            {image && (
              <span className="text-xs font-medium text-[#1B5E63]">Image attached</span>
            )}
          </div>
          <input
            type="url"
            required
            placeholder="Or paste image URL..."
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full rounded-xl border border-[#E6DFD2] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] outline-none transition-colors placeholder:text-[#787F80] focus:border-[#1B5E63]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">Harvest Date</label>
            <input
              type="date"
              required
              value={harvestDate}
              onChange={(e) => setHarvestDate(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">Total Kg</label>
            <input
              type="number"
              required
              min={1}
              value={totalKg}
              onChange={(e) => setTotalKg(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">
              Price per Kg (BDT)
            </label>
            <input
              type="number"
              required
              min={1}
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">Min Order (kg)</label>
            <input
              type="number"
              required
              min={1}
              value={minOrderKg}
              onChange={(e) => setMinOrderKg(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">
              Delivery Charge (BDT)
            </label>
            <input
              type="number"
              required
              min={0}
              value={deliveryCharge}
              onChange={(e) => setDeliveryCharge(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#3D5254]">Farm (read-only)</label>
            <input
              type="text"
              readOnly
              value={user.farmName || user.name}
              className="mt-1.5 w-full rounded-xl border border-[#E6DFD2] bg-[#F6F2E9] px-3.5 py-2.5 text-sm text-[#525859]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || uploading}
          className="rounded-full bg-[#E07A2F] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#C46018] disabled:opacity-60"
        >
          {submitting ? 'Publishing...' : 'Create Harvest Batch'}
        </button>
      </form>
    </div>
  );
}