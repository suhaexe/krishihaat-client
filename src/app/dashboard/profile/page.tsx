'use client';

import { useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import { uploadImageToImgBB } from '@/lib/imgbb';
import { BANGLADESH_DISTRICTS } from '@/lib/districts';
import type { User } from '@/types';

const inputClass =
  'mt-1.5 w-full rounded-2xl border border-[#E3B877]/75 bg-white px-3.5 py-2.5 text-sm text-[#141717] placeholder:text-[#7E8989] transition focus:border-[#1B5E63] focus:outline-none focus:ring-2 focus:ring-[#1B5E63]/15';

const readonlyClass =
  'mt-1.5 w-full cursor-not-allowed rounded-2xl border border-dashed border-[#E3B877]/65 bg-[#EAF2F2]/60 px-3.5 py-2.5 text-sm text-[#4A5555]';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [image, setImage] = useState(user?.image || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [district, setDistrict] = useState(user?.district || 'Dhaka');
  const [address, setAddress] = useState(user?.address || '');
  const [farmName, setFarmName] = useState(user?.farmName || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setImage(url);
      toast.success('Photo uploaded!');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch<{ success: boolean; user: User }>('/api/users/profile', {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({
          name,
          image,
          phone,
          district,
          address,
          ...(user?.role === 'operator' ? { farmName } : {}),
        }),
      });
      setUser(res.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error((err as Error).message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C46018]">
          <span className="h-2 w-2 rounded-full bg-[#E07A2F]" />
          Account
        </div>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#141717] sm:text-3xl">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-[#4A5555]">
          Update your details and profile photo. Email and role are read-only.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-dashed border-[#E3B877]/75 bg-[#FFFDF8] p-5 shadow-[0_8px_24px_-14px_rgba(27,94,99,0.12)] sm:p-7"
      >
        <div className="flex flex-col gap-4 border-b border-dashed border-[#E3B877]/60 pb-5 sm:flex-row sm:items-center">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-20 w-20 shrink-0 rounded-full border-2 border-[#E3B877]/80 object-cover shadow-xs"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#1B5E63] text-2xl font-bold text-white ring-4 ring-[#EAF2F2]">
              {(name || 'U').slice(0, 1).toUpperCase()}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <label
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#1B5E63]/25 bg-[#EAF2F2] px-4 py-2 text-xs font-semibold text-[#1B5E63] transition hover:bg-[#1B5E63] hover:text-white ${
                  uploading ? 'pointer-events-none opacity-65' : ''
                }`}
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    Upload photo
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-[#6B7676]">JPG, PNG or WebP</span>
            </div>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Or paste an image URL..."
              className="w-full rounded-2xl border border-[#E3B877]/75 bg-white px-3.5 py-2 text-xs text-[#141717] placeholder:text-[#7E8989] transition focus:border-[#1B5E63] focus:outline-none focus:ring-2 focus:ring-[#1B5E63]/15"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
              Email
            </label>
            <input type="email" readOnly value={user?.email || ''} className={readonlyClass} />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
              Role
            </label>
            <input
              type="text"
              readOnly
              value={user?.role || ''}
              className={`${readonlyClass} font-semibold uppercase`}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </div>

        {user?.role === 'operator' && (
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
              Farm / Group Name
            </label>
            <input
              type="text"
              required
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              className={inputClass}
            />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
              Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
              District
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className={inputClass}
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
          <label className="text-xs font-bold uppercase tracking-wide text-[#1B5E63]">
            Address
          </label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex w-full items-center justify-center rounded-full bg-[#E07A2F] px-7 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#C46018] disabled:opacity-60 sm:w-auto"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}