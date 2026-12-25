// ZIEL → PLAN · zielPlan1224/dossierHand.js (ZWILLING-SMART-4, 25.12.2026, clé zwilling:dossier_1225) — la porte vers LE dossier en main (lib/zwilling/dossierSpeicher1225.js).
// À part et chargée à la demande : la mémoire du dossier lit les droits (lib/roles.js), dont la chaîne atteint la paie (ZielPlanHost.jsx en dit la raison).
import { dossierAbonnieren, dossierLesen, dossierMerken } from "../../lib/zwilling/dossierSpeicher1225.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";

/** La session, comme loesen/ausfuehren.js#werJetzt. */
const wer = () => { const a = verlaufAkteur() || {}; return { drole: a.drole || null, id: a.id || a.userId || null }; };
/** Écrire un choix ou une preuve sur le dossier encore en main ; un autre dossier entre-temps : rien. */
export const dossierHand = { lesen: () => dossierLesen(wer()), abonnieren: dossierAbonnieren,
  aendern: (id, f) => { const d = dossierLesen(wer()); return d && d.id === id ? dossierMerken(f(d), wer()) : null; } };
