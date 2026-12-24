// 24.12.2026 — « Neuer Auftrag » : le Fuhrpark a son étape. Les dossiers ouverts AVANT elle ne changent pas d'état, et un oui peut l'y ajouter. Monde inventé.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { todoRepository } from "../../../modules/todo/repository.js";
import { definitionVon, KETTEN_KEY, kettenRepository as K } from "../repository.js";
import { dossierAbschluss, ketteStand } from "../kette.js";
import { ketteWartetAuf, kettenLage } from "../ketteKompass.js";
import { KETTE_NEUER_AUFTRAG } from "../neuerAuftrag.js";

const NEU = "fahrzeug_bereitstellen", KTX = { auftragId: "auf-1", anr: "A-9001" };
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); setVerlaufAkteur({ name: "Gerda Muster", drole: "teamleiter" }); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });
/** Un dossier comme il s'ouvrait avant le 24.12. : six étapes. */
const altes = async (fertig) => { const r = await K.vorbereiten({ kette: KETTE_NEUER_AUFTRAG, kontext: KTX }); const id = r.kette.id, l = MEM[KETTEN_KEY];
  const roh = typeof l === "string" ? JSON.parse(l) : l, neu = roh.map((k) => ({ ...k, schritte: k.schritte.filter((s) => s.code !== NEU).map((s) => (fertig ? { ...s, stand: "erledigt", am: "2026-12-01T08:00:00Z" } : s)) })); MEM[KETTEN_KEY] = typeof l === "string" ? JSON.stringify(neu) : neu; return id; };
const holen = async (id) => (await K.liste()).find((k) => k.id === id);

describe("l'étape du Fuhrpark", () => {
  it("un nouveau dossier l'a ; le oui pose UNE tâche chez le Fuhrpark", async () => {
    const r = await K.vorbereiten({ kette: KETTE_NEUER_AUFTRAG, kontext: KTX }), id = r.kette.id; expect(r.kette.schritte.map((s) => s.code)).toContain(NEU);
    expect((await K.freigeben({ ketteId: id, schritte: [NEU] })).gegeben).toEqual([NEU]); expect((await K.schrittAusfuehren({ ketteId: id, schritt: NEU })).art).toBe("erledigt");
    const t = (await todoRepository.uebersicht()).todos; expect(t).toHaveLength(1); expect(JSON.stringify(t[0])).toContain("fuhrpark"); expect(JSON.stringify(t[0])).toContain("Fahrzeug für die neue Baustelle bereitstellen");
  });
  it("un dossier fini avant elle reste fini et n'attend personne", async () => {
    const k = await holen(await altes(true)), def = definitionVon(KETTE_NEUER_AUFTRAG), beobachtet = Object.fromEntries(def.schritte.map((s) => [s.bedingungCode, true]));
    expect(ketteStand(k)).toBe("erledigt"); expect(dossierAbschluss(def, k, { beobachtet })).toEqual({ fertig: true, offen: [], ungelesen: [] }); expect(ketteWartetAuf(def, k, { beobachtet })).toBe(null);
    expect(kettenLage("fuhrpark", [k], { beobachtet: { [k.id]: beobachtet } })).toMatchObject({ laeuft: 0, wartetAufDich: [] });
  });
  it("le oui l'ajoute à un ancien dossier, une seule fois ; ensuite il l'attend", async () => {
    const id = await altes(false); const r = await K.freigeben({ ketteId: id, schritte: [NEU] }); expect(r.gegeben).toEqual([NEU]);
    const k = await holen(id); expect(k.schritte).toHaveLength(7); expect((await K.freigeben({ ketteId: id, schritte: [NEU] })).unveraendert).toBe(true); expect((await holen(id)).schritte).toHaveLength(7);
    expect(dossierAbschluss(definitionVon(KETTE_NEUER_AUFTRAG), k).offen).toContain(NEU); expect((await K.schrittAusfuehren({ ketteId: id, schritt: NEU })).art).toBe("erledigt");
  });
  it("un autre oui n'ajoute rien à un ancien dossier", async () => { const id = await altes(false); await K.freigeben({ ketteId: id, schritte: ["material_planen"] }); expect((await holen(id)).schritte).toHaveLength(6); });
});
