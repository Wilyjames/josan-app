// ============================================================
//  EIN GEDÄCHTNIS · LA RÉPONSE DE WILY (ZWILLING-SMART-4, T6, 24.12.2026).
//  « Was hast du gelernt? » : la même liste et le même nombre que la page (lib/gedaechtnisEins1224), en phrases.
//  Fichier léger : la lecture n'est chargée qu'à la question. Clé éteinte : `gelerntFragt` rend false, rien n'est lu.
//  À brancher dans le catalogue des questions (S1) : `gelerntFragt(text)` puis `await gelerntAntwort({ profil, drole })`.
// ============================================================
import { einGedaechtnisAn, QUELLEN } from "../../lib/gedaechtnisEins1224/eins.js";

export const GELERNT_FRAGE = /^(?:und\s+)?(?:was\s+(?:hast\s+du|habt\s+ihr|hat\s+(?:der\s+)?(?:zwilling|wily|smart))\s+(?:bisher\s+|schon\s+|alles\s+)*gelernt|was\s+weißt\s+du\s+aus\s+erfahrung|zeig(?:e)?\s+(?:mir\s+)?(?:dein\s+|das\s+)gedächtnis|das\s+habe\s+ich\s+gelernt)\s*[?.!]*$/iu;
export const GELERNT_WARTET = Object.freeze({ sprache: "de", art: "antwort", saetze: [{ text: "Ich schaue ins Gedächtnis …", kopf: true }], gesten: [] });
export const gelerntFragt = (text) => einGedaechtnisAn() && GELERNT_FRAGE.test(String(text || "").trim());

/** Pur : la liste unique → la réponse de Wily. Une phrase de tête (LA phrase), puis par source son nombre et ses lignes comptées. */
export function gelerntSaetze(g) {
  if (!g) return { sprache: "de", art: "antwort", kurz: true, saetze: [{ text: "Das Gedächtnis ist gerade nicht gelesen.", kopf: true }], gesten: [], vorschlaege: ["Was hast du gelernt?"] };
  const saetze = [{ text: g.satz, kopf: true }];
  for (const q of g.gelesen) {
    const l = g.eintraege.filter((e) => e.quelle === q && e.zaehlt);
    if (!l.length) continue;
    saetze.push({ text: `${QUELLEN[q]}: ${l.length}.` });
    for (const e of l) saetze.push({ text: e.beleg ? `${e.text} ${e.beleg}` : e.text });
  }
  return { sprache: "de", art: "antwort", kurz: true, saetze, gesten: [] };
}

/** La réponse entière ; `leser` : injecté par les essais. */
export async function gelerntAntwort({ profil, drole } = {}, leser = null) {
  const L = leser || (await import("../../lib/gedaechtnisEins1224/lesen.js")).gedaechtnisLeser();
  return gelerntSaetze(await L.holen({ profil, drole }).then((x) => x, () => null));
}
