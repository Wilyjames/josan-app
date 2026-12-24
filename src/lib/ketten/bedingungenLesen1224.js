// ============================================================
//  Z2 (24.12.2026) — LA LISTE DES CHAÎNES, AVEC CE QUE LEUR ÉTAPE EN ATTENTE ATTEND VRAIMENT.
//  La Lage lisait les chaînes sans leurs conditions (Bestätigung du remplaçant, Aufgabe d'Unterkunft, réponse du client) : chaque étape faite
//  dont la condition n'était pas lue s'affichait « Kette wartet auf deine Antwort », réponse donnée ou non.
//  Ici, seules les chaînes OUVERTES dont l'étape en cours dépend d'une condition sont relues, par la porte qui existe (dossierStand).
//  Une lecture qui échoue laisse la condition « nicht gelesen » : la file se tait, elle n'accuse personne. Aucune écriture.
// ============================================================
import { ketteWartetAuf, KETTE_KOMPASS_DEFINITIONEN } from "./ketteKompass.js";

/** @param ketten la liste de la porte  @param standLesen (ketteId) → { beobachtet } */
export async function mitBedingungen(ketten, standLesen) {
  if (!Array.isArray(ketten)) return ketten;
  return Promise.all(ketten.map(async (k) => {
    const w = k && ketteWartetAuf(KETTE_KOMPASS_DEFINITIONEN[k.kette] || null, k, {});
    if (!w || !w.ungelesen) return k;
    try { const r = await standLesen(k.id); return r && r.beobachtet ? { ...k, beobachtet: r.beobachtet } : k; }
    catch (e) { console.warn("[kette] Bedingungen nicht gelesen", e); return k; }
  }));
}
