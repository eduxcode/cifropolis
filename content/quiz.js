// Quizzes: escolhe o idioma de cada texto ([pt, en]) e define a regra de liberação dos módulos.

/** Converte um quiz bilíngue para um idioma: [{ q, o: [..], x }], com a opção certa em o[0]. */
export function localizeQuiz(questions, lang) {
  const i = lang === 'en' ? 1 : 0;
  return questions.map((qq) => ({ q: qq.q[i], o: qq.o.map((o) => o[i]), x: qq.x[i] }));
}

/** Um módulo está liberado se for o primeiro ou se o quiz do módulo anterior foi concluído. */
export function isModuleOpen(modules, quiz, moduleId) {
  const list = modules.filter((m) => !m.soon);
  const i = list.findIndex((m) => m.id === moduleId);
  if (i <= 0) return true;
  return !!quiz?.[list[i - 1].id]?.passed;
}

/**
 * Migração única (feita na primeira visita depois da chegada dos quizzes): quem já tinha
 * terminado todas as lições de um módulo ganha aquele quiz como concluído, sem precisar refazer.
 * Quem chegar depois disso precisa passar no quiz normalmente.
 */
export function grandfatherQuizzes(modules, progress) {
  if (progress.quizMigrated) return progress;
  const done = (id) => { const l = progress.lessons?.[id]; return !!l && l.max >= l.total - 1; };
  const quiz = { ...progress.quiz };
  for (const m of modules) {
    if (m.soon || quiz[m.id]?.passed) continue;
    if (m.lessons.length && m.lessons.every((l) => done(l.id))) quiz[m.id] = { ...quiz[m.id], passed: true, fails: quiz[m.id]?.fails || 0, grandfathered: true };
  }
  return { ...progress, quiz, quizMigrated: true };
}
