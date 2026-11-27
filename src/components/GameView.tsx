import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  Eye,
  Heart,
  RotateCcw,
  ShoppingBag,
  Star,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { AVATAR_OPTIONS, GAME_LEVELS, buildShuffledShelf } from '../data/fractions';
import { GameLevelConfig, ShelfOption, StudentProfile } from '../types';
import { FractionVisual, StackedFraction } from './FractionVisual';
import { soundFX } from '../utils/sound';

interface GameViewProps {
  profile: StudentProfile;
  levelNumber: number;
  onSelectLevel: (level: number) => void;
  onExitHome: () => void;
  onOpenLeaderboard: (highlightEntryId?: string) => void;
}

type Stage = 'PESAN_EMAK' | 'JALAN_KE_WARUNG' | 'BELANJA_WARUNG' | 'KASIR_WARUNG' | 'SELESAI';

interface RoadEntity {
  id: number;
  lane: 0 | 1 | 2;
  x: number; // 0..1 normalized horizontal position (1 = right edge)
  kind: 'dog' | 'friend' | 'puddle' | 'star' | 'sandal';
  hit?: boolean;
}

export const GameView: React.FC<GameViewProps> = ({
  profile,
  levelNumber,
  onSelectLevel,
  onExitHome,
  onOpenLeaderboard,
}) => {
  const levelConfig: GameLevelConfig = useMemo(
    () => GAME_LEVELS.find((l) => l.level === levelNumber) || GAME_LEVELS[0],
    [levelNumber]
  );

  const [stage, setStage] = useState<Stage>('PESAN_EMAK');
  const [muted, setMuted] = useState<boolean>(soundFX.muted);

  // Scoring & stats
  const [score, setScore] = useState<number>(0);
  const [hearts, setHearts] = useState<number>(3);
  const [correctPicks, setCorrectPicks] = useState<number>(0);
  const [totalAttempts, setTotalAttempts] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const startTimeRef = useRef<number>(Date.now());

  // Stage 2: Road runner state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerLaneRef = useRef<0 | 1 | 2>(1);
  const [playerLaneUi, setPlayerLaneUi] = useState<0 | 1 | 2>(1);
  const progressRef = useRef<number>(0);
  const [progressUi, setProgressUi] = useState<number>(0);
  const stunUntilRef = useRef<number>(0);
  const boostUntilRef = useRef<number>(0);
  const [roadBanner, setRoadBanner] = useState<string>('Hindari anjing & teman ngobrol, ambil bintang!');
  const [peekNoteOpen, setPeekNoteOpen] = useState<boolean>(false);

  // Stage 3: Shelf & Cashier
  const [shelfOptions, setShelfOptions] = useState<ShelfOption[]>(() => buildShuffledShelf(levelConfig));
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [shelfFeedback, setShelfFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [cashierIdx, setCashierIdx] = useState<number>(0);
  const [cashierFeedback, setCashierFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [cashierAnswered, setCashierAnswered] = useState<boolean>(false);

  // Stage 4: Result & Leaderboard submit
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [savedRank, setSavedRank] = useState<number | null>(null);
  const [savedEntryId, setSavedEntryId] = useState<string | undefined>(undefined);
  const submittedRef = useRef<boolean>(false);

  const avatar = AVATAR_OPTIONS.find((a) => a.id === profile.avatarId) || AVATAR_OPTIONS[0];

  const resetGameForLevel = (lvlNum: number) => {
    const nextCfg = GAME_LEVELS.find((l) => l.level === lvlNum) || GAME_LEVELS[0];
    setStage('PESAN_EMAK');
    setScore(0);
    setHearts(3);
    setCorrectPicks(0);
    setTotalAttempts(0);
    setElapsedSeconds(0);
    startTimeRef.current = Date.now();
    playerLaneRef.current = 1;
    setPlayerLaneUi(1);
    progressRef.current = 0;
    setProgressUi(0);
    stunUntilRef.current = 0;
    boostUntilRef.current = 0;
    setRoadBanner('Hindari anjing & teman ngobrol, ambil bintang!');
    setPeekNoteOpen(false);
    setShelfOptions(buildShuffledShelf(nextCfg));
    setPickedIds([]);
    setShelfFeedback(null);
    setCashierIdx(0);
    setCashierFeedback(null);
    setCashierAnswered(false);
    setSavedRank(null);
    setSavedEntryId(undefined);
    submittedRef.current = false;
  };

  useEffect(() => {
    resetGameForLevel(levelNumber);
  }, [levelNumber]);

  const toggleMute = () => {
    soundFX.muted = !muted;
    setMuted(soundFX.muted);
    if (!soundFX.muted) soundFX.playClick();
  };

  const moveLane = (delta: -1 | 1) => {
    const next = Math.max(0, Math.min(2, playerLaneRef.current + delta)) as 0 | 1 | 2;
    if (next !== playerLaneRef.current) {
      playerLaneRef.current = next;
      setPlayerLaneUi(next);
      soundFX.playStep();
    }
  };

  // Keyboard controls for road stage
  useEffect(() => {
    if (stage !== 'JALAN_KE_WARUNG') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        moveLane(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage]);

  // Road Canvas Loop
  useEffect(() => {
    if (stage !== 'JALAN_KE_WARUNG') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let spawnTimer = 0.6;
    let entityId = 1;
    const entities: RoadEntity[] = [];
    let scrollOffset = 0;
    let finishedRoad = false;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isStunned = now < stunUntilRef.current;
      const isBoosted = now < boostUntilRef.current;
      const speedMult = isStunned ? 0 : isBoosted ? 1.55 : 1;

      // Advance progress toward Warung Bu RT
      const progressPerSec = 100 / levelConfig.roadDurationSeconds;
      progressRef.current = Math.min(100, progressRef.current + progressPerSec * speedMult * dt);
      setProgressUi(Math.round(progressRef.current));

      // Scroll background & spawn obstacles/stars
      scrollOffset = (scrollOffset + 240 * levelConfig.obstacleSpeed * speedMult * dt) % 120;
      spawnTimer -= dt;
      if (spawnTimer <= 0 && progressRef.current < 90) {
        const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
        const roll = Math.random();
        let kind: RoadEntity['kind'] = 'dog';
        if (roll < 0.34) kind = 'dog';
        else if (roll < 0.62) kind = 'friend';
        else if (roll < 0.76) kind = 'puddle';
        else if (roll < 0.92) kind = 'star';
        else kind = 'sandal';

        entities.push({ id: entityId++, lane, x: 1.06, kind });
        spawnTimer = Math.max(0.55, 1.15 / levelConfig.obstacleSpeed) + Math.random() * 0.35;
      }

      // Move entities & check collision
      const playerX = 0.16;
      for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities[i];
        ent.x -= (0.48 * levelConfig.obstacleSpeed + (isBoosted ? 0.15 : 0)) * dt;

        if (!ent.hit && Math.abs(ent.x - playerX) < 0.055 && ent.lane === playerLaneRef.current) {
          ent.hit = true;
          if (ent.kind === 'star') {
            soundFX.playCoin();
            setScore((s) => s + 35);
            setRoadBanner('Dapat Bintang Pecahan! +35 Poin!');
          } else if (ent.kind === 'sandal') {
            soundFX.playCoin();
            boostUntilRef.current = now + 2600;
            setScore((s) => s + 20);
            setRoadBanner('Sandal Kilat! Larimu makin kencang!');
          } else if (ent.kind === 'dog') {
            soundFX.playBark();
            progressRef.current = Math.max(0, progressRef.current - 12);
            setHearts((h) => Math.max(1, h - 1));
            setScore((s) => Math.max(0, s - 15));
            setRoadBanner('Guk! Guk! Kaget dikejar anjing, mundur sedikit!');
          } else if (ent.kind === 'friend') {
            soundFX.playChat();
            stunUntilRef.current = now + 1500;
            setRoadBanner('Diajak teman main kelereng sebentar (1,5 detik)...');
          } else if (ent.kind === 'puddle') {
            soundFX.playWrong();
            stunUntilRef.current = now + 900;
            setRoadBanner('Ups, menginjak genangan air! Pelan-pelan ya!');
          }
        }

        if (ent.x < -0.1 || ent.hit) {
          entities.splice(i, 1);
        }
      }

      // Draw scene
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Sky / Grass top strip
      ctx.fillStyle = '#DCFCE7';
      ctx.fillRect(0, 0, width, 44);

      // Neighborhood rooftops strip
      for (let rx = -scrollOffset; rx < width + 120; rx += 120) {
        ctx.fillStyle = '#FED7AA';
        ctx.fillRect(rx + 14, 12, 52, 32);
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.moveTo(rx + 8, 14);
        ctx.lineTo(rx + 40, 2);
        ctx.lineTo(rx + 72, 14);
        ctx.closePath();
        ctx.fill();

        // Tree
        ctx.fillStyle = '#16A34A';
        ctx.beginPath();
        ctx.arc(rx + 96, 20, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#92400E';
        ctx.fillRect(rx + 94, 30, 4, 14);
      }

      // 3-Lane Road
      const roadTop = 44;
      const roadHeight = height - roadTop;
      const laneH = roadHeight / 3;
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, roadTop, width, roadHeight);

      // Lane dashed lines
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3;
      ctx.setLineDash([18, 18]);
      ctx.lineDashOffset = scrollOffset * 1.5;
      for (let l = 1; l <= 2; l++) {
        ctx.beginPath();
        ctx.moveTo(0, roadTop + laneH * l);
        ctx.lineTo(width, roadTop + laneH * l);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Draw Warung finish banner when progress > 85
      if (progressRef.current > 85) {
        const wx = width - ((progressRef.current - 85) / 15) * 90;
        ctx.fillStyle = '#FFF7ED';
        ctx.fillRect(wx, roadTop, 90, roadHeight);
        ctx.fillStyle = '#EA580C';
        ctx.fillRect(wx, roadTop, 10, roadHeight);
        ctx.fillStyle = '#9A3412';
        ctx.font = 'bold 14px Outfit, sans-serif';
        ctx.fillText('WARUNG', wx + 18, roadTop + roadHeight / 2);
      }

      // Draw entities
      entities.forEach((ent) => {
        const ex = ent.x * width;
        const ey = roadTop + ent.lane * laneH + laneH / 2;

        ctx.save();
        ctx.translate(ex, ey);

        if (ent.kind === 'dog') {
          ctx.fillStyle = '#FEF2F2';
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#DC2626';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.font = '22px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🐕', 0, 1);
        } else if (ent.kind === 'friend') {
          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#D97706';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.font = '22px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('👦', 0, 1);
        } else if (ent.kind === 'puddle') {
          ctx.fillStyle = '#BAE6FD';
          ctx.beginPath();
          ctx.ellipse(0, 4, 22, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0284C7';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (ent.kind === 'star') {
          ctx.fillStyle = '#FEF9C3';
          ctx.beginPath();
          ctx.arc(0, 0, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#CA8A04';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⭐', 0, 1);
        } else if (ent.kind === 'sandal') {
          ctx.fillStyle = '#D1FAE5';
          ctx.beginPath();
          ctx.arc(0, 0, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.font = '20px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚡', 0, 1);
        }
        ctx.restore();
      });

      // Draw Player
      const px = playerX * width;
      const py = roadTop + playerLaneRef.current * laneH + laneH / 2;
      ctx.save();
      ctx.translate(px, py);

      if (isBoosted) {
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 27, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = isStunned ? '#FDE68A' : avatar.bg;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = avatar.color;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = avatar.color;
      ctx.font = 'bold 18px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(avatar.badgeText, 0, 1);

      if (isStunned) {
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
        ctx.fillText('Ngobrol...', 0, -29);
      }
      ctx.restore();

      if (progressRef.current >= 100 && !finishedRoad) {
        finishedRoad = true;
        soundFX.playCorrect();
        setScore((s) => s + 100);
        setTimeout(() => {
          setStage('BELANJA_WARUNG');
        }, 350);
        return;
      }

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [stage, levelConfig, avatar]);

  // Handle Picking Item at Warung
  const handlePickItem = (opt: ShelfOption) => {
    if (pickedIds.includes(opt.id)) return;
    setTotalAttempts((t) => t + 1);

    if (opt.isCorrect) {
      soundFX.playCorrect();
      const nextPicked = [...pickedIds, opt.id];
      setPickedIds(nextPicked);
      setCorrectPicks((c) => c + 1);
      setScore((s) => s + 150);
      setShelfFeedback({ ok: true, text: opt.feedbackText });

      if (nextPicked.length === levelConfig.targets.length) {
        setTimeout(() => {
          setStage('KASIR_WARUNG');
        }, 900);
      }
    } else {
      soundFX.playWrong();
      setScore((s) => Math.max(0, s - 30));
      setShelfFeedback({ ok: false, text: opt.feedbackText });
    }
  };

  // Handle Cashier Answer
  const currentCashierQ = levelConfig.cashierQuestions[cashierIdx];

  const handleAnswerCashier = (isCorrect: boolean) => {
    if (cashierAnswered || !currentCashierQ) return;
    setCashierAnswered(true);
    setTotalAttempts((t) => t + 1);

    if (isCorrect) {
      soundFX.playCorrect();
      setCorrectPicks((c) => c + 1);
      setScore((s) => s + 200);
      setCashierFeedback({ ok: true, text: currentCashierQ.explanation });
    } else {
      soundFX.playWrong();
      setScore((s) => Math.max(0, s - 25));
      setCashierFeedback({ ok: false, text: `Belum tepat! ${currentCashierQ.explanation}` });
    }
  };

  const handleNextCashierOrFinish = () => {
    soundFX.playClick();
    if (cashierIdx + 1 < levelConfig.cashierQuestions.length) {
      setCashierIdx((idx) => idx + 1);
      setCashierAnswered(false);
      setCashierFeedback(null);
    } else {
      const totalSecs = Math.max(5, Math.round((Date.now() - startTimeRef.current) / 1000));
      setElapsedSeconds(totalSecs);
      soundFX.playVictory();
      setStage('SELESAI');
    }
  };

  // Auto-submit score on Victory
  useEffect(() => {
    if (stage !== 'SELESAI' || submittedRef.current) return;
    submittedRef.current = true;

    const accuracy = totalAttempts > 0 ? Math.round((correctPicks / totalAttempts) * 100) : 100;
    const stars = accuracy >= 85 && hearts >= 2 ? 3 : accuracy >= 60 ? 2 : 1;
    const finalScore = score + hearts * 40;
    setScore(finalScore);

    const submitScore = async () => {
      setSubmitting(true);
      try {
        const res = await fetch('/api/leaderboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: profile.name.trim() || 'Siswa Hebat',
            className: profile.className,
            avatarId: profile.avatarId,
            level: levelConfig.level,
            levelTitle: levelConfig.title,
            score: finalScore,
            accuracy,
            timeSeconds: elapsedSeconds,
            stars,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setSavedRank(data.rank);
          setSavedEntryId(data.entry?.id);
        }
      } catch {
        // Silently tolerate offline/network hiccup without breaking victory screen
      } finally {
        setSubmitting(false);
      }
    };

    submitScore();
  }, [stage]);

  const accuracyPct = totalAttempts > 0 ? Math.round((correctPicks / totalAttempts) * 100) : 100;
  const earnedStars = accuracyPct >= 85 && hearts >= 2 ? 3 : accuracyPct >= 60 ? 2 : 1;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Unobtrusive Game HUD */}
      <div className="bg-white rounded-2xl border border-slate-200 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
            style={{ backgroundColor: avatar.bg, color: avatar.color }}
          >
            {avatar.badgeText}
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">
              {profile.name || 'Siswa Hebat'} · {profile.className}
            </div>
            <div className="text-xs text-slate-500">
              Level {levelConfig.level}: {levelConfig.title} ({levelConfig.subtitle})
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="flex items-center gap-1" aria-label={`Nyawa tersisa ${hearts}`}>
            {[1, 2, 3].map((h) => (
              <Heart
                key={h}
                className={`w-4 h-4 ${h <= hearts ? 'text-rose-500 fill-rose-500' : 'text-slate-200 fill-slate-200'}`}
              />
            ))}
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-500 block leading-none">Skor</span>
            <span className="text-lg font-extrabold text-orange-600 font-mono-num">{score}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onExitHome();
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              Keluar
            </button>
          </div>
        </div>
      </div>

      {/* STAGE 1: PESAN EMAK */}
      {stage === 'PESAN_EMAK' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex flex-col items-center text-center space-y-3">
            <div className="w-52 h-52 rounded-2xl overflow-hidden border border-slate-200 bg-orange-50">
              <img
                src="/src/assets/images/char_emak_friendly_1795765394690.jpg"
                alt="Emak memberikan daftar belanja pecahan"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Pesan Emak di Rumah</h2>
              <p className="text-xs text-slate-600 mt-1">
                Hafalkan daftar belanja pecahan di samping sebelum berjalan ke Warung Bu RT!
              </p>
            </div>
          </div>

          <div className="md:col-span-7 space-y-5">
            <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  Catatan Belanja ({levelConfig.targets.length} Barang)
                </h3>
                <span className="text-xs font-semibold text-amber-800">{levelConfig.topicLabel}</span>
              </div>

              <div className="space-y-3">
                {levelConfig.targets.map((t, idx) => (
                  <div
                    key={t.id}
                    className="bg-white rounded-xl border border-amber-200/80 px-4 py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{t.itemName}</p>
                        <p className="text-xs text-slate-500">
                          {t.orderFraction.kind === 'senilai'
                            ? 'Cari pecahan yang senilai di warung!'
                            : t.orderFraction.kind === 'desimal'
                              ? 'Ubah desimal ke bentuk pecahan di rak!'
                              : t.orderFraction.kind === 'persen'
                                ? 'Ubah persen ke bentuk pecahan di rak!'
                                : 'Pilih potongan yang sesuai!'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {levelConfig.level <= 2 && (
                        <FractionVisual
                          whole={t.orderFraction.whole}
                          numerator={t.orderFraction.numerator}
                          denominator={t.orderFraction.denominator}
                          shape={t.shape}
                          color={t.accentColor}
                          size={44}
                        />
                      )}
                      <span className="text-lg font-extrabold text-orange-700 font-mono-num">
                        {t.orderFraction.displayLabel}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                startTimeRef.current = Date.now();
                setStage('JALAN_KE_WARUNG');
              }}
              className="w-full py-3.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Sudah Hafal! Berangkat ke Warung</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: JALAN KE WARUNG (MINI GAME) */}
      {stage === 'JALAN_KE_WARUNG' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Perjalanan Menuju Warung Bu RT</h2>
              <p className="text-xs text-slate-600">{roadBanner}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setPeekNoteOpen((o) => !o);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-sky-600" />
              <span>{peekNoteOpen ? 'Tutup Catatan' : 'Intip Catatan Emak'}</span>
            </button>
          </div>

          {peekNoteOpen && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-wrap items-center gap-4 text-xs">
              <span className="font-bold text-amber-900">Catatan Emak:</span>
              {levelConfig.targets.map((t) => (
                <span key={t.id} className="font-semibold text-slate-800">
                  {t.orderFraction.displayLabel} {t.itemName}
                </span>
              ))}
            </div>
          )}

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Rumah Emak</span>
              <span className="font-mono-num text-orange-600">{progressUi}% sampai Warung</span>
              <span>Warung Bu RT</span>
            </div>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
              <div
                className="h-full bg-orange-500 transition-all duration-100"
                style={{ width: `${progressUi}%` }}
              />
            </div>
          </div>

          {/* Interactive Street Canvas */}
          <div className="rounded-xl overflow-hidden border border-slate-300 bg-slate-800">
            <canvas
              ref={canvasRef}
              width={860}
              height={260}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const relY = (e.clientY - rect.top) / rect.height;
                const nextLane = relY < 0.4 ? 0 : relY < 0.7 ? 1 : 2;
                playerLaneRef.current = nextLane as 0 | 1 | 2;
                setPlayerLaneUi(nextLane as 0 | 1 | 2);
                soundFX.playStep();
              }}
              className="w-full h-auto block cursor-pointer"
            />
          </div>

          {/* Lane Controls for Touch & Desktop */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="text-xs text-slate-500">
              Kontrol: Tombol Panah Atas/Bawah, W/S, klik jalur jalan, atau tombol di samping.
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => moveLane(-1)}
                disabled={playerLaneUi === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
                <span>Pindah Atas</span>
              </button>
              <button
                type="button"
                onClick={() => moveLane(1)}
                disabled={playerLaneUi === 2}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
                <span>Pindah Bawah</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3A: BELANJA DI WARUNG */}
      {stage === 'BELANJA_WARUNG' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Rak Warung Bu RT</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Pilih {levelConfig.targets.length} barang yang ukurannya cocok dengan catatan Emak! ({pickedIds.length}/
                {levelConfig.targets.length} terkumpul)
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setPeekNoteOpen((o) => !o);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-sky-600" />
              <span>{peekNoteOpen ? 'Sembunyikan Catatan' : 'Lihat Catatan Emak'}</span>
            </button>
          </div>

          {peekNoteOpen && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-wrap items-center gap-4 text-sm">
              <span className="font-bold text-amber-900">Pesanan Emak:</span>
              {levelConfig.targets.map((t) => (
                <span key={t.id} className="font-semibold text-slate-800">
                  {t.orderFraction.displayLabel} {t.itemName}
                </span>
              ))}
            </div>
          )}

          {shelfFeedback && (
            <div
              className={`rounded-xl p-4 flex items-start gap-3 text-sm font-medium border ${
                shelfFeedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {shelfFeedback.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <span>{shelfFeedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shelfOptions.map((opt) => {
              const isPicked = pickedIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={isPicked}
                  onClick={() => handlePickItem(opt)}
                  className={`rounded-2xl border p-5 flex flex-col items-center justify-between gap-4 text-center transition-all cursor-pointer ${
                    isPicked
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                      : 'bg-white border-slate-200 hover:border-orange-400 hover:shadow-xs'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500">{opt.itemName}</span>
                    {isPicked ? (
                      <span className="text-emerald-700 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Masuk Keranjang
                      </span>
                    ) : (
                      <span className="text-orange-600 inline-flex items-center gap-1">
                        <ShoppingBag className="w-3.5 h-3.5" /> Pilih
                      </span>
                    )}
                  </div>

                  <div className="py-2">
                    <FractionVisual
                      whole={opt.shelfFraction.whole}
                      numerator={opt.shelfFraction.numerator}
                      denominator={opt.shelfFraction.denominator}
                      shape={opt.shape}
                      color={opt.accentColor}
                      size={92}
                    />
                  </div>

                  <div className="text-xl font-extrabold text-slate-900">
                    <StackedFraction
                      whole={opt.shelfFraction.whole}
                      numerator={opt.shelfFraction.numerator}
                      denominator={opt.shelfFraction.denominator}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STAGE 3B: KASIR WARUNG */}
      {stage === 'KASIR_WARUNG' && currentCashierQ && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-sky-700">
                Meja Kasir Bu RT · Soal {cashierIdx + 1} dari {levelConfig.cashierQuestions.length}
              </p>
              <h2 className="text-xl font-bold text-slate-900 mt-1">{currentCashierQ.prompt}</h2>
            </div>
          </div>

          {/* Visual Fraction Equation */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-6 flex flex-wrap items-center justify-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <FractionVisual
                whole={currentCashierQ.visualA.whole}
                numerator={currentCashierQ.visualA.numerator}
                denominator={currentCashierQ.visualA.denominator}
                shape={currentCashierQ.visualA.shape}
                color={currentCashierQ.visualA.color}
                size={96}
              />
              <span className="text-sm font-bold text-slate-800 font-mono-num">{currentCashierQ.visualA.label}</span>
            </div>

            <span className="text-3xl font-extrabold text-slate-700">{currentCashierQ.operator}</span>

            {currentCashierQ.visualB ? (
              <div className="flex flex-col items-center gap-2">
                <FractionVisual
                  whole={currentCashierQ.visualB.whole}
                  numerator={currentCashierQ.visualB.numerator}
                  denominator={currentCashierQ.visualB.denominator}
                  shape={currentCashierQ.visualB.shape}
                  color={currentCashierQ.visualB.color}
                  size={96}
                />
                <span className="text-sm font-bold text-slate-800 font-mono-num">
                  {currentCashierQ.visualB.label}
                </span>
              </div>
            ) : (
              <div className="w-24 h-24 rounded-xl border-2 border-dashed border-sky-400 bg-white flex items-center justify-center text-2xl font-extrabold text-sky-600">
                ?
              </div>
            )}
          </div>

          {/* Answer choices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentCashierQ.options.map((ans) => (
              <button
                key={ans.id}
                type="button"
                disabled={cashierAnswered}
                onClick={() => handleAnswerCashier(ans.isCorrect)}
                className={`py-4 px-5 rounded-xl border text-base font-bold font-mono-num transition-colors cursor-pointer ${
                  cashierAnswered && ans.isCorrect
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : 'bg-white border-slate-200 hover:border-orange-500 hover:bg-orange-50 text-slate-900'
                }`}
              >
                {ans.label}
              </button>
            ))}
          </div>

          {cashierFeedback && (
            <div className="space-y-4">
              <div
                className={`rounded-xl p-4 flex items-start gap-3 text-sm font-medium border ${
                  cashierFeedback.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{cashierFeedback.text}</span>
              </div>
              <button
                type="button"
                onClick={handleNextCashierOrFinish}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {cashierIdx + 1 < levelConfig.cashierQuestions.length
                    ? 'Lanjut Soal Berikutnya'
                    : 'Lihat Hasil & Peringkat'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* STAGE 4: SELESAI / VICTORY */}
      {stage === 'SELESAI' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 text-center space-y-6">
          <div className="w-28 h-28 mx-auto rounded-2xl overflow-hidden border border-slate-200 bg-orange-50">
            <img
              src="/src/assets/images/char_kid_player_1795765395211.jpg"
              alt="Siswa membawa keranjang belanjaan pecahan dari warung"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-10 h-10 ${
                  s <= earnedStars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Hore! Belanja Emak Selesai, {profile.name || 'Juara'}!
            </h2>
            <p className="text-sm text-slate-600">
              Kamu berhasil menaklukkan Level {levelConfig.level} ({levelConfig.title} · {levelConfig.subtitle}).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <p className="text-xs text-slate-500">Total Skor</p>
              <p className="text-2xl font-extrabold text-orange-600 font-mono-num mt-1">{score}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <p className="text-xs text-slate-500">Ketepatan Pecahan</p>
              <p className="text-2xl font-extrabold text-emerald-700 font-mono-num mt-1">{accuracyPct}%</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <p className="text-xs text-slate-500">Peringkat Kelas</p>
              <p className="text-2xl font-extrabold text-sky-700 font-mono-num mt-1">
                {submitting ? 'Menyimpan...' : savedRank ? `#${savedRank}` : 'Tersimpan'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                resetGameForLevel(levelNumber);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Lagi</span>
            </button>

            {levelNumber < GAME_LEVELS.length && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onSelectLevel(levelNumber + 1);
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold cursor-pointer"
              >
                <span>Lanjut Level {levelNumber + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                onOpenLeaderboard(savedEntryId);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Lihat Papan Peringkat</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
