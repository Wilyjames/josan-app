// ============================================================
//  HOTFIX 15.12 (propriétaire) — clé client `hotfix:gewohnheit_ruhig_1215`. Fiche : docs/schalter/hotfix-gewohnheit-ruhig-1215.md.
//  Ses mots, sur la capture du Wochenplan : « et ça pourquoi tu n'as pas fait pareil ? » ; puis « non tu ne touches que
//  ce que je te demande de faire, juste ça ».
//  SEULEMENT la carte « Zwilling · Gewohnheit der Woche » (zwilling.plan-auffaellig), au même endroit, sur le modèle de
//  hotfix:einsatz_ruhig_1215 (la même ligne, EinsatzRuhig1215.jsx) : une phrase, au plus une ligne de contexte, un
//  bouton crème et or, « Details » replié qui garde tout le détail d'aujourd'hui (méthode, tuiles, liste, « Alle
//  zeigen », « Warum? »).
//  Rien n'est recalculé : les phrases sont faites des chiffres du MÊME Befund (planAuffaelligBefund), aucun chiffre
//  nouveau. Une seule correction de texte, dans le détail : quand la liste porte aussi des Baustellen qui manquent cette
//  semaine, le titre dit ce que compte chaque nombre (« Alle zeigen (15) » = 13 Personen + 2 Baustellen ohne Stunden).
//  Logique PURE (aucune lecture, aucune écriture ; le bouton touche le document seulement au clic). AUS (absente,
//  « aus », autre valeur, carte illisible) : jamais appelée — l'app d'aujourd'hui, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_GEWOHNHEIT_RUHIG_SCHALTER = "hotfix:gewohnheit_ruhig_1215";
export const GEWOHNHEIT_ANKER = "zwilling.plan-auffaellig";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function gewohnheitRuhigAn() {
  try { return schalterAn(HF_GEWOHNHEIT_RUHIG_SCHALTER) === true; } catch { return false; }
}

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const zahl = (b, text) => { const z = (b.zahlen || []).find((x) => x && x.text === text); return z && Number.isFinite(z.n) ? z.n : 0; };

/** Le geste existant « Details » de la carte : l'ouvrir (s'il est replié) et amener la liste en vue. */
function listeZeigen() {
  if (typeof document === "undefined") return;
  const karte = document.querySelector(`[data-anker="${GEWOHNHEIT_ANKER}"][data-ruhig1215]`);
  if (!karte) return;
  const knopf = karte.querySelector(`[data-anker="${GEWOHNHEIT_ANKER}-details"]`);
  if (knopf && knopf.getAttribute("aria-expanded") !== "true") knopf.click();
  const hin = () => { const l = karte.querySelector(".zvh-liste") || karte.querySelector(".zer-detail"); if (l) { try { l.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { /* ancien navigateur */ } } };
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(hin); else hin();
}

/**
 * Le Befund d'aujourd'hui (`planAuffaelligBefund`) → le même Befund, plus `kurz1215` :
 *   { satz, kontext, ton: "ok" | "orange" | "neutral", aktion }.
 * Calme et mesuré : une ligne verte ; non mesuré (plan non lu, pas de semaine, pas assez de semaines) : une ligne neutre.
 */
export function gewohnheitRuhig(befund) {
  if (!befund || typeof befund !== "object") return befund;
  const zeilen = Array.isArray(befund.zeilen) ? befund.zeilen : [];
  if (befund.ruhig || !zeilen.length) {
    const gemessen = Array.isArray(befund.zahlen) && befund.zahlen.length > 0 && !/nicht gemessen/.test(String(befund.ruhigText || befund.titel || ""));
    return { ...befund, kurz1215: { satz: befund.ruhigText || befund.titel || "", kontext: "", ton: gemessen ? "ok" : "neutral", aktion: null } };
  }
  const kw = (/^KW \d+/.exec(String(befund.titel || "")) || [""])[0];
  const bAuff = zahl(befund, "Baustellen auffällig"), pAuff = zahl(befund, "Personen über Gewohnheit"), ohne = zahl(befund, "nicht gemessen");
  const fehlen = zeilen.filter((z) => String((z && z.key) || "").startsWith("b0:")).length;
  const personen = plural(pAuff, "Person", "Personen"), baustellen = `${plural(bAuff, "Baustelle", "Baustellen")} auffällig`;
  const ohneStunden = plural(fehlen, "übliche Baustelle", "übliche Baustellen");
  const abw = bAuff + pAuff > 0;
  const satz = abw ? `${kw}: ${personen} deutlich über ihrer üblichen Planung · ${baustellen}` : befund.titel || "";
  const kontext = [abw && fehlen ? `dazu ${ohneStunden} diese Woche ohne Stunden` : "", ohne ? `${ohne} ohne Gewohnheit (nicht gemessen)` : ""].filter(Boolean).join(" · ");
  // 13 Abweichungen, « Alle zeigen (15) » : la liste porte aussi les Baustellen qui manquent — le titre dit chaque nombre
  const titel = abw && fehlen
    ? `${kw}: ${plural(zeilen.length, "Hinweis", "Hinweise")} in der Liste — ${personen} über ihrer Gewohnheit, ${baustellen}, ${ohneStunden} diese Woche ohne Stunden`
    : befund.titel;
  const aktion = { text: "Liste zeigen", anker: `${GEWOHNHEIT_ANKER}-liste`, title: "Öffnet die Details: du siehst jede Abweichung mit ihrem „Warum?“.", los: listeZeigen };
  return { ...befund, titel, kurz1215: { satz, kontext, ton: "orange", aktion } };
}
