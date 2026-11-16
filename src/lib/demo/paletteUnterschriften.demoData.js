// ============================================================
//  08.11.2026 · MA-DESIGN — LES SIGNATURES DES AUTRES PERSONNES DU MONDE « PALETTE » (DEV seulement).
//
//  Appelée par palette.demodata.js seulement (monde palette, ?dev=ma&welt=palette). Elle signe PAR LA PORTE
//  (dokumentAblage.unterschreiben), jamais à la main dans le document.
//  Pourquoi un fichier à part, nommé « *.demoData.js » : le balayage des portes (gate-sweep) compte tout fichier
//  de code qui appelle une porte comme une preuve que « quelqu'un d'autre la joue » (tolérance W0), sauf les
//  semis, qu'il reconnaît à leur nom (saat|demoData|demoWeltRest|global).js. Un semis appelé depuis
//  palette.demodata.js effaçait ainsi WRONG ACTOR et LIVE RIGHT REMOVED de dokumentAblage.unterschreiben
//  (gruen → ohne : la tolérance masquait le vrai droit, darfZoneUnterschreiben). Le banc n'est pas touché.
// ============================================================
import { dokumentAblage } from "../dokument/ablage.js";
import { gabaritFuerDokument } from "../dokument/gabarite.js";

// Le trait d'une signature de démo (1 px).
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

export async function andereUnterschreiben(dokId, paare) {
  const d = (await dokumentAblage.liste() || []).find((x) => x && x.id === dokId);
  const g = d ? gabaritFuerDokument(d) : null;
  if (!g) return "ohne Gabarit";
  const aus = [];
  for (const [zone, person] of paare) {
    const r = await dokumentAblage.unterschreiben(dokId, g, { zone, bild: STRICH, person, einsaetze: [] });
    aus.push(r && r.refus ? `${zone}: ${r.refus.code || "refus"}` : zone);
  }
  return aus.join(", ");
}

// FIX-HEUTE ⑤ : la Version 2 d'un document du monde palette, PAR LA PORTE (versionAnlegen), puis libérée
// (freigeben) — ici et non dans palette.demodata.js, pour la même raison que les signatures (gate-sweep, en-tête).
export async function version2Freigeben(dokId, { von, grund, freigabeGrund, gabarit, einsaetze, empfaenger }) {
  const v2 = await dokumentAblage.versionAnlegen(dokId, { von, grund });
  if (!v2 || v2.refus || !v2.dokument) return { refus: (v2 && v2.refus && v2.refus.code) || "?" };
  const f2 = await dokumentAblage.freigeben(v2.dokument.id, { von, grund: freigabeGrund, gabarit, einsaetze, empfaenger, profile: null });
  if (f2 && f2.refus) return { refus: f2.refus.code, dokument: v2.dokument };
  return { dokument: v2.dokument };
}
