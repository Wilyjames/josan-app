// ============================================================
//  PLANSPIEL 1222 · heute/ — L'ÉCART ENTRE L'APP ET LA VILLE, entrée par entrée (AU-5.12, 2.5, 7.1). Pur : rend une liste, n'écrit rien.
//  Six sortes : entrée absente, identité double, route cassée, geste sans responsable, traduction manquante, plus vieux que sa source.
//  Lancé par scripts/c2-plan-heute/abweichung.mjs avant chaque pose, et par le banc. Jamais chargé par l'app.
//  Une exception est écrite dans scripts/c2-plan-heute/ausnahmen.json avec sa raison ; une exception qui ne sert plus est elle-même un écart.
// ============================================================
import KAT from "../../../lesen/ablaeufeKatalog1217.gen.json";
import { DROLE_LABEL, ansichtenVon } from "../../../../../lib/roles.js";
import { MODUL_KARTE } from "../../../../zwillingRegler/etape5/modulKarte.js";
import { SONDER } from "../../../../signale1216/signalPlan.js";
import { heuteBauen } from "./einbauen.js";
import { stadtPruefen, belegePruefen } from "./pruefen.js";
import { BELEG_WEGE } from "../belege/wege.js";
import { INNEN_SCHALTER } from "../../innen.js";
import { TITEL, NAME, SIGNAL_ZIEL } from "./titel.js";

export const ARTEN = Object.freeze({ fehlt: "Entrée absente", doppelt: "Identité double", weg: "Route cassée", ohne: "Geste sans responsable", wort: "Traduction manquante", alt: "Plus vieux que sa source" });
const WER = new Set([...Object.keys(DROLE_LABEL), "mitarbeiter", "system", "jedes"]);
/** Un mot du code à l'écran : souligné, deux-points collé, chemin, umlaut écrit « ae », accent français, nom de fonction. */
export const TECHNISCH = /_|[a-z]:[a-z]|\w\/\w+\.\w|\b\w+\.(jsx?|sql)\b|\b[a-z]+[a-z][A-Z][a-z]+|\w(ae|oe)(?=[nrst])|[éèêàç]|undefined|\bnull\b|\bfaelle|\buebersicht|\bfuer\b/;
const ERLAUBT = /\bArbZG\b|\bWhatsApp\b|\bSharePoint\b|\bMwSt\b|\bIsrael\b|\bMichael\b/g;
const code = (g) => String(g || "").split(".").pop().replace(/([a-zäöü])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
/** Un titre tiré du nom du geste se lit s'il finit par un verbe et si ses noms portent leur majuscule (« Ziel anlegen »), pas « Folge schritt ausführen ». */
const KLEIN = new Set("an als alle allen am auf direkt erhalten je ungelesen aus bei das dem den der die ein eine einen einzeln erneut für gelesen gesendet im in ins manuell mit nach neu nicht per und unter von vor wieder zu zum zur zurück".split(" "));
const liestSich = (t) => { const w = String(t).split(/\s+/); return (w.length > 1 || !["Purgen", "Handeln", "Informationen", "Dispatch"].includes(t)) && /n$/.test(w[w.length - 1]) && w.slice(1, -1).every((x) => /^[A-ZÄÖÜ]/.test(x) || KLEIN.has(x)); };
const doppelte = (l, k) => { const m = new Map(); for (const x of l) { const s = k(x); m.set(s, (m.get(s) || 0) + 1); } return [...m].filter(([, n]) => n > 1); };

/** Chaque signal et chaque Ablauf, retrouvé : sur la carte (sa fiche), dans un bâtiment, sur un chemin dont chaque bout existe. */
export function wiedergefunden(H = heuteBauen({ karte: null, kat: KAT })) {
  const da = (id) => (id.startsWith("prof.") ? !!DROLE_LABEL[id.slice(5)] || id === "prof.mitarbeiter" : id.startsWith("org.") || !!H.schicht.info(id));
  const fehler = [], zeile = (id, haus) => {
    const i = H.schicht.info(id); if (!i || !i.name) { fehler.push([id, "carte"]); return 0; }
    if (!haus) { fehler.push([id, "bâtiment"]); return 0; }
    const tot = H.schicht.bezug(id).filter((x) => !da(x)); if (tot.length) { fehler.push([id, `chemin vers ${tot.join(", ")}`]); return 0; }
    return 1;
  };
  const inHaus = new Set([...Object.keys(DROLE_LABEL), "mitarbeiter"].flatMap((p) => H.vonProfil(p).map((a) => a.id)));
  for (const a of H.ablaeufe) if (a.schritte.some((s) => s.ort || s.system)) inHaus.add(a.id);   // porté par l'app elle-même : le bâtiment des Hände
  // un signal sans profil fixe va à « wer den Schritt trägt » : il est dans le bâtiment de chacun
  const signale = H.signale.reduce((n, s) => n + zeile(`sig.${s.typ}`, s.an.length || s.anRoh.some((x) => SONDER.includes(x))), 0);
  const ablaeufe = H.ablaeufe.reduce((n, a) => n + zeile(`abl.${a.id}`, inHaus.has(a.id)), 0);
  const lohn = H.lohn.reduce((n, a) => n + zeile(`abl.${a.id}`, true), 0);   // paie : le nom seul, chez la Lohnbuchhaltung
  return { signale, ablaeufe, lohn, soll: H.zahlen, fehler };
}

/**
 * @param q { daten, felder, gesten: relevé du code du jour, stand: relevé figé { gesten: { clé: profil } }, frisch: [{ datei, grund }] }
 * @returns [{ art, id, text }]
 */
export function abweichungen({ daten, felder, gesten = [], stand = { gesten: {} }, frisch = [] }) {
  const aus = [], sag = (art, id, text) => aus.push({ art, id, text }), H = heuteBauen({ karte: null, kat: KAT });
  // 1. entrée absente (bureau, app Mitarbeiter, pièces reçues)
  for (const x of [...stadtPruefen(daten), ...belegePruefen(felder)]) sag("fehlt", x.split(" : ")[0], x);
  const heute = new Map(gesten.map((g) => [`${g.datei}#${g.funktion}`, g]));
  if (gesten.length) {
    for (const [k, g] of heute) if (!(k in stand.gesten)) sag("fehlt", k, `${g.profil === "mitarbeiter" ? "App Mitarbeiter" : "App bureau"} : un geste neuf, le catalogue de la ville ne le connaît pas (écran ${g.schirm || "inconnu"})`);
    for (const k of Object.keys(stand.gesten)) if (!heute.has(k)) sag("weg", k, "le geste n'existe plus dans le code (renommé ou retiré), le catalogue le montre encore");
  }
  for (const [id, wo] of wiedergefunden(H).fehler) sag(wo.startsWith("chemin") ? "weg" : "fehlt", id, `pas retrouvé : ${wo}`);
  // 2. identité double
  for (const [was, l] of [["Signal", H.signale.map((s) => s.typ)], ["Ablauf", KAT.ablaeufe.map((a) => a.id)], ["Beleg", BELEG_WEGE.map((w) => w.id)]]) for (const [x, n] of doppelte(l, (y) => y)) sag("doppelt", x, `${was} : ${n} fois la même identité`);
  for (const [name, n] of doppelte([...H.signale.map((s) => `Signal « ${s.name} »`), ...KAT.ablaeufe.filter((a) => !a.lohn).map((a) => `Ablauf « ${(H.schicht.info(`abl.${a.id}`) || a).name} »`)], (y) => y)) sag("doppelt", name, `${n} entrées portent le même nom`);
  // 3. route cassée
  const ids = new Set(KAT.ablaeufe.map((a) => a.id));
  for (const a of KAT.ablaeufe) for (const w of a.weiter || []) if (!ids.has(w)) sag("weg", `${a.id} → ${w}`, "la suite de cet Ablauf n'existe pas");
  for (const s of H.signale) if (!s.jederSchritt && !s.ohneAblauf) { if (!s.ziel) sag("weg", `sig.${s.typ}`, "aucun Ablauf, et aucune raison écrite dans signalPlan.js"); else if (s.ziel.nr == null && !SIGNAL_ZIEL[s.typ]) sag("weg", `sig.${s.typ}`, `l'Ablauf « ${s.ziel.name} » existe, le pas visé n'y porte plus de nom`); }
  const vues = new Set(Object.keys(DROLE_LABEL).flatMap((p) => [...(ansichtenVon(p) || [])]));
  for (const v of Object.keys(MODUL_KARTE)) if (!vues.has(v)) sag("weg", `module ${v}`, "aucun profil n'ouvre cet écran");
  for (const w of BELEG_WEGE) if (!INNEN_SCHALTER[w.domaene]) sag("weg", `beleg.${w.id}`, `bâtiment inconnu : ${w.domaene}`);
  // 4. geste sans responsable
  for (const a of KAT.ablaeufe) for (const s of a.schritte || []) if (!WER.has(s.profil) && !a.lohn) sag("ohne", `${a.id}#${s.nr}`, `profil inconnu : ${s.profil || "aucun"}`);
  for (const s of H.signale) if (!s.anRoh.length) sag("ohne", `sig.${s.typ}`, "aucun destinataire");
  for (const w of BELEG_WEGE) if (w.bleibt && !w.prueft.length) sag("ohne", `beleg.${w.id}`, `${w.name} : gardé, personne ne le contrôle`);
  // 5. traduction manquante : ce que la ville écrit vraiment
  const wort = (id, t) => { if (!t || TECHNISCH.test(String(t).replace(ERLAUBT, ""))) sag("wort", id, `« ${t || "sans nom"} »`); };
  for (const id of Object.keys(TITEL)) { const [a, n] = id.split("#"), k = KAT.ablaeufe.find((x) => x.id === a); if (!k || !(k.schritte || []).some((s) => s.nr === Number(n))) sag("weg", id, "titel.js nomme un pas qui n'existe plus"); }
  for (const id of [...Object.keys(NAME), ...Object.values(SIGNAL_ZIEL)]) if (!ids.has(id)) sag("weg", id, "titel.js nomme un Ablauf qui n'existe plus");
  for (const s of H.signale) wort(`sig.${s.typ}`, s.name);
  for (const a of H.lohn) wort(`abl.${a.id}`, a.name);
  const kat = new Map(KAT.ablaeufe.map((a) => [a.id, a]));
  for (const a of H.ablaeufe) { wort(`abl.${a.id}`, a.name);
    for (const s of a.schritte) { const k = ((kat.get(a.id) || {}).schritte || []).find((x) => x.nr === s.nr), id = `${a.id}#${s.nr}`;
      if (k && k.gesteId && String(k.titel).toLowerCase() === code(k.gesteId) && s.titel !== TITEL[id] && !liestSich(s.titel)) sag("wort", id, `« ${s.titel} » : le nom du code, pas un titre`); else wort(id, s.titel); } }
  // 6. plus vieux que sa source
  for (const f of frisch) sag("alt", f.datei, f.grund);
  return aus;
}
/** Ôte les exceptions justifiées ; une exception sans raison ou qui ne sert plus reste un écart. */
export function ohneAusnahmen(liste, ausnahmen = []) {
  const k = (x) => `${x.art}|${x.id}`, da = new Map(ausnahmen.map((a) => [k(a), a])), dient = new Set();
  const offen = liste.filter((x) => { const a = da.get(k(x)); if (a) dient.add(k(x)); return !(a && String(a.grund || "").trim().length > 9); });
  for (const a of ausnahmen) if (!dient.has(k(a))) offen.push({ art: a.art, id: a.id, text: "exception devenue inutile : à retirer de ausnahmen.json" });
  return { offen, bekannt: liste.length - liste.filter((x) => offen.includes(x)).length };
}
