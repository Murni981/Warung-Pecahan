import { useEffect, useState } from 'react';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { FractionLabView } from './components/FractionLabView';
import { GameView } from './components/GameView';
import { LeaderboardView } from './components/LeaderboardView';
import { DeveloperProfileView } from './components/DeveloperProfileView';
import { AppTab, StudentProfile } from './types';

const STORAGE_KEY = 'warung-pecahan-student-profile';

function loadInitialProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StudentProfile>;
      return {
        name: typeof parsed.name === 'string' ? parsed.name : 'Budi',
        className: typeof parsed.className === 'string' ? parsed.className : 'Kelas 4A',
        avatarId: typeof parsed.avatarId === 'string' ? parsed.avatarId : 'budi',
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { name: 'Budi', className: 'Kelas 4A', avatarId: 'budi' };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [profile, setProfile] = useState<StudentProfile>(loadInitialProfile);
  const [highlightEntryId, setHighlightEntryId] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartGame = (levelNum?: number) => {
    if (typeof levelNum === 'number') {
      setSelectedLevel(levelNum);
    }
    setActiveTab('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onStartPlay={() => handleStartGame(selectedLevel)}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            profile={profile}
            selectedLevel={selectedLevel}
            onUpdateProfile={setProfile}
            onSelectLevel={setSelectedLevel}
            onStartGame={handleStartGame}
            onNavigate={handleSelectTab}
          />
        )}

        {activeTab === 'lab' && (
          <FractionLabView onPlayNow={() => handleStartGame(selectedLevel)} />
        )}

        {activeTab === 'play' && (
          <GameView
            profile={profile}
            levelNumber={selectedLevel}
            onSelectLevel={(lvl) => setSelectedLevel(lvl)}
            onExitHome={() => handleSelectTab('home')}
            onOpenLeaderboard={(entryId) => {
              setHighlightEntryId(entryId);
              handleSelectTab('leaderboard');
            }}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            highlightEntryId={highlightEntryId}
            onPlayNow={() => handleStartGame(selectedLevel)}
          />
        )}

        {activeTab === 'developer' && <DeveloperProfileView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Warung Pecahan · Media Pembelajaran Interaktif Matematika SD</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectTab('lab')}
              className="hover:text-slate-800 cursor-pointer"
            >
              Lab Pecahan
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('leaderboard')}
              className="hover:text-slate-800 cursor-pointer"
            >
              Peringkat Kelas
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab('developer')}
              className="hover:text-slate-800 cursor-pointer"
            >
              Profil Pembuat
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
