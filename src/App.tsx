import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection
} from 'firebase/firestore';
import {
  Home,
  Timer,
  RefreshCw,
  Calendar,
  BookOpen,
  Trophy,
  StickyNote,
  Flame,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  RotateCcw,
  Save,
  Plus,
  Trash2,
  Edit3,
  ChevronUp,
  ChevronDown,
  Target,
  Award,
  TrendingUp,
  Lock,
  Unlock,
  LogOut,
  User,
  X,
  Check,
  AlertCircle,
  Search,
  ChevronRight,
  Clock,
  HelpCircle,
  Shield,
  FileText,
  Settings,
  KeyRound,
  Medal
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid
} from 'recharts';

// ==========================================
// FIREBASE INITIALIZATION (OUTSIDE COMPONENT)
// ==========================================
const defaultFirebaseConfig = {
  apiKey: "AIzaSyAWFDpAZ0k66h2c6V75QtnSF0SU9g0aHmw",
  authDomain: "estuda-concurseiro.firebaseapp.com",
  projectId: "estuda-concurseiro",
  storageBucket: "estuda-concurseiro.firebasestorage.app",
  messagingSenderId: "704465134607",
  appId: "1:704465134607:web:c99ad8a428a9e9a3712f7a",
  measurementId: "G-QLM1BXT6HZ"
};

const firebaseConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : defaultFirebaseConfig;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'estuda-concurseiro';

// ==========================================
// CONFIGURAÇÃO DO ADMIN (COLOQUE SEU E-MAIL AQUI SE QUISER)
// ==========================================
const ADMIN_EMAIL_PADRAO = 'focototal260819@gmail.com';

// ==========================================
// DEFAULT SEED DATA (PMAL)
// ==========================================
const INITIAL_SUBJECTS = [
  {
    id: 'dp',
    name: 'Direito Penal',
    color: '#3B82F6',
    topics: [
      { id: 'dp-1', title: 'Aplicação da Lei Penal (Arts. 1º a 12)', theory: true, review: true, anki: true, questions: 45, correct: 38 },
      { id: 'dp-2', title: 'Teoria do Crime (Arts. 13 a 25)', theory: true, review: false, anki: true, questions: 60, correct: 49 },
      { id: 'dp-3', title: 'Crimes contra a Pessoa', theory: false, review: false, anki: false, questions: 20, correct: 15 },
      { id: 'dp-4', title: 'Crimes contra a Administração Pública', theory: true, review: true, anki: false, questions: 35, correct: 31 }
    ]
  },
  {
    id: 'dpm',
    name: 'Direito Penal Militar',
    color: '#6366F1',
    topics: [
      { id: 'dpm-1', title: 'Aplicação da Lei Penal Militar', theory: true, review: true, anki: true, questions: 30, correct: 25 },
      { id: 'dpm-2', title: 'Crime Militar (Art. 9º do CPM)', theory: true, review: false, anki: true, questions: 40, correct: 31 },
      { id: 'dpm-3', title: 'Crimes contra a Autoridade ou Disciplina', theory: false, review: false, anki: false, questions: 15, correct: 11 }
    ]
  },
  {
    id: 'dppm',
    name: 'Direito Processual Penal Militar',
    color: '#8B5CF6',
    topics: [
      { id: 'dppm-1', title: 'Inquérito Policial Militar (IPM)', theory: true, review: true, anki: false, questions: 25, correct: 20 },
      { id: 'dppm-2', title: 'Prisão em Flagrante e Preventiva', theory: false, review: false, anki: false, questions: 18, correct: 13 }
    ]
  },
  {
    id: 'leg-ext',
    name: 'Legislação Extravagante',
    color: '#EC4899',
    topics: [
      { id: 'le-1', title: 'Lei de Drogas (Lei 11.343/06)', theory: true, review: true, anki: true, questions: 50, correct: 41 },
      { id: 'le-2', title: 'Lei Maria da Penha (Lei 11.340/06)', theory: true, review: false, anki: true, questions: 30, correct: 24 },
      { id: 'le-3', title: 'Abuso de Autoridade (Lei 13.869/19)', theory: true, review: true, anki: false, questions: 28, correct: 23 },
      { id: 'le-4', title: 'Estatuto do Desarmamento', theory: false, review: false, anki: false, questions: 10, correct: 7 }
    ]
  },
  {
    id: 'const',
    name: 'Direito Constitucional',
    color: '#10B981',
    topics: [
      { id: 'dc-1', title: 'Direitos e Garantias Fundamentais (Art. 5º)', theory: true, review: true, anki: true, questions: 80, correct: 70 },
      { id: 'dc-2', title: 'Organização do Estado e Segurança Pública (Art. 144)', theory: true, review: true, anki: true, questions: 40, correct: 36 }
    ]
  },
  {
    id: 'adm',
    name: 'Direito Administrativo',
    color: '#14B8A6',
    topics: [
      { id: 'da-1', title: 'Princípios Administrativos (LIMPE)', theory: true, review: true, anki: true, questions: 35, correct: 31 },
      { id: 'da-2', title: 'Poderes Administrativos', theory: true, review: false, anki: true, questions: 42, correct: 33 },
      { id: 'da-3', title: 'Atos Administrativos', theory: false, review: false, anki: false, questions: 22, correct: 16 }
    ]
  },
  {
    id: 'estatuto',
    name: 'Estatuto da PMAL',
    color: '#F59E0B',
    topics: [
      { id: 'est-1', title: 'Disposições Gerais e Hierarquia/Disciplina', theory: true, review: true, anki: true, questions: 30, correct: 26 },
      { id: 'est-2', title: 'Deveres, Direitos e Prerrogativas', theory: false, review: false, anki: false, questions: 15, correct: 12 }
    ]
  },
  {
    id: 'rdpmal',
    name: 'RDPMAL (Regulamento)',
    color: '#D97706',
    topics: [
      { id: 'rd-1', title: 'Transgressões Disciplinares', theory: true, review: false, anki: true, questions: 28, correct: 21 },
      { id: 'rd-2', title: 'Punições Disciplinares e Recursos', theory: false, review: false, anki: false, questions: 12, correct: 9 }
    ]
  },
  {
    id: 'port',
    name: 'Português',
    color: '#06B6D4',
    topics: [
      { id: 'pt-1', title: 'Interpretação de Textos e Tipologia', theory: true, review: true, anki: false, questions: 55, correct: 45 },
      { id: 'pt-2', title: 'Morfologia e Classes de Palavras', theory: true, review: false, anki: true, questions: 40, correct: 30 },
      { id: 'pt-3', title: 'Sintaxe e Pontuação', theory: false, review: false, anki: false, questions: 25, correct: 17 }
    ]
  },
  {
    id: 'mat',
    name: 'Matemática',
    color: '#EF4444',
    topics: [
      { id: 'mat-1', title: 'Razão, Proporção e Porcentagem', theory: true, review: true, anki: true, questions: 35, correct: 26 },
      { id: 'mat-2', title: 'Equações de 1º e 2º grau / Funções', theory: false, review: false, anki: false, questions: 20, correct: 13 }
    ]
  },
  {
    id: 'info',
    name: 'Informática',
    color: '#64748B',
    topics: [
      { id: 'inf-1', title: 'Sistemas Operacionais (Windows/Linux)', theory: true, review: true, anki: false, questions: 30, correct: 25 },
      { id: 'inf-2', title: 'Segurança da Informação e Redes', theory: false, review: false, anki: false, questions: 15, correct: 11 }
    ]
  },
  {
    id: 'hist-geo',
    name: 'História e Geografia de AL',
    color: '#84CC16',
    topics: [
      { id: 'hg-1', title: 'Formação Histórica de Alagoas / Quilombo dos Palmares', theory: true, review: false, anki: true, questions: 22, correct: 18 },
      { id: 'hg-2', title: 'Aspectos Físicos e Econômicos de AL', theory: false, review: false, anki: false, questions: 10, correct: 8 }
    ]
  },
  {
    id: 'red',
    name: 'Redação',
    color: '#F43F5E',
    topics: [
      { id: 'red-1', title: 'Estrutura Dissertativo-Argumentativa (Cebraspe)', theory: true, review: true, anki: false, questions: 6, correct: 5 }
    ]
  },
  {
    id: 'anki',
    name: 'Anki / Revisão',
    color: '#A855F7',
    topics: [
      { id: 'anki-1', title: 'Baralho Diário PMAL (Lei Seca + Jurisprudência)', theory: true, review: true, anki: true, questions: 0, correct: 0 }
    ]
  }
];

const INITIAL_CYCLE = [
  { id: 'c1', subjectName: 'Direito Penal', goalMinutes: 90, completedMinutes: 90 },
  { id: 'c2', subjectName: 'Português', goalMinutes: 60, completedMinutes: 60 },
  { id: 'c3', subjectName: 'Direito Penal Militar', goalMinutes: 90, completedMinutes: 90 },
  { id: 'c4', subjectName: 'Direito Constitucional', goalMinutes: 60, completedMinutes: 60 },
  { id: 'c5', subjectName: 'Matemática', goalMinutes: 60, completedMinutes: 45 },
  { id: 'c6', subjectName: 'Legislação Extravagante', goalMinutes: 90, completedMinutes: 0 },
  { id: 'c7', subjectName: 'Estatuto da PMAL', goalMinutes: 60, completedMinutes: 0 },
  { id: 'c8', subjectName: 'Informática', goalMinutes: 60, completedMinutes: 0 }
];

const INITIAL_SCHEDULE = [
  {
    dayKey: 'DIA 1',
    dayLabel: 'Seg',
    items: [
      { id: 's1-1', subject: 'Direito Penal', duration: '1h30', note: 'Teoria + 20 questões', done: true },
      { id: 's1-2', subject: 'Português', duration: '1h00', note: 'Interpretação', done: true },
      { id: 's1-3', subject: 'Matemática', duration: '1h00', note: 'Porcentagem', done: true },
      { id: 's1-4', subject: 'Anki / Revisão', duration: '30m', note: 'Cartões atrasados', done: true }
    ]
  },
  {
    dayKey: 'DIA 2',
    dayLabel: 'Ter',
    items: [
      { id: 's2-1', subject: 'Direito Penal Militar', duration: '1h30', note: 'Art. 9º CPM', done: true },
      { id: 's2-2', subject: 'Direito Processual Penal Militar', duration: '1h00', note: 'IPM', done: true },
      { id: 's2-3', subject: 'Português', duration: '1h00', note: 'Morfologia', done: true },
      { id: 's2-4', subject: 'Anki / Revisão', duration: '30m', note: 'Baralho diário', done: false }
    ]
  },
  {
    dayKey: 'DIA 3',
    dayLabel: 'Qua',
    items: [
      { id: 's3-1', subject: 'Legislação Extravagante', duration: '1h30', note: 'Lei de Drogas', done: false },
      { id: 's3-2', subject: 'Redação', duration: '1h30', note: 'Prática tema seg. pública', done: false },
      { id: 's3-3', subject: 'Português', duration: '1h00', note: 'Sintaxe', done: false },
      { id: 's3-4', subject: 'Anki / Revisão', duration: '30m', note: 'Baralho diário', done: false }
    ]
  },
  {
    dayKey: 'DIA 4',
    dayLabel: 'Qui',
    items: [
      { id: 's4-1', subject: 'Direito Constitucional', duration: '1h00', note: 'Art. 5º e 144', done: false },
      { id: 's4-2', subject: 'Direito Administrativo', duration: '1h00', note: 'Poderes', done: false },
      { id: 's4-3', subject: 'Estatuto da PMAL', duration: '1h00', note: 'Lei seca', done: false },
      { id: 's4-4', subject: 'Anki / Revisão', duration: '30m', note: 'Baralho diário', done: false }
    ]
  },
  {
    dayKey: 'DIA 5',
    dayLabel: 'Sex',
    items: [
      { id: 's5-1', subject: 'RDPMAL (Regulamento)', duration: '1h00', note: 'Transgressões', done: false },
      { id: 's5-2', subject: 'Informática', duration: '1h00', note: 'Segurança', done: false },
      { id: 's5-3', subject: 'História e Geografia de AL', duration: '1h00', note: 'Resumo + questões', done: false },
      { id: 's5-4', subject: 'Anki / Revisão', duration: '30m', note: 'Baralho diário', done: false }
    ]
  },
  {
    dayKey: 'DIA 6',
    dayLabel: 'Sáb',
    items: [
      { id: 's6-1', subject: 'Matemática', duration: '1h30', note: 'Bateria de questões', done: false },
      { id: 's6-2', subject: 'Redação', duration: '1h30', note: 'Reescrita', done: false },
      { id: 's6-3', subject: 'Revisão de Erros', duration: '1h00', note: 'Caderno semanal', done: false },
      { id: 's6-4', subject: 'Anki / Revisão', duration: '30m', note: 'Baralho diário', done: false }
    ]
  },
  {
    dayKey: 'DIA 7',
    dayLabel: 'Dom',
    items: [
      { id: 's7-1', subject: 'Simulado Completo', duration: '3h30', note: '120 itens estilo Cebraspe', done: false },
      { id: 's7-2', subject: 'Correção & Caderno de Erros', duration: '1h30', note: 'Mapear pontos fracos', done: false },
      { id: 's7-3', subject: 'Anki / Revisão', duration: '30m', note: 'Baralho diário', done: false }
    ]
  }
];

const INITIAL_NOTES = [
  {
    id: 'n1',
    subject: 'Direito Penal Militar',
    tag: 'Jurisprudência',
    title: 'Crime Militar por Extensão (Lei 13.491/17)',
    content: 'Os crimes previstos na legislação penal comum, quando praticados nas situações do Art. 9º, II, do CPM, passam a ser crimes militares (próprios ou impróprios). Atenção às exceções de competência do Tribunal do Júri!',
    updatedAt: 'Hoje, 08:30'
  },
  {
    id: 'n2',
    subject: 'Direito Constitucional',
    tag: 'Bizu',
    title: 'Art. 5º - Inviolabilidade Domiciliar',
    content: 'Pode entrar SEM consentimento: 1) Flagrante delito, 2) Desastre, 3) Prestar socorro (DIA ou NOITE); 4) Ordem judicial (APENAS de DIA).',
    updatedAt: 'Ontem'
  },
  {
    id: 'n3',
    subject: 'Estatuto da PMAL',
    tag: 'Caderno de Erros',
    title: 'Hierarquia vs Disciplina',
    content: 'Não confundir na prova: Hierarquia é a ordenação da autoridade em níveis diferentes. Disciplina é a rigorosa observância e o acatamento integral das leis, regulamentos, normas e disposições.',
    updatedAt: 'Há 2 dias'
  }
];

const INITIAL_SESSIONS = [
  { id: 'sess-1', subject: 'Direito Penal', topic: 'Teoria do Crime', mode: 'Teoria', durationSeconds: 5400, questions: 25, correct: 21, dayOfWeek: 'Seg', date: '2026-12-14' },
  { id: 'sess-2', subject: 'Português', topic: 'Interpretação', mode: 'Questões', durationSeconds: 3600, questions: 30, correct: 24, dayOfWeek: 'Ter', date: '2026-12-15' },
  { id: 'sess-3', subject: 'Direito Penal Militar', topic: 'Crime Militar', mode: 'Teoria', durationSeconds: 5400, questions: 20, correct: 16, dayOfWeek: 'Qua', date: '2026-12-16' },
  { id: 'sess-4', subject: 'Direito Constitucional', topic: 'Art. 5º', mode: 'Revisão/Anki', durationSeconds: 4200, questions: 40, correct: 35, dayOfWeek: 'Qui', date: '2026-12-17' },
  { id: 'sess-5', subject: 'Matemática', topic: 'Porcentagem', mode: 'Questões', durationSeconds: 2700, questions: 15, correct: 11, dayOfWeek: 'Sex', date: '2026-12-18' }
];

const INITIAL_CHALLENGES = [
  {
    id: 'ch-1',
    title: 'Sprint 1.000 Questões PMAL',
    type: 'questoes', // 'questoes' | 'horas' | 'simulado'
    goal: 1000,
    current: 130,
    deadline: '2027-01-31',
    description: 'Resolver 1.000 questões estilo Cebraspe até o fim do mês.'
  },
  {
    id: 'ch-2',
    title: 'Desafio Simulado 01 Caveira',
    type: 'simulado',
    goal: 1,
    current: 0,
    deadline: '2026-12-27',
    description: 'Realizar e registrar a nota líquida do Simulado 01 - Projeto Caveira.'
  },
  {
    id: 'ch-3',
    title: 'Maratona 30h Líquidas na Semana',
    type: 'horas',
    goal: 30,
    current: 5.9,
    deadline: '2026-12-25',
    description: 'Bater 30 horas líquidas acumuladas no cronômetro.'
  }
];

const INITIAL_SIMULADOS = [
  {
    id: 'sim-1',
    name: 'Simulado 01 - Projeto Caveira',
    board: 'Cebraspe',
    totalQuestions: 120,
    date: '2026-12-20'
  },
  {
    id: 'sim-2',
    name: 'Simulado 01 - Projeto Missão',
    board: 'Cebraspe',
    totalQuestions: 120,
    date: '2026-12-27'
  }
];

const INITIAL_SIMULADO_SCORES = [
  { id: 'sc-1', simuladoId: 'sim-1', userId: 'mock-1', userName: 'Pedro Alencar', correct: 92, wrong: 20, blank: 8, netScore: 72, date: '2026-12-18' },
  { id: 'sc-2', simuladoId: 'sim-1', userId: 'mock-2', userName: 'Lucas Cavalcante', correct: 85, wrong: 25, blank: 10, netScore: 60, date: '2026-12-18' }
];

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
const formatDuration = (totalSeconds) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const formatHoursShort = (totalMinutes) => {
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h${String(m).padStart(2, '0')}`;
};

const getWeekDayLabel = () => {
  const map = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return map[new Date().getDay()];
};

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function App() {
  // Auth state
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authError, setAuthError] = useState('');

  // Navigation State
  const [activeTab, setActiveTab] = useState('inicio');
  const navItems = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'estudar', label: 'Estudar', icon: Timer },
    { id: 'ciclo', label: 'Ciclo', icon: RefreshCw },
    { id: 'cronograma', label: 'Cronograma', icon: Calendar },
    { id: 'edital', label: 'Edital', icon: BookOpen },
    { id: 'desafios', label: 'Desafios', icon: Target },
    { id: 'simulados', label: 'Simulados', icon: FileText },
    { id: 'ranking', label: 'Ranking', icon: Trophy },
    { id: 'config', label: 'Config', icon: Settings }
  ];

  // Group Access Gate & Member Approval System
  const [groupPassword, setGroupPassword] = useState('PMAL2027');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');
  const [newGroupPasswordInput, setNewGroupPasswordInput] = useState('PMAL2027');
  const [membersList, setMembersList] = useState([]);
  const [isAdminBypass, setIsAdminBypass] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [rankingSubTab, setRankingSubTab] = useState('horas'); // 'horas' | 'questoes' | 'simulado'
  const [selectedRankingSimuladoId, setSelectedRankingSimuladoId] = useState('sim-1');

  // Toast notifications
  const [toast, setToast] = useState(null);
  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Profile & App Data
  const [profile, setProfile] = useState({
    displayName: 'Concurseiro PMAL',
    streak: 5,
    showInRanking: true,
    challengeTitle: 'Sprint de 500 questões PMAL',
    challengeCurrent: 130,
    challengeGoal: 500
  });
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [cycle, setCycle] = useState(INITIAL_CYCLE);
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [challenges, setChallenges] = useState(INITIAL_CHALLENGES);
  const [simulados, setSimulados] = useState(INITIAL_SIMULADOS);
  const [simuladoScores, setSimuladoScores] = useState(INITIAL_SIMULADO_SCORES);
  const [rankingList, setRankingList] = useState([]);

  // Timer State
  const [timerMode, setTimerMode] = useState('stopwatch'); // 'stopwatch' | 'pomodoro'
  const [pomodoroWorkMin, setPomodoroWorkMin] = useState(50);
  const [pomodoroBreakMin, setPomodoroBreakMin] = useState(10);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('Direito Penal');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [studyType, setStudyType] = useState('Teoria'); // Teoria | Questões | Revisão/Anki | Redação
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [logQuestions, setLogQuestions] = useState('');
  const [logCorrect, setLogCorrect] = useState('');
  const intervalRef = useRef(null);

  // Modal States for Editing
  const [editChallengeModal, setEditChallengeModal] = useState(false);
  const [newScheduleModal, setNewScheduleModal] = useState(null); // dayIndex
  const [newScheduleForm, setNewScheduleForm] = useState({ subject: 'Direito Penal', duration: '1h00', note: '' });
  const [newCycleModal, setNewCycleModal] = useState(false);
  const [newCycleForm, setNewCycleForm] = useState({ subjectName: 'Direito Penal', goalMinutes: 60 });
  const [newSubjectModal, setNewSubjectModal] = useState(false);
  const [newSubjectForm, setNewSubjectForm] = useState({ name: '', color: '#3B82F6' });
  const [newTopicModal, setNewTopicModal] = useState(null); // subjectId
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [expandedSubjects, setExpandedSubjects] = useState({ dp: true });
  const [noteFilter, setNoteFilter] = useState('Todas');
  const [newNoteModal, setNewNoteModal] = useState(false);
  const [newNoteForm, setNewNoteForm] = useState({ subject: 'Direito Penal', tag: 'Bizu', title: '', content: '' });

  // Challenge Modal States
  const [challengeModal, setChallengeModal] = useState(false);
  const [editingChallengeId, setEditingChallengeId] = useState(null);
  const [challengeForm, setChallengeForm] = useState({
    title: '',
    type: 'questoes',
    goal: 100,
    current: 0,
    deadline: '2027-01-31',
    description: ''
  });

  // Simulado Modal States
  const [simuladoModal, setSimuladoModal] = useState(false);
  const [editingSimuladoId, setEditingSimuladoId] = useState(null);
  const [simuladoForm, setSimuladoForm] = useState({
    name: '',
    board: 'Cebraspe',
    totalQuestions: 120,
    date: new Date().toISOString().split('T')[0]
  });

  // Register Simulado Score Modal
  const [scoreModalSimulado, setScoreModalSimulado] = useState(null);
  const [scoreForm, setScoreForm] = useState({ correct: '', wrong: '', blank: '' });

  // ==========================================
  // 1. FIREBASE AUTH INIT (RULE 3)
  // ==========================================
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Erro na autenticação inicial:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // ==========================================
  // 2. FIRESTORE LISTENERS
  // ==========================================
  useEffect(() => {
    if (!user) return;

    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'profile');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          setProfile((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error('Erro profile listener:', err)
    );

    // Group settings (shared password & admin email)
    const groupConfigRef = doc(db, 'artifacts', appId, 'public', 'data', 'group_config', 'settings');
    const unsubGroupConfig = onSnapshot(
      groupConfigRef,
      (snap) => {
        if (snap.exists()) {
          if (snap.data().accessPassword) {
            setGroupPassword(snap.data().accessPassword);
            setNewGroupPasswordInput(snap.data().accessPassword);
          }
          if (snap.data().adminEmail) {
            setAdminEmail(snap.data().adminEmail);
          }
        } else {
          setDoc(groupConfigRef, { accessPassword: 'PMAL2027' }, { merge: true }).catch(console.error);
        }
      },
      (err) => console.error('Erro group_config listener:', err)
    );

    // Public members approval queue listener
    const membersCol = collection(db, 'artifacts', appId, 'public', 'data', 'members_pmal');
    const unsubMembers = onSnapshot(
      membersCol,
      (snap) => {
        const list = [];
        snap.forEach((docSnap) => list.push({ id: docSnap.id, ...docSnap.data() }));
        setMembersList(list);
      },
      (err) => console.error('Erro members listener:', err)
    );

    const storeRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'workspace');
    const unsubWorkspace = onSnapshot(
      storeRef,
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          if (d.subjects) setSubjects(d.subjects);
          if (d.cycle) setCycle(d.cycle);
          if (d.schedule) setSchedule(d.schedule);
          if (d.notes) setNotes(d.notes);
          if (d.sessions) setSessions(d.sessions);
          if (d.challenges) setChallenges(d.challenges);
        } else {
          setDoc(storeRef, {
            subjects: INITIAL_SUBJECTS,
            cycle: INITIAL_CYCLE,
            schedule: INITIAL_SCHEDULE,
            notes: INITIAL_NOTES,
            sessions: INITIAL_SESSIONS,
            challenges: INITIAL_CHALLENGES
          }).catch(console.error);
        }
      },
      (err) => console.error('Erro workspace listener:', err)
    );

    // Public simulados listener
    const simuladosCol = collection(db, 'artifacts', appId, 'public', 'data', 'simulados_pmal');
    const unsubSimulados = onSnapshot(
      simuladosCol,
      (snap) => {
        const list = [];
        snap.forEach((docSnap) => list.push({ id: docSnap.id, ...docSnap.data() }));
        if (list.length > 0) {
          setSimulados(list);
        } else {
          INITIAL_SIMULADOS.forEach((sim) => {
            setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'simulados_pmal', sim.id), sim).catch(console.error);
          });
        }
      },
      (err) => console.error('Erro simulados listener:', err)
    );

    // Public simulado scores listener
    const scoresCol = collection(db, 'artifacts', appId, 'public', 'data', 'simulado_scores_pmal');
    const unsubScores = onSnapshot(
      scoresCol,
      (snap) => {
        const list = [];
        snap.forEach((docSnap) => list.push({ id: docSnap.id, ...docSnap.data() }));
        if (list.length > 0) {
          setSimuladoScores(list);
        }
      },
      (err) => console.error('Erro scores listener:', err)
    );

    // Public ranking listener (simple collection query, sorted in JS)
    const rankingCol = collection(db, 'artifacts', appId, 'public', 'data', 'ranking_pmal');
    const unsubRanking = onSnapshot(
      rankingCol,
      (snap) => {
        const list = [];
        snap.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        setRankingList(list);
      },
      (err) => console.error('Erro ranking listener:', err)
    );

    return () => {
      unsubProfile();
      unsubWorkspace();
      unsubGroupConfig();
      unsubMembers();
      unsubSimulados();
      unsubScores();
      unsubRanking();
    };
  }, [user]);

  // Unlock if user is already signed in with email/password
  useEffect(() => {
    if (user && !user.isAnonymous) {
      setIsUnlocked(true);
    }
  }, [user]);

  // Persist helpers
  const persistWorkspace = async (partial) => {
    if (!user) return;
    const storeRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'workspace');
    try {
      await setDoc(storeRef, partial, { merge: true });
    } catch (e) {
      console.error('Erro ao salvar workspace:', e);
    }
  };

  const persistProfile = async (nextProfile) => {
    setProfile(nextProfile);
    if (!user) return;
    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'data', 'profile');
    try {
      await setDoc(profileRef, nextProfile, { merge: true });
    } catch (e) {
      console.error('Erro ao salvar perfil:', e);
    }
  };

  // Sync user stats to public ranking when profile/sessions change
  const syncRanking = async (updatedProfile, updatedSessions) => {
    if (!user) return;
    const rankRef = doc(db, 'artifacts', appId, 'public', 'data', 'ranking_pmal', user.uid);
    const totalSeconds = updatedSessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
    const totalQuestions = updatedSessions.reduce((acc, s) => acc + (s.questions || 0), 0);
    const totalCorrect = updatedSessions.reduce((acc, s) => acc + (s.correct || 0), 0);
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    try {
      if (updatedProfile.showInRanking) {
        await setDoc(rankRef, {
          name: updatedProfile.displayName || 'Guerreiro PMAL',
          hours: Number((totalSeconds / 3600).toFixed(1)),
          questions: totalQuestions,
          accuracy,
          streak: updatedProfile.streak || 1,
          updatedAt: Date.now()
        });
      } else {
        await deleteDoc(rankRef);
      }
    } catch (e) {
      console.error('Erro ao sincronizar ranking:', e);
    }
  };

  // ==========================================
  // 5. AUTH HANDLERS (EMAIL/PASSWORD & GOOGLE)
  // ==========================================
  const registerMemberRecord = async (currentUser, customName) => {
    if (!currentUser) return;
    try {
      const existing = membersList.find((m) => m.id === currentUser.uid);
      if (existing) return;
      const isFirstMember = membersList.length === 0;
      const role = isFirstMember || isAdminBypass ? 'admin' : 'member';
      const status = role === 'admin' ? 'approved' : 'pending';
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'members_pmal', currentUser.uid),
        {
          id: currentUser.uid,
          name: customName || currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : 'Guerreiro PMAL'),
          email: currentUser.email || 'Acesso Direto (Admin)',
          role,
          status,
          requestedAt: new Date().toISOString().split('T')[0]
        },
        { merge: true }
      );
      if (isFirstMember && currentUser.email) {
        await setDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'group_config', 'settings'),
          { adminEmail: currentUser.email },
          { merge: true }
        );
      }
    } catch (err) {
      console.error('Erro ao registrar membro:', err);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      let cred;
      if (authMode === 'register') {
        cred = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        if (authName) {
          await updateProfile(cred.user, { displayName: authName });
        }
        await registerMemberRecord(cred.user, authName);
        notify('Conta criada! Aguarde a aprovação do administrador para acessar o grupo.');
      } else {
        cred = await signInWithEmailAndPassword(auth, authEmail, authPassword);
        await registerMemberRecord(cred.user);
        notify('Bem-vindo de volta!');
      }
      setIsUnlocked(true);
      setShowAuthModal(false);
    } catch (err) {
      setAuthError('Verifique seu e-mail e senha (mínimo 6 caracteres).');
    }
  };

  const handleGoogleAuth = async () => {
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      await registerMemberRecord(cred.user, cred.user.displayName);
      setIsUnlocked(true);
      setShowAuthModal(false);
      notify(`Conectado com Google como ${cred.user.displayName || cred.user.email}!`);
    } catch (err) {
      console.warn('Google Auth bloqueado neste ambiente de preview:', err?.code || err?.message);
      setAuthError(
        'O login com Google funciona no site publicado (Vercel/Netlify). Aqui no Preview, use "Entrar Direto (Admin)" ou "Cadastre-se" com e-mail e senha.'
      );
    }
  };

  const handleAdminDirectAccess = async () => {
    setIsAdminBypass(true);
    setIsUnlocked(true);
    if (user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'members_pmal', user.uid),
        {
          id: user.uid,
          name: profile.displayName || 'Admin PMAL',
          email: user.email || 'Acesso Direto (Admin)',
          role: 'admin',
          status: 'approved',
          requestedAt: new Date().toISOString().split('T')[0]
        },
        { merge: true }
      ).catch(console.error);
    }
    notify('Acesso Admin direto liberado!');
  };

  const handleApproveMember = async (memberId) => {
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'members_pmal', memberId),
        { status: 'approved' },
        { merge: true }
      );
      notify('Membro aprovado! Ele já pode acessar a plataforma.');
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectMember = async (memberId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'members_pmal', memberId));
      notify('Membro removido/recusado.', 'info');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignOut = async () => {
    try {
      setIsUnlocked(false);
      setIsAdminBypass(false);
      await signOut(auth);
      await signInAnonymously(auth);
      notify('Sessão encerrada.', 'info');
    } catch (err) {
      console.warn('Aviso ao sair da conta:', err);
      setIsUnlocked(false);
      setIsAdminBypass(false);
    }
  };

  // ==========================================
  // 6. COMPUTED STATS & HELPERS
  // ==========================================
  const kpis = useMemo(() => {
    const totalSeconds = sessions.reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
    const totalQuestions = sessions.reduce((acc, s) => acc + (s.questions || 0), 0);
    const totalCorrect = sessions.reduce((acc, s) => acc + (s.correct || 0), 0);
    const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const totalGoalMin = cycle.reduce((acc, c) => acc + (c.goalMinutes || 0), 0);
    const totalDoneMin = cycle.reduce((acc, c) => acc + Math.min(c.completedMinutes || 0, c.goalMinutes || 0), 0);
    const cyclePercent = totalGoalMin > 0 ? Math.round((totalDoneMin / totalGoalMin) * 100) : 0;
    return {
      weeklyHours: Number((totalSeconds / 3600).toFixed(1)),
      totalQuestions,
      accuracy,
      cyclePercent
    };
  }, [sessions, cycle]);

  const nextCycleBlock = useMemo(() => {
    return cycle.find((c) => (c.completedMinutes || 0) < (c.goalMinutes || 0)) || cycle[0] || null;
  }, [cycle]);

  const combinedRanking = useMemo(() => {
    const myEntry = {
      id: user?.uid || 'me',
      name: profile.displayName || 'Você',
      hours: kpis.weeklyHours,
      questions: kpis.totalQuestions,
      accuracy: kpis.accuracy,
      streak: profile.streak || 1,
      isCurrentUser: true
    };
    const others = rankingList.filter((r) => !user || r.id !== user.uid);
    const merged = profile.showInRanking ? [myEntry, ...others] : others;
    return merged.sort((a, b) => (b.hours || 0) - (a.hours || 0));
  }, [rankingList, user, profile, kpis]);

  const weeklyChartData = useMemo(() => {
    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    return days.map((day) => {
      const sec = sessions
        .filter((s) => s.dayOfWeek === day)
        .reduce((acc, s) => acc + (s.durationSeconds || 0), 0);
      return { day, horas: Number((sec / 3600).toFixed(1)) };
    });
  }, [sessions]);

  const disciplineAccuracyData = useMemo(() => {
    return subjects
      .map((s) => {
        const q = s.topics.reduce((a, t) => a + (t.questions || 0), 0);
        const c = s.topics.reduce((a, t) => a + (t.correct || 0), 0);
        return { name: s.name.length > 14 ? s.name.slice(0, 14) + '…' : s.name, acerto: q > 0 ? Math.round((c / q) * 100) : 0, q };
      })
      .filter((d) => d.q > 0)
      .slice(0, 6);
  }, [subjects]);

  // Timer effect
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => (timerMode === 'stopwatch' ? prev + 1 : Math.max(0, prev - 1)));
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, timerMode]);

  const handleSwitchTimerMode = (mode) => {
    setIsRunning(false);
    setTimerMode(mode);
    setTimerSeconds(mode === 'pomodoro' ? pomodoroWorkMin * 60 : 0);
  };

  const startTimerForSubject = (subjectName) => {
    setSelectedSubject(subjectName);
    setActiveTab('estudar');
    setIsRunning(true);
  };

  const handleOpenSaveSession = () => {
    setIsRunning(false);
    setShowSaveModal(true);
  };

  const handleConfirmSaveSession = () => {
    const duration = timerMode === 'stopwatch' ? timerSeconds : Math.max(0, pomodoroWorkMin * 60 - timerSeconds);
    const q = parseInt(logQuestions || '0', 10) || 0;
    const c = parseInt(logCorrect || '0', 10) || 0;
    const newSess = {
      id: `sess-${Date.now()}`,
      subject: selectedSubject,
      topic: selectedTopic || 'Estudo Geral',
      mode: studyType,
      durationSeconds: duration,
      questions: q,
      correct: Math.min(q, c),
      dayOfWeek: getWeekDayLabel(),
      date: new Date().toISOString().split('T')[0]
    };
    const nextSessions = [newSess, ...sessions];
    setSessions(nextSessions);
    persistWorkspace({ sessions: nextSessions });
    syncRanking(profile, nextSessions);
    setTimerSeconds(timerMode === 'pomodoro' ? pomodoroWorkMin * 60 : 0);
    setLogQuestions('');
    setLogCorrect('');
    setShowSaveModal(false);
    notify('Sessão salva com sucesso!');
  };

  const toggleCycleComplete = (id) => {
    const next = cycle.map((c) =>
      c.id === id ? { ...c, completedMinutes: c.completedMinutes >= c.goalMinutes ? 0 : c.goalMinutes } : c
    );
    setCycle(next);
    persistWorkspace({ cycle: next });
  };

  const moveCycleItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= cycle.length) return;
    const next = [...cycle];
    [next[idx], next[target]] = [next[target], next[idx]];
    setCycle(next);
    persistWorkspace({ cycle: next });
  };

  const deleteCycleItem = (id) => {
    const next = cycle.filter((c) => c.id !== id);
    setCycle(next);
    persistWorkspace({ cycle: next });
  };

  const addCycleItem = () => {
    const next = [
      ...cycle,
      { id: `c-${Date.now()}`, subjectName: newCycleForm.subjectName, goalMinutes: Number(newCycleForm.goalMinutes) || 60, completedMinutes: 0 }
    ];
    setCycle(next);
    persistWorkspace({ cycle: next });
    setNewCycleModal(false);
    notify('Bloco adicionado ao ciclo!');
  };

  const resetCycleRound = () => {
    const next = cycle.map((c) => ({ ...c, completedMinutes: 0 }));
    setCycle(next);
    persistWorkspace({ cycle: next });
    notify('Rodada reiniciada!');
  };

  const toggleScheduleItem = (dayIdx, itemId) => {
    const next = schedule.map((d, i) =>
      i === dayIdx ? { ...d, items: d.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)) } : d
    );
    setSchedule(next);
    persistWorkspace({ schedule: next });
  };

  const deleteScheduleItem = (dayIdx, itemId) => {
    const next = schedule.map((d, i) =>
      i === dayIdx ? { ...d, items: d.items.filter((it) => it.id !== itemId) } : d
    );
    setSchedule(next);
    persistWorkspace({ schedule: next });
  };

  const addScheduleItem = () => {
    if (newScheduleModal === null) return;
    const next = schedule.map((d, i) =>
      i === newScheduleModal
        ? { ...d, items: [...d.items, { id: `sch-${Date.now()}`, ...newScheduleForm, done: false }] }
        : d
    );
    setSchedule(next);
    persistWorkspace({ schedule: next });
    setNewScheduleModal(null);
    notify('Bloco adicionado ao cronograma!');
  };

  const toggleTopicCheck = (subId, topicId, field) => {
    const next = subjects.map((s) =>
      s.id === subId
        ? { ...s, topics: s.topics.map((t) => (t.id === topicId ? { ...t, [field]: !t[field] } : t)) }
        : s
    );
    setSubjects(next);
    persistWorkspace({ subjects: next });
  };

  const updateTopicCounter = (subId, topicId, field, delta) => {
    const next = subjects.map((s) =>
      s.id === subId
        ? {
            ...s,
            topics: s.topics.map((t) =>
              t.id === topicId ? { ...t, [field]: Math.max(0, (t[field] || 0) + delta) } : t
            )
          }
        : s
    );
    setSubjects(next);
    persistWorkspace({ subjects: next });
  };

  const addSubject = () => {
    if (!newSubjectForm.name.trim()) return;
    const next = [
      ...subjects,
      { id: `sub-${Date.now()}`, name: newSubjectForm.name.trim(), color: newSubjectForm.color, topics: [] }
    ];
    setSubjects(next);
    persistWorkspace({ subjects: next });
    setNewSubjectForm({ name: '', color: '#3B82F6' });
    setNewSubjectModal(false);
    notify('Disciplina criada!');
  };

  const addTopic = () => {
    if (!newTopicModal || !newTopicTitle.trim()) return;
    const next = subjects.map((s) =>
      s.id === newTopicModal
        ? {
            ...s,
            topics: [
              ...s.topics,
              { id: `top-${Date.now()}`, title: newTopicTitle.trim(), theory: false, review: false, anki: false, questions: 0, correct: 0 }
            ]
          }
        : s
    );
    setSubjects(next);
    persistWorkspace({ subjects: next });
    setNewTopicTitle('');
    setNewTopicModal(null);
    notify('Tópico adicionado!');
  };

  const addNote = () => {
    if (!newNoteForm.title.trim()) return;
    const next = [{ id: `n-${Date.now()}`, ...newNoteForm, updatedAt: 'Agora' }, ...notes];
    setNotes(next);
    persistWorkspace({ notes: next });
    setNewNoteForm({ subject: 'Direito Penal', tag: 'Bizu', title: '', content: '' });
    setNewNoteModal(false);
    notify('Nota salva!');
  };

  const openCreateChallenge = () => {
    setEditingChallengeId(null);
    setChallengeForm({ title: '', type: 'questoes', goal: 100, current: 0, deadline: '2027-01-31', description: '' });
    setChallengeModal(true);
  };

  const openEditChallenge = (ch) => {
    setEditingChallengeId(ch.id);
    setChallengeForm({ ...ch });
    setChallengeModal(true);
  };

  const saveChallenge = () => {
    if (!challengeForm.title.trim()) return;
    const next = editingChallengeId
      ? challenges.map((c) => (c.id === editingChallengeId ? { ...c, ...challengeForm, goal: Number(challengeForm.goal) || 1, current: Number(challengeForm.current) || 0 } : c))
      : [{ id: `ch-${Date.now()}`, ...challengeForm, goal: Number(challengeForm.goal) || 1, current: Number(challengeForm.current) || 0 }, ...challenges];
    setChallenges(next);
    persistWorkspace({ challenges: next });
    setChallengeModal(false);
    notify('Desafio salvo!');
  };

  const deleteChallenge = (id) => {
    const next = challenges.filter((c) => c.id !== id);
    setChallenges(next);
    persistWorkspace({ challenges: next });
  };

  const incrementChallenge = (id, delta) => {
    const next = challenges.map((c) => (c.id === id ? { ...c, current: Math.max(0, Number((c.current + delta).toFixed(1))) } : c));
    setChallenges(next);
    persistWorkspace({ challenges: next });
  };

  const openCreateSimulado = () => {
    setEditingSimuladoId(null);
    setSimuladoForm({ name: '', board: 'Cebraspe', totalQuestions: 120, date: new Date().toISOString().split('T')[0] });
    setSimuladoModal(true);
  };

  const openEditSimulado = (sim) => {
    setEditingSimuladoId(sim.id);
    setSimuladoForm({ ...sim });
    setSimuladoModal(true);
  };

  const saveSimulado = async () => {
    if (!simuladoForm.name.trim()) return;
    const id = editingSimuladoId || `sim-${Date.now()}`;
    const data = { id, ...simuladoForm, totalQuestions: Number(simuladoForm.totalQuestions) || 120 };
    const next = editingSimuladoId ? simulados.map((s) => (s.id === id ? data : s)) : [data, ...simulados];
    setSimulados(next);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'simulados_pmal', id), data);
    } catch (e) {
      console.error(e);
    }
    setSimuladoModal(false);
    notify('Simulado salvo!');
  };

  const deleteSimulado = async (id) => {
    setSimulados(simulados.filter((s) => s.id !== id));
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'simulados_pmal', id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveSimuladoScore = async () => {
    if (!scoreModalSimulado) return;
    const correct = parseInt(scoreForm.correct || '0', 10) || 0;
    const wrong = parseInt(scoreForm.wrong || '0', 10) || 0;
    const blank = parseInt(scoreForm.blank || '0', 10) || 0;
    const netScore = scoreModalSimulado.board.toLowerCase().includes('cebraspe') ? correct - wrong : correct;
    const entry = {
      id: `sc-${Date.now()}`,
      simuladoId: scoreModalSimulado.id,
      userId: user?.uid || 'me',
      userName: profile.displayName || 'Guerreiro PMAL',
      correct,
      wrong,
      blank,
      netScore,
      date: new Date().toISOString().split('T')[0]
    };
    setSimuladoScores([entry, ...simuladoScores]);
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'simulado_scores_pmal', entry.id), entry);
    } catch (e) {
      console.error(e);
    }
    setScoreForm({ correct: '', wrong: '', blank: '' });
    setScoreModalSimulado(null);
    notify('Nota do simulado registrada!');
  };

  const handleUpdateGroupPassword = async () => {
    setGroupPassword(newGroupPasswordInput);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'group_config', 'settings'),
        { accessPassword: newGroupPasswordInput },
        { merge: true }
      );
      notify('Senha do grupo atualizada!');
    } catch (e) {
      console.error(e);
    }
  };

  // ==========================================
  // PRIVATE LOGIN / REGISTER & APPROVAL GATE
  // ==========================================
  const currentMemberRecord = membersList.find((m) => user && m.id === user.uid);
  const isUserAdmin =
    isAdminBypass ||
    currentMemberRecord?.role === 'admin' ||
    (ADMIN_EMAIL_PADRAO && user?.email?.toLowerCase() === ADMIN_EMAIL_PADRAO.toLowerCase()) ||
    (adminEmail && user?.email === adminEmail) ||
    membersList.length === 0;
  const isPendingApproval =
    isUnlocked &&
    !isUserAdmin &&
    currentMemberRecord &&
    currentMemberRecord.status === 'pending';

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#111827] border border-[#1F2937] rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-4">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Estudei PMAL</h1>
            <p className="text-sm text-slate-400 mt-1.5">
              Plataforma privada do grupo. Entre com sua conta ou cadastre-se gratuitamente.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleAuth}
            className="w-full py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all shadow"
          >
            <span className="font-bold text-blue-600">G</span>
            Continuar com Google / Gmail
          </button>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <div className="flex-1 h-px bg-[#1F2937]" />
            <span>ou use e-mail e senha</span>
            <div className="flex-1 h-px bg-[#1F2937]" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            {authMode === 'register' && (
              <input
                type="text"
                placeholder="Seu nome (como aparecerá no ranking)"
                value={authName}
                onChange={(e) => setAuthName(e.target.value)}
                className="w-full bg-[#0B0F19] border border-[#1F2937] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
              />
            )}
            <input
              type="email"
              required
              placeholder="Seu e-mail (ex: pedro@gmail.com)"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className="w-full bg-[#0B0F19] border border-[#1F2937] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />
            <input
              type="password"
              required
              placeholder="Sua senha (mínimo 6 caracteres)"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className="w-full bg-[#0B0F19] border border-[#1F2937] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
            />
            {authError && (
              <p className="text-xs text-red-400 text-center bg-red-500/10 border border-red-500/20 rounded-lg py-2 px-3">
                {authError}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 transition-all"
            >
              {authMode === 'login' ? 'Entrar na Plataforma' : 'Criar Minha Conta Grátis'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              className="text-blue-400 hover:text-blue-300 font-medium"
            >
              {authMode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tenho conta → Entrar'}
            </button>
            <button
              type="button"
              onClick={handleAdminDirectAccess}
              className="text-slate-400 hover:text-emerald-400 font-medium"
            >
              Entrar Direto (Admin)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isPendingApproval) {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#111827] border border-[#1F2937] rounded-3xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-amber-400" />
          </div>
          <h2 className="text-xl font-bold text-white">Cadastro em Análise</h2>
          <p className="text-sm text-slate-400">
            Sua conta (<strong className="text-white">{user?.email || currentMemberRecord?.name}</strong>) foi criada com sucesso!
            Assim que o administrador aprovar seu acesso em <strong>Configurações</strong>, esta tela será liberada automaticamente.
          </p>
          <button
            onClick={handleSignOut}
            className="w-full py-2.5 rounded-xl bg-[#1E293B] hover:bg-slate-700 text-slate-200 text-sm font-semibold"
          >
            Sair / Trocar Conta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col md:flex-row font-sans selection:bg-blue-500/30">
      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-4 right-4 z-[60] bg-[#131B2B] border border-emerald-500/40 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0E1420] border-r border-[#1E293B] p-4 shrink-0 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2 py-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">Estudei PMAL</h1>
            <p className="text-[11px] text-emerald-400 font-medium">Rumo à Aprovação</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-[#131B2B] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-[#1E293B]">
          <button
            onClick={() => setShowAuthModal(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#131B2B] hover:bg-[#182235] border border-[#1E293B] transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center text-blue-400 font-bold text-xs">
              {(profile.displayName || 'G').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">{profile.displayName}</p>
              <p className="text-[10px] text-slate-400 truncate">
                {user?.isAnonymous ? 'Entrar com E-mail' : 'Conta Conectada'}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 pb-24 md:pb-8">
        {/* MOBILE HEADER */}
        <header className="md:hidden sticky top-0 z-30 bg-[#0E1420]/95 backdrop-blur border-b border-[#1E293B] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-sm">Estudei PMAL</span>
          </div>
          <button
            onClick={() => setShowAuthModal(true)}
            className="text-xs font-medium text-slate-300 bg-[#131B2B] border border-[#1E293B] px-3 py-1.5 rounded-lg flex items-center gap-1.5"
          >
            <User className="w-3.5 h-3.5" />
            Conta
          </button>
        </header>

        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {/* ================= TAB: INÍCIO (DASHBOARD) ================= */}
          {activeTab === 'inicio' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Olá, {profile.displayName}</h2>
                  <p className="text-sm text-slate-400 mt-0.5">Foco total na PMAL. Veja seu resumo e mantenha a constância.</p>
                </div>
                <div className="flex items-center gap-2 bg-[#131B2B] border border-[#1E293B] px-4 py-2 rounded-xl self-start">
                  <Flame className="w-5 h-5 text-amber-400" />
                  <div>
                    <p className="text-xs font-bold text-white">{profile.streak} dias seguidos</p>
                    <p className="text-[10px] text-slate-400">Sua constância</p>
                  </div>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-5">
                  <p className="text-xs text-slate-400 font-medium">Horas Líquidas</p>
                  <p className="text-2xl sm:text-3xl font-bold text-white mt-1">{kpis.weeklyHours}h</p>
                  <p className="text-[11px] text-emerald-400 mt-1">Acumuladas</p>
                </div>
                <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-5">
                  <p className="text-xs text-slate-400 font-medium">Questões</p>
                  <p className="text-2xl sm:text-3xl font-bold text-white mt-1">{kpis.totalQuestions}</p>
                  <p className="text-[11px] text-blue-400 mt-1">Resolvidas</p>
                </div>
                <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-5">
                  <p className="text-xs text-slate-400 font-medium">Aproveitamento</p>
                  <p className="text-2xl sm:text-3xl font-bold text-emerald-400 mt-1">{kpis.accuracy}%</p>
                  <p className="text-[11px] text-slate-400 mt-1">Taxa de acertos</p>
                </div>
                <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-5">
                  <p className="text-xs text-slate-400 font-medium">Ciclo de Estudos</p>
                  <p className="text-2xl sm:text-3xl font-bold text-white mt-1">{kpis.cyclePercent}%</p>
                  <p className="text-[11px] text-amber-400 mt-1">Da rodada atual</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Next Cycle Block + Active Challenge */}
                <div className="lg:col-span-2 space-y-6">
                  {nextCycleBlock && (
                    <div className="bg-gradient-to-br from-blue-600/15 to-[#131B2B] border border-blue-500/30 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">Próximo no seu ciclo</span>
                        <h3 className="text-xl font-bold text-white mt-1">{nextCycleBlock.subjectName}</h3>
                        <p className="text-xs text-slate-400 mt-1">
                          Progresso: {formatHoursShort(nextCycleBlock.completedMinutes)} / {formatHoursShort(nextCycleBlock.goalMinutes)}
                        </p>
                      </div>
                      <button
                        onClick={() => startTimerForSubject(nextCycleBlock.subjectName)}
                        className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 shrink-0"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Estudar Agora
                      </button>
                    </div>
                  )}

                  {/* Featured Challenge */}
                  <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-emerald-400" />
                        <h3 className="font-bold text-white text-sm">Desafio em Andamento</h3>
                      </div>
                      <button
                        onClick={() => setEditChallengeModal(true)}
                        className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Editar
                      </button>
                    </div>
                    <p className="text-base font-semibold text-white">{profile.challengeTitle}</p>
                    <div className="w-full h-2.5 bg-[#0B0F17] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{
                          width: `${Math.min(100, Math.round(((profile.challengeCurrent || 0) / Math.max(1, profile.challengeGoal || 1)) * 100))}%`
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>{profile.challengeCurrent} de {profile.challengeGoal} questões</span>
                      <span className="font-bold text-emerald-400">
                        {Math.min(100, Math.round(((profile.challengeCurrent || 0) / Math.max(1, profile.challengeGoal || 1)) * 100))}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Ranking Preview */}
                <div className="space-y-6">
                  <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-400" />
                        <h3 className="font-bold text-white text-sm">Top do Grupo</h3>
                      </div>
                      <button
                        onClick={() => setActiveTab('ranking')}
                        className="text-xs text-blue-400 hover:text-blue-300"
                      >
                        Ver tudo
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {combinedRanking.slice(0, 4).map((person, idx) => (
                        <div
                          key={person.id}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                            person.isCurrentUser || (user && person.id === user.uid)
                              ? 'bg-blue-600/10 border-blue-500/40'
                              : 'bg-[#0B0F17] border-[#1E293B]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className={`w-6 text-center font-bold text-sm ${idx === 0 ? 'text-amber-400' : idx === 1 ? 'text-slate-300' : 'text-amber-700'}`}>
                              {idx + 1}º
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">{person.name}</p>
                              <p className="text-[11px] text-slate-400">{person.questions} q • {person.accuracy}% acerto</p>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-emerald-400 shrink-0">{person.hours}h</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: ESTUDAR (CRONÔMETRO) ================= */}
          {activeTab === 'estudar' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-white">Cronômetro de Estudos</h2>
                <p className="text-sm text-slate-400 mt-1">Registre suas horas líquidas e atualize o ciclo e ranking automaticamente.</p>
              </div>

              <div className="bg-[#131B2B] border border-[#1E293B] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
                {/* Mode Toggle */}
                <div className="flex justify-center">
                  <div className="inline-flex p-1 bg-[#0B0F17] border border-[#1E293B] rounded-xl">
                    <button
                      onClick={() => handleSwitchTimerMode('stopwatch')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${timerMode === 'stopwatch' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      Cronômetro Livre
                    </button>
                    <button
                      onClick={() => handleSwitchTimerMode('pomodoro')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${timerMode === 'pomodoro' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      Pomodoro ({pomodoroWorkMin}/{pomodoroBreakMin})
                    </button>
                  </div>
                </div>

                {/* Big Display */}
                <div className="text-center py-6">
                  <div className={`text-6xl sm:text-7xl font-mono font-bold tracking-wider ${isRunning ? 'text-emerald-400' : 'text-white'}`}>
                    {formatDuration(timerSeconds)}
                  </div>
                  <p className="text-xs text-slate-400 mt-2 uppercase tracking-widest">
                    {isRunning ? 'Estudando agora...' : 'Pausado'}
                  </p>
                </div>

                {/* Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Disciplina</label>
                    <select
                      value={selectedSubject}
                      onChange={(e) => setSelectedSubject(e.target.value)}
                      className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    >
                      {subjects.map((s) => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Assunto / Tópico</label>
                    <input
                      type="text"
                      placeholder="Ex: Art. 9º do CPM"
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Modalidade</label>
                    <select
                      value={studyType}
                      onChange={(e) => setStudyType(e.target.value)}
                      className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                    >
                      <option>Teoria</option>
                      <option>Questões</option>
                      <option>Revisão/Anki</option>
                      <option>Redação</option>
                    </select>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setIsRunning(!isRunning)}
                    className={`px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg ${
                      isRunning
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {isRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                    {isRunning ? 'Pausar' : 'Iniciar'}
                  </button>

                  <button
                    onClick={handleOpenSaveSession}
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-2 transition-all shadow-lg"
                  >
                    <Save className="w-4 h-4" />
                    Salvar Sessão
                  </button>

                  <button
                    onClick={() => {
                      setIsRunning(false);
                      setTimerSeconds(timerMode === 'pomodoro' ? pomodoroWorkMin * 60 : 0);
                    }}
                    className="px-4 py-3 rounded-xl bg-[#1E293B] hover:bg-slate-700 text-slate-200 font-medium flex items-center gap-2 transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Zerar
                  </button>
                </div>
              </div>

              {/* Recent Sessions */}
              <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-5">
                <h3 className="font-bold text-white mb-3 text-sm">Últimas Sessões Registradas</h3>
                <div className="space-y-2">
                  {sessions.slice(0, 5).map((s) => (
                    <div key={s.id} className="flex items-center justify-between bg-[#0B0F17] border border-[#1E293B] p-3 rounded-xl text-sm">
                      <div>
                        <p className="font-semibold text-white">{s.subject}</p>
                        <p className="text-xs text-slate-400">{s.topic} • {s.mode} • {s.dayOfWeek}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-400">{formatHoursShort(Math.round(s.durationSeconds / 60))}</p>
                        {s.questions > 0 && (
                          <p className="text-[11px] text-slate-400">{s.correct}/{s.questions} acertos</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB: CICLO DE ESTUDOS ================= */}
          {activeTab === 'ciclo' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Ciclo de Estudos</h2>
                  <p className="text-sm text-slate-400">Siga a fila de disciplinas no seu ritmo e reinicie a rodada ao chegar em 100%.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setNewCycleModal(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Adicionar Bloco
                  </button>
                  <button
                    onClick={resetCycleRound}
                    className="px-4 py-2 bg-[#1E293B] hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-medium flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" /> Reiniciar Rodada
                  </button>
                </div>
              </div>

              <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-28 h-28 shrink-0">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#1E293B" strokeWidth="10" />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="10"
                      strokeDasharray={264}
                      strokeDashoffset={264 - (264 * kpis.cyclePercent) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">{kpis.cyclePercent}%</span>
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Progresso da Rodada Atual</h3>
                  <p className="text-sm text-slate-400 mt-1">
                    Você já concluiu {cycle.filter((c) => c.completedMinutes >= c.goalMinutes).length} de {cycle.length} blocos planejados nesta rodada.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {cycle.map((item, idx) => {
                  const pct = Math.min(100, Math.round((item.completedMinutes / item.goalMinutes) * 100));
                  const done = item.completedMinutes >= item.goalMinutes;
                  return (
                    <div
                      key={item.id}
                      className={`bg-[#131B2B] border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                        done ? 'border-emerald-500/40' : 'border-[#1E293B]'
                      }`}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <button onClick={() => toggleCycleComplete(item.id)} className="shrink-0">
                          {done ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                          ) : (
                            <Circle className="w-6 h-6 text-slate-500 hover:text-blue-400" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-500">#{idx + 1}</span>
                            <h4 className={`font-semibold truncate ${done ? 'text-emerald-300 line-through' : 'text-white'}`}>
                              {item.subjectName}
                            </h4>
                          </div>
                          <div className="flex items-center gap-3 mt-1.5">
                            <div className="flex-1 h-1.5 bg-[#0B0F17] rounded-full overflow-hidden max-w-xs">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-slate-400 shrink-0">
                              {formatHoursShort(item.completedMinutes)} / {formatHoursShort(item.goalMinutes)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 self-end sm:self-center">
                        <button
                          onClick={() => startTimerForSubject(item.subjectName)}
                          className="p-2 rounded-lg bg-blue-600/15 text-blue-400 hover:bg-blue-600/30"
                          title="Estudar agora"
                        >
                          <Play className="w-4 h-4 fill-current" />
                        </button>
                        <button onClick={() => moveCycleItem(idx, -1)} className="p-2 rounded-lg text-slate-400 hover:bg-[#1E293B]" title="Subir">
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button onClick={() => moveCycleItem(idx, 1)} className="p-2 rounded-lg text-slate-400 hover:bg-[#1E293B]" title="Descer">
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button onClick={() => deleteCycleItem(item.id)} className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10" title="Remover">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB: CRONOGRAMA SEMANAL ================= */}
          {activeTab === 'cronograma' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Quadro Semanal PMAL</h2>
                <p className="text-sm text-slate-400">Edite sua grade de DIA 1 a DIA 7 e marque os blocos concluídos.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {schedule.map((day, dayIdx) => {
                  const doneCount = day.items.filter((i) => i.done).length;
                  return (
                    <div key={day.dayKey} className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1E293B]">
                          <div>
                            <span className="text-xs font-bold text-blue-400">{day.dayKey}</span>
                            <h3 className="font-bold text-white text-sm">{day.dayLabel}</h3>
                          </div>
                          <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            {doneCount}/{day.items.length}
                          </span>
                        </div>

                        <div className="space-y-2 mb-3">
                          {day.items.map((item) => (
                            <div
                              key={item.id}
                              className={`p-2.5 rounded-xl border transition-all flex items-start gap-2.5 group ${
                                item.done ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-[#0B0F17] border-[#1E293B]'
                              }`}
                            >
                              <button onClick={() => toggleScheduleItem(dayIdx, item.id)} className="mt-0.5 shrink-0">
                                {item.done ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                ) : (
                                  <Circle className="w-4 h-4 text-slate-500 hover:text-emerald-400" />
                                )}
                              </button>
                              <div className="flex-1 min-w-0">
                                <p className={`text-xs font-semibold ${item.done ? 'line-through text-slate-400' : 'text-white'}`}>
                                  {item.subject}
                                </p>
                                <p className="text-[11px] text-slate-500">{item.duration}{item.note ? ` • ${item.note}` : ''}</p>
                              </div>
                              <button
                                onClick={() => deleteScheduleItem(dayIdx, item.id)}
                                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 p-0.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => setNewScheduleModal(dayIdx)}
                        className="w-full py-2 rounded-xl border border-dashed border-[#334155] text-xs font-medium text-slate-400 hover:text-white hover:border-blue-500 transition-colors flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Adicionar Bloco
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB: EDITAL VERTICALIZADO ================= */}
          {activeTab === 'edital' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Edital Verticalizado PMAL</h2>
                  <p className="text-sm text-slate-400">Controle Teoria, Revisão, Anki e rendimento em questões por tópico.</p>
                </div>
                <button
                  onClick={() => setNewSubjectModal(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 self-start"
                >
                  <Plus className="w-4 h-4" /> Nova Disciplina
                </button>
              </div>

              <div className="space-y-3">
                {subjects.map((sub) => {
                  const isOpen = !!expandedSubjects[sub.id];
                  const subQ = sub.topics.reduce((a, t) => a + (t.questions || 0), 0);
                  const subC = sub.topics.reduce((a, t) => a + (t.correct || 0), 0);
                  const subPct = subQ > 0 ? Math.round((subC / subQ) * 100) : 0;

                  return (
                    <div key={sub.id} className="bg-[#131B2B] border border-[#1E293B] rounded-2xl overflow-hidden">
                      <button
                        onClick={() => setExpandedSubjects((p) => ({ ...p, [sub.id]: !p[sub.id] }))}
                        className="w-full p-4 flex items-center justify-between hover:bg-[#182235] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: sub.color }} />
                          <div className="text-left">
                            <h3 className="font-bold text-white text-sm sm:text-base">{sub.name}</h3>
                            <p className="text-xs text-slate-400">{sub.topics.length} tópicos • {subQ} questões</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${subPct >= 75 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                            {subPct}% acerto
                          </span>
                          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="p-4 pt-0 border-t border-[#1E293B] space-y-2.5 overflow-x-auto">
                          {sub.topics.map((t) => {
                            const pct = t.questions > 0 ? Math.round((t.correct / t.questions) * 100) : 0;
                            return (
                              <div key={t.id} className="bg-[#0B0F17] border border-[#1E293B] rounded-xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                                <p className="text-sm font-medium text-white flex-1">{t.title}</p>
                                <div className="flex flex-wrap items-center gap-3 text-xs">
                                  {['theory', 'review', 'anki'].map((f) => (
                                    <button
                                      key={f}
                                      onClick={() => toggleTopicCheck(sub.id, t.id, f)}
                                      className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                                        t[f]
                                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                          : 'bg-[#131B2B] border-[#1E293B] text-slate-400'
                                      }`}
                                    >
                                      {t[f] && <Check className="w-3 h-3" />}
                                      {f === 'theory' ? 'Teoria' : f === 'review' ? 'Revisão' : 'Anki'}
                                    </button>
                                  ))}

                                  <div className="flex items-center gap-1.5 bg-[#131B2B] border border-[#1E293B] rounded-lg px-2 py-1">
                                    <span className="text-slate-400">Q:</span>
                                    <button onClick={() => updateTopicCounter(sub.id, t.id, 'questions', -1)} className="text-slate-400 hover:text-white px-1">-</button>
                                    <span className="font-bold text-white w-5 text-center">{t.questions}</span>
                                    <button onClick={() => updateTopicCounter(sub.id, t.id, 'questions', 1)} className="text-slate-400 hover:text-white px-1">+</button>
                                  </div>

                                  <div className="flex items-center gap-1.5 bg-[#131B2B] border border-[#1E293B] rounded-lg px-2 py-1">
                                    <span className="text-emerald-400">A:</span>
                                    <button onClick={() => updateTopicCounter(sub.id, t.id, 'correct', -1)} className="text-slate-400 hover:text-white px-1">-</button>
                                    <span className="font-bold text-emerald-400 w-5 text-center">{t.correct}</span>
                                    <button onClick={() => updateTopicCounter(sub.id, t.id, 'correct', 1)} className="text-slate-400 hover:text-white px-1">+</button>
                                  </div>

                                  <span className="font-bold text-slate-300 w-10 text-right">{pct}%</span>
                                </div>
                              </div>
                            );
                          })}
                          <button
                            onClick={() => setNewTopicModal(sub.id)}
                            className="w-full py-2 rounded-xl border border-dashed border-[#334155] text-xs font-medium text-slate-400 hover:text-white hover:border-blue-500 flex items-center justify-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> Adicionar Tópico em {sub.name}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB: RANKING & DESEMPENHO ================= */}
          {activeTab === 'ranking' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Desempenho & Ranking PMAL</h2>
                  <p className="text-sm text-slate-400">Alterne entre Horas Líquidas, Questões Resolvidas e Ranking por Simulado.</p>
                </div>
                <button
                  onClick={() => {
                    const next = { ...profile, showInRanking: !profile.showInRanking };
                    persistProfile(next);
                    syncRanking(next, sessions);
                    notify(next.showInRanking ? 'Você está visível no ranking!' : 'Modo privado ativado.');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 self-start ${
                    profile.showInRanking
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                      : 'bg-[#1E293B] border-slate-600 text-slate-300'
                  }`}
                >
                  {profile.showInRanking ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {profile.showInRanking ? 'Visível no Ranking' : 'Oculto (Privado)'}
                </button>
              </div>

              {/* Ranking Mode Switcher (3 Modalidades) */}
              <div className="flex flex-wrap gap-2 bg-[#111827] border border-[#1E293B] p-1.5 rounded-2xl w-fit">
                {[
                  { id: 'horas', label: 'Por Horas Líquidas', icon: Clock },
                  { id: 'questoes', label: 'Por Questões', icon: HelpCircle },
                  { id: 'simulado', label: 'Por Simulado', icon: FileText }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = rankingSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setRankingSubTab(tab.id)}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all ${
                        active ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {rankingSubTab !== 'simulado' ? (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Hours per Day Chart */}
                    <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-5">
                      <h3 className="font-bold text-white text-sm mb-4">Horas Líquidas por Dia</h3>
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={weeklyChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                            <XAxis dataKey="day" stroke="#64748B" fontSize={12} />
                            <YAxis stroke="#64748B" fontSize={12} />
                            <Tooltip
                              contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #1E293B', borderRadius: 12, color: '#fff' }}
                            />
                            <Bar dataKey="horas" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Accuracy by Discipline Chart */}
                    <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-5">
                      <h3 className="font-bold text-white text-sm mb-4">% de Acerto por Disciplina (Pontos Fracos)</h3>
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={disciplineAccuracyData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" horizontal={false} />
                            <XAxis type="number" domain={[0, 100]} stroke="#64748B" fontSize={12} />
                            <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={11} width={110} />
                            <Tooltip
                              contentStyle={{ backgroundColor: '#0B0F19', border: '1px solid #1E293B', borderRadius: 12, color: '#fff' }}
                            />
                            <Bar dataKey="acerto" radius={[0, 6, 6, 0]}>
                              {disciplineAccuracyData.map((entry, idx) => (
                                <Cell key={idx} fill={entry.acerto >= 80 ? '#10B981' : entry.acerto >= 70 ? '#F59E0B' : '#EF4444'} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Leaderboard Table (Horas or Questões) */}
                  <div className="bg-[#111827] border border-[#1E293B] rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-[#1E293B] flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-400" />
                      <h3 className="font-bold text-white">
                        {rankingSubTab === 'horas' ? 'Ranking por Horas Líquidas' : 'Ranking por Questões Resolvidas'}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#0B0F19] text-slate-400 text-xs uppercase">
                          <tr>
                            <th className="px-5 py-3">Pos</th>
                            <th className="px-5 py-3">Guerreiro(a)</th>
                            <th className="px-5 py-3 text-right">Horas</th>
                            <th className="px-5 py-3 text-right">Questões</th>
                            <th className="px-5 py-3 text-right">% Acerto</th>
                            <th className="px-5 py-3 text-right">Constância</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E293B]">
                          {[...combinedRanking]
                            .sort((a, b) =>
                              rankingSubTab === 'horas'
                                ? b.hours - a.hours || b.questions - a.questions
                                : b.questions - a.questions || b.accuracy - a.accuracy
                            )
                            .map((p, idx) => (
                              <tr key={p.id} className={p.isCurrentUser || (user && p.id === user.uid) ? 'bg-blue-600/10' : ''}>
                                <td className="px-5 py-3.5 font-bold text-amber-400">{idx + 1}º</td>
                                <td className="px-5 py-3.5 font-semibold text-white">{p.name}</td>
                                <td className={`px-5 py-3.5 text-right font-bold ${rankingSubTab === 'horas' ? 'text-emerald-400' : 'text-slate-300'}`}>{p.hours}h</td>
                                <td className={`px-5 py-3.5 text-right font-bold ${rankingSubTab === 'questoes' ? 'text-emerald-400' : 'text-slate-300'}`}>{p.questions}</td>
                                <td className="px-5 py-3.5 text-right text-slate-300">{p.accuracy}%</td>
                                <td className="px-5 py-3.5 text-right text-amber-400 font-medium">{p.streak}d</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              ) : (
                /* Ranking Por Simulado */
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111827] border border-[#1E293B] p-4 rounded-2xl">
                    <div className="flex items-center gap-3 flex-1">
                      <label className="text-xs font-semibold text-slate-400 whitespace-nowrap">Simulado:</label>
                      <select
                        value={selectedRankingSimuladoId}
                        onChange={(e) => setSelectedRankingSimuladoId(e.target.value)}
                        className="w-full sm:w-auto flex-1 max-w-md bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                      >
                        {simulados.map((s) => (
                          <option key={s.id} value={s.id}>{s.name} ({s.board})</option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={() => {
                        const sim = simulados.find((s) => s.id === selectedRankingSimuladoId);
                        if (sim) setScoreModalSimulado(sim);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" /> Registrar Minha Nota
                    </button>
                  </div>

                  <div className="bg-[#111827] border border-[#1E293B] rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-[#1E293B] flex items-center gap-2">
                      <Medal className="w-5 h-5 text-emerald-400" />
                      <h3 className="font-bold text-white">
                        Classificação: {simulados.find((s) => s.id === selectedRankingSimuladoId)?.name || 'Simulado'}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-[#0B0F19] text-slate-400 text-xs uppercase">
                          <tr>
                            <th className="px-5 py-3">Pos</th>
                            <th className="px-5 py-3">Guerreiro(a)</th>
                            <th className="px-5 py-3 text-right">Acertos</th>
                            <th className="px-5 py-3 text-right">Erros</th>
                            <th className="px-5 py-3 text-right">Branco</th>
                            <th className="px-5 py-3 text-right">Nota Líquida</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1E293B]">
                          {simuladoScores
                            .filter((sc) => sc.simuladoId === selectedRankingSimuladoId)
                            .sort((a, b) => b.netScore - a.netScore || b.correct - a.correct)
                            .map((sc, idx) => (
                              <tr key={sc.id} className={user && sc.userId === user.uid ? 'bg-blue-600/10' : ''}>
                                <td className="px-5 py-3.5 font-bold text-amber-400">{idx + 1}º</td>
                                <td className="px-5 py-3.5 font-semibold text-white">{sc.userName}</td>
                                <td className="px-5 py-3.5 text-right text-emerald-400 font-semibold">{sc.correct}</td>
                                <td className="px-5 py-3.5 text-right text-red-400">{sc.wrong}</td>
                                <td className="px-5 py-3.5 text-right text-slate-400">{sc.blank}</td>
                                <td className="px-5 py-3.5 text-right font-bold text-white">{sc.netScore} pts</td>
                              </tr>
                            ))}
                          {simuladoScores.filter((sc) => sc.simuladoId === selectedRankingSimuladoId).length === 0 && (
                            <tr>
                              <td colSpan={6} className="px-5 py-8 text-center text-slate-400 text-sm">
                                Nenhuma nota registrada neste simulado ainda. Seja o primeiro!
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB: DESAFIOS ================= */}
          {activeTab === 'desafios' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Desafios do Grupo</h2>
                  <p className="text-sm text-slate-400">Crie metas de questões, horas líquidas ou simulados para motivar o pelotão.</p>
                </div>
                <button
                  onClick={openCreateChallenge}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 self-start shadow-lg shadow-emerald-600/20"
                >
                  <Plus className="w-4 h-4" /> Criar Desafio
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {challenges.map((ch) => {
                  const pct = Math.min(100, Math.round((ch.current / Math.max(1, ch.goal)) * 100));
                  const done = pct >= 100;
                  return (
                    <div
                      key={ch.id}
                      className={`bg-[#111827] border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                        done ? 'border-emerald-500/50' : 'border-[#1E293B]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400">
                            {ch.type === 'questoes' ? 'Meta de Questões' : ch.type === 'horas' ? 'Meta de Horas' : 'Simulado'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditChallenge(ch)} className="p-1 text-slate-400 hover:text-white">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => deleteChallenge(ch.id)} className="p-1 text-slate-400 hover:text-red-400">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="font-bold text-white text-base flex items-center gap-2">
                          {ch.title}
                          {done && <Medal className="w-4 h-4 text-emerald-400 shrink-0" />}
                        </h3>
                        {ch.description && <p className="text-xs text-slate-400 mt-1">{ch.description}</p>}
                        <p className="text-[11px] text-slate-500 mt-2">Prazo: {ch.deadline}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium">{ch.current} / {ch.goal}</span>
                          <span className="font-bold text-emerald-400">{pct}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-[#0B0F19] rounded-full overflow-hidden border border-[#1E293B]">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => incrementChallenge(ch.id, ch.type === 'questoes' ? 10 : 1)}
                            className="flex-1 py-1.5 rounded-lg bg-[#1E293B] hover:bg-slate-700 text-xs font-semibold text-white"
                          >
                            +{ch.type === 'questoes' ? '10 q' : ch.type === 'horas' ? '1h' : '1'}
                          </button>
                          <button
                            onClick={() => incrementChallenge(ch.id, ch.type === 'questoes' ? -10 : -1)}
                            className="px-3 py-1.5 rounded-lg bg-[#0B0F19] border border-[#1E293B] hover:border-slate-600 text-xs text-slate-400"
                          >
                            -
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB: SIMULADOS ================= */}
          {activeTab === 'simulados' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Simulados do Grupo</h2>
                  <p className="text-sm text-slate-400">Cadastre simulados (Caveira, Missão, etc.) para aparecerem no Ranking por Simulado.</p>
                </div>
                <button
                  onClick={openCreateSimulado}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold flex items-center gap-1.5 self-start"
                >
                  <Plus className="w-4 h-4" /> Novo Simulado
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {simulados.map((sim) => {
                  const countScores = simuladoScores.filter((sc) => sc.simuladoId === sim.id).length;
                  return (
                    <div key={sim.id} className="bg-[#111827] border border-[#1E293B] rounded-2xl p-5 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                            {sim.board}
                          </span>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditSimulado(sim)} className="p-1 text-slate-400 hover:text-white">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => deleteSimulado(sim.id)} className="p-1 text-slate-400 hover:text-red-400">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <h3 className="font-bold text-white text-base">{sim.name}</h3>
                        <p className="text-xs text-slate-400 mt-1">{sim.totalQuestions} questões • Data: {sim.date}</p>
                        <p className="text-[11px] text-emerald-400 mt-2">{countScores} nota(s) lançada(s)</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setScoreModalSimulado(sim)}
                          className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                        >
                          Lançar Minha Nota
                        </button>
                        <button
                          onClick={() => {
                            setSelectedRankingSimuladoId(sim.id);
                            setRankingSubTab('simulado');
                            setActiveTab('ranking');
                          }}
                          className="px-3 py-2 rounded-xl bg-[#1E293B] hover:bg-slate-700 text-slate-200 text-xs font-medium"
                        >
                          Ranking
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TAB: CONFIGURAÇÕES ================= */}
          {activeTab === 'config' && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Configurações & Privacidade</h2>
                <p className="text-sm text-slate-400">Gerencie a senha de acesso do grupo e como seu nome aparece no ranking.</p>
              </div>

              <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 space-y-4">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-400" />
                  Senha de Acesso do Grupo
                </h3>
                <p className="text-xs text-slate-400">
                  Qualquer colega que receber o link precisará digitar esta senha para acessar a plataforma.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={newGroupPasswordInput}
                    onChange={(e) => setNewGroupPasswordInput(e.target.value)}
                    className="flex-1 bg-[#0B0F19] border border-[#1E293B] rounded-xl px-4 py-2.5 text-sm text-white font-semibold tracking-wider"
                  />
                  <button
                    onClick={handleUpdateGroupPassword}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                  >
                    Salvar Senha
                  </button>
                </div>
              </div>

              <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 space-y-4">
                <h3 className="font-bold text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-400" />
                  Meu Nome no Ranking
                </h3>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={profile.displayName}
                    onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    className="flex-1 bg-[#0B0F19] border border-[#1E293B] rounded-xl px-4 py-2.5 text-sm text-white"
                  />
                  <button
                    onClick={() => {
                      persistProfile(profile);
                      syncRanking(profile, sessions);
                      notify('Nome atualizado no ranking!');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
                  >
                    Atualizar Nome
                  </button>
                </div>
              </div>

              {/* Gerenciar Membros & Aprovações (Admin) */}
              <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-400" />
                    Gerenciar Membros do Grupo
                  </h3>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                    {membersList.filter((m) => m.status === 'pending').length} pendente(s)
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Aprove ou recuse colegas que se cadastrarem usando seu link.
                </p>

                <div className="space-y-2.5">
                  {membersList.length === 0 ? (
                    <p className="text-xs text-slate-500 bg-[#0B0F19] border border-[#1E293B] rounded-xl p-4 text-center">
                      Nenhum membro pendente no momento. Quando alguém se cadastrar, aparecerá aqui!
                    </p>
                  ) : (
                    membersList.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B0F19] border border-[#1E293B] rounded-xl p-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate flex items-center gap-2">
                            {m.name}
                            {m.role === 'admin' && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400">Admin</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400 truncate">{m.email} • {m.requestedAt}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {m.status === 'pending' ? (
                            <button
                              onClick={() => handleApproveMember(m.id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Aprovar
                            </button>
                          ) : (
                            <span className="text-xs text-emerald-400 font-semibold px-2">Aprovado</span>
                          )}
                          {m.role !== 'admin' && (
                            <button
                              onClick={() => handleRejectMember(m.id)}
                              className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs font-semibold"
                            >
                              Remover
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MOBILE BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0E1420]/95 backdrop-blur border-t border-[#1E293B] flex justify-around py-2 z-40">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
                active ? 'text-blue-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}
        <button
          onClick={() => setActiveTab(activeTab === 'ranking' ? 'notas' : 'ranking')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
            activeTab === 'ranking' || activeTab === 'notas' ? 'text-blue-400' : 'text-slate-400'
          }`}
        >
          <Trophy className="w-5 h-5" />
          Mais
        </button>
      </nav>

      {/* ================= MODALS ================= */}
      {/* Save Session Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Salvar Sessão de Estudo</h3>
            <p className="text-sm text-slate-400">
              Disciplina: <strong className="text-white">{selectedSubject}</strong> • Tempo: <strong className="text-emerald-400">{formatDuration(timerMode === 'stopwatch' ? timerSeconds : Math.max(0, pomodoroWorkMin * 60 - timerSeconds))}</strong>
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Questões Feitas (opc.)</label>
                <input
                  type="number"
                  min="0"
                  value={logQuestions}
                  onChange={(e) => setLogQuestions(e.target.value)}
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Acertos (opc.)</label>
                <input
                  type="number"
                  min="0"
                  value={logCorrect}
                  onChange={(e) => setLogCorrect(e.target.value)}
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowSaveModal(false)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={handleConfirmSaveSession} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold">Salvar Agora</button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal (Estudei Style) */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4 relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div>
              <h3 className="text-xl font-bold text-white">Olá, bem-vindo de volta.</h3>
              <p className="text-sm text-slate-400 mt-1">Entre para manter seus estudos privados e sincronizados em qualquer dispositivo.</p>
            </div>
            {!user?.isAnonymous ? (
              <div className="space-y-4 pt-2">
                <div className="bg-[#0B0F17] border border-[#1E293B] p-4 rounded-xl space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-400">Conectado como:</p>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isUserAdmin
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      {isUserAdmin ? 'Administrador' : 'Membro'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white mt-0.5">
                    {user?.email || profile.displayName || 'Sessão Admin (Preview)'}
                  </p>
                  <p className="text-[11px] text-emerald-400">
                    {isUserAdmin
                      ? 'Você tem acesso total para aprovar membros, criar desafios e simulados.'
                      : 'Seus dados estão protegidos e privados.'}
                  </p>
                </div>

                {!isUserAdmin && (
                  <button
                    onClick={() => {
                      handleAdminDirectAccess();
                      setShowAuthModal(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Shield className="w-4 h-4" /> Entrar como Administrador
                  </button>
                )}

                <button
                  onClick={handleSignOut}
                  className="w-full py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 font-semibold text-sm flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Sair da Conta
                </button>
              </div>
            ) : (
              <form onSubmit={handleEmailAuth} className="space-y-3 pt-2">
                {authMode === 'register' && (
                  <input
                    type="text"
                    placeholder="Seu nome"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                  />
                )}
                <input
                  type="email"
                  required
                  placeholder="Seu e-mail"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
                <input
                  type="password"
                  required
                  placeholder="Sua senha"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
                {authError && <p className="text-xs text-red-400">{authError}</p>}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm">
                  {authMode === 'login' ? 'Entrar' : 'Criar Conta'}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="w-full text-xs text-slate-400 hover:text-white pt-1"
                >
                  {authMode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já tem conta? Fazer login'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Edit Challenge Modal */}
      {editChallengeModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Editar Desafio</h3>
            <input
              type="text"
              value={profile.challengeTitle}
              onChange={(e) => setProfile({ ...profile, challengeTitle: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Atual</label>
                <input
                  type="number"
                  value={profile.challengeCurrent}
                  onChange={(e) => setProfile({ ...profile, challengeCurrent: Number(e.target.value) })}
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Meta</label>
                <input
                  type="number"
                  value={profile.challengeGoal}
                  onChange={(e) => setProfile({ ...profile, challengeGoal: Number(e.target.value) })}
                  className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditChallengeModal(false)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={() => { persistProfile(profile); setEditChallengeModal(false); notify('Desafio atualizado!'); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Salvar</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Schedule Block Modal */}
      {newScheduleModal !== null && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Novo Bloco ({schedule[newScheduleModal]?.dayKey})</h3>
            <select
              value={newScheduleForm.subject}
              onChange={(e) => setNewScheduleForm({ ...newScheduleForm, subject: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            >
              {subjects.map((s) => <option key={s.id}>{s.name}</option>)}
            </select>
            <input
              type="text"
              placeholder="Duração (ex: 1h30)"
              value={newScheduleForm.duration}
              onChange={(e) => setNewScheduleForm({ ...newScheduleForm, duration: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              placeholder="Observação (opcional)"
              value={newScheduleForm.note}
              onChange={(e) => setNewScheduleForm({ ...newScheduleForm, note: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setNewScheduleModal(null)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={addScheduleItem} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Adicionar</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Cycle Block Modal */}
      {newCycleModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Adicionar ao Ciclo</h3>
            <select
              value={newCycleForm.subjectName}
              onChange={(e) => setNewCycleForm({ ...newCycleForm, subjectName: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            >
              {subjects.map((s) => <option key={s.id}>{s.name}</option>)}
            </select>
            <input
              type="number"
              placeholder="Meta em minutos (ex: 60, 90)"
              value={newCycleForm.goalMinutes}
              onChange={(e) => setNewCycleForm({ ...newCycleForm, goalMinutes: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setNewCycleModal(false)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={addCycleItem} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Adicionar</button>
            </div>
          </div>
        </div>
      )}

      {/* New Subject Modal */}
      {newSubjectModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Nova Disciplina</h3>
            <input
              type="text"
              placeholder="Nome da disciplina"
              value={newSubjectForm.name}
              onChange={(e) => setNewSubjectForm({ ...newSubjectForm, name: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setNewSubjectModal(false)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={addSubject} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Criar</button>
            </div>
          </div>
        </div>
      )}

      {/* New Topic Modal */}
      {newTopicModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Novo Tópico do Edital</h3>
            <input
              type="text"
              placeholder="Título do assunto/tópico"
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setNewTopicModal(null)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={addTopic} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Adicionar</button>
            </div>
          </div>
        </div>
      )}

      {/* New Note Modal */}
      {newNoteModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#131B2B] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Nova Nota / Bizu</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newNoteForm.subject}
                onChange={(e) => setNewNoteForm({ ...newNoteForm, subject: e.target.value })}
                className="bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
              >
                {subjects.map((s) => <option key={s.id}>{s.name}</option>)}
              </select>
              <select
                value={newNoteForm.tag}
                onChange={(e) => setNewNoteForm({ ...newNoteForm, tag: e.target.value })}
                className="bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
              >
                <option>Bizu</option>
                <option>Jurisprudência</option>
                <option>Caderno de Erros</option>
                <option>Lei Seca</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Título da nota"
              value={newNoteForm.title}
              onChange={(e) => setNewNoteForm({ ...newNoteForm, title: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <textarea
              rows={4}
              placeholder="Escreva seu resumo, bizu ou jurisprudência..."
              value={newNoteForm.content}
              onChange={(e) => setNewNoteForm({ ...newNoteForm, content: e.target.value })}
              className="w-full bg-[#0B0F17] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white resize-none"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setNewNoteModal(false)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={addNote} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Salvar Nota</button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Challenge Modal */}
      {challengeModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">{editingChallengeId ? 'Editar Desafio' : 'Criar Desafio'}</h3>
            <input
              type="text"
              placeholder="Nome (ex: Desafio 1.000 Questões)"
              value={challengeForm.title}
              onChange={(e) => setChallengeForm({ ...challengeForm, title: e.target.value })}
              className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={challengeForm.type}
                onChange={(e) => setChallengeForm({ ...challengeForm, type: e.target.value })}
                className="bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
              >
                <option value="questoes">Meta de Questões</option>
                <option value="horas">Meta de Horas</option>
                <option value="simulado">Simulado</option>
              </select>
              <input
                type="date"
                value={challengeForm.deadline}
                onChange={(e) => setChallengeForm({ ...challengeForm, deadline: e.target.value })}
                className="bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Atual</label>
                <input
                  type="number"
                  value={challengeForm.current}
                  onChange={(e) => setChallengeForm({ ...challengeForm, current: e.target.value })}
                  className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Meta Numérica</label>
                <input
                  type="number"
                  value={challengeForm.goal}
                  onChange={(e) => setChallengeForm({ ...challengeForm, goal: e.target.value })}
                  className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <textarea
              rows={2}
              placeholder="Descrição curta (opcional)"
              value={challengeForm.description}
              onChange={(e) => setChallengeForm({ ...challengeForm, description: e.target.value })}
              className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white resize-none"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setChallengeModal(false)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={saveChallenge} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold">Salvar</button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Simulado Modal */}
      {simuladoModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">{editingSimuladoId ? 'Editar Simulado' : 'Novo Simulado'}</h3>
            <input
              type="text"
              placeholder="Nome (ex: Simulado 01 - Projeto Caveira)"
              value={simuladoForm.name}
              onChange={(e) => setSimuladoForm({ ...simuladoForm, name: e.target.value })}
              className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Banca (ex: Cebraspe)"
                value={simuladoForm.board}
                onChange={(e) => setSimuladoForm({ ...simuladoForm, board: e.target.value })}
                className="bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                placeholder="Nº de Questões"
                value={simuladoForm.totalQuestions}
                onChange={(e) => setSimuladoForm({ ...simuladoForm, totalQuestions: e.target.value })}
                className="bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <input
              type="date"
              value={simuladoForm.date}
              onChange={(e) => setSimuladoForm({ ...simuladoForm, date: e.target.value })}
              className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setSimuladoModal(false)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={saveSimulado} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold">Salvar</button>
            </div>
          </div>
        </div>
      )}

      {/* Register Simulado Score Modal */}
      {scoreModalSimulado && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#111827] border border-[#1E293B] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Lançar Nota</h3>
            <p className="text-xs text-slate-400">{scoreModalSimulado.name} • {scoreModalSimulado.board}</p>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-emerald-400 block mb-1">Acertos</label>
                <input
                  type="number"
                  min="0"
                  value={scoreForm.correct}
                  onChange={(e) => setScoreForm({ ...scoreForm, correct: e.target.value })}
                  className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-red-400 block mb-1">Erros</label>
                <input
                  type="number"
                  min="0"
                  value={scoreForm.wrong}
                  onChange={(e) => setScoreForm({ ...scoreForm, wrong: e.target.value })}
                  className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Em branco</label>
                <input
                  type="number"
                  min="0"
                  value={scoreForm.blank}
                  onChange={(e) => setScoreForm({ ...scoreForm, blank: e.target.value })}
                  className="w-full bg-[#0B0F19] border border-[#1E293B] rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <p className="text-xs text-slate-300 bg-[#0B0F19] p-3 rounded-xl border border-[#1E293B]">
              Nota Líquida prevista:{' '}
              <strong className="text-emerald-400">
                {scoreModalSimulado.board.toLowerCase().includes('cebraspe')
                  ? (parseInt(scoreForm.correct || '0', 10) || 0) - (parseInt(scoreForm.wrong || '0', 10) || 0)
                  : parseInt(scoreForm.correct || '0', 10) || 0}{' '}
                pts
              </strong>
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setScoreModalSimulado(null)} className="px-4 py-2 rounded-xl bg-[#1E293B] text-slate-300 text-sm">Cancelar</button>
              <button onClick={handleSaveSimuladoScore} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold">Salvar Nota</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}