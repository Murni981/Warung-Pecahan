import React from 'react';
import { BookOpen, Play, Trophy, UserCheck, ArrowRight, Sparkles } from 'lucide-react';
import { AVATAR_OPTIONS, CLASS_OPTIONS, GAME_LEVELS } from '../data/fractions';
import { AppTab, StudentProfile } from '../types';
import { soundFX } from '../utils/sound';

interface HomeViewProps {
  profile: StudentProfile;
  selectedLevel: number;
  onUpdateProfile: (profile: StudentProfile) => void;
  onSelectLevel: (level: number) => void;
  onStartGame: (level: number) => void;
  onNavigate: (tab: AppTab) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  selectedLevel,
  onUpdateProfile,
  onSelectLevel,
  onStartGame,
  onNavigate,
}) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundFX.playClick();
    onStartGame(selectedLevel);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Matematika SD Kelas 3–6</span>
              <span aria-hidden="true">·</span>
              <span>Petualangan Belanja Pecahan</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight text-balance">
              Disuruh Emak ke Warung: Misi Berbagai Pecahan!
            </h1>

            <p className="text-base text-slate-600 leading-relaxed">
              Hafalkan catatan belanja pecahan dari Emak, hindari rintangan di jalan menuju Warung Bu RT, pilih
              potongan kue yang tepat, dan menangkan peringkat juara kelas!
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 pt-6 border-t border-slate-100 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Panggilanmu
                </label>
                <input
                  id="student-name"
                  type="text"
                  required
                  maxLength={24}
                  placeholder="Contoh: Budi"
                  value={profile.name}
                  onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label htmlFor="student-class" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kelas
                </label>
                <select
                  id="student-class"
                  value={profile.className}
                  onChange={(e) => onUpdateProfile({ ...profile, className: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">Pilih Karakter Jagoan</span>
              <div className="grid grid-cols-4 gap-2">
                {AVATAR_OPTIONS.map((av) => {
                  const active = profile.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        soundFX.playClick();
                        onUpdateProfile({ ...profile, avatarId: av.id });
                      }}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-orange-600 bg-orange-50 text-orange-800 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full inline-flex items-center justify-center text-xs font-bold shrink-0"
                        style={{ backgroundColor: av.bg, color: av.color }}
                      >
                        {av.badgeText}
                      </span>
                      <span className="truncate">{av.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Mulai Misi Level {selectedLevel}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onNavigate('lab');
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-sky-600" />
                <span>Belajar Dulu</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Hero Artwork */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 bg-sky-50 min-h-[300px]">
          <img
            src="/src/assets/images/hero_warung_scene_1795765394051.jpg"
            alt="Ilustrasi ceria warung tetangga dengan jajanan pasar dan anak sekolah dasar"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
            <p className="text-xs font-medium text-orange-200">3 Tahap Permainan Seru</p>
            <p className="text-base sm:text-lg font-bold mt-0.5">
              1. Catat Pesan Emak · 2. Lewati Gang Rintangan · 3. Belanja & Hitung di Warung
            </p>
          </div>
        </div>
      </section>

      {/* 4-column summary strip below hero split */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">5 Jenis Pecahan</h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Biasa, senilai, campuran, desimal, hingga persen dalam satu petualangan.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onNavigate('lab');
          }}
          className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3 text-left hover:border-sky-300 transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Lab Kue & Pizza</h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Geser potongan martabak & gelas ukur untuk melihat nilai pecahan secara langsung.
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onNavigate('leaderboard');
          }}
          className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3 text-left hover:border-amber-300 transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Peringkat Kelas</h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Kumpulkan skor tertinggi dan raih posisi Juara 1 di papan peringkat!
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onNavigate('developer');
          }}
          className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3 text-left hover:border-emerald-300 transition-colors cursor-pointer"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Profil Pembuat</h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              Kenalan dengan guru pembuat game dan kirimkan tos semangatmu!
            </p>
          </div>
        </button>
      </section>

      {/* Level Selector Grid */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Pilih Tingkat Tantangan</h2>
            <p className="text-sm text-slate-600">
              Mulai dari Level 1 (Gampang) sampai Level 5 (Mode Emak) sesuai materi pecahanmu.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {GAME_LEVELS.map((lvl) => {
            const isSelected = selectedLevel === lvl.level;
            return (
              <div
                key={lvl.level}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'bg-orange-50/60 border-orange-500 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span>Level {lvl.level}</span>
                    <span>{lvl.targets.length} Pesanan</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{lvl.title}</h3>
                  <p className="text-xs font-semibold text-sky-700">{lvl.subtitle}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{lvl.description}</p>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onSelectLevel(lvl.level);
                    }}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white border-orange-500 text-orange-700'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected ? 'Level Terpilih' : 'Pilih Level'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playClick();
                      onSelectLevel(lvl.level);
                      onStartGame(lvl.level);
                    }}
                    className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-slate-900 hover:bg-orange-600 text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Mainkan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
