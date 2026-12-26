// ============================================================
//  Z2 (24.12.2026) — LA LISTE DES CHAÎNES, AVEC CE QUE LEUR ÉTAPE EN ATTENTE ATTEND VRAIMENT.
//  La Lage lisait les chaînes sans leurs conditions (Bestätigung du remplaçant, Aufgabe d'Unterkunft, réponse du client) : chaque étape faite
//  dont la condition n'était pas lue s'affichait « Kette wartet auf deine Antwort », réponse donnée ou non.
//  Ici, seules les chaînes OUVERTES dont l'étape en cours dépend d'une condition sont relues, par la porte qui existe (dossierStand).
//  Une lecture qui échoue laisse la condition « nicht gelesen » : la file se tait, elle n'accuse personne. Aucune écriture.
// ============================================================
import { ketteWartetAuf, KETTE_KOMPASS_DEFINITIONEN } from "./ketteKompass.js"; import { ketteAttenten, ketteKlarAn } from "./ketteKlar1226.js";

/** Les tâches des chaînes, réduites à ce que la Lage en dit ; null : pas lues. */
const aufgabenStand = (todos) => (Array.isArray(todos) ? Object.fromEntries(todos.filter((t) => t && t.id && t.refTabelle === "ketten").map((t) => [t.id, { status: t.status, rolle: t.besitzerRolle || "", seit: t.updatedAt || t.createdAt || "", grund: t.blockGrund || "", frist: t.deadline || "" }])) : null);

/** SMART · KETTE 26.12 : le magasin des tâches se lit UNE fois pour toutes les chaînes (hier : une fois par chaîne) ; une chaîne finie n'est pas relue. */
async function klar(ketten, standLesen, { todosLesen, definitionVon }) {
  let todos = null; try { todos = await todosLesen(); } catch (e) { console.warn("[kette] Aufgaben nicht gelesen", e); }
  const stand = aufgabenStand(todos);
  // `nochOffen` : toutes les étapes sont données, mais une Zusage ou une tâche manque encore. Sans lui, la Lage laissait tomber la chaîne à ce moment-là.
  const fertigSagen = (k) => ({ ...k, nochOffen: ketteAttenten(k.definition, k, { beobachtet: k.beobachtet, aufgaben: k.aufgabenStand }).length > 0 });
  return Promise.all(ketten.map(async (k) => {
    if (!k || k.abgebrochen) return k;
    const definition = definitionVon(k.kette, k.kontext); if (!definition || definition.folge === true) return k;   // un Ablauf de fonctions a ses propres lignes (Leitwerk)
    const mit = { ...k, definition, aufgabenStand: stand }; if (!ketteAttenten(definition, k, {}).some((x) => x.ungelesen)) return fertigSagen(mit);
    try { const r = await standLesen(k.id, { kette: k, todos }); return fertigSagen(r && r.beobachtet ? { ...mit, beobachtet: r.beobachtet } : mit); }
    catch (e) { console.warn("[kette] Bedingungen nicht gelesen", e); return fertigSagen(mit); }
  }));
}

/** @param ketten la liste de la porte  @param standLesen (ketteId) → { beobachtet } */
export async function mitBedingungen(ketten, standLesen, porten = null) {
  if (!Array.isArray(ketten)) return ketten; if (porten && ketteKlarAn()) return klar(ketten, standLesen, porten);
  return Promise.all(ketten.map(async (k) => {
    const w = k && ketteWartetAuf(KETTE_KOMPASS_DEFINITIONEN[k.kette] || null, k, {});
    if (!w || !w.ungelesen) return k;
    try { const r = await standLesen(k.id); return r && r.beobachtet ? { ...k, beobachtet: r.beobachtet } : k; }
    catch (e) { console.warn("[kette] Bedingungen nicht gelesen", e); return k; }
  }));
}
