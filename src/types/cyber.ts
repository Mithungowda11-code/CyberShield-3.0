export type PageId =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'phishing'
  | 'digital-arrest'
  | 'malicious-apps'
  | 'risk-analysis'
  | 'awareness'
  | 'quiz'
  | 'history'
  | 'profile'
  | 'settings';

export type AuthMode = 'flask-session' | 'frontend-preview';

export interface NotificationPreferences {
  phishingAlerts: boolean;
  digitalArrestBulletins: boolean;
  weeklyDigest: boolean;
  quizReminders: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  avatarPreset: 'shield-cyan' | 'orbit-blue' | 'node-violet' | 'matrix-emerald';
  createdAt: string;
  roleLabel: string;
  twoFactorEnabled: boolean;
  notifications: NotificationPreferences;
}

export interface AuthSession {
  user: UserProfile;
  mode: AuthMode;
  authenticatedAt: string;
}

export type RiskLevel = 'Low Risk' | 'Suspicious' | 'High Risk';

export type AnalyzerCategory = 'Phishing' | 'Digital Arrest' | 'Malicious App';

export interface IndicatorFlag {
  id: string;
  label: string;
  severity: 'low' | 'medium' | 'high';
  detail: string;
}

export interface ScanRecord {
  id: string;
  category: AnalyzerCategory;
  target: string;
  channelOrSource: string;
  riskLevel: RiskLevel;
  riskScore: number;
  summary: string;
  indicators: IndicatorFlag[];
  recommendations: string[];
  createdAt: string;
  isSampleDemonstration: true;
  analysisEngine: 'Client Demonstration Engine' | 'Flask API Backend';
}

export interface PhishingAnalysisInput {
  mode: 'url' | 'message';
  content: string;
  senderContext?: string;
  simulateError?: boolean;
}

export interface DigitalArrestInput {
  claimedAgency: string;
  channel: string;
  transcript: string;
  tactics: string[];
  simulateError?: boolean;
}

export interface MaliciousAppInput {
  appName: string;
  packageId: string;
  installSource: string;
  permissions: string[];
  simulateError?: boolean;
}

export interface AwarenessModule {
  id: string;
  title: string;
  category: 'Phishing' | 'Digital Arrest' | 'Malicious Apps' | 'Account Hygiene';
  readTime: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Critical Alert';
  summary: string;
  imageUrl: string;
  realWorldAnatomy: string;
  redFlags: string[];
  verificationSteps: string[];
  emergencyActions: string[];
}

export interface QuizQuestion {
  id: string;
  category: 'Phishing' | 'Digital Arrest' | 'Malicious Apps';
  scenario: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  completedAt: string;
  score: number;
  total: number;
  categoryFilter: string;
}
