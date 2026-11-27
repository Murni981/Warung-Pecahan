import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Play, RotateCcw } from 'lucide-react';
import { FractionKind, VisualShape } from '../types';
import { FractionVisual, StackedFraction } from './FractionVisual';
import { soundFX } from '../utils/sound';

interface FractionLabViewProps {
  onPlayNow: () => void;
}

const TOPIC_TABS: { id: FractionKind; label: string; summary: string; exampleTip: string }[] = [
  {
    id: 'biasa',
    label: 'Pecahan Biasa',
    summary: 'Pecahan yang terdiri dari pembilang (atas) dan penyebut (bawah), seperti 1/2 atau 3/4.',
    exampleTip: 'Coba atur Pembilang = 3 dan Penyebut = 4 untuk melihat 3/4 martabak!',
  },
  {
    id: 'senilai',
    label: 'Pecahan Senilai',
    summary: 'Pecahan yang angkanya berbeda tetapi besar bagiannya sama persis! Contohnya 2/4 sama dengan 1/2.',
    exampleTip: 'Atur Pembilang = 2 dan Penyebut = 4, lalu bandingkan dengan gambar 1/2 di sebelah kanan!',
  },
  {
    id: 'campuran',
    label: 'Pecahan Campuran',
    summary: 'Gabungan antara bilangan bulat (utuh) dan pecahan biasa, seperti 1 1/2 atau 2 1/4.',
    exampleTip: 'Tambahkan Bilangan Utuh menjadi 1 atau 2 untuk melihat kue utuh + potongannya!',
  },
  {
    id: 'desimal',
    label: 'Desimal',
    summary: 'Bentuk pecahan berkoma yang sering kita lihat di timbangan warung, seperti 0,5 kg atau 0,25 kg.',
    exampleTip: 'Lihat nilai desimal berubah otomatis saat kamu menggeser potongan kue!',
  },
  {
    id: 'persen',
    label: 'Persen (%)',
    summary: 'Persen artinya per seratus (/100). Sering dipakai untuk diskon warung, misalnya 50% sama dengan 1/2!',
    exampleTip: 'Coba buat 1/4 (25%) atau 3/4 (75%) dan perhatikan kotak persennya!',
  },
];

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export const FractionLabView: React.FC<FractionLabViewProps> = ({ onPlayNow }) => {
  const [topic, setTopic] = useState<FractionKind>('biasa');
  const [shape, setShape] = useState<VisualShape>('pie');
  const [whole, setWhole] = useState<number>(0);
  const [numerator, setNumerator] = useState<number>(1);
  const [denominator, setDenominator] = useState<number>(2);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  const activeTopic = TOPIC_TABS.find((t) => t.id === topic) || TOPIC_TABS[0];

  const handleSelectTopic = (nextTopic: FractionKind) => {
    soundFX.playClick();
    setTopic(nextTopic);
    setQuizFeedback(null);
    if (nextTopic === 'biasa') {
      setWhole(0);
      setNumerator(1);
      setDenominator(2);
    } else if (nextTopic === 'senilai') {
      setWhole(0);
      setNumerator(2);
      setDenominator(4);
    } else if (nextTopic === 'campuran') {
      setWhole(1);
      setNumerator(1);
      setDenominator(2);
    } else if (nextTopic === 'desimal') {
      setWhole(0);
      setNumerator(1);
      setDenominator(4);
    } else if (nextTopic === 'persen') {
      setWhole(0);
      setNumerator(3);
      setDenominator(4);
    }
  };

  const handleDenominatorChange = (nextDenom: number) => {
    soundFX.playStep();
    const clampedDenom = Math.max(2, Math.min(8, nextDenom));
    setDenominator(clampedDenom);
    if (numerator > clampedDenom) {
      setNumerator(clampedDenom);
    }
  };

  const decimalValue = whole + numerator / denominator;
  const percentValue = Math.round(decimalValue * 100);
  const divisor = gcd(numerator, denominator);
  const simpNum = numerator / divisor;
  const simpDen = denominator / divisor;
  const improperNum = whole * denominator + numerator;

  const formattedDecimal = decimalValue.toFixed(2).replace('.', ',').replace(/,00$/, '').replace(/(,[1-9])0$/, '$1');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-sky-700">Materi Interaktif Matematika SD</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Lab Pecahan: Lihat & Potong Sendiri!
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Pilih jenis pecahan di bawah ini lalu ubah angka pembilang dan penyebutnya untuk melihat bagaimana
            pecahan, desimal, dan persen saling berhubungan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick();
            onPlayNow();
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Langsung Coba Game</span>
        </button>
      </div>

      {/* Topic segmented tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-xl w-fit">
        {TOPIC_TABS.map((t) => {
          const active = topic === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelectTopic(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Two-zone Educational Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Visual Stage */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{activeTopic.label}</h2>
              <p className="text-sm text-slate-600 mt-0.5">{activeTopic.summary}</p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
              {(['pie', 'bar', 'cup'] as VisualShape[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setShape(s);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    shape === s ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s === 'pie' ? 'Martabak' : s === 'bar' ? 'Cokelat' : 'Gelas Ukur'}
                </button>
              ))}
            </div>
          </div>

          <div className="py-6 px-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col items-center justify-center min-h-[240px] gap-5">
            <FractionVisual
              whole={whole}
              numerator={numerator}
              denominator={denominator}
              shape={shape}
              color="#EA580C"
              size={148}
            />

            {topic === 'senilai' && divisor > 1 && (
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4 border-t border-slate-200 w-full">
                <div className="text-xs font-semibold text-slate-600">Sama besarnya dengan:</div>
                <div className="flex items-center gap-3">
                  <FractionVisual
                    whole={whole}
                    numerator={simpNum}
                    denominator={simpDen}
                    shape={shape}
                    color="#0284C7"
                    size={76}
                  />
                  <StackedFraction whole={whole} numerator={simpNum} denominator={simpDen} className="text-lg text-sky-700" />
                </div>
              </div>
            )}
          </div>

          {/* Live multi-representation conversion strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-200 p-3 bg-white">
              <p className="text-xs text-slate-500">Bentuk Pecahan</p>
              <div className="mt-1 text-xl font-bold text-slate-900">
                <StackedFraction whole={whole} numerator={numerator} denominator={denominator} />
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 bg-white">
              <p className="text-xs text-slate-500">Pecahan Senilai / Biasa</p>
              <p className="mt-1 text-xl font-bold text-sky-700 font-mono-num">
                {whole > 0 ? `${improperNum}/${denominator}` : `${simpNum}/${simpDen}`}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 bg-white">
              <p className="text-xs text-slate-500">Bentuk Desimal</p>
              <p className="mt-1 text-xl font-bold text-emerald-700 font-mono-num">{formattedDecimal}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3 bg-white">
              <p className="text-xs text-slate-500">Bentuk Persen</p>
              <p className="mt-1 text-xl font-bold text-orange-600 font-mono-num">{percentValue}%</p>
            </div>
          </div>
        </div>

        {/* Right: Controls & Quick Practice */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Atur Angka Pecahan</h2>
              <button
                type="button"
                onClick={() => handleSelectTopic(topic)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Whole slider */}
            <div>
              <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                <span className="text-slate-700">Bilangan Utuh (Untuk Campuran)</span>
                <span className="font-mono-num text-slate-900">{whole} utuh</span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={whole}
                onChange={(e) => {
                  soundFX.playStep();
                  setWhole(Number(e.target.value));
                }}
                aria-label="Bilangan Utuh"
                className="w-full accent-orange-600 cursor-pointer"
              />
            </div>

            {/* Numerator slider */}
            <div>
              <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                <span className="text-slate-700">Pembilang (Bagian yang Diambil)</span>
                <span className="font-mono-num text-orange-600">{numerator} potong</span>
              </div>
              <input
                type="range"
                min={1}
                max={denominator}
                step={1}
                value={numerator}
                onChange={(e) => {
                  soundFX.playStep();
                  setNumerator(Number(e.target.value));
                }}
                aria-label="Pembilang"
                className="w-full accent-orange-600 cursor-pointer"
              />
            </div>

            {/* Denominator slider */}
            <div>
              <div className="flex items-center justify-between text-sm font-semibold mb-1.5">
                <span className="text-slate-700">Penyebut (Total Semua Potongan)</span>
                <span className="font-mono-num text-sky-700">{denominator} bagian</span>
              </div>
              <input
                type="range"
                min={2}
                max={8}
                step={1}
                value={denominator}
                onChange={(e) => handleDenominatorChange(Number(e.target.value))}
                aria-label="Penyebut"
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed">
              <strong className="font-semibold">Tips Belajar:</strong> {activeTopic.exampleTip}
            </div>
          </div>

          {/* Quick Interactive Challenge inside Lab */}
          <div className="pt-5 border-t border-slate-100 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <HelpCircle className="w-4 h-4 text-orange-600" />
              <span>Coba Tantangan Mini!</span>
            </div>
            <p className="text-xs text-slate-600">
              Atur penggeser di atas agar nilainya tepat sama dengan <strong className="text-slate-900">50%</strong> atau{' '}
              <strong className="text-slate-900">0,5</strong> (tanpa bilangan utuh), lalu tekan tombol cek!
            </p>
            <button
              type="button"
              onClick={() => {
                if (whole === 0 && Math.abs(decimalValue - 0.5) < 0.001) {
                  soundFX.playCorrect();
                  setQuizFeedback(
                    `Hebat! ${numerator}/${denominator} memang bernilai 0,5 dan 50% (setengah bagian)!`
                  );
                } else {
                  soundFX.playWrong();
                  setQuizFeedback(
                    `Belum pas, saat ini nilainya ${formattedDecimal} (${percentValue}%). Coba buat Pembilang tepat separuh dari Penyebut!`
                  );
                }
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Cek Jawaban Setengah (50%)
            </button>

            {quizFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-medium flex items-start gap-2 ${
                  quizFeedback.startsWith('Hebat!')
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{quizFeedback}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
