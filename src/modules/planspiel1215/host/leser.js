// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — les quatre lecteurs purs (lots O1–O4, lesen/*.js).
//  Interface du contrat : lesen<Nom>(quellen, { profil, heute }) → { stand, eintraege, nichtGemessen }.
//  Tant qu'un lecteur n'est pas fusionné, son FACTICE ci-dessous tient la place : il ne rend que ce que les lectures
//  existantes donnent déjà (« Du bist dran » depuis « Mein Zwilling ») ; tout le reste est « nicht gemessen », jamais 0.
//  À la fusion d'un lot O : remplacer son factice par `import { lesen<Nom> } from "../lesen/<nom>.js"` dans LESER_O.
// ============================================================
import { lesenSignalAblauf1221, SIGNAL_ABLAUF_SCHALTER } from "../lesen/signalAblauf1221.js";   // C2-PS-EING paquet 3
import { schritteAus } from "./quellen.js";
// HOTFIX 19.12. (COORD 05:36Z) : clé fix:planspiel_keine_fakezahlen_1219 — dans la ville, aucun « n offen » du monde factice
// (daten.json) ; lue dans la carte déjà lue par le Planspiel (q.karte) ; AN : PL_APP.lesen.ohneFakezahlen = true ; AUS : rien.
import { FAKEZAHLEN_SCHALTER } from "./schalter.js"; export { FAKEZAHLEN_SCHALTER };   // une seule déclaration (host/schalter.js, fenêtre de chargement)
import { lesenAblaeufe } from "../lesen/ablaeufe.js";   // O1 fusionné (15.12.)
import { lesenSignale } from "../lesen/signale.js";      // O2 fusionné (15.12.)
import { lesenRegelkreis } from "../lesen/regelkreis.js"; // O3 fusionné (15.12.)
import { lesenWasWaere } from "../lesen/wasWaere.js";     // O4 fusionné (15.12.)
import { lesenLaeuft } from "../lesen/laeuft.js";
import { lesenGeschichten } from "../lesen/geschichten.js";   // O9 fusionné (15.12.)         // O8 fusionné (15.12.) ; O7 (fiche.js) : chargé par import() à l'ouverture (fiche.gen.json 1,4 Mo)
import { quellenFuer } from "./quellenLeser.js";
import { ficheVertragSpaet } from "./ficheVertrag1221.js"; import { neuMalen } from "./neuMalen.js";   // L13 1221 (AUS : rien)
import { lesenFil } from "../lesen/fil.js";   // JUMEAU LIVE 1218 · E3 (planspiel:seit_blick_1218) : le fil, seulement si l'hôte a lu le Verlauf

const FAKTISCH = "faktisch";

export function lesenAblaeufeFaktisch(quellen = {}, { profil = null } = {}) {
  const l = schritteAus(quellen && quellen.meinZwilling);
  if (l == null) return { stand: FAKTISCH, eintraege: [], nichtGemessen: ["dran"] };
  return { stand: FAKTISCH, eintraege: l.map((s) => ({ art: "dran", profil, ...s })), nichtGemessen: ["ablaeufe"] };
}
export const lesenSignaleFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["signale", "ereignisse"] });
export const lesenRegelkreisFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["regelkreis"] });
export const lesenWasWaereFaktisch = () => ({ stand: FAKTISCH, eintraege: [], nichtGemessen: ["wasWaere"] });

export const LESER_O = Object.freeze({
  ablaeufe: lesenAblaeufe,
  signale: lesenSignale,
  regelkreis: lesenRegelkreis,
  wasWaere: lesenWasWaere,
  laeuft: lesenLaeuft,
  geschichten: lesenGeschichten,
});

/** Chaque lecteur sur SES quellen (quellenFuer) ; un lecteur qui jette = tout « nicht gemessen » pour lui. */
export function alleLesen(quellen, { profil, heute, versuche = [], zeitraum }, leser = LESER_O) {
  const q = quellen || {};
  let je = {}; try { je = quellenFuer(q, { heute, karte: q.karte || null, versuche, profil, zeitraum }); } catch { je = {}; }   // ZEIT 1218 : zeitraum (AUS : undefined)
  const aus = {};
  for (const [n, f] of Object.entries(leser)) {
    try {
      const r = f(je[n] || q, { profil, heute });
      aus[n] = r && Array.isArray(r.eintraege) ? r : { stand: "fehler", eintraege: [], nichtGemessen: [n] };
    } catch { aus[n] = { stand: "fehler", eintraege: [], nichtGemessen: [n] }; }
  }
  // JUMEAU LIVE 1218 · E3 : q.fil n'existe que clé planspiel:seit_blick_1218 AN (host/seitHost.jsx) ; AUS : les six lectures d'hier
  if (q.fil && typeof q.fil === "object") {
    try { aus.fil = lesenFil(q.fil, { profil, heute, selbst: null }); } catch { aus.fil = { stand: "nicht gelesen", eintraege: [], gebaeude: {}, anzahl: null, ausgeblendet: null, nichtGemessen: ["verlauf"] }; }
  }
  if (q.karte && typeof q.karte === "object" && q.karte[FAKEZAHLEN_SCHALTER] === "an") aus.ohneFakezahlen = true;   // HOTFIX 19.12.
  // C2-PS-EING paquet 3 (planspiel:eingestellt_1221) : chaque signal V2 relié à son Ablauf ; AUS : aucun champ
  if (q.karte && typeof q.karte === "object" && q.karte[SIGNAL_ABLAUF_SCHALTER] === "an") { try { aus.signalAblauf = lesenSignalAblauf1221({ schalter: q.karte }, { profil, heute }); } catch { aus.signalAblauf = null; } }
  return aus;
}

/** O7 : la fiche d'un élément, sur demande (le module et son relevé arrivent par import() à l'ouverture de l'onglet). */
export function ficheLeser(lesenFiche, quellen, { profil, heute, zeitraum }) {
  let Q = null; try { Q = quellenFuer(quellen || {}, { heute, karte: (quellen && quellen.karte) || null, profil, zeitraum }).fiche; } catch { Q = null; }   // ZEIT 1218 : zeitraum (AUS : undefined)
  const cache = new Map();
  const L = (element) => {
    if (!lesenFiche || !Q || !element) return null;
    if (cache.has(element)) return cache.get(element);
    let r = null; try { const x = lesenFiche(Q, { profil, heute, element }); r = x && Array.isArray(x.eintraege) && x.eintraege[0] ? { ...x.eintraege[0], nichtGemessen: x.nichtGemessen || [] } : null; } catch { r = null; }
    cache.set(element, r); return r;
  };
  return zeitraum ? L : ficheVertragSpaet(L, { heute, malen: neuMalen });   // L13 P-FICHE-VERTRAG 1221 (planspiel:fiche_vertrag_1221 ; AUS : L tel quel, rien chargé ; autre semaine : L)
}
