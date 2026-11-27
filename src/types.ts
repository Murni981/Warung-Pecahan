export type AppTab = 'home' | 'lab' | 'play' | 'leaderboard' | 'developer';

export type FractionKind = 'biasa' | 'senilai' | 'campuran' | 'desimal' | 'persen';

export type VisualShape = 'pie' | 'bar' | 'cup';

export interface FractionSpec {
  whole?: number;
  numerator: number;
  denominator: number;
  displayLabel: string;
  kind: FractionKind;
}

export interface ShoppingTarget {
  id: string;
  itemName: string;
  shape: VisualShape;
  accentColor: string;
  /** How Emak writes the order on the note */
  orderFraction: FractionSpec;
  /** How the item appears on the Warung shelf (can be equivalent form!) */
  shelfFraction: FractionSpec;
  explanation: string;
}

export interface ShelfOption {
  id: string;
  targetId: string | null;
  itemName: string;
  shape: VisualShape;
  accentColor: string;
  shelfFraction: FractionSpec;
  isCorrect: boolean;
  feedbackText: string;
}

export interface CashierQuestion {
  id: string;
  prompt: string;
  visualA: { label: string; whole?: number; numerator: number; denominator: number; shape: VisualShape; color: string };
  visualB?: { label: string; whole?: number; numerator: number; denominator: number; shape: VisualShape; color: string };
  operator: '+' | '-' | '=';
  options: { id: string; label: string; isCorrect: boolean }[];
  explanation: string;
}

export interface GameLevelConfig {
  level: number;
  title: string;
  subtitle: string;
  topicLabel: string;
  description: string;
  roadDurationSeconds: number;
  obstacleSpeed: number;
  targets: ShoppingTarget[];
  distractors: ShelfOption[];
  cashierQuestions: CashierQuestion[];
}

export interface StudentProfile {
  name: string;
  className: string;
  avatarId: string;
}

export interface LeaderboardEntry {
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

export interface DeveloperProfile {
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
