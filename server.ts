import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

interface LeaderboardEntry {
  id: string;
  studentName: string;
  className: string;
  avatarId: string;
  level: number;
  levelTitle: string;
  score: number;
  accuracy: number;
  timeSeconds: number;
  stars: number;
  createdAt: string;
}

interface DeveloperProfile {
  name: string;
  role: string;
  school: string;
  greeting: string;
  story: string;
  favoriteSnack: string;
  secretMission: string;
  mathTip: string;
  hobby: string;
  cheersCount: number;
}

interface StoreData {
  leaderboard: LeaderboardEntry[];
  developer: DeveloperProfile;
}

const DEFAULT_STORE: StoreData = {
  leaderboard: [
    {
      id: 'seed-1',
      studentName: 'Alya Putri',
      className: 'Kelas 5A',
      avatarId: 'sari',
      level: 5,
      levelTitle: 'Mode Emak',
      score: 960,
      accuracy: 100,
      timeSeconds: 42,
      stars: 3,
      createdAt: '2026-11-25T08:15:00.000Z',
    },
    {
      id: 'seed-2',
      studentName: 'Bima Pratama',
      className: 'Kelas 4B',
      avatarId: 'budi',
      level: 4,
      levelTitle: 'Susah',
      score: 890,
      accuracy: 95,
      timeSeconds: 48,
      stars: 3,
      createdAt: '2026-11-25T09:10:00.000Z',
    },
    {
      id: 'seed-3',
      studentName: 'Citra Kirana',
      className: 'Kelas 5B',
      avatarId: 'siti',
      level: 3,
      levelTitle: 'Lumayan',
      score: 840,
      accuracy: 92,
      timeSeconds: 51,
      stars: 3,
      createdAt: '2026-11-25T10:05:00.000Z',
    },
    {
      id: 'seed-4',
      studentName: 'Dimas Nugroho',
      className: 'Kelas 4A',
      avatarId: 'raka',
      level: 2,
      levelTitle: 'Santai',
      score: 790,
      accuracy: 90,
      timeSeconds: 39,
      stars: 3,
      createdAt: '2026-11-26T07:30:00.000Z',
    },
    {
      id: 'seed-5',
      studentName: 'Nayla Azzahra',
      className: 'Kelas 3A',
      avatarId: 'sari',
      level: 1,
      levelTitle: 'Gampang',
      score: 740,
      accuracy: 100,
      timeSeconds: 34,
      stars: 3,
      createdAt: '2026-11-26T08:00:00.000Z',
    },
  ],
  developer: {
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
  },
};

function readStore(): StoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_PATH)) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), 'utf-8');
      return JSON.parse(JSON.stringify(DEFAULT_STORE));
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      leaderboard: Array.isArray(parsed.leaderboard) ? parsed.leaderboard : DEFAULT_STORE.leaderboard,
      developer: parsed.developer ? { ...DEFAULT_STORE.developer, ...parsed.developer } : DEFAULT_STORE.developer,
    };
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_STORE));
  }
}

function writeStore(data: StoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write store:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/leaderboard', (req, res) => {
    const store = readStore();
    const levelParam = req.query.level ? Number(req.query.level) : null;
    const classParam = typeof req.query.kelas === 'string' ? req.query.kelas.trim().toLowerCase() : '';

    let entries = [...store.leaderboard];
    if (levelParam && Number.isInteger(levelParam) && levelParam >= 1 && levelParam <= 5) {
      entries = entries.filter((e) => e.level === levelParam);
    }
    if (classParam && classParam !== 'semua') {
      entries = entries.filter((e) => e.className.toLowerCase().includes(classParam));
    }

    entries.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return a.timeSeconds - b.timeSeconds;
    });

    res.json({ entries });
  });

  app.post('/api/leaderboard', (req, res) => {
    const body = req.body ?? {};
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 32) : '';
    const className = typeof body.className === 'string' ? body.className.trim().slice(0, 20) : '';
    const avatarId = typeof body.avatarId === 'string' ? body.avatarId.trim().slice(0, 16) : 'budi';
    const level = Number(body.level);
    const levelTitle = typeof body.levelTitle === 'string' ? body.levelTitle.trim().slice(0, 24) : `Level ${level}`;
    const score = Math.max(0, Math.min(2000, Math.round(Number(body.score) || 0)));
    const accuracy = Math.max(0, Math.min(100, Math.round(Number(body.accuracy) || 0)));
    const timeSeconds = Math.max(1, Math.min(999, Math.round(Number(body.timeSeconds) || 30)));
    const stars = Math.max(1, Math.min(3, Math.round(Number(body.stars) || 1)));

    if (!studentName || !className || !Number.isInteger(level) || level < 1 || level > 5) {
      res.status(400).json({ error: 'Data nama, kelas, dan level wajib diisi dengan benar.' });
      return;
    }

    const store = readStore();
    const newEntry: LeaderboardEntry = {
      id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentName,
      className,
      avatarId,
      level,
      levelTitle,
      score,
      accuracy,
      timeSeconds,
      stars,
      createdAt: new Date().toISOString(),
    };

    store.leaderboard.push(newEntry);
    store.leaderboard.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return a.timeSeconds - b.timeSeconds;
    });
    store.leaderboard = store.leaderboard.slice(0, 100);
    writeStore(store);

    const rank = store.leaderboard.findIndex((e) => e.id === newEntry.id) + 1;
    res.status(201).json({ entry: newEntry, rank });
  });

  app.get('/api/developer', (_req, res) => {
    const store = readStore();
    res.json({ developer: store.developer });
  });

  app.post('/api/developer/cheer', (_req, res) => {
    const store = readStore();
    store.developer.cheersCount += 1;
    writeStore(store);
    res.json({ cheersCount: store.developer.cheersCount });
  });

  app.put('/api/developer', (req, res) => {
    const body = req.body ?? {};
    const store = readStore();
    const cleanText = (val: unknown, fallback: string, maxLen: number) =>
      typeof val === 'string' && val.trim().length > 0 ? val.trim().slice(0, maxLen) : fallback;

    store.developer = {
      ...store.developer,
      name: cleanText(body.name, store.developer.name, 60),
      role: cleanText(body.role, store.developer.role, 80),
      school: cleanText(body.school, store.developer.school, 60),
      greeting: cleanText(body.greeting, store.developer.greeting, 80),
      story: cleanText(body.story, store.developer.story, 500),
      favoriteSnack: cleanText(body.favoriteSnack, store.developer.favoriteSnack, 120),
      secretMission: cleanText(body.secretMission, store.developer.secretMission, 160),
      mathTip: cleanText(body.mathTip, store.developer.mathTip, 200),
      hobby: cleanText(body.hobby, store.developer.hobby, 160),
    };
    writeStore(store);
    res.json({ developer: store.developer });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Warung Pecahan server listening on http://localhost:${port}`);
  });
}

startServer();
