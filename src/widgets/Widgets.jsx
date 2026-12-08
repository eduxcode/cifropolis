import { useEffect, useMemo, useState } from 'react';
import { ALPHA, caesar, sha256, hexToBits, freqs, PT_FREQ, EN_FREQ, modpow } from './crypto.js';
import { useLang, locale } from '../lib/i18n.js';

/* Textos dos widgets nos dois idiomas. */
const S = {
  pt: {
    wheelAria: (k) => `Roda de César com deslocamento ${k}`, shifts: 'desloca',
    bruteTitle: 'Força bruta: teste as 25 chaves', intercepted: 'Texto interceptado', back: (k) => `voltar ${k}`,
    brutePick: 'Clique numa linha que pareça português.', bruteHit: (k) => `Achou! Chave = ${k}. Força bruta em 25 tentativas.`, bruteMiss: 'Isso não parece português… tente outra.',
    wheel: 'Roda de César', text: 'Texto', shiftKey: (k) => `Deslocamento (chave): ${k}`, ciphered: 'Cifrado',
    freqTitle: 'Análise de frequência', freqAria: 'Frequência das letras', freqText: 'texto (com o deslocamento atual)', freqRef: 'português normal',
    freqBack: (k) => `Voltar o alfabeto em: ${k}`, freqSolved: 'As barras se encaixaram e o texto virou português.', freqHint: 'Arraste até as barras azuis cobrirem as laranjas.',
    avalanche: 'Efeito avalanche', liveHash: 'SHA-256 ao vivo', diffBits: (d, p) => `Bits diferentes: ${d} de 256 (${p}%)`,
    hashNote: (n) => `${n} caracteres entram, sempre 64 saem (256 bits). Calculado agora, no seu navegador.`,
    dhTitle: (p, g) => `Diffie–Hellman com p = ${p}, g = ${g}`, secret: 'segredo', sends: 'envia', computes: 'calcula', eveSees: 'Eva vê',
    dhEve: 'Para descobrir, ela precisaria achar o expoente a tal que', dhLog: '(o logaritmo discreto).',
    dhOk: (k) => `Os dois chegaram a ${k} sem nunca enviar a ou b.`, dhBad: 'Algo deu errado.',
    rsaTitle: 'RSA com números pequenos', rsaKeys: 'Beto monta as chaves', rsaSecret: '(secretos)', pub: 'pública', priv: 'privada',
    rsaD: 'd é o número que faz e × d deixar resto 1 na divisão por φ:', rsaEnc: 'Ana cifra', message: 'mensagem', rsaDec: 'Beto decifra',
    rsaEve: (n, e, c) => `A Eva vê n = ${n}, e = ${e} e c = ${c}. Para achar d, ela precisa de φ, ou seja, de p e q: tem que fatorar ${n}. Com números de 600 dígitos, ninguém consegue.`,
    powDefault: 'Bloco 1: Ana paga 2 BTC ao Beto', powTitle: 'Seja o minerador', powBlock: 'Conteúdo do bloco',
    powDiff: (z, n) => `Dificuldade: o hash precisa começar com ${z} zero${z > 1 ? 's' : ''} (≈ ${n} tentativas)`,
    mining: 'Minerando…', mine: 'Minerar', powDone: (h) => `Achou! Qualquer um confere com UM cálculo: hash("${h}"). Mude uma letra do bloco e o trabalho todo se perde.`,
    speeds: ['um notebook (10 milhões/s)', 'uma placa de vídeo (10 bilhões/s)', 'todos os computadores da Terra (10²¹/s)'],
    lt1: 'menos de 1 segundo', units: ['anos', 'dias', 'horas', 'minutos', 'segundos'], universe: 'vezes a idade do universo',
    bruteQ: 'Quanto tempo leva testar todas as chaves?', keyBits: (b, n) => `Chave de ${b} bits = ${n} chaves possíveis`,
    bruteNote: 'Em média, acha-se a chave depois de testar metade. Cada bit a mais dobra o trabalho: 128 bits já é longe demais para qualquer máquina clássica.',
    ecbTitle: 'A mesma imagem, três jeitos', ecbModes: ['original', 'cifrada em ECB', 'cifrada em CBC/GCM'],
    ecbNote: { ecb: 'Cada bloco igual vira o mesmo bloco cifrado: as cores mudaram, mas o pinguim continua lá.', gcm: 'Cada bloco depende de um número novo (e do anterior): blocos iguais saem diferentes e a imagem vira ruído.', plain: 'A imagem original, dividida em blocos de 2 pixels.' },
  },
  en: {
    wheelAria: (k) => `Caesar wheel with shift ${k}`, shifts: 'shift',
    bruteTitle: 'Brute force: try all 25 keys', intercepted: 'Intercepted text', back: (k) => `back ${k}`,
    brutePick: 'Click a line that looks like English.', bruteHit: (k) => `Got it! Key = ${k}. Brute force in 25 tries.`, bruteMiss: "That doesn't look like English… try another.",
    wheel: 'Caesar wheel', text: 'Text', shiftKey: (k) => `Shift (key): ${k}`, ciphered: 'Encrypted',
    freqTitle: 'Frequency analysis', freqAria: 'Letter frequency', freqText: 'text (with the current shift)', freqRef: 'normal English',
    freqBack: (k) => `Shift the alphabet back by: ${k}`, freqSolved: 'The bars lined up and the text turned into English.', freqHint: 'Drag until the blue bars cover the orange ones.',
    avalanche: 'Avalanche effect', liveHash: 'Live SHA-256', diffBits: (d, p) => `Different bits: ${d} of 256 (${p}%)`,
    hashNote: (n) => `${n} characters go in, always 64 come out (256 bits). Computed right now, in your browser.`,
    dhTitle: (p, g) => `Diffie–Hellman with p = ${p}, g = ${g}`, secret: 'secret', sends: 'sends', computes: 'computes', eveSees: 'Eva sees',
    dhEve: "To find out, she'd have to find the exponent a such that", dhLog: '(the discrete logarithm).',
    dhOk: (k) => `Both reached ${k} without ever sending a or b.`, dhBad: 'Something went wrong.',
    rsaTitle: 'RSA with small numbers', rsaKeys: 'Beto builds the keys', rsaSecret: '(secret)', pub: 'public', priv: 'private',
    rsaD: 'd is the number that makes e × d leave remainder 1 when divided by φ:', rsaEnc: 'Ana encrypts', message: 'message', rsaDec: 'Beto decrypts',
    rsaEve: (n, e, c) => `Eva sees n = ${n}, e = ${e} and c = ${c}. To find d, she needs φ, that is, p and q: she has to factor ${n}. With 600-digit numbers, nobody can.`,
    powDefault: 'Block 1: Ana pays 2 BTC to Beto', powTitle: 'Be the miner', powBlock: 'Block content',
    powDiff: (z, n) => `Difficulty: the hash must start with ${z} zero${z > 1 ? 's' : ''} (≈ ${n} attempts)`,
    mining: 'Mining…', mine: 'Mine', powDone: (h) => `Found it! Anyone can check with ONE computation: hash("${h}"). Change one letter in the block and all the work is lost.`,
    speeds: ['a laptop (10 million/s)', 'a graphics card (10 billion/s)', 'every computer on Earth (10²¹/s)'],
    lt1: 'under 1 second', units: ['years', 'days', 'hours', 'minutes', 'seconds'], universe: 'times the age of the universe',
    bruteQ: 'How long does it take to try every key?', keyBits: (b, n) => `${b}-bit key = ${n} possible keys`,
    bruteNote: "On average, you find the key after trying half. Each extra bit doubles the work: 128 bits is already far beyond any classical machine.",
    ecbTitle: 'The same image, three ways', ecbModes: ['original', 'encrypted with ECB', 'encrypted with CBC/GCM'],
    ecbNote: { ecb: 'Each identical block becomes the same encrypted block: the colors changed, but the penguin is still there.', gcm: 'Each block depends on a fresh number (and the previous one): identical blocks come out different and the image turns into noise.', plain: 'The original image, split into 2-pixel blocks.' },
  },
};
const useS = () => { const lang = useLang(); return { ...S[lang === 'en' ? 'en' : 'pt'], lang, loc: locale(lang) }; };

/* ── Roda de César ─────────────────────────────────── */
function Wheel({ shift }) {
  const s = useS();
  const R1 = 118, R2 = 88;
  return (
    <svg viewBox="-150 -150 300 300" width="100%" style={{ maxWidth: 300 }} aria-label={s.wheelAria(shift)}>
      <circle r={140} fill="var(--card)" stroke="var(--ink)" strokeWidth={1.6} />
      <circle r={103} fill="var(--lime)" stroke="var(--ink)" strokeWidth={1.4} />
      <circle r={70} fill="var(--sheet)" stroke="var(--ink)" strokeWidth={1.4} />
      {ALPHA.split('').map((c, i) => {
        const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
        const inner = ALPHA[(i + shift) % 26];
        return (
          <g key={c}>
            <line x1={Math.cos(a - Math.PI / 26) * 70} y1={Math.sin(a - Math.PI / 26) * 70} x2={Math.cos(a - Math.PI / 26) * 140} y2={Math.sin(a - Math.PI / 26) * 140} stroke="var(--line-strong)" strokeWidth={0.8} />
            <text x={Math.cos(a) * R1} y={Math.sin(a) * R1 + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">{c}</text>
            <text x={Math.cos(a) * R2} y={Math.sin(a) * R2 + 4.5} textAnchor="middle" fontSize={13} fontWeight={800} fill="var(--lime-ink)">{inner}</text>
          </g>
        );
      })}
      <text y={-4} textAnchor="middle" fontSize={11} fill="var(--muted)">{s.shifts}</text>
      <text y={18} textAnchor="middle" fontSize={22} fontWeight={800} fill="var(--ink)">+{shift}</text>
    </svg>
  );
}

export function CaesarWidget({ mode = 'wheel', text: initial = '', shift: s0 = 3, plain = '' }) {
  const [text, setText] = useState(initial);
  const [shift, setShift] = useState(s0);
  const [picked, setPicked] = useState(null);
  const s = useS();
  const cipher = useMemo(() => caesar(plain, s0), [plain, s0]);

  if (mode === 'brute') {
    const correct = s0;
    return (
      <div className="widget">
        <h3>{s.bruteTitle}</h3>
        <div className="field">
          <label>{s.intercepted}</label>
          <div className="mono-out">{cipher}</div>
        </div>
        <div className="brute" role="list">
          {Array.from({ length: 25 }, (_, i) => i + 1).map((k) => (
            <button key={k} className={picked === k && k === correct ? 'hit' : ''} onClick={() => setPicked(k)} title={s.back(k)}>
              <b>−{String(k).padStart(2, '0')}</b>{caesar(cipher, -k)}
            </button>
          ))}
        </div>
        <div className={`mono-out ${picked == null ? '' : picked === correct ? 'good' : 'bad'}`}>
          {picked == null ? s.brutePick : picked === correct ? s.bruteHit(s0) : s.bruteMiss}
        </div>
      </div>
    );
  }

  return (
    <div className="widget">
      <h3>{s.wheel}</h3>
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <Wheel shift={shift} />
        <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="field">
            <label htmlFor="cz-in">{s.text}</label>
            <input id="cz-in" className="input" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="cz-k">{s.shiftKey(shift)}</label>
            <input id="cz-k" type="range" min={0} max={25} value={shift} onChange={(e) => setShift(+e.target.value)} />
          </div>
          <div className="field">
            <label>{s.ciphered}</label>
            <div className="mono-out good">{caesar(text, shift) || ' '}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Análise de frequência ─────────────────────────── */
export function FreqWidget({ plain = '', shift: s0 = 4, cipher: givenCipher, onShift }) {
  const s = useS();
  const REF = s.lang === 'en' ? EN_FREQ : PT_FREQ;
  const cipher = useMemo(() => givenCipher || caesar(plain, s0), [givenCipher, plain, s0]);
  const [k, setK] = useState(0);
  const f = useMemo(() => freqs(cipher), [cipher]);
  const decoded = caesar(cipher, -k);
  const df = freqs(decoded);
  const max = Math.max(...f, ...REF);
  const solved = !givenCipher && k === s0;
  useEffect(() => { onShift?.(k, decoded); }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="widget">
      <h3>{s.freqTitle}</h3>
      <div className="mono-out" style={{ fontSize: 12.5 }}>{decoded}</div>
      <div className="bars" aria-label={s.freqAria}>
        {ALPHA.split('').map((c, i) => (
          <div key={c}>
            <div className="bar-pair">
              <i style={{ height: `${(df[i] / max) * 100}%` }} />
              <i className="ref" style={{ height: `${(REF[i] / max) * 100}%` }} />
            </div>
            {c}
          </div>
        ))}
      </div>
      <div className="row" style={{ fontSize: 12, color: 'var(--muted)' }}>
        <span><i style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--sky-ink)', borderRadius: 2 }} /> {s.freqText}</span>
        <span><i style={{ display: 'inline-block', width: 10, height: 10, background: 'var(--rust)', opacity: 0.5, borderRadius: 2 }} /> {s.freqRef}</span>
      </div>
      <div className="field">
        <label htmlFor="fq-k">{s.freqBack(k)}</label>
        <input id="fq-k" type="range" min={0} max={25} value={k} onChange={(e) => setK(+e.target.value)} />
      </div>
      {!givenCipher && (
        <div className={`mono-out ${solved ? 'good' : ''}`}>
          {solved ? s.freqSolved : s.freqHint}
        </div>
      )}
    </div>
  );
}

/* ── Hash ao vivo ──────────────────────────────────── */
function useHash(text) {
  const [h, setH] = useState('');
  useEffect(() => {
    let live = true;
    sha256(text).then((x) => live && setH(x));
    return () => { live = false; };
  }, [text]);
  return h;
}

export function HashWidget({ mode = 'single', a: a0 = '', b: b0 = '' }) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const s = useS();
  const ha = useHash(a);
  const hb = useHash(b);
  const bitsA = ha ? hexToBits(ha) : [];
  const bitsB = hb ? hexToBits(hb) : [];
  const diff = bitsA.reduce((n, bit, i) => n + (bit !== bitsB[i] ? 1 : 0), 0);

  return (
    <div className="widget">
      <h3>{mode === 'compare' ? s.avalanche : s.liveHash}</h3>
      <div className="field">
        <label htmlFor="h-a">{s.text} {mode === 'compare' ? 'A' : ''}</label>
        <input id="h-a" className="input" value={a} maxLength={200} onChange={(e) => setA(e.target.value)} />
        <div className="mono-out">{ha}</div>
      </div>
      {mode === 'compare' && (
        <>
          <div className="field">
            <label htmlFor="h-b">{s.text} B</label>
            <input id="h-b" className="input" value={b} maxLength={200} onChange={(e) => setB(e.target.value)} />
            <div className="mono-out">{hb}</div>
          </div>
          <div className="field">
            <label>{s.diffBits(diff, Math.round((diff / 256) * 100))}</label>
            <div className="bits">
              {bitsA.map((bit, i) => <span key={i} className={bit !== bitsB[i] ? 'diff' : ''} />)}
            </div>
          </div>
        </>
      )}
      {mode === 'single' && (
        <p style={{ margin: 0, color: 'var(--muted)', fontSize: 12.5 }}>
          {s.hashNote(a.length)}
        </p>
      )}
    </div>
  );
}

/* ── Diffie–Hellman ────────────────────────────────── */
export function DHWidget({ p = 23, g = 5, a: a0 = 6, b: b0 = 15 }) {
  const [a, setA] = useState(a0);
  const [b, setB] = useState(b0);
  const s = useS();
  const A = modpow(g, a, p);
  const B = modpow(g, b, p);
  const sA = modpow(B, a, p);
  const sB = modpow(A, b, p);
  return (
    <div className="widget">
      <h3>{s.dhTitle(p, g)}</h3>
      <div className="dh-grid">
        <div className="dh-col">
          <h4>Ana</h4>
          <div className="field" style={{ minWidth: 0 }}>
            <label htmlFor="dh-a">{s.secret} a = {a}</label>
            <input id="dh-a" type="range" min={1} max={p - 2} value={a} onChange={(e) => setA(+e.target.value)} />
          </div>
          <div className="eq">{s.sends} A = {g}<sup>{a}</sup> mod {p} = <b>{A}</b></div>
          <div className="eq">{s.computes} B<sup>a</sup> = {B}<sup>{a}</sup> mod {p}</div>
          <div className="mono-out good">{s.secret} = {sA}</div>
        </div>
        <div className="dh-col" style={{ background: 'var(--violet)' }}>
          <h4>{s.eveSees}</h4>
          <div className="eq">p = {p}, g = {g}</div>
          <div className="eq">A = {A}</div>
          <div className="eq">B = {B}</div>
          <div className="mono-out">{s.secret} = ?</div>
          <div className="eq" style={{ fontSize: 11.5 }}>{s.dhEve} {g}<sup>a</sup> mod {p} = {A} {s.dhLog}</div>
        </div>
        <div className="dh-col">
          <h4>Beto</h4>
          <div className="field" style={{ minWidth: 0 }}>
            <label htmlFor="dh-b">{s.secret} b = {b}</label>
            <input id="dh-b" type="range" min={1} max={p - 2} value={b} onChange={(e) => setB(+e.target.value)} />
          </div>
          <div className="eq">{s.sends} B = {g}<sup>{b}</sup> mod {p} = <b>{B}</b></div>
          <div className="eq">{s.computes} A<sup>b</sup> = {A}<sup>{b}</sup> mod {p}</div>
          <div className="mono-out good">{s.secret} = {sB}</div>
        </div>
      </div>
      <div className={`mono-out ${sA === sB ? 'good' : 'bad'}`}>
        {sA === sB ? s.dhOk(sA) : s.dhBad}
      </div>
    </div>
  );
}

/* ── RSA de brinquedo ──────────────────────────────── */
export function RSAWidget({ p = 61, q = 53, e = 17, m: m0 = 65 }) {
  const n = p * q, phi = (p - 1) * (q - 1);
  let d = 1; while ((d * e) % phi !== 1 && d < phi) d++;
  const [m, setM] = useState(m0);
  const s = useS();
  const c = modpow(m, e, n);
  const back = modpow(c, d, n);
  return (
    <div className="widget">
      <h3>{s.rsaTitle}</h3>
      <div className="dh-grid">
        <div className="dh-col">
          <h4>{s.rsaKeys}</h4>
          <div className="eq">p = {p}, q = {q} {s.rsaSecret}</div>
          <div className="eq">n = p × q = <b>{n}</b></div>
          <div className="eq">φ = (p−1)(q−1) = {phi}</div>
          <div className="eq">{s.pub}: e = <b>{e}</b> · {s.priv}: d = <b>{d}</b></div>
          <div className="eq" style={{ fontSize: 11.5 }}>{s.rsaD} {e} × {d} = {e * d} = {Math.floor((e * d) / phi)} × {phi} + 1</div>
        </div>
        <div className="dh-col">
          <h4>{s.rsaEnc}</h4>
          <div className="field" style={{ minWidth: 0 }}>
            <label htmlFor="rsa-m">{s.message} m = {m}</label>
            <input id="rsa-m" type="range" min={2} max={n - 1} value={m} onChange={(ev) => setM(+ev.target.value)} />
          </div>
          <div className="eq">c = m<sup>e</sup> mod n = {m}<sup>{e}</sup> mod {n}</div>
          <div className="mono-out">c = {c}</div>
        </div>
        <div className="dh-col" style={{ background: 'var(--lime)' }}>
          <h4>{s.rsaDec}</h4>
          <div className="eq">m = c<sup>d</sup> mod n</div>
          <div className="eq">= {c}<sup>{d}</sup> mod {n}</div>
          <div className={`mono-out ${back === m ? 'good' : 'bad'}`}>m = {back}</div>
        </div>
      </div>
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: 12.5 }}>{s.rsaEve(n, e, c)}</p>
    </div>
  );
}

/* ── Mineração (prova de trabalho) ─────────────────── */
export function PowWidget({ data, zeros: z0 = 3 }) {
  const s = useS();
  const [text, setText] = useState(data ?? s.powDefault);
  useEffect(() => { setText(data ?? s.powDefault); }, [data, s.powDefault]);
  const [zeros, setZeros] = useState(z0);
  const [run, setRun] = useState({ s: 'idle', nonce: 0, hash: '', ms: 0 });
  const mine = async () => {
    setRun({ s: 'run', nonce: 0, hash: '', ms: 0 });
    const t0 = performance.now();
    const target = '0'.repeat(zeros);
    for (let nonce = 0; nonce < 2_000_000; nonce++) {
      const h = await sha256(`${text}|${nonce}`);
      if (h.startsWith(target)) { setRun({ s: 'done', nonce, hash: h, ms: performance.now() - t0 }); return; }
      if (nonce % 400 === 0) { setRun({ s: 'run', nonce, hash: h, ms: performance.now() - t0 }); await new Promise((r) => setTimeout(r)); }
    }
    setRun((r) => ({ ...r, s: 'fail' }));
  };
  return (
    <div className="widget">
      <h3>{s.powTitle}</h3>
      <div className="field">
        <label htmlFor="pow-t">{s.powBlock}</label>
        <input id="pow-t" className="input" value={text} maxLength={80} onChange={(e) => { setText(e.target.value); setRun({ s: 'idle', nonce: 0, hash: '', ms: 0 }); }} />
      </div>
      <div className="field">
        <label htmlFor="pow-z">{s.powDiff(zeros, (16 ** zeros).toLocaleString(s.loc))}</label>
        <input id="pow-z" type="range" min={1} max={5} value={zeros} onChange={(e) => setZeros(+e.target.value)} />
      </div>
      <div className="row">
        <button className="btn primary" onClick={mine} disabled={run.s === 'run'}>{run.s === 'run' ? s.mining : s.mine}</button>
        <span style={{ color: 'var(--muted)' }}>nonce {run.nonce.toLocaleString(s.loc)}{run.ms ? ` · ${(run.ms / 1000).toFixed(1)} s` : ''}</span>
      </div>
      {run.hash && <div className={`mono-out ${run.s === 'done' ? 'good' : ''}`}>{run.hash}</div>}
      {run.s === 'done' && <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>{s.powDone(`${text}|${run.nonce}`)}</p>}
    </div>
  );
}

/* ── Quanto tempo leva a força bruta ───────────────── */
const SPEEDS = [1e7, 1e10, 1e21];
const UNIT_SECONDS = [31557600, 86400, 3600, 60, 1];
function human(seconds, s) {
  if (seconds < 1) return s.lt1;
  for (let i = 0; i < UNIT_SECONDS.length; i++) if (seconds >= UNIT_SECONDS[i]) {
    const v = seconds / UNIT_SECONDS[i];
    if (i === 0 && v > 1e6) {
      const universe = v / 1.38e10;
      return universe > 1 ? `${universe.toExponential(1).replace('e+', ' × 10^')} ${s.universe}` : `${v.toExponential(1).replace('e+', ' × 10^')} ${s.units[0]}`;
    }
    return `${v.toLocaleString(s.loc, { maximumFractionDigits: 1 })} ${s.units[i]}`;
  }
  return '';
}
export function BruteWidget({ bits: b0 = 40 }) {
  const [bits, setBits] = useState(b0);
  const s = useS();
  return (
    <div className="widget">
      <h3>{s.bruteQ}</h3>
      <div className="field">
        <label htmlFor="bf-b">{s.keyBits(bits, bits <= 60 ? (2 ** bits).toLocaleString(s.loc) : `2^${bits}`)}</label>
        <input id="bf-b" type="range" min={8} max={256} step={8} value={bits} onChange={(e) => setBits(+e.target.value)} />
      </div>
      {SPEEDS.map((rate, i) => (
        <div key={rate} className="eq" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span>{s.speeds[i]}</span><b>{human(2 ** bits / rate / 2, s)}</b>
        </div>
      ))}
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: 12.5 }}>{s.bruteNote}</p>
    </div>
  );
}

/* ── O pinguim do ECB ──────────────────────────────── */
const PENGUIN = [
  '................', '......####......', '.....######.....', '....##o##o##....', '....###vv###....', '...####..####...',
  '...###....###...', '..###......###..', '..###......###..', '...###....###...', '....###..###....', '.....vv..vv.....',
];
function mix(x) { x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); x = Math.imul(x ^ (x >>> 16), 0x45d9f3b); return (x ^ (x >>> 16)) >>> 0; }
export function EcbWidget() {
  const [mode, setMode] = useState('plain');
  const s = useS();
  const code = { '.': 1, '#': 2, o: 3, v: 4 };
  const pal = ['#fffaf2', '#1d1b18', '#ffffff', '#f2a53a'];
  const cells = [];
  let prev = 7;
  PENGUIN.forEach((row, y) => {
    for (let x = 0; x < 16; x += 2) {
      const block = code[row[x]] * 10 + code[row[x + 1]];
      let colors;
      if (mode === 'plain') colors = [pal[code[row[x]] - 1], pal[code[row[x + 1]] - 1]];
      else {
        const v = mode === 'ecb' ? mix(block * 2654435761) : (prev = mix(block ^ prev ^ (y * 131 + x)));
        colors = [`hsl(${v % 360} 55% ${35 + (v >> 9) % 40}%)`, `hsl(${(v >> 3) % 360} 55% ${35 + (v >> 13) % 40}%)`];
      }
      cells.push(<rect key={`${y}-${x}`} x={x * 10} y={y * 10} width={10} height={10} fill={colors[0]} />, <rect key={`${y}-${x}b`} x={x * 10 + 10} y={y * 10} width={10} height={10} fill={colors[1]} />);
    }
  });
  return (
    <div className="widget">
      <h3>{s.ecbTitle}</h3>
      <div className="row">
        {['plain', 'ecb', 'gcm'].map((k, i) => [k, s.ecbModes[i]]).map(([k, t]) => (
          <button key={k} className={`btn sm${mode === k ? ' primary' : ''}`} onClick={() => setMode(k)}>{t}</button>
        ))}
      </div>
      <svg viewBox="0 0 160 120" width="100%" style={{ maxWidth: 360, border: '1.5px solid var(--ink)', borderRadius: 8, imageRendering: 'pixelated' }}>{cells}</svg>
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: 12.5 }}>
        {s.ecbNote[mode]}
      </p>
    </div>
  );
}

export const WIDGETS = { caesar: CaesarWidget, freq: FreqWidget, hash: HashWidget, dh: DHWidget, rsa: RSAWidget, pow: PowWidget, brute: BruteWidget, ecb: EcbWidget };
