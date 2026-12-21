// ============================================================
//  NETZ · COCKPIT — UNE CARTE QUI DIT DE QUOI ELLE PARLE (M3, 08.12 ; clé client netz:vorschlag_eindeutig_1208, AUS).
//  Capture de la propriétaire : « „Fahrzeugübernahme prüfen …“ als erledigt vermerken — Anlass: Fahrzeug », dix fois, sans
//  rien pour les distinguer. Les doublons eux-mêmes sont un bug serveur, corrigé sans clé (20261208014700). Ici, sous la
//  clé seulement :
//   ① le CONTEXTE de l'objet d'une proposition « glocke:fz_protokoll » : Kennzeichen, Übernahme / Rückgabe, jour (Berlin)
//      et — seulement si le profil a la vue « fzprotokoll » (celle des écrans Fuhrpark qui montrent ce même nom) — le nom
//      du MA. Source : le tableau `protokolle` de state:fuhrpark, la lecture des écrans Fuhrpark ; aucune donnée neuve.
//   ② le REGROUPEMENT : plusieurs cartes « melden » du même Ablauf et de la même étape → une carte « n × … » avec la
//      liste repliable ; « Alle vermerken » passe par la même porte que « Ja » (une décision par proposition).
//  Clé AUS : rien n'est lu, rien n'est regroupé, l'écran d'hier à l'octet.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { sGet } from "../../lib/storage.js";
import { ansichtenVon } from "../../lib/roles.js";
import { berlinDatum } from "../../lib/dates.js";

export const VORSCHLAG_EINDEUTIG_SCHALTER = "netz:vorschlag_eindeutig_1208";
/** Seul « an » allume ; toute autre forme (absente, « ein », illisible) = AUS. */
export function vorschlagEindeutigAn() {
  try { return schalterAn(VORSCHLAG_EINDEUTIG_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (x) => (Array.isArray(x) ? x : []);
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);

const FZ_ANLASS = /^fz_protokoll:fz-protokoll(?:-ma)?:([A-Za-z0-9_.-]{1,120})$/;
/** L'id du protocole d'une proposition (Glocke primaire ou jumelle MA), ou "". */
export function fzProtokollId(v) {
  if (!istObj(v) || txt(v.quelle) !== "glocke:fz_protokoll") return "";
  const m = FZ_ANLASS.exec(txt(v.anlass));
  return m ? m[1] : "";
}
/** Y a-t-il au moins une proposition qui demande le contexte Fuhrpark ? (sinon : aucune lecture) */
export const brauchtFuhrpark = (vorschlaege) => liste(vorschlaege).some((v) => !!fzProtokollId(v));

/** Le profil voit-il les protocoles (et donc les noms) dans les écrans Fuhrpark ? */
export function nameErlaubt(drole) {
  try { return !!txt(drole) && ansichtenVon(txt(drole)).includes("fzprotokoll"); } catch { return false; }
}

const ART = Object.freeze({ uebernahme: "Übernahme", rueckgabe: "Rückgabe" });
/** state:fuhrpark (lu) → Map(id → { kennzeichen, art, datum, name }) — seulement les champs montrés. */
export function protokollIndex(fuhrpark, { mitName = false } = {}) {
  const ix = new Map();
  for (const p of liste(istObj(fuhrpark) ? fuhrpark.protokolle : null)) {
    if (!istObj(p) || !txt(p.id)) continue;
    const zeit = txt(p.zeitpunkt) || txt(p.ts);
    const datum = zeit ? berlinDatum(zeit) : "";
    ix.set(txt(p.id), Object.freeze({ kennzeichen: txt(p.kennzeichen), art: ART[txt(p.art)] || "", datum: datum && datum !== "—" ? datum : "",
      name: mitName ? txt(p.maName) : "" }));
  }
  return ix;
}
/** La ligne de contexte d'une proposition, ou "" (pas un protocole, protocole introuvable). */
export function kontextText(v, index) {
  const id = fzProtokollId(v);
  const p = id && index instanceof Map ? index.get(id) : null;
  if (!p) return "";
  return [p.kennzeichen, p.art, p.datum, p.name].filter(Boolean).join(" · ");
}

/** La lecture (celle des écrans Fuhrpark : state:fuhrpark) ; null si illisible — la carte reste alors celle d'hier. */
export async function fuhrparkLesen(lesen = sGet) {
  try { const s = await lesen("state:fuhrpark", null); return istObj(s) ? s : null; } catch { return null; }
}

/**
 * Les cartes « Wartet auf dich » → la même liste, où chaque groupe d'au moins deux cartes « melden » du même Ablauf et de
 * la même étape devient UNE entrée { gruppe: true, key, karten, satz: "n × …", … } à la place de la première. Les autres
 * cartes : inchangées (mêmes objets, même ordre).
 */
export function wartenGruppieren(karten) {
  const xs = liste(karten);
  const schluessel = (k) => (k && k.quelle === "vorschlag" && istObj(k.roh) && k.roh.tun === "melden" && Number.isInteger(k.roh.nr)
    ? `${txt(k.roh.ablauf_id)}#${k.roh.nr}` : "");
  const gruppen = new Map();
  for (const k of xs) { const s = schluessel(k); if (s) gruppen.set(s, [...(gruppen.get(s) || []), k]); }
  const raus = []; const fertig = new Set();
  for (const k of xs) {
    const s = schluessel(k);
    const g = s ? gruppen.get(s) : null;
    if (!g || g.length < 2) { raus.push(k); continue; }
    if (fertig.has(s)) continue;
    fertig.add(s);
    const erste = g[0];
    raus.push(Object.freeze({ gruppe: true, key: `g:${s}`, quelle: "vorschlag", karten: g, ic: erste.ic, stufe: erste.stufe,
      satz: `${g.length} × ${erste.satz}`, ablauf: erste.ablauf, jaFolge: erste.jaFolge, neinFolge: erste.neinFolge,
      jaGesperrt: g.some((x) => x.jaGesperrt), gesperrtText: (g.find((x) => x.jaGesperrt) || {}).gesperrtText || "" }));
  }
  return raus;
}

export const EINDEUTIG_TEXT = Object.freeze({
  liste_auf: "Alle ansehen",
  alle: "Alle vermerken",
  alle_folge: "Jeder Vorschlag wird einzeln als erledigt vermerkt.",
  ohne_kontext: "Ohne weitere Angaben",
});
/** Le message après « Alle vermerken » : n vermerkt (et, si l'un a échoué, combien restent). */
export function alleText(ok, gesamt) {
  if (ok === gesamt) return ok === 1 ? "1 Vorschlag vermerkt." : `${ok} Vorschläge vermerkt.`;
  return `${ok} von ${gesamt} vermerkt. Der Rest bleibt offen – bitte erneut versuchen.`;
}
