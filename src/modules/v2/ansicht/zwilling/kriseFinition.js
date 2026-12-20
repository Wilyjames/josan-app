// ============================================================
//  V2 · Lot P-B « finitions crise » (fenêtre P, 18.12.2026 ; audit docs/plan-1217/audit/AUDIT-09-10.md) — clé AUS
//  concept:v2_krise_finition_1218. PUR (sauf la lecture de la clé et du profil courant, injectables).
//   ① UNE SEULE VÉRITÉ SUR LES MONTANTS (9.3) : un montant d'exemple est marqué « Beispielpreis (Testdaten) » partout ;
//     hors profils Geld (anschluss/sicht.js GELD_PROFILE, règle fix:v2_geld_sicht_1218, concept 16.5) AUCUN € : le montant
//     devient « Betrag nicht freigegeben » (jamais « nicht gemessen » : il est mesuré, il n'est pas montré).
//   ② Finitions de l'audit : « A oder B » (9.2) ; Belastung « dieselbe Lösung » et « vorher +225 € » (8.2, 9.4) ; à 16:25 le
//     repli sur A + B avec son prix (9.5) ; les identifiants en mots dans les titres (9.6).
//  Clé AUS : chaque fonction rend son entrée telle quelle (banc : identité).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js"; import { euroSatz } from "../../../../lib/format.js";
import { aktuellerLeser, darfGeld, v2GeldSichtAn } from "../../anschluss/sicht.js";
import { plaeneRechnen } from "../krise/uebung.js";

export const V2_KRISE_FINITION = "concept:v2_krise_finition_1218";
export const kriseFinitionAn = () => { try { return schalterAn(V2_KRISE_FINITION) === true; } catch { return false; } };

export const NICHT_FREIGEGEBEN = "Betrag nicht freigegeben";
export const BEISPIEL = "Beispielpreis (Testdaten)";
export const GELD_HINWEIS = "Beträge sehen nur Geschäftsführung, Statistik und Projektleitung.";

/** Le profil courant voit-il les montants ? (L injectable : bancs.) */
export const geldErlaubt = (L) => darfGeld(L === undefined ? aktuellerLeser() : L);

const BETRAG = /[+−-]?\d[\d.,]*\s?(€|eur(?![\p{L}]))/giu;
/** Un texte sans montant. */
export const ohneBetrag = (t) => (t == null ? t : String(t).replace(BETRAG, NICHT_FREIGEGEBEN));
/** Toutes les chaînes d'un objet, sans montant (les nombres ne sont pas touchés : à l'appelant de les retirer). */
export function texteOhneBetrag(x) {
  if (typeof x === "string") return ohneBetrag(x);
  if (Array.isArray(x)) return x.map(texteOhneBetrag);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, texteOhneBetrag(v)]));
  return x;
}

const eur = (n) => euroSatz(n, Number(n).toLocaleString("de-DE"));
const vergleichCache = () => plaeneRechnen();

/** ① La case « Kosten » d'un plan de la carte « Drei Pläne » (V2Krise) : le montant de l'exemple, marqué, ou rien. */
export function kostenZelle(planId, { geld, vergleich = vergleichCache() } = {}) {
  const z = (vergleich.zeilen || []).find((x) => x.id === planId);
  if (!z || !z.anwendbar) return { text: "nicht anwendbar", marke: null, frei: false };
  if (!geld) return { text: NICHT_FREIGEGEBEN, marke: null, frei: false };
  return { text: eur(z.kosten), marke: BEISPIEL, frei: true };
}

/** ② 9.2 — « au moins un des engagements fermes A ou B reste découvert » : le moteur nomme celui que SA répartition laisse
 *  vide ; l'écran dit le choix ouvert. */
export function festSatz(text, fest = ["A", "B"]) {
  if (!kriseFinitionAn() || fest.length < 2) return text;
  const oder = fest.join(" oder ");
  const ids = fest.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return String(text)
    .replace(new RegExp(`(^|[^\\p{L}\\p{N}-])(${ids}) bleibt als fester Einsatz offen`, "u"), (m, vor) => `${vor}${oder} bleibt als fester Einsatz offen`)
    .replace(new RegExp(`Bei (${ids}) fehlt`, "gu"), `Bei ${oder} fehlt`);
}

export const WORT = Object.freeze({ "Bett-C": "ein Bett", "V-L": "der Mietwagen V-L", "E-A": "die Verstärkung E-A", "E-B": "die Verstärkung E-B" });
const inWorten = (t) => String(t).replace(/(^|[^\p{L}\p{N}-])(Bett-C|V-L|E-A|E-B)(?![\p{L}\p{N}-])/gu, (m, vor, w) => vor + (WORT[w] || w));   // sans lookbehind (iOS < 16.4), même résultat

/** ② 9.6 — l'écran de 16:40 : le titre en mots ; hors Geld, il n'est pas rendu (voir Krise1640OhneGeld). */
export function bild1640Finition(d) {
  if (!kriseFinitionAn() || !d) return d;
  return { ...d, bild: { ...d.bild, titel: inWorten(d.bild.titel) } };
}

/** ① + ② 9.5 — la chronologie : la marque « Beispielpreis », « Mietwagen V-L erhalten », le repli et son prix dès 16:25 ;
 *  hors Geld, aucun montant. */
export function chronikFinition(c, { geld = geldErlaubt(), vergleich = vergleichCache() } = {}) {
  if (!c) return c;
  if (!kriseFinitionAn()) return v2GeldSichtAn() && !geld ? texteOhneBetrag(c) : c;   // RECETTE 19.12 (b) : fix:v2_geld_sicht_1218 AN, copie comprise
  const p0 = (vergleich.zeilen || []).find((x) => x.id === "P0");
  const rueck = p0 && p0.anwendbar ? `Rückfall auf A und B jetzt: ${eur(p0.kosten)} plus Storno des Mietwagens (nicht gemessen).` : "Rückfall auf A und B: nicht anwendbar.";
  const schritte = c.schritte.map((s) => {
    if (s.art === "bestaetigt" && s.option === "V-L") return { ...s, text: "Mietwagen V-L erhalten." };
    if (s.art === "gescheitert") return { ...s, text: `${s.text} ${rueck}` };
    return s;
  });
  const out = { ...c, schritte, marke: geld ? BEISPIEL : GELD_HINWEIS };
  return geld ? out : texteOhneBetrag(out);
}

/** ① + ② 9.4 — la Belastungsprobe : deux plans identiques le sont dits ; « E-A sagt ab » rappelle l'écart d'avant ;
 *  hors Geld, plus aucun montant (kosten et gegenReferenz retirés, l'écran dit « Betrag nicht freigegeben »). */
export function belastungFinition(b, { geld = geldErlaubt(), vergleich = vergleichCache() } = {}) {
  if (!b) return b;
  if (!kriseFinitionAn()) return v2GeldSichtAn() && !geld ? texteOhneBetrag({ ...b, plaene: (b.plaene || []).map((p) => ({ ...p, kosten: null, gegenReferenz: null })) }) : b;   // RECETTE 19.12 (b)
  const ok = (b.plaene || []).filter((p) => p.anwendbar);
  const gleich = [];
  for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) {
    const a = ok[i], x = ok[j];
    if (a.kosten === x.kosten && JSON.stringify([...a.optionen].sort()) === JSON.stringify([...x.optionen].sort())) gleich.push(`${a.id} und ${x.id} sind dieselbe Lösung, keine zwei Alternativen.`);
  }
  let satz = b.satz || "";
  if (b.id === "ea-weg") {
    const p2 = (vergleich.zeilen || []).find((x) => x.id === "P2");
    if (p2 && p2.anwendbar) satz = `${satz} Vorher lag P2 ${p2.gegenReferenz >= 0 ? "+" : "−"}${eur(Math.abs(p2.gegenReferenz))} über P0.`.trim();
  }
  if (gleich.length) satz = `${satz} ${gleich.join(" ")}`.trim();
  const out = { ...b, satz, gleich };
  if (geld) return out;
  return texteOhneBetrag({ ...out, plaene: out.plaene.map((p) => ({ ...p, kosten: null, gegenReferenz: null })) });
}

/** Les écrans d'exercice de la fenêtre P (Ziel suchen, Drei Pläne nebeneinander) : hors Geld, aucun montant. */
export function bildFuerProfil(b, { geld = geldErlaubt() } = {}) {
  if (!(kriseFinitionAn() || v2GeldSichtAn()) || geld || !b) return b;   // RECETTE 19.12 (b) : la copie aussi
  return texteOhneBetrag(b);
}
/** Les montants sont-ils masqués pour ce profil (clé AN et profil hors Geld) ? */
export const betragVerborgen = (geld) => (kriseFinitionAn() || v2GeldSichtAn()) && !(geld === undefined ? geldErlaubt() : geld);   // RECETTE 19.12 (b) : fix:v2_geld_sicht_1218 AN suffit
