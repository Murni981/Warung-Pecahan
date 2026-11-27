import React, { useEffect, useState } from 'react';
import { Award, Crown, Medal, RefreshCw, Star } from 'lucide-react';
import { AVATAR_OPTIONS, CLASS_OPTIONS } from '../data/fractions';
import { LeaderboardEntry } from '../types';
import { soundFX } from '../utils/sound';

interface LeaderboardViewProps {
  highlightEntryId?: string;
  onPlayNow: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ highlightEntryId, onPlayNow }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [levelFilter, setLevelFilter] = useState<number | 'all'>('all');
  const [classFilter, setClassFilter] = useState<string>('Semua');

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (levelFilter !== 'all') params.set('level', String(levelFilter));
      if (classFilter !== 'Semua') params.set('kelas', classFilter);

      const res = await fetch(`/api/leaderboard?${params.toString()}`);
      if (!res.ok) throw new Error('Gagal memuat papan peringkat.');
      const data = await res.json();
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setError('Tidak dapat mengambil data peringkat saat ini.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [levelFilter, classFilter]);

  const topThree = entries.slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-700">Papan Peringkat Siswa</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Juara Belanja Pecahan ke Warung
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kumpulkan skor tinggi dan ketepatan maksimal agar namamu masuk ke Podium Juara!
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              fetchLeaderboard();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              onPlayNow();
            }}
            className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Kejar Peringkat 1
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setLevelFilter('all');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              levelFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua Level
          </button>
          {[1, 2, 3, 4, 5].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                soundFX.playClick();
                setLevelFilter(lvl);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                levelFilter === lvl ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Level {lvl}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="filter-class" className="text-xs font-semibold text-slate-600">
            Filter Kelas:
          </label>
          <select
            id="filter-class"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="Semua">Semua Kelas</option>
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top 3 Podium */}
      {!loading && !error && topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((item, idx) => {
            const av = AVATAR_OPTIONS.find((a) => a.id === item.avatarId) || AVATAR_OPTIONS[0];
            const isFirst = idx === 0;
            const rankStyles =
              idx === 0
                ? 'border-amber-400 bg-amber-50/50'
                : idx === 1
                  ? 'border-slate-300 bg-slate-50/60'
                  : 'border-orange-300 bg-orange-50/40';
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-5 flex items-center justify-between gap-4 ${rankStyles}`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-extrabold shrink-0"
                    style={{ backgroundColor: av.bg, color: av.color }}
                  >
                    {av.badgeText}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                      {isFirst ? (
                        <Crown className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Medal className="w-4 h-4 text-slate-500" />
                      )}
                      <span>Juara {idx + 1}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 truncate">{item.studentName}</h3>
                    <p className="text-xs text-slate-500">
                      {item.className} · Level {item.level}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-extrabold text-orange-600 font-mono-num">{item.score}</p>
                  <p className="text-xs text-slate-500 font-mono-num">{item.accuracy}% tepat</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ranking Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Memuat peringkat siswa...</div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-rose-600">{error}</div>
        ) : entries.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Award className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">Belum ada skor pada filter ini.</p>
            <p className="text-xs text-slate-500">Jadilah siswa pertama yang mencatat skor di papan peringkat!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4">Peringkat</th>
                  <th className="py-3.5 px-4">Siswa</th>
                  <th className="py-3.5 px-4">Kelas</th>
                  <th className="py-3.5 px-4">Level</th>
                  <th className="py-3.5 px-4 text-right">Bintang</th>
                  <th className="py-3.5 px-4 text-right">Ketepatan</th>
                  <th className="py-3.5 px-4 text-right">Waktu</th>
                  <th className="py-3.5 px-4 text-right">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {entries.map((entry, idx) => {
                  const av = AVATAR_OPTIONS.find((a) => a.id === entry.avatarId) || AVATAR_OPTIONS[0];
                  const isHighlighted = highlightEntryId === entry.id;
                  return (
                    <tr
                      key={entry.id}
                      className={isHighlighted ? 'bg-orange-50/80 font-semibold' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3.5 px-4 font-mono-num font-bold text-slate-700">#{idx + 1}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-bold shrink-0"
                            style={{ backgroundColor: av.bg, color: av.color }}
                          >
                            {av.badgeText}
                          </span>
                          <span className="text-slate-900 font-semibold">{entry.studentName}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{entry.className}</td>
                      <td className="py-3.5 px-4 text-slate-700">
                        Lv {entry.level} · {entry.levelTitle}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="inline-flex items-center gap-0.5 justify-end">
                          {Array.from({ length: entry.stars }, (_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          ))}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-emerald-700">{entry.accuracy}%</td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-slate-600">{entry.timeSeconds} dtk</td>
                      <td className="py-3.5 px-4 text-right font-mono-num font-extrabold text-orange-600">
                        {entry.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
