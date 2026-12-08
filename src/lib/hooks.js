import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { modules } from '../../content/catalog.js';
import { grandfatherQuizzes } from '../../content/quiz.js';

/* ── rota por hash (#/l/hash/2) ───────────────────── */
function readHash() {
  const raw = decodeURIComponent(window.location.hash.replace(/^#/, '')) || '/';
  const [path, qs = ''] = raw.split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs) };
}
const subHash = (cb) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb); };
let lastHash, lastRoute;
export function useRoute() {
  return useSyncExternalStore(subHash, () => {
    if (window.location.hash !== lastHash) { lastHash = window.location.hash; lastRoute = readHash(); }
    return lastRoute;
  });
}
export const go = (path) => { window.location.hash = path; };

/* ── armazenamento local com proteção ─────────────── */
export function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* modo privado */ }
}

/* ── progresso das lições ─────────────────────────── */
const PKEY = 'cm-progress-v1';
let progress = load(PKEY, { lessons: {}, solved: {} });
if (!progress.quizMigrated) { progress = grandfatherQuizzes(modules, progress); save(PKEY, progress); }
const listeners = new Set();
const emit = () => { save(PKEY, progress); listeners.forEach((l) => l()); };
export function markStep(lessonId, step, total) {
  const cur = progress.lessons[lessonId] || { max: 0, total };
  if (step <= cur.max && cur.total === total) return;
  progress = { ...progress, lessons: { ...progress.lessons, [lessonId]: { max: Math.max(cur.max, step), total } } };
  emit();
}
export function markSolved(id) {
  if (progress.solved[id]) return;
  progress = { ...progress, solved: { ...progress.solved, [id]: true } };
  emit();
}
/* ── quizzes dos módulos: { m1: { passed, fails } } ── */
export function recordQuiz(moduleId, passed) {
  const cur = progress.quiz?.[moduleId] || { passed: false, fails: 0 };
  const next = passed ? { ...cur, passed: true } : { ...cur, fails: cur.fails + 1 };
  progress = { ...progress, quiz: { ...progress.quiz, [moduleId]: next } };
  emit();
  return next;
}
export function useProgress() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => progress);
}
export const isDone = (p, id) => { const l = p.lessons[id]; return !!l && l.max >= l.total - 1; };

/* ── sessão (quem está logado) ────────────────────── */
export function useMe() {
  const [me, setMe] = useState({ loading: true, email: null, pro: false });
  const refresh = useCallback(async () => {
    try {
      const r = await fetch('/api/me', { credentials: 'same-origin' });
      const j = r.ok ? await r.json() : {};
      setMe({ loading: false, email: j.email || null, pro: !!j.pro, proUntil: j.proUntil || null });
    } catch {
      setMe({ loading: false, email: null, pro: false });
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return [me, refresh];
}

/* ── tema claro/escuro ────────────────────────────── */
export function useTheme() {
  const initial = load('cm-theme', null) || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const [theme, setTheme] = useState(initial);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save('cm-theme', theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

/* ── lições recentes (para a busca) ───────────────── */
const RKEY = 'cm-recent-v1';
let recent = load(RKEY, []);
const rListeners = new Set();
export function markRecent(id, step, title) {
  const top = recent[0];
  if (top && top.id === id && top.step === step && top.title === title) return;
  recent = [{ id, step, title }, ...recent.filter((r) => r.id !== id)].slice(0, 3);
  save(RKEY, recent);
  rListeners.forEach((l) => l());
}
export function useRecent() {
  return useSyncExternalStore((cb) => { rListeners.add(cb); return () => rListeners.delete(cb); }, () => recent);
}
