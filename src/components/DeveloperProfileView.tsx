import React, { useEffect, useState } from 'react';
import { Compass, Cookie, Edit3, HandHeart, Lightbulb, Palette, Save, X } from 'lucide-react';
import { DeveloperProfile } from '../types';
import { soundFX } from '../utils/sound';

const FALLBACK_DEV: DeveloperProfile = {
  name: 'Murni,S.IP.,Gr.',
  role: 'Guru SD & Kreator Media Belajar Interaktif',
  school: 'SDN Nusantara Hebat',
  greeting: 'Halo Adik-Adik Penjelajah Warung!',
  story:
    'Ibu membuat game ini supaya belajar pecahan tidak terasa menyeramkan di papan tulis saja. Ternyata waktu kita membantu Emak membeli setengah loyang martabak, seperempat kilo gula, atau membaca diskon 50% di warung, kita sudah memakai matematika pecahan setiap hari!',
  favoriteSnack: 'Martabak Manis Cokelat Keju (dibagi 8 potong sama rata!)',
  secretMission: 'Membuat semua siswa SD tersenyum saat melihat angka pecahan dan desimal.',
  mathTip: 'Bayangkan pembilang itu potongan kue yang kamu makan, dan penyebut itu total semua potongannya!',
  hobby: 'Menggambar karakter komik anak, merancang kuis seru, dan berkebun di sekolah.',
  cheersCount: 42,
};

export const DeveloperProfileView: React.FC = () => {
  const [dev, setDev] = useState<DeveloperProfile>(FALLBACK_DEV);
  const [cheered, setCheered] = useState<boolean>(false);
  const [editing, setEditing] = useState<boolean>(false);
  const [draft, setDraft] = useState<DeveloperProfile>(FALLBACK_DEV);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await fetch('/api/developer');
        if (res.ok) {
          const data = await res.json();
          if (data.developer) {
            setDev(data.developer);
            setDraft(data.developer);
          }
        }
      } catch {
        // Use fallback profile cleanly
      }
    };
    loadProfile();
  }, []);

  const handleSendCheer = async () => {
    soundFX.playCoin();
    setCheered(true);
    setDev((prev) => ({ ...prev, cheersCount: prev.cheersCount + 1 }));
    try {
      const res = await fetch('/api/developer/cheer', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.cheersCount === 'number') {
          setDev((prev) => ({ ...prev, cheersCount: data.cheersCount }));
        }
      }
    } catch {
      // Keep optimistic increment
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/developer', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.developer) {
          setDev(data.developer);
          setDraft(data.developer);
        }
      }
      soundFX.playCorrect();
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Main Developer Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-4 flex flex-col items-center">
          <div className="w-56 h-56 rounded-2xl overflow-hidden border border-slate-200 bg-sky-50">
            <img
              src="/src/assets/images/dev_profile_avatar_1795765395671.jpg"
              alt={`Ilustrasi profil ${dev.name}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="md:col-span-8 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-700">
                {dev.role} · {dev.school}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">{dev.name}</h1>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setDraft(dev);
                setEditing((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              {editing ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
              <span>{editing ? 'Batal Edit' : 'Mode Guru: Edit Profil'}</span>
            </button>
          </div>

          <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-4 space-y-1.5">
            <p className="text-sm font-bold text-sky-900">{dev.greeting}</p>
            <p className="text-sm text-slate-700 leading-relaxed">{dev.story}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handleSendCheer}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold transition-transform active:scale-95 cursor-pointer"
            >
              <HandHeart className="w-4 h-4" />
              <span>Kirim Tos Semangat!</span>
            </button>
            <div className="text-sm text-slate-600">
              Sudah ada <strong className="font-mono-num text-slate-900">{dev.cheersCount}</strong> tos semangat dari
              siswa hebat!
              {cheered && <span className="ml-2 text-emerald-700 font-semibold">Tos diterima!</span>}
            </div>
          </div>
        </div>
      </section>

      {/* Teacher Edit Form Drawer */}
      {editing && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-orange-300 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-slate-900">Sesuaikan Profil Guru / Pengembang</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Guru / Pembuat</label>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
              <input
                type="text"
                value={draft.school}
                onChange={(e) => setDraft({ ...draft, school: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sapaan untuk Siswa</label>
              <input
                type="text"
                value={draft.greeting}
                onChange={(e) => setDraft({ ...draft, greeting: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jajanan Favorit</label>
              <input
                type="text"
                value={draft.favoriteSnack}
                onChange={(e) => setDraft({ ...draft, favoriteSnack: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Cerita Singkat Pembuat</label>
            <textarea
              rows={3}
              value={draft.story}
              onChange={(e) => setDraft({ ...draft, story: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tips Jago Pecahan</label>
            <input
              type="text"
              value={draft.mathTip}
              onChange={(e) => setDraft({ ...draft, mathTip: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Profil'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Kid-Friendly Fun Fact Grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Kenali Lebih Dekat Pembuat Game Ini</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Cookie className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Jajanan Warung Favorit</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{dev.favoriteSnack}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Misi Rahasia di Kelas</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{dev.secretMission}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Jurusan Rahasia Jago Pecahan</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{dev.mathTip}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Hobi Saat Istirahat</h3>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{dev.hobby}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
