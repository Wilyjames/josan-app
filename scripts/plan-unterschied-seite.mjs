// Schreibt seite/plan-unterschied.js: der gemeinsame Teil aus src/lib/planUnterschied1224.js, wörtlich, plus die Lesung der Stadt.
//   node scripts/plan-unterschied-seite.mjs          (ein Test vergleicht beide Texte)
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const W = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), ZIEL = "docs/plan-1217/planspiel-direkt-1223/seite/plan-unterschied.js";
export function seiteText() {
  const t = fs.readFileSync(path.join(W, "src/lib/planUnterschied1224.js"), "utf8"), m = /\/\* <gemeinsam> \*\/\n([\s\S]*?)\/\* <\/gemeinsam> \*\//.exec(t);
  return `/* ---------- PLÄNE IM VERGLEICH: je Plan eine Zeile, was ihn von den anderen unterscheidet (ZWILLING-SMART-4, 24.12.2026) ----------
   Erzeugt von scripts/plan-unterschied-seite.mjs aus src/lib/planUnterschied1224.js: dieselbe Funktion wie „Ein Ziel, drei Pläne“ in der App. Hier nichts von Hand ändern.
   Gelesen wird nur, was der Vorschlag schon trägt (o.x.wahl) und was KOSTEN.von dafür gerechnet hat. Beträge nur, wenn KOSTEN.darf() es erlaubt. */
const PLANUNTERSCHIED = (() => {
/* <gemeinsam> */
${m[1]}/* </gemeinsam> */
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
`;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { fs.writeFileSync(path.join(W, ZIEL), seiteText()); console.log("geschrieben: " + ZIEL); }
