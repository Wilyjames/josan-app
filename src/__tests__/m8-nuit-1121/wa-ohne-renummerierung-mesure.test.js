// ============================================================
//  M8.planung · nuit 21.11.2026 · MESURE (banc seul, aucun changement d'app) — constat d'une ancienne relève :
//  « state:wa_ohne n'est pas renuméroté » (dupB / delB / rangée effacée). C'est VRAI et VOULU : la liste des orphelines
//  (« <position>@<maId> ») n'est jamais renumérotée ; `waZelleGesendet` (einsatzsteuerung/planSenden.js) la relit par
//  CONTENU (listeAufloesen : même position et même maId, sinon même bloc + même jour + même maId en nombre exact),
//  et une liste qu'on ne sait plus placer est PÉRIMÉE : aucune cellule de la clé ne passe pour reçue (un renvoi, bénin).
//  Ce banc fige les trois cas de renumérotation : rangée effacée au-dessus (p décale), Kasten effacé au-dessus (b décale),
//  et le cas où la position décalée tombe sur une AUTRE personne. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { waSicht, waZelleGesendet } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const TAG = "07.12-13.12.26";
const WEEK = { tag: TAG, monday: "2026-12-07" };
const T = "2026-12-05T10:00:00.000Z";
const SD = { mitarbeiter: [{ id: "K", name: "Kai Erfunden", telefon: "+490000000001" }, { id: "L", name: "Lea Erfunden", telefon: "+490000000002" }] };
const zelle = (block, tag, pi, name, maId) => ({ block, tag, pi, name, maId });
const k = (n) => wKey(TAG, n);
/** state:wa au moment de l'envoi : la clé de Kai envoyée à T, sa cellule b1:t3:p0 était ORPHELINE (sans fiche alors). */
const ws = (liste) => waSicht({ [k("Kai Erfunden")]: T }, { [k("Kai Erfunden")]: liste });

describe("MESURE · state:wa_ohne après renumérotation — relu par contenu, jamais renuméroté", () => {
  it("témoin : aucune renumérotation — l'orpheline (devenue livrable) ne passe PAS pour reçue", () => {
    const eins = [zelle(1, 3, 0, "Kai Erfunden", "K")];
    expect(waZelleGesendet(ws("b1:t3:p0@K"), WEEK, eins[0], SD, eins)).toBe(null);
  });
  it("rangée effacée ou insérée (la cellule glisse de p0 à p1, même bloc, même jour) : retrouvée par contenu → pas reçue", () => {
    const eins = [zelle(1, 3, 0, "Lea Erfunden", "L"), zelle(1, 3, 1, "Kai Erfunden", "K")];   // la cellule de Kai a glissé de p0 à p1
    expect(waZelleGesendet(ws("b1:t3:p0@K"), WEEK, eins[1], SD, eins)).toBe(null);
  });
  it("Kasten effacé au-dessus (b1 → b0) : la liste ne se place plus → PÉRIMÉE → pas reçue (renvoi bénin)", () => {
    const eins = [zelle(0, 3, 0, "Kai Erfunden", "K")];
    expect(waZelleGesendet(ws("b1:t3:p0@K"), WEEK, eins[0], SD, eins)).toBe(null);
  });
  it("la position décalée tombe sur une AUTRE personne : le maId ne correspond pas, rien n'est confondu", () => {
    const eins = [zelle(1, 3, 0, "Lea Erfunden", "L"), zelle(0, 3, 0, "Kai Erfunden", "K")];
    expect(waZelleGesendet(ws("b1:t3:p0@K"), WEEK, eins[1], SD, eins)).toBe(null);
  });
  it("témoin inverse : sans orpheline listée, la cellule livrable vaut « reçue » à l'heure d'envoi", () => {
    const eins = [zelle(0, 3, 0, "Kai Erfunden", "K")];
    expect(waZelleGesendet(waSicht({ [k("Kai Erfunden")]: T }, {}), WEEK, eins[0], SD, eins)).toBe(T);
  });
});
