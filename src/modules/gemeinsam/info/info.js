// INFO-STANDARD (ordre du Chef, 23.12.2026) — UNE information qui sert : les sept réponses, l'ordre, les groupes. PUR : ni lecture, ni horloge.
// Un « Punkt » : { id, gruppe: "jetzt"|"heute"|"woche"|"spaeter", was, wen, seit, bis, warum, folge, tun: { text, dran, ziel }, woher,
//                  ueberfaellig: true (la date de `seit` est l'échéance dépassée : « überfällig seit … », `bis` ne se redit pas),
//                  stunden, personen, bisZeit (ISO, pour l'ordre), anzahl, einheit, eintraege: [{ id, text, ziel }], ergaenzen: { <champ>: { text, ziel } } }
// Tous les textes arrivent faits. Ce que l'app ne sait pas reste vide : la ligne le dit avec les mots de FEHLT, jamais une case vide.
export const GRUPPEN = Object.freeze([["jetzt", "Passiert gerade"], ["heute", "Heute noch zu retten"], ["woche", "Diese Woche"], ["spaeter", "Später"]]);
export const FRAGEN = Object.freeze([["wen", "Wen es trifft"], ["zeit", "Seit wann, bis wann"], ["warum", "Warum"], ["folge", "Wenn niemand etwas tut"], ["tun", "Was tun"], ["woher", "Woher wir das wissen"]]);
export const FEHLT = Object.freeze({ was: "Ohne Bezeichnung", wen: "Betroffene nicht eingetragen", seit: "Beginn nicht eingetragen", bis: "Frist nicht eingetragen", warum: "Grund nicht eingetragen", folge: "Folge nicht berechnet", tun: "Nächster Schritt nicht eingetragen", dran: "Zuständig nicht eingetragen", woher: "Quelle nicht eingetragen" });
/** Au-delà : groupes repliables avec leur compte, et la recherche en haut. */
export const VIELE = 12;

const T = (x) => String(x ?? "").replace(/\s+/g, " ").trim();
/** Une date ISO oubliée dans un texte se lit TT.MM.JJJJ. */
export const deDatum = (t) => T(t).replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3.$2.$1");
const mit = (wort, x) => { const t = deDatum(x); return !t ? "" : /^(seit|bis|ab|vor|überfällig|letzte)(?=\s|$)/i.test(t) ? t : `${wort} ${t}`; };

/** Les sept réponses, prêtes à écrire : { was, kurz, folge, antworten: [{ frage, text, da, ergaenzen }], fehlt: [champs] } */
export function antworten(p) {
  const tun = (p && p.tun) || {}, e = (p && p.ergaenzen) || {}, seit = `${p.ueberfaellig && T(p.seit) ? "überfällig " : ""}${mit("seit", p.seit)}`, bis = p.ueberfaellig && T(p.seit) ? null : mit("bis", p.bis), feld = (k) => deDatum(p[k]);
  const zeit = [seit || FEHLT.seit, ...(bis === null ? [] : [bis || FEHLT.bis])], dran = T(tun.dran), schritt = deDatum(tun.text);
  const wert = { wen: feld("wen"), warum: feld("warum"), folge: feld("folge"), woher: feld("woher"), zeit: zeit.join(", "), tun: `${schritt || FEHLT.tun} · ${dran ? `dran: ${dran}` : FEHLT.dran}` };
  const fehlt = [...["was", "wen", "warum", "folge", "woher"].filter((k) => !feld(k)), ...(seit ? [] : ["seit"]), ...(bis || bis === null ? [] : ["bis"]), ...(schritt ? [] : ["tun"]), ...(dran ? [] : ["dran"])];
  const da = { zeit: !!(seit && (bis || bis === null)), tun: !!(schritt && dran) }, felder = { zeit: ["seit", "bis"], tun: ["tun", "dran"] };
  return { was: feld("was") || FEHLT.was, kurz: [seit, bis].filter(Boolean).join(", ") || "Zeit nicht eingetragen", folge: feld("folge") || FEHLT.folge, folgeDa: !!feld("folge"), fehlt,
    antworten: FRAGEN.map(([k, frage]) => ({ k, frage, text: wert[k] || FEHLT[k], da: k in da ? da[k] : !!wert[k], ergaenzen: (felder[k] || [k]).filter((f) => fehlt.includes(f)).map((f) => e[f]).find(Boolean) || null })) };
}
/** Combien des sept questions ont une réponse (la preuve demandée par INFO-STANDARD, 6). */
export const zaehlen = (p) => antworten(p).antworten.filter((a) => a.da).length + (T(p.was) ? 1 : 0);

const rang = (p) => { const i = GRUPPEN.findIndex(([k]) => k === p.gruppe); return i < 0 ? GRUPPEN.length - 1 : i; }, z = (x) => (Number.isFinite(x) ? x : 0);
/** L'ordre du Chef : le groupe, la perte la plus grande (heures, puis personnes), l'échéance la plus proche. À égalité, l'ordre reçu. */
export const ordnen = (punkte) => (punkte || []).filter(Boolean).map((p, i) => [p, i]).sort(([a, i], [b, j]) => rang(a) - rang(b) || z(b.stunden) - z(a.stunden) || z(b.personen) - z(a.personen) || String(a.bisZeit || "9999").localeCompare(String(b.bisZeit || "9999")) || i - j).map(([p]) => p);
/** Ce que la liste montre en premier (la ligne fermée d'une carte l'annonce). */
export const erster = (punkte) => { const p = ordnen(punkte)[0]; return p ? T(p.was) : ""; };
export function gruppieren(punkte) { const l = ordnen(punkte); return GRUPPEN.map(([k, titel], i) => ({ k, titel, punkte: l.filter((p) => rang(p) === i) })).filter((g) => g.punkte.length); }
export const suchen = (punkte, wort) => { const w = T(wort).toLocaleLowerCase("de").split(" ").filter(Boolean); return !w.length ? punkte : punkte.filter((p) => { const t = [p.was, p.wen, p.warum, p.folge, p.tun && p.tun.text, p.tun && p.tun.dran, ...(p.eintraege || []).map((e) => e && e.text)].map(T).join(" ").toLocaleLowerCase("de"); return w.every((x) => t.includes(x)); }); };
