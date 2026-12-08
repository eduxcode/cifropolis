// Idioma da interface (pt-BR / en-US). O conteúdo das lições continua em português.
import { useSyncExternalStore } from 'react';

const KEY = 'cm:lang';
export const LANGS = [
  { id: 'pt', label: 'Português (BR)', short: 'PT', native: 'Português', names: { pt: 'Português (Brasil)', en: 'Portuguese (Brazil)' } },
  { id: 'en', label: 'English (US)', short: 'EN', native: 'English', names: { pt: 'Inglês (EUA)', en: 'English (US)' } },
];
// idiomas que aparecem no seletor como "em breve" (desabilitados)
export const LANGS_SOON = [
  { id: 'es', short: 'ES', native: 'Español', soon: true },
  { id: 'fr', short: 'FR', native: 'Français', soon: true },
];

const read = () => {
  try { const v = localStorage.getItem(KEY); if (v === 'pt' || v === 'en') return v; } catch { /* sem storage */ }
  return 'pt';
};
let current = typeof window === 'undefined' ? 'pt' : read();
const subs = new Set();

export function setLang(l) {
  current = l;
  try { localStorage.setItem(KEY, l); } catch { /* sem storage */ }
  if (typeof document !== 'undefined') document.documentElement.lang = l === 'en' ? 'en-US' : 'pt-BR';
  subs.forEach((f) => f());
}
if (typeof document !== 'undefined') document.documentElement.lang = current === 'en' ? 'en-US' : 'pt-BR';

const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const useLang = () => useSyncExternalStore(subscribe, () => current, () => 'pt');

/** t('chave', {var}) no idioma atual. Sem tradução → português → a própria chave. */
export function useT() {
  const lang = useLang();
  return (k, vars) => fmt(DICT[lang][k] ?? DICT.pt[k] ?? k, vars);
}
const fmt = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, v) => (vars[v] ?? `{${v}}`)) : s);

export const locale = (lang) => (lang === 'en' ? 'en-US' : 'pt-BR');

const DICT = {
  pt: {
    // topo
    'nav.learn': 'Aprender', 'nav.challenges': 'Desafios', 'nav.pro': 'Pro', 'nav.soon': 'em breve', 'lesson.scorecard': 'Placar final', 'nav.sandboxSoon': 'Sandbox: um laboratório livre para montar seus próprios cenários. Em breve.',
    'top.openCourse': 'Abrir/fechar a lista de módulos', 'top.themeLight': 'Tema claro', 'top.themeDark': 'Tema escuro',
    'top.account': 'Conta', 'top.login': 'Entrar', 'top.language': 'Idioma',
    'search.placeholder': 'Buscar lições e conceitos…', 'search.label': 'Buscar', 'search.none': 'Nada encontrado.',
    'search.challenge': 'Desafio',
    'search.palette': 'Buscar lições, conceitos, sistemas…', 'search.recent': 'Recentes',
    'search.continue': 'Continuar no passo {n}: {t}', 'search.continueN': 'Continuar no passo {n}',
    'search.done': '{d}/{n} concluídas', 'search.steps': '{n} passos', 'search.challenges': 'Desafios',
    'search.move': 'mover', 'search.open': 'abrir', 'search.close': 'fechar',
    'search.totals': '{l} lições · {s} passos · {c} desafios', 'creator.by': 'criado por',
    'quiz.title': 'Quiz do módulo', 'quiz.toQuiz': 'Fazer o quiz do módulo',
    'quiz.intro': 'Responda as {n} perguntas sobre o que este módulo ensinou. Para liberar o próximo módulo, é preciso acertar todas.',
    'quiz.question': 'Pergunta {i} de {n}', 'quiz.answered': '{a} de {n} respondidas', 'quiz.submit': 'Conferir respostas',
    'quiz.score': 'Você acertou {k} de {n}.', 'quiz.mustAll': 'Para liberar o próximo módulo, é preciso acertar todas. As erradas estão marcadas.',
    'quiz.attempts': 'Tentativas sem passar: {n}.', 'quiz.retry': 'Tentar de novo', 'quiz.wrongMark': 'Resposta errada',
    'quiz.why': 'Por quê:', 'quiz.passTitle': 'Tudo certo! Módulo concluído.', 'quiz.passNext': 'O módulo {n}. {t} foi liberado.',
    'quiz.goNext': 'Começar o próximo módulo', 'quiz.lastModule': 'Você concluiu o último módulo do curso. Parabéns!',
    'quiz.already': 'Você já passou neste quiz. Pode refazer para revisar.',
    'quiz.reviewTitle': 'Hora de revisar o módulo',
    'quiz.reviewText': 'Você já errou {n} vezes. Volte às lições deste módulo e revise antes de tentar de novo. O quiz continua liberado.',
    'quiz.lockedTitle': 'Módulo bloqueado', 'quiz.lockedText': 'Para liberar este módulo, acerte todas as perguntas do quiz do módulo {n}. {t}.',
    'quiz.goQuiz': 'Ir para o quiz', 'quiz.lockedSide': 'Libera depois do quiz do módulo anterior',
    'quiz.proLocked': 'O quiz deste módulo faz parte do plano Pro.', 'quiz.loading': 'Carregando o quiz…', 'quiz.loadErr': 'Não deu para carregar o quiz. Recarregue a página.',
    // barra lateral
    'side.course': 'Curso', 'side.lessons': '{n} lições', 'side.soon': 'em breve', 'side.new': 'novo',
    'side.progress': 'PROGRESSO', 'side.tour': 'Ver o tutorial', 'side.hide': 'Esconder módulos', 'side.show': 'Mostrar módulos',
    'side.free': 'Grátis', 'side.proLocked': 'Módulo Pro',
    // lição
    'lesson.of': 'Lição {i} de {n}', 'lesson.steps': '{n} passos', 'lesson.new': 'inédita', 'lesson.min': '{n} min',
    'lesson.replay': 'Repetir', 'lesson.pause': 'Pausar', 'lesson.resume': 'Continuar',
    'lesson.message': 'mensagem', 'lesson.inThis': 'NESTA LIÇÃO', 'lesson.stepOf': 'Passo {i} de {n}',
    'lesson.STEP': 'PASSO {i} / {n}', 'lesson.changed': 'O QUE MUDOU', 'lesson.back': 'Voltar',
    'lesson.next': 'Próximo: {k}', 'lesson.nextLesson': 'Próxima lição', 'lesson.toChallenges': 'Ir para os desafios',
    'lesson.hintStep': 'passo', 'lesson.hintReplay': 'repetir', 'lesson.hintSpace': 'espaço', 'lesson.hintPause': 'pausar',
    'lesson.goals': 'VOCÊ VAI APRENDER', 'lesson.loading': 'Carregando…', 'lesson.loadingPro': 'Carregando lição Pro…',
    'lesson.loadErr': 'Não deu para carregar a lição. Recarregue a página.',
    'level.Iniciante': 'Iniciante', 'level.Intermediário': 'Intermediário', 'level.Avançado': 'Avançado',
    // bloqueio
    'lock.lessonPro': 'Lição Pro', 'lock.whatsInside': 'O que tem nesta lição', 'lock.subscribe': 'Assinar o Pro · {price}',
    'lock.seePro': 'Ver o que vem no Pro', 'lock.already': 'Já comprei: entrar',
    'lock.sameEmail': 'Assine com o mesmo e-mail que você vai usar para entrar.',
    'lock.blocked': 'BLOQUEADA', 'lock.partOf': 'Faz parte do plano Pro',
    'lock.why': 'Os módulos 1 a 4 e os 2 primeiros desafios são grátis para sempre. O Pro libera os módulos 5 a 15, todos os outros desafios e tudo o que for lançado depois.',
    'lock.paid': 'Já assinou?', 'lock.paidText': 'A liberação chega em poucos minutos depois da confirmação do pagamento. Confira se usou o mesmo e-mail ({email}).',
    'lock.challengePro': 'Desafio Pro',
    // desafios
    'ch.title': 'Desafios',
    'ch.lead': 'Hora de pôr a mão na massa. Cada desafio usa o que você viu nas lições, e tudo roda no seu navegador.',
    'ch.solved': 'resolvido', 'ch.seePro': 'Ver no Pro', 'ch.again': 'Jogar de novo', 'ch.start': 'Começar',
    'ch.notFound': 'Desafio não encontrado', 'ch.back': 'Voltar', 'ch.loadErr': 'Não deu para carregar o desafio. Tente recarregar a página.',
    'ch.base': 'Base: lição', 'ch.check': 'Conferir', 'ch.answer': 'sua resposta', 'ch.answerLabel': 'Resposta',
    'ch.wrong': 'Ainda não. Confira de novo.', 'ch.right': 'Resolvido!', 'ch.clues': 'Pistas',
    'ch.free': 'Grátis',
    // ferramentas dos desafios
    'tool.rsa': 'Decifrador RSA', 'tool.pub': 'Chave pública', 'tool.priv': 'Chave privada d', 'tool.cipher': 'Cifrado (c)',
    'tool.ascii': 'Como texto (código ASCII)',
    'tool.luhn': 'Calculadora de Luhn', 'tool.card': 'Número do cartão', 'tool.paste': 'cole um número',
    'tool.luhnHow': 'Da direita para a esquerda, um dígito sim, outro não é dobrado (sublinhados; se passar de 9, subtrai 9). Soma:',
    'tool.luhnOk': 'Soma múltipla de 10: passa no Luhn ✓', 'tool.luhnBad': 'Soma não é múltipla de 10: inválido ✗',
    'tool.dict': 'Ataque de dicionário', 'tool.hashGot': 'Hash capturado', 'tool.list': 'Lista ({n} senhas comuns)',
    'tool.testing': 'Testando {i}/{n}…', 'tool.testList': 'Testar a lista', 'tool.hitAt': 'Bateu na tentativa {i}.',
    'tool.noHit': 'Nenhuma senha da lista bateu.',
    'tool.pin': 'Força bruta de PIN', 'tool.leaked': 'Hash vazado (SHA-256)', 'tool.testingShort': 'Testando…',
    'tool.testAll': 'Testar 0000 → 9999', 'tool.tries': '{n} tentativas', 'tool.pinFound': 'hash({pin}) bate! Achado em {ms} ms.',
    'tool.notFound': 'Não achou.',
    'tool.vig': 'Decodificador de Vigenère', 'tool.cipherText': 'Texto cifrado', 'tool.keyword': 'Palavra-chave',
    'tool.tryFruit': 'tente uma fruta…', 'tool.result': 'Resultado',
    'tool.hashes': 'Conferência de hashes', 'tool.official': 'oficial:', 'tool.calc': 'Calcular SHA-256', 'tool.downloaded': 'baixado:',
    // planos
    'pro.h1': 'Grátis para começar. Pro para ir fundo.',
    'pro.lead': 'O básico é e vai continuar sendo gratuito. O Pro é para quem quer entender de verdade como o dinheiro, a internet e os golpes funcionam por dentro, e ajuda a manter o projeto vivo.',
    'pro.free': 'Grátis', 'pro.zero': 'R$ 0', 'pro.startNow': 'Começar agora', 'pro.popular': 'mais escolhido',
    'pro.f1': 'Módulos 1 a 4 completos: o que está em jogo, códigos secretos, chaves públicas e HTTPS',
    'pro.f2': '22 lições animadas, passo a passo', 'pro.f3': 'Os 2 primeiros desafios práticos', 'pro.f4': 'Progresso salvo no navegador',
    'pro.p1': 'Tudo do grátis', 'pro.p2': 'Módulos 5 a 15: Wi-Fi, golpes do Brasil, senhas, software, dinheiro, cripto, IA, quântica e mais',
    'pro.p3': 'Todos os desafios Pro', 'pro.p4': 'Novos módulos assim que saírem', 'pro.p5': 'Cancele quando quiser, sem multa nem fidelidade',
    'pro.youArePro': 'Você já é Pro. Obrigado por apoiar!', 'pro.subscribe': 'Assinar · 1º mês {price}',
    'pro.kiwify': 'Assinatura mensal pela Kiwify. Use o mesmo e-mail da compra para entrar aqui depois.',
    'pro.priceNote': '1º mês por {first} · cancele quando quiser', 'pro.perMonth': 'R$ 40/mês',
    'faq.q1': 'Como recebo o acesso?', 'faq.a1': 'Depois que o pagamento é confirmado, a Kiwify avisa o nosso servidor automaticamente. É só clicar em "Entrar" e usar o mesmo e-mail da compra: chega um link de acesso, sem senha.',
    'faq.q2': 'Por que não tem senha?', 'faq.a2': 'Senha vaza, é reutilizada e é esquecida. O link mágico vale por 15 minutos, funciona uma vez só, e no nosso banco fica guardado só o hash dele (sim, aquele da lição de hash).',
    'faq.q3': 'Quanto custa e como cobra?', 'faq.a3': 'É uma assinatura mensal: o 1º mês sai por {first} e depois {price}. A cobrança se renova sozinha todo mês pela Kiwify.',
    'faq.q4': 'Como cancelo?', 'faq.a4': 'Pelo e-mail de compra que a Kiwify te mandou (ou pela área do comprador da Kiwify). Ao cancelar, o Pro continua valendo até o fim do mês que você já pagou e não há nova cobrança.',
    'faq.q5': 'Tem garantia?', 'faq.a5': 'Sim: 7 dias de garantia pela Kiwify. Se não gostar, peça o reembolso por lá e o acesso Pro é retirado automaticamente.',
    'faq.q6': 'Isso ensina a invadir sistemas?', 'faq.a6': 'Ensina como os ataques funcionam, para você reconhecer e se defender. Os desafios rodam em dados de brinquedo, no seu navegador, nunca contra sistemas reais.',
    // login e conta
    'login.h1': 'Entrar', 'login.lead': 'Sem senha: mandamos um link de acesso para o seu e-mail.',
    'login.expired': 'Esse link expirou ou já foi usado. Peça outro.', 'login.invalid': 'Link inválido. Peça outro.',
    'login.email': 'E-mail', 'login.ph': 'voce@email.com', 'login.sending': 'Enviando…', 'login.send': 'Mandar link de acesso',
    'login.sent': 'Pronto! Se o e-mail estiver certo, o link chega em instantes (olhe o spam também). Ele vale por 15 minutos.',
    'login.fail': 'Não deu certo. Tente de novo.', 'login.offline': 'Sem conexão com o servidor.', 'login.dev': 'Modo dev:', 'login.devLink': 'abrir link de login',
    'acc.h1': 'Sua conta', 'acc.welcome': 'Login feito. Bem-vindo(a)!', 'acc.access': 'Acesso', 'acc.free': 'Grátis',
    'acc.until': 'Acesso Pro até {date}. Renova sozinho todo mês; para cancelar, use o e-mail de compra da Kiwify.',
    'acc.knowPro': 'Conhecer o Pro', 'acc.logout': 'Sair',
    'acc.anon': 'Você está usando sem conta. Seu progresso fica salvo só neste navegador.',
    'acc.progress': 'Progresso', 'acc.done': '{d} de {n} lições concluídas · {s} desafio(s) resolvido(s)',
    // feedback
    'fb.button': 'Dar feedback', 'fb.title': 'Ajude a melhorar a Cifrópolis',
    'fb.lead': 'Estamos ouvindo quem usa a plataforma. Leva 1 minuto.',
    'fb.rating': 'Quanto você está gostando?', 'fb.like': 'O que você mais gostou?', 'fb.improve': 'O que podemos melhorar?',
    'fb.topic': 'Sobre o quê?', 'fb.t.content': 'Conteúdo das lições', 'fb.t.anim': 'Animações', 'fb.t.challenges': 'Desafios',
    'fb.t.price': 'Preço / Pro', 'fb.t.bug': 'Algo quebrado', 'fb.t.idea': 'Ideia de lição', 'fb.t.other': 'Outro',
    'fb.email': 'E-mail para resposta (opcional)', 'fb.send': 'Enviar feedback', 'fb.sending': 'Enviando…',
    'fb.thanks': 'Valeu! Seu feedback chegou e vai ser lido.', 'fb.err': 'Não deu para enviar agora. Tente de novo em instantes.',
    'fb.close': 'Fechar', 'fb.minChars': 'Escreva pelo menos uma frase em um dos campos.', 'fb.later': 'Agora não',
  },
  en: {
    'nav.learn': 'Learn', 'nav.challenges': 'Challenges', 'nav.pro': 'Pro', 'nav.soon': 'soon', 'lesson.scorecard': 'Scorecard', 'nav.sandboxSoon': 'Sandbox: a free lab to build your own scenarios. Coming soon.',
    'top.openCourse': 'Show/hide the module list', 'top.themeLight': 'Light theme', 'top.themeDark': 'Dark theme',
    'top.account': 'Account', 'top.login': 'Sign in', 'top.language': 'Language',
    'search.placeholder': 'Search lessons and concepts…', 'search.label': 'Search', 'search.none': 'Nothing found.',
    'search.challenge': 'Challenge',
    'search.palette': 'Search lessons, concepts, systems…', 'search.recent': 'Recent',
    'search.continue': 'Continue at step {n}: {t}', 'search.continueN': 'Continue at step {n}',
    'search.done': '{d}/{n} done', 'search.steps': '{n} steps', 'search.challenges': 'Challenges',
    'search.move': 'move', 'search.open': 'open', 'search.close': 'close',
    'search.totals': '{l} lessons · {s} steps · {c} challenges', 'creator.by': 'made by',
    'quiz.title': 'Module quiz', 'quiz.toQuiz': 'Take the module quiz',
    'quiz.intro': 'Answer the {n} questions about what this module taught. To unlock the next module, you must get them all right.',
    'quiz.question': 'Question {i} of {n}', 'quiz.answered': '{a} of {n} answered', 'quiz.submit': 'Check answers',
    'quiz.score': 'You got {k} of {n} right.', 'quiz.mustAll': 'To unlock the next module, you must get them all right. The wrong ones are marked.',
    'quiz.attempts': 'Attempts without passing: {n}.', 'quiz.retry': 'Try again', 'quiz.wrongMark': 'Wrong answer',
    'quiz.why': 'Why:', 'quiz.passTitle': 'All correct! Module complete.', 'quiz.passNext': 'Module {n}. {t} is now unlocked.',
    'quiz.goNext': 'Start the next module', 'quiz.lastModule': 'You finished the last module of the course. Congratulations!',
    'quiz.already': 'You already passed this quiz. You can retake it to review.',
    'quiz.reviewTitle': 'Time to review the module',
    'quiz.reviewText': 'You have missed it {n} times. Go back to this module\'s lessons and review before trying again. The quiz stays available.',
    'quiz.lockedTitle': 'Module locked', 'quiz.lockedText': 'To unlock this module, get every question right in the module {n}. {t} quiz.',
    'quiz.goQuiz': 'Go to the quiz', 'quiz.lockedSide': 'Unlocks after the previous module\'s quiz',
    'quiz.proLocked': 'This module\'s quiz is part of the Pro plan.', 'quiz.loading': 'Loading the quiz…', 'quiz.loadErr': 'Could not load the quiz. Reload the page.',
    'side.course': 'Course', 'side.lessons': '{n} lessons', 'side.soon': 'soon', 'side.new': 'new',
    'side.progress': 'PROGRESS', 'side.tour': 'Show the tutorial', 'side.hide': 'Hide modules', 'side.show': 'Show modules',
    'side.free': 'Free', 'side.proLocked': 'Pro module',
    'lesson.of': 'Lesson {i} of {n}', 'lesson.steps': '{n} steps', 'lesson.new': 'new', 'lesson.min': '{n} min',
    'lesson.replay': 'Replay', 'lesson.pause': 'Pause', 'lesson.resume': 'Resume',
    'lesson.message': 'message', 'lesson.inThis': 'IN THIS LESSON', 'lesson.stepOf': 'Step {i} of {n}',
    'lesson.STEP': 'STEP {i} / {n}', 'lesson.changed': 'WHAT CHANGED', 'lesson.back': 'Back',
    'lesson.next': 'Next: {k}', 'lesson.nextLesson': 'Next lesson', 'lesson.toChallenges': 'Go to challenges',
    'lesson.hintStep': 'step', 'lesson.hintReplay': 'replay', 'lesson.hintSpace': 'space', 'lesson.hintPause': 'pause',
    'lesson.goals': "YOU'LL LEARN", 'lesson.loading': 'Loading…', 'lesson.loadingPro': 'Loading Pro lesson…',
    'lesson.loadErr': "Couldn't load the lesson. Please reload the page.",
    'pk.plain': 'readable message', 'pk.locked': 'encrypted message', 'pk.key': 'key', 'pk.coin': 'money', 'pk.btc': 'bitcoin',
    'pk.garbled': 'noise (no key)', 'pk.bad': 'tampered message', 'pk.code': 'code / secret', 'pk.text': 'data', 'pk.ping': 'signal',
    'pk.block': 'block', 'pk.card': 'card data', 'pk.bug': 'malicious code',
    'level.Iniciante': 'Beginner', 'level.Intermediário': 'Intermediate', 'level.Avançado': 'Advanced',
    'lock.lessonPro': 'Pro lesson', 'lock.whatsInside': "What's in this lesson", 'lock.subscribe': 'Get Pro · {price}',
    'lock.seePro': "See what's in Pro", 'lock.already': 'Already subscribed: sign in',
    'lock.sameEmail': "Subscribe with the same email you'll use to sign in.",
    'lock.blocked': 'LOCKED', 'lock.partOf': 'Part of the Pro plan',
    'lock.why': 'Modules 1 to 4 and the first 2 challenges are free forever. Pro unlocks modules 5 to 15, every other challenge and everything released later.',
    'lock.paid': 'Already subscribed?', 'lock.paidText': 'Access is granted a few minutes after the payment is confirmed. Make sure you used the same email ({email}).',
    'lock.challengePro': 'Pro challenge',
    'ch.title': 'Challenges',
    'ch.lead': 'Time to get hands-on. Each challenge uses what you saw in the lessons, and everything runs in your browser.',
    'ch.solved': 'solved', 'ch.seePro': 'See in Pro', 'ch.again': 'Play again', 'ch.start': 'Start',
    'ch.notFound': 'Challenge not found', 'ch.back': 'Back', 'ch.loadErr': "Couldn't load the challenge. Try reloading the page.",
    'ch.base': 'Based on lesson', 'ch.check': 'Check', 'ch.answer': 'your answer', 'ch.answerLabel': 'Answer',
    'ch.wrong': 'Not yet. Check again.', 'ch.right': 'Solved!', 'ch.clues': 'Clues',
    'ch.free': 'Free',
    'tool.rsa': 'RSA decryptor', 'tool.pub': 'Public key', 'tool.priv': 'Private key d', 'tool.cipher': 'Ciphertext (c)',
    'tool.ascii': 'As text (ASCII code)',
    'tool.luhn': 'Luhn calculator', 'tool.card': 'Card number', 'tool.paste': 'paste a number',
    'tool.luhnHow': 'From right to left, every other digit is doubled (underlined; if it goes over 9, subtract 9). Sum:',
    'tool.luhnOk': 'Sum is a multiple of 10: passes Luhn ✓', 'tool.luhnBad': 'Sum is not a multiple of 10: invalid ✗',
    'tool.dict': 'Dictionary attack', 'tool.hashGot': 'Captured hash', 'tool.list': 'List ({n} common passwords)',
    'tool.testing': 'Testing {i}/{n}…', 'tool.testList': 'Test the list', 'tool.hitAt': 'Matched on attempt {i}.',
    'tool.noHit': 'No password on the list matched.',
    'tool.pin': 'PIN brute force', 'tool.leaked': 'Leaked hash (SHA-256)', 'tool.testingShort': 'Testing…',
    'tool.testAll': 'Test 0000 → 9999', 'tool.tries': '{n} attempts', 'tool.pinFound': 'hash({pin}) matches! Found in {ms} ms.',
    'tool.notFound': 'Not found.',
    'tool.vig': 'Vigenère decoder', 'tool.cipherText': 'Ciphertext', 'tool.keyword': 'Keyword',
    'tool.tryFruit': 'try a fruit (in Portuguese)…', 'tool.result': 'Result',
    'tool.hashes': 'Hash check', 'tool.official': 'official:', 'tool.calc': 'Compute SHA-256', 'tool.downloaded': 'downloaded:',
    'pro.h1': 'Free to start. Pro to go deep.',
    'pro.lead': 'The basics are and will stay free. Pro is for anyone who wants to truly understand how money, the internet and scams work under the hood, and it keeps the project alive.',
    'pro.free': 'Free', 'pro.zero': 'R$ 0', 'pro.startNow': 'Start now', 'pro.popular': 'most popular',
    'pro.f1': 'Modules 1 to 4 in full: what is at stake, secret codes, public keys and HTTPS',
    'pro.f2': '22 animated, step-by-step lessons', 'pro.f3': 'The first 2 hands-on challenges', 'pro.f4': 'Progress saved in your browser',
    'pro.p1': 'Everything in Free', 'pro.p2': 'Modules 5 to 15: Wi-Fi, Brazilian scams, passwords, software, money, crypto, AI, quantum and more',
    'pro.p3': 'Every Pro challenge', 'pro.p4': 'New modules as soon as they ship', 'pro.p5': 'Cancel anytime, no fees or lock-in',
    'pro.youArePro': "You're already Pro. Thanks for the support!", 'pro.subscribe': 'Subscribe · 1st month {price}',
    'pro.kiwify': 'Monthly subscription via Kiwify. Use the same email from your purchase to sign in here.',
    'pro.priceNote': '1st month for {first} · cancel anytime', 'pro.perMonth': 'R$ 40/month',
    'faq.q1': 'How do I get access?', 'faq.a1': 'Once the payment is confirmed, Kiwify notifies our server automatically. Just click "Sign in" and use the same email from your purchase: you get an access link, no password.',
    'faq.q2': 'Why no password?', 'faq.a2': 'Passwords leak, get reused and get forgotten. The magic link is valid for 15 minutes, works only once, and our database only stores its hash (yes, like in the hash lesson).',
    'faq.q3': 'How much is it and how am I billed?', 'faq.a3': "It's a monthly subscription: the 1st month is {first} and then {price}. Billing renews automatically every month through Kiwify.",
    'faq.q4': 'How do I cancel?', 'faq.a4': "Through the purchase email Kiwify sent you (or Kiwify's buyer area). After cancelling, Pro stays active until the end of the month you already paid, with no new charge.",
    'faq.q5': 'Is there a guarantee?', 'faq.a5': "Yes: a 7-day guarantee through Kiwify. If you don't like it, request a refund there and Pro access is removed automatically.",
    'faq.q6': 'Does this teach hacking?', 'faq.a6': 'It teaches how attacks work so you can recognize and defend against them. Challenges use toy data, in your browser, never against real systems.',
    'login.h1': 'Sign in', 'login.lead': 'No password: we email you an access link.',
    'login.expired': 'This link has expired or was already used. Request a new one.', 'login.invalid': 'Invalid link. Request a new one.',
    'login.email': 'Email', 'login.ph': 'you@email.com', 'login.sending': 'Sending…', 'login.send': 'Email me an access link',
    'login.sent': "Done! If the email is right, the link arrives in a moment (check spam too). It's valid for 15 minutes.",
    'login.fail': "That didn't work. Try again.", 'login.offline': 'No connection to the server.', 'login.dev': 'Dev mode:', 'login.devLink': 'open login link',
    'acc.h1': 'Your account', 'acc.welcome': "You're signed in. Welcome!", 'acc.access': 'Access', 'acc.free': 'Free',
    'acc.until': 'Pro access until {date}. Renews automatically every month; to cancel, use your Kiwify purchase email.',
    'acc.knowPro': 'Discover Pro', 'acc.logout': 'Sign out',
    'acc.anon': "You're using it without an account. Your progress is saved only in this browser.",
    'acc.progress': 'Progress', 'acc.done': '{d} of {n} lessons completed · {s} challenge(s) solved',
    'fb.button': 'Give feedback', 'fb.title': 'Help us improve Cifrópolis',
    'fb.lead': "We're listening to the people who use the platform. It takes 1 minute.",
    'fb.rating': 'How much are you enjoying it?', 'fb.like': 'What did you like most?', 'fb.improve': 'What could we improve?',
    'fb.topic': 'About what?', 'fb.t.content': 'Lesson content', 'fb.t.anim': 'Animations', 'fb.t.challenges': 'Challenges',
    'fb.t.price': 'Price / Pro', 'fb.t.bug': 'Something broken', 'fb.t.idea': 'Lesson idea', 'fb.t.other': 'Other',
    'fb.email': 'Email for a reply (optional)', 'fb.send': 'Send feedback', 'fb.sending': 'Sending…',
    'fb.thanks': 'Thanks! Your feedback arrived and will be read.', 'fb.err': "Couldn't send it right now. Try again in a moment.",
    'fb.close': 'Close', 'fb.minChars': 'Write at least one sentence in one of the fields.', 'fb.later': 'Not now',
  },
};
