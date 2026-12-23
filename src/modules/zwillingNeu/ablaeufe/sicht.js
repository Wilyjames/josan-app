// ZWILLING NACH PLANSPIEL 1223 · Z4-ABLAEUFE : ce que l'écran montre. PUR (ni lecture ni horloge).
//  UNE source : `ablaeufeLesen`, la fonction du Planspiel (Teil `ablaeufe`) : mêmes dossiers, même étape « jetzt », même état. Les noms passent
//  par `ablaufNamen.js`, comme le catalogue du Planspiel. Un mot non lu dit « nicht gelesen ».
import { ablaeufeLesen } from "../../planspiel1215/host/plan1222/ablaeufe/index.js";
import { katalogHeute } from "../../planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { werktageZwischen } from "../../planspiel1215/host/plan1222/ablaeufe/zeit.js";
import { ablaufName, katalogLesbar } from "../../planspielFassung/direkt/ablaufNamen.js";
import { weitergabePruefen, weitergebenText } from "../../tagesbericht/ablauf.js";
import { rollenVon } from "../../tagesbericht/profilEmpfang.js";
import { anlassText } from "../../tagesbericht/ablaufSicht.js";
import { traegerVon } from "../../planspiel1215/host/plan1222/ablaeufe/traeger.js";

const L = (x) => (Array.isArray(x) ? x : []);
const de = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? String(iso).slice(0, 10).split("-").reverse().join(".") : null);
export const ZUSTAND = Object.freeze({ rot: "Hängt", orange: "In Verzug", gruen: "Läuft" });
const NIEMAND = { je: new Map() }, wer = (s) => { const t = traegerVon(s, NIEMAND); return t.key ? t.name : null; };
const satz = (t) => (/[.!?]$/.test(t) ? t : `${t}.`);

/** « seit » : le jour où l'étape a été donnée ; elle attend encore : le jour où la précédente s'est finie. */
export function seitWann(schritte, i, heute) {
  const tag = schritte[i].seit || (i > 0 ? schritte[i - 1].erledigt || schritte[i - 1].seit : null);
  if (!tag) return null;
  const n = heute ? werktageZwischen(tag, heute) : null;
  return { tag, text: tag === heute ? "heute" : n ? `${n} ${n === 1 ? "Werktag" : "Werktagen"} (${de(tag)})` : de(tag) };
}

function eintrag(p, kontext, heute) {
  const i = p.schritt.position - 1, schritte = p.schritte.map((s, k) => ({ nr: s.nr, titel: ablaufName(s.titel), wer: wer(s),
    stand: s.stand === "erledigt" ? "fertig" : k === i ? "jetzt" : s.stand === "storniert" ? "storniert" : "offen", fertigAm: s.stand === "erledigt" ? de(s.erledigt) : null, frist: de(s.frist) }));
  const katalog = p.heute && p.heute.id ? katalogLesbar(katalogHeute()).je.get(p.heute.id) : null;
  return {
    id: p.id, name: ablaufName(p.name), anlass: kontext, zustand: p.zustand, zustandText: ZUSTAND[p.zustand], beiMir: p.duBistDran,
    jetzt: ablaufName(p.schritt.titel), nr: p.schritt.nr, schritt: p.schritt.position, von: p.schritt.von, wer: p.traeger.name, niemand: p.traeger.besetzt === false,
    seit: seitWann(p.schritte, i, heute), frist: p.frist.tag && !p.motive.some((m) => m.text === p.frist.text) ? p.frist.text : null, haengt: p.motive.map((m) => satz(m.text)), endet: p.schritt.ende && p.schritt.ende.text ? p.schritt.ende.text : null,
    wartet: p.schritt.stand === "wartet", kette: !!p.kettenCode, schritte, danach: katalog ? katalog.folgt.map((x) => katalogLesbar(katalogHeute()).je.get(x)).filter((a) => a && !a.lohn).map((a) => ({ id: a.id, name: a.name })) : [],
  };
}

/** → { gelesen, zahl, eintraege, haengt, laeuft, beiMir, nichtGelesen } ; `gelesen` faux : aucun nombre (null), jamais 0. */
export function ablaeufeSicht(quellen, { heute, profil = null } = {}) {
  const A = ablaeufeLesen(quellen || {}, null, { heute, profil });
  const kontext = new Map(L(quellen && quellen.dossiers && quellen.dossiers.ketten).map((e) => [String(e.kette.id), anlassText(e.kette)]));
  for (const k of L(quellen && quellen.kettenDossiers)) kontext.set(String(k.id), String((k.kontext && k.kontext.baustelle) || ""));
  // seulement ce que CETTE lecture devait rendre ; la Besetzung, lue après, manque sans rien fausser et se dit au détail
  const nichtGelesen = A.nichtGelesen.filter((n) => ["Laufende Abläufe", "Ketten"].includes(n.quelle)).map((n) => n.text);
  if (!A.punkte) return { gelesen: false, zahl: null, eintraege: [], haengt: null, laeuft: null, beiMir: null, nichtGelesen };
  const eintraege = A.punkte.map((p) => eintrag(p, kontext.get(p.id) || "", heute)), n = (f) => eintraege.filter(f).length;
  return { gelesen: true, zahl: eintraege.length, eintraege, haengt: n((e) => e.zustand !== "gruen"), laeuft: n((e) => e.zustand === "gruen"), beiMir: n((e) => e.beiMir), nichtGelesen };
}

/** « Erledigt melden » : la tâche de l'étape de maintenant, si l'app dit qu'elle est à cette personne (weitergabePruefen, la règle d'aujourd'hui) ; sinon null. */
export function meinSchritt(quellen, id, nr, ich) {
  const d = L(quellen && quellen.dossiers && quellen.dossiers.ketten).find((x) => String(x.kette.id) === id), z = d && L(d.lage).find((x) => x && Number(x.nr) === nr);
  if (!z || !ich) return null;
  for (const a of [z.aufgabe, ...L(z.teile).filter((t) => t && t.stand !== "erledigt").map((t) => t.aufgabe)].filter((x) => x && !["erledigt", "geprueft"].includes(x.status))) {
    const p = weitergabePruefen({ kette: d.kette, aufgabe: a, kontoId: ich.kontoId, rollen: rollenVon(ich) });
    if (!p.refus) return { aufgabeId: a.id, weiter: p.naechster ? weitergebenText(p.naechster) : null };
  }
  return null;
}

/** Le catalogue d'aujourd'hui, par domaine ; Lohn : le nom du domaine et le nombre, jamais une étape. */
export const katalogSicht = () => katalogLesbar(katalogHeute()).bereiche.filter((b) => b.ablaeufe.length);
/** Chercher par mots dans les noms, les domaines et les étapes. */
export function katalogSuchen(wort) {
  const w = String(wort || "").toLowerCase().split(/\s+/).filter(Boolean);
  if (w.join("").length < 2) return null;
  return katalogLesbar(katalogHeute()).ablaeufe.filter((a) => { if (a.lohn) return false; const t = `${a.name} ${a.bereichName} ${a.schritte.map((s) => s.titel).join(" ")}`.toLowerCase(); return w.every((x) => t.includes(x)); });
}
export const katalogEiner = (id) => katalogLesbar(katalogHeute()).je.get(id) || null;
