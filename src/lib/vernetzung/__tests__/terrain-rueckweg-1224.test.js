// ============================================================
//  JUMEAU-3 (24.12.2026) — famille B du relevé des plafonds, domaine terrain.
//  « Zustand des Dokuments setzen » : Entwurf ↔ zu ergänzen se rendent l'un à l'autre par la même porte → aller-retour, plafond 4 pour ce pas.
//  Tout autre état ne recule pas (objekt.js, DOKUMENT_UEBERGAENGE) → plafond 3 comme avant, et le retour refuse sans écrire.
//  « Freigeben » et « Archivieren » restent à 3 : le module ne connaît pas de retour (archiviert est un état final).
//  La vraie Ablage, sur le magasin en mémoire du banc. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { dokumentAblage } from "../../dokument/ablage.js";
import { Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET } from "../../dokument/objekt.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { registrieren } from "../wirkung/terrain.js";
import { OHNE_ZURUECK } from "../wirkung/terrainReprise.js";

const ID = "te.phasec.lnBuero.dokumentZustandSetzen";
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur({ name: "P-Banc Dispo", drole: "teamleiter" }); _bancGestenLeeren(); registrieren(); });
const neuesDok = async () => { const r = await dokumentAblage.entwurfAnlegen({ vorlage: "P-VORLAGE-BANC", vorlageVersion: "V0.1 (erfunden)", akte: "AKTE-BANC-0001", baustelle: "28.09-04.10.26|0", sids: ["s1-banc"],
  zeitraum: { von: "2026-09-28", bis: "2026-10-04", woche: "40" }, felder: { akte: { wert: "AKTE-BANC-0001", schicht: "plan", herkunft: "Aktenregister" } }, von: "P-Banc Dispo" });
  expect(r.refus).toBeUndefined(); return r.dokument.id; };
const zustand = async (id) => (await dokumentAblage.liste()).find((d) => d.id === id).zustand;

describe("terrain · Zustand des Dokuments", () => {
  it("le plafond dépend du pas : 4 vers Entwurf ou zu ergänzen, 3 vers tout autre état", () => {
    const g = gesteVon(ID); expect(typeof g.rueckgaengig).toBe("function");
    expect(gesteDeckel(g, { nach: Z_ZU_ERGAENZEN })).toBe(4); expect(gesteDeckel(g, { nach: Z_ENTWURF })).toBe(4);
    for (const nach of [Z_GESENDET, "archiviert", "abgelehnt", "", "irgendwas"]) expect(gesteDeckel(g, { nach })).toBe(3);
    expect(gesteGrenzeText(g, { nach: Z_GESENDET })).toBe("Dieser Zustand geht nicht zurück (der Weg zurück ist die nächste Version): nur nach Ja: höchstens Stufe 3");
    expect(gesteGrenzeText(g, { nach: Z_ZU_ERGAENZEN })).toBe(""); expect(gesteGrenzeText(g)).toBe("");
    for (const id of ["te.phasec.lnBuero.lnwFreigeben", "te.phasec.dokumentArchiv.dokumentArchivieren"]) expect(gesteDeckel(gesteVon(id))).toBe(3);
  });
  it("Entwurf → zu ergänzen → défait → Entwurf ; puis l'autre sens", async () => {
    const id = await neuesDok(), g = gesteVon(ID); expect(await zustand(id)).toBe(Z_ENTWURF);
    const e = g.entwurf({ id, nach: Z_ZU_ERGAENZEN }), erg = await g.ausfuehren(e, {});
    expect(await zustand(id)).toBe(Z_ZU_ERGAENZEN); expect(erg.vorher).toBe(Z_ENTWURF);
    await g.rueckgaengig(e, {}, erg); expect(await zustand(id)).toBe(Z_ENTWURF);
    await dokumentAblage.zustand(id, Z_ZU_ERGAENZEN, { von: "P-Banc Dispo" });
    const e2 = g.entwurf({ id, nach: Z_ENTWURF }), erg2 = await g.ausfuehren(e2, {});
    expect(await zustand(id)).toBe(Z_ENTWURF); await g.rueckgaengig(e2, {}, erg2); expect(await zustand(id)).toBe(Z_ZU_ERGAENZEN);
  });
  it("gesendet ne recule pas : le retour le dit et n'écrit rien ; un refus de l'Ablage est levé, jamais compté", async () => {
    const id = await neuesDok(), g = gesteVon(ID);
    const e = g.entwurf({ id, nach: Z_GESENDET }); let erg = null;
    try { erg = await g.ausfuehren(e, {}); } catch (err) { erg = { refus: err.message }; }
    const danach = await zustand(id);
    await expect(g.rueckgaengig(e, {}, erg && !erg.refus ? erg : { vorher: Z_ENTWURF })).rejects.toThrow(OHNE_ZURUECK);
    expect(await zustand(id)).toBe(danach);
    await expect(g.rueckgaengig(g.entwurf({ id, nach: Z_ZU_ERGAENZEN }), {}, null)).rejects.toThrow(OHNE_ZURUECK);
    await expect(g.ausfuehren(g.entwurf({ id: "gibt-es-nicht", nach: Z_ZU_ERGAENZEN }), {})).rejects.toThrow();
  });
});
