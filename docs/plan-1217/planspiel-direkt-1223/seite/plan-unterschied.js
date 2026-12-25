/* ---------- PLÄNE IM VERGLEICH: je Plan eine Zeile, was ihn von den anderen unterscheidet (ZWILLING-SMART-4, 24.12.2026) ----------
   Erzeugt von scripts/plan-unterschied-seite.mjs aus src/lib/planUnterschied1224.js: dieselbe Funktion wie „Ein Ziel, drei Pläne“ in der App. Hier nichts von Hand ändern.
   Gelesen wird nur, was der Vorschlag schon trägt (o.x.wahl) und was KOSTEN.von dafür gerechnet hat. Beträge nur, wenn KOSTEN.darf() es erlaubt. */
const PLANUNTERSCHIED = (() => {
/* <gemeinsam> */
const puLISTE = (x) => (Array.isArray(x) ? x : []);
const puWER = (s) => puLISTE(s && s.personen).map((p) => `${p.rolle || ""}:${p.id}`).sort().join("+");
const puWAGEN = (s) => (s && s.fahrzeug ? String(s.fahrzeug.id) : "");
const puZEICHEN = (s) => [s.id, puWER(s), puWAGEN(s), s.fahrzeug ? s.fahrzeug.fahrer ?? "" : "", s.sonst || ""].join("|");
/** Zwei Pläne sind gleich, wenn jede Schicht dieselben Personen, dasselbe Fahrzeug, denselben Fahrer und denselben Rest hat. Eine nicht gelesene Person (id null) ist nie gleich. */
function planGleich(a, b) {
  const x = puLISTE(a && a.schichten), y = puLISTE(b && b.schichten);
  if (!x.length || x.length !== y.length || [...x, ...y].some((s) => puLISTE(s.personen).some((p) => p.id == null) || (s.fahrzeug && s.fahrzeug.id == null))) return false;
  return x.map(puZEICHEN).sort().join(";") === y.map(puZEICHEN).sort().join(";");
}
/** Jede Person und jedes Fahrzeug eines Plans, einmal: Kennung → Name. */
const puPERSONEN = (p) => new Map(puLISTE(p && p.schichten).flatMap((s) => puLISTE(s.personen)).filter((x) => x.id != null).map((x) => [String(x.id), x.name]));
const puFAHRZEUGE = (p) => new Map(puLISTE(p && p.schichten).map((s) => s.fahrzeug).filter((f) => f && f.id != null).map((f) => [String(f.id), f.name]));
const puOHNE = (a, b) => [...a].filter(([id]) => !b.has(id)).map(([, n]) => n);
const puNAMEN = (l) => (l.length > 2 ? `${l[0]} und ${l.length - 1} weitere` : l.join(" und "));
/** « Linus statt Abdel », « zusätzlich Linus », « ohne Abdel » ; ab drei der erste Name und die Zahl. */
function puTAUSCH(mein, sein, wort) {
  if (mein.length && sein.length) return mein.length > 2 || sein.length > 2 ? `${mein.length} ${mein.length === 1 ? (wort === "Personen" ? "andere Person" : "anderes Fahrzeug") : `andere ${wort}`}, darunter ${mein[0]}` : `${mein.join(" und ")} statt ${sein.join(" und ")}`;
  return mein.length ? `zusätzlich ${puNAMEN(mein)}` : sein.length ? `ohne ${puNAMEN(sein)}` : "";
}
const puDAUER = (m) => { const h = Math.floor(m / 60), r = Math.round(m % 60); return r === 60 ? `${h + 1} Std.` : [h ? `${h} Std.` : "", r ? `${r} Min.` : ""].filter(Boolean).join(" "); };
const puZAHL = (n) => typeof n === "number" && Number.isFinite(n);
/** Der Weg eines Plans gegen einen anderen: zuerst der Betrag, sonst die Fahrzeit, sonst die Kilometer. Nur, was beide Pläne ganz kennen. */
function puWEG(p, q, betraege) {
  const etwa = p.geschaetzt || q.geschaetzt ? "etwa " : "";
  if (betraege && puZAHL(p.eur) && puZAHL(q.eur) && Math.round(p.eur) !== Math.round(q.eur)) { const d = p.eur - q.eur; return `${etwa}${betraege(Math.abs(d))} ${d < 0 ? "weniger" : "mehr"}`; }
  if (puZAHL(p.wegMin) && puZAHL(q.wegMin) && Math.round(p.wegMin) !== Math.round(q.wegMin)) { const d = Math.round(p.wegMin) - Math.round(q.wegMin); return `${etwa}${puDAUER(Math.abs(d))} ${d < 0 ? "weniger" : "mehr"} Fahrt`; }
  if (puZAHL(p.km) && puZAHL(q.km) && Math.round(p.km) !== Math.round(q.km)) { const d = Math.round(p.km) - Math.round(q.km); return `${etwa}${Math.abs(d).toLocaleString("de-DE")} km ${d < 0 ? "weniger" : "mehr"} Fahrt`; }
  return "";
}
/** Dieselben Personen und Fahrzeuge, aber anders verteilt: die erste Schicht, die sich unterscheidet, und wie viele noch. */
function puVERTEILT(p, q) {
  const da = new Map(puLISTE(q.schichten).map((s) => [s.id, s])), hier = new Set(puLISTE(p.schichten).map((s) => s.id)), anders = [];
  const namen = (s) => new Map(puLISTE(s && s.personen).filter((x) => x.id != null).map((x) => [String(x.id), x.name]));
  for (const s of puLISTE(p.schichten)) {
    const g = da.get(s.id);
    if (!g) { anders.push(`${s.wo} ist dabei`); continue; }
    if (puZEICHEN(s) === puZEICHEN(g)) continue;
    const t = [puTAUSCH(puOHNE(namen(s), namen(g)), puOHNE(namen(g), namen(s)), "Personen"),
      puWAGEN(s) !== puWAGEN(g) ? (s.fahrzeug && g.fahrzeug ? `${s.fahrzeug.name} statt ${g.fahrzeug.name}` : s.fahrzeug ? `mit ${s.fahrzeug.name}` : `ohne ${g.fahrzeug.name}`) : ""].filter(Boolean).join(", ");
    anders.push(`${s.wo}: ${t || (puWER(s) !== puWER(g) ? "die Aufgaben sind getauscht" : s.fahrzeug && g.fahrzeug && s.fahrzeug.fahrer !== g.fahrzeug.fahrer ? "eine andere Person fährt" : "Bett oder Mitfahrt ist anders")}`);
  }
  for (const s of puLISTE(q.schichten)) if (!hier.has(s.id)) anders.push(`${s.wo} bleibt offen`);
  return !anders.length ? "" : anders[0] + (anders.length > 1 ? `, dazu ${anders.length - 1} ${anders.length === 2 ? "weitere Schicht" : "weitere Schichten"} anders` : "");
}
function puZEILE(p, q, wort, betraege) {
  const wer = puTAUSCH(puOHNE(puPERSONEN(p), puPERSONEN(q)), puOHNE(puPERSONEN(q), puPERSONEN(p)), "Personen");
  const womit = puTAUSCH(puOHNE(puFAHRZEUGE(p), puFAHRZEUGE(q)), puOHNE(puFAHRZEUGE(q), puFAHRZEUGE(p)), "Fahrzeuge");
  const d = puZAHL(p.minuten) && puZAHL(q.minuten) ? Math.round(p.minuten) - Math.round(q.minuten) : 0;
  const t = [wer, womit, d ? `${puDAUER(Math.abs(d))} ${d > 0 ? "mehr" : "weniger"} besetzt` : "", puWEG(p, q, betraege)].filter(Boolean);
  if (!wer && !womit) { const v = puVERTEILT(p, q); if (v) t.unshift(v); }
  return t.length ? `Anders als ${wort}: ${t.join(", ")}.` : "";
}
/**
 * Je Plan eine Zeile. Der erste sagt, was nur er hat (Name, Fahrzeug, kürzester Weg) ; die anderen sagen, was sie vom ersten unterscheidet.
 * `namen` : wie die Pläne auf dem Schirm heißen ; `betraege` : nur wenn diese Person Beträge sehen darf, dann die Schreibweise des Schirms (Zahl → Text mit €).
 */
function planUnterschiede(plaene, { namen = null, betraege = null } = {}) {
  const l = puLISTE(plaene), wort = (i) => (namen && namen[i]) || `Plan ${"ABCDEF"[i] || i + 1}`;
  if (l.length < 2) return l.map(() => "");
  const andere = l.slice(1), nur = (f) => { const x = [...f(l[0])].filter(([id]) => andere.every((q) => !f(q).has(id))).map(([, n]) => n); return x.length ? puNAMEN(x) : ""; };
  const weg = andere.map((q) => puWEG(l[0], q, betraege)), art = [/€ weniger$/, / weniger Fahrt$/].findIndex((r) => weg.every((t) => r.test(t)));
  const kopf = [nur(puPERSONEN), nur(puFAHRZEUGE)].filter(Boolean).join(", ");
  const erste = [kopf ? `Nur hier: ${kopf}.` : "", ["Die wenigsten Kosten.", "Der kürzeste Weg."][art] || ""].filter(Boolean).join(" ");
  /* Gegen den ersten Plan ; sagt ein früherer schon denselben Satz, gegen diesen früheren: so steht nie zweimal dasselbe da. */
  const zeilen = [andere.length > 1 && erste ? erste : puZEILE(l[0], l[1], wort(1), betraege)];
  for (let i = 1; i < l.length; i++) { let z = ""; for (let j = 0; j < i; j++) { z = puZEILE(l[i], l[j], wort(j), betraege); if (z && !zeilen.includes(z)) break; } zeilen.push(z); }
  return zeilen;
}
/* </gemeinsam> */
  /* Ein Name, den die App nicht gelesen hat, wird nie verglichen (id null). */
  const lesen = x => ({ schichten: (x.wahl || []).map(s => ({ id: s.id, wo: uhrM(s.von).split(', ')[0] + ', ' + s.bn,
    personen: (s.bes || []).map(q => ({ id: q.p >= 0 || q.p < -100 ? q.p : null, name: NM(q.p), rolle: q.fn })),
    fahrzeug: s.fz && s.fz.art !== 'bleibt' ? { id: s.fz.f >= 0 ? s.fz.f : null, name: FZN(s.fz.f), fahrer: s.fz.fahrer } : null,
    sonst: (s.bes || []).map(q => q.p + ':' + (q.uk ? q.uk.art + q.uk.text : '') + ':' + (q.fahrt ? q.fahrt.art + q.fahrt.text : '')).sort().join('+') })) });
  /* Der Weg: die ganze Woche, hin und zurück. Fehlt eine Entfernung oder eine Fahrzeit, wird sie nicht verglichen. */
  const weg = x => { const k = KOSTEN.von(x), z = k.z || []; return { eur: k.unvoll ? null : k.eur, km: k.ohneKm ? null : k.km, wegMin: z.every(q => q.zeit != null) ? z.reduce((n, q) => n + q.zeit * 2 * q.fahrten, 0) : null, geschaetzt: !!k.gesch }; };
  const plan = o => ({ ...lesen(o.x), ...weg(o.x), minuten: Math.round(o.std * 60) });
  return { gleich: (a, b) => planGleich(lesen(a), lesen(b)), zeilen: l => planUnterschiede(l.map(plan), { namen: l.map(o => o.t), betraege: KOSTEN.darf() && (v => Math.round(v).toLocaleString('de-DE') + ' €') }) };
})();
