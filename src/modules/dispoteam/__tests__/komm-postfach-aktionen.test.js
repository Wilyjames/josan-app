// KOMM-DESIGN-9 · B4 « Postfach › Aktionen » : le client contre le contrat POSTFACH de B.ks2 (270100) + « p_ma » (270700).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { POSTFACH, POSTFACH_MA } from "../../../__tests__/team-dispo-server-k7/_vertrag.js";

const rpc = vi.fn(async () => []);
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a).then((data) => ({ data, error: null })) } }));
let welt = null;
vi.mock("../../../lib/demo/kommWelt.js", () => ({ kommWelt: () => welt }));
import { berlinInstant } from "../../../lib/dates.js";
const { postfachAktionen: A, B4, KORREKTUR_FELDER, protokollZeile, neuAm, maSchluessel, _demoVergessen } = await import("../komm/postfachAktionen.js");

const iso = (h, m) => berlinInstant(2026, 11, 6, h, m).toISOString();   // AUDIT-FIX modB 08.12 (B10) : l'heure murale de Berlin, quel que soit le fuseau du banc
const seed = () => ({ postfachAktionen: {
  protokoll: { m13: [{ ref: "c1", baustelle: "BS-014", startAm: iso(7, 0), unterwegsAm: iso(6, 40), vorOrtAm: iso(7, 24), feierabendAm: iso(16, 2), korrigiert: false, korrekturen: [],
    vorschlag: { unterwegs: null, feierabend: null, vor_ort: { korrektur: "k1", neu: iso(7, 2), wer: "MA-4", am: iso(9, 0) } } }] },
  pruefung: [{ korrektur: "k1", ref: "c1", feld: "vor_ort", alt: iso(7, 24), neu: iso(7, 2), grund: "Netz", wer: "MA-4", am: iso(9, 0), maId: "m13", status: "offen" }],
  schulungen: [{ id: "s1", mitarbeiter_id: "m13", thema: "Gleis", datum: "2026-11-12", archiviert_am: null, von_name: "Du" }] } });

beforeEach(() => { rpc.mockClear(); welt = null; _demoVergessen(); });

describe("B4 · Postfach › Aktionen", () => {
  it("contrat : les RPC sont celles de POSTFACH, les champs de correction aussi", () => {
    const namen = POSTFACH.RPC.map((r) => r.split("(")[0]);
    for (const k of ["PROTOKOLL", "KORRIGIEREN", "PRUEFUNG_OFFEN", "ENTSCHEIDEN", "SCHULUNG_ZUWEISEN", "SCHULUNG_ARCHIVIEREN", "SCHULUNGEN"]) expect(namen).toContain(B4[k]);
    expect(KORREKTUR_FELDER.map(([f]) => f).sort()).toEqual([...POSTFACH.KORREKTUR_FELDER].sort());
    expect(B4.PERSON).toBe("p_ma");
    // 270700 posé : chaque RPC qui désigne une personne existe en surcharge « p_ma text », au préfixe du contrat
    const ma = Object.fromEntries(POSTFACH_MA.RPC.map((r) => [r.split("(")[0], r.slice(r.indexOf("(") + 1, -1).split(", ")]));
    for (const k of ["PROTOKOLL", "KORRIGIEREN", "SCHULUNG_ZUWEISEN", "SCHULUNGEN"]) expect(ma[B4[k]], k).toBeTruthy();
    expect(POSTFACH_MA.PRAEFIX).toBe("ma:");
    expect(maSchluessel("m13")).toBe("ma:m13");
    expect(maSchluessel("")).toBe(null);
  });
  it("Nur-Ansicht : rien n'est lu ni écrit, aucun appel serveur", async () => {
    const o = { nurLesen: true };
    expect(await A.protokoll("m13", o)).toBe(null);
    expect(await A.korrigieren("m13", { ref: "c1", feld: "vor_ort", neu: iso(7, 2), grund: "x" }, o)).toBe(null);
    expect(await A.pruefungOffen(o)).toBe(null);
    expect(await A.entscheiden("k1", "uebernommen", null, o)).toBe(null);
    expect(await A.schulungZuweisen("m13", { thema: "x" }, o)).toBe(null);
    expect(await A.schulungArchivieren("s1", o)).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("serveur : la personne passe par p_ma « ma:<id> », jamais un profil", async () => {
    await A.protokoll("m13", {});
    await A.korrigieren("m13", { ref: "c1", feld: "vor_ort", neu: iso(7, 2), grund: " Netz " }, {});
    await A.schulungZuweisen("m13", { thema: "Gleis", datum: "2026-11-12" }, {});
    await A.entscheiden("k1", "verworfen", null, {});
    await A.schulungen("m13", {});
    const [p, k, s, e, l] = rpc.mock.calls;
    expect(l).toEqual(["team_schulungen_lesen", { p_ma: "ma:m13" }]);
    // arguments par NOM, autant que la surcharge text du contrat en prend (les défauts SQL complètent)
    const sig = Object.fromEntries(POSTFACH_MA.RPC.map((r) => [r.split("(")[0], r.slice(r.indexOf("(") + 1, -1).split(", ").length]));
    expect(Object.keys(p[1])).toHaveLength(sig[p[0]]); expect(Object.keys(k[1])).toHaveLength(sig[k[0]]);
    expect(Object.keys(s[1])).toHaveLength(sig[s[0]]); expect(Object.keys(l[1])).toHaveLength(sig[l[0]]);
    expect(p).toEqual(["team_checkin_protokoll", { p_ma: "ma:m13", p_seit: null }]);
    expect(k[0]).toBe("team_checkin_korrigieren"); expect(k[1]).toMatchObject({ p_ma: "ma:m13", p_ref: "c1", p_feld: "vor_ort", p_grund: "Netz" }); expect(k[1]).not.toHaveProperty("p_profil");
    expect(s[1]).toMatchObject({ p_ma: "ma:m13", p_thema: "Gleis", p_datum: "2026-11-12" });
    expect(e).toEqual(["team_checkin_pruefung_entscheiden", { p_korrektur: "k1", p_ergebnis: "verworfen", p_notiz: null }]);
  });
  it("Schulungen (serveur) : lues par la personne (p_ma), les archivées écartées, l'ordre du serveur gardé ; refus ou erreur → null", async () => {
    rpc.mockResolvedValueOnce([{ id: "s2", thema: "Gleis", archiviert_am: null }, { id: "s1", thema: "Alt", archiviert_am: "2026-10-01T08:00:00Z" }, { id: "s3", thema: "Erste Hilfe", archiviert_am: null }]);
    expect((await A.schulungen("m13", {})).map((x) => x.id)).toEqual(["s2", "s3"]);
    expect(rpc).toHaveBeenLastCalledWith("team_schulungen_lesen", { p_ma: "ma:m13" });
    rpc.mockResolvedValueOnce({ fehler: "x" });
    expect(await A.schulungen("m13", {})).toBe(null);
    rpc.mockRejectedValueOnce(new Error("Keine Berechtigung"));
    expect(await A.schulungen("m13", {})).toBe(null);
    rpc.mockClear();
    expect(await A.schulungen("", {})).toBe(null);
    expect(await A.schulungen("m13", { nurLesen: true })).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("refus avant tout appel : Grund vide, champ inconnu, ergebnis inconnu, thème vide", async () => {
    await expect(A.korrigieren("m13", { ref: "c1", feld: "vor_ort", neu: iso(7, 2), grund: "  " }, {})).rejects.toThrow(/Grund/);
    await expect(A.korrigieren("m13", { ref: "c1", feld: "pause", neu: iso(7, 2), grund: "x" }, {})).rejects.toThrow();
    await expect(A.entscheiden("k1", "ok", null, {})).rejects.toThrow();
    await expect(A.schulungZuweisen("m13", { thema: "" }, {})).rejects.toThrow();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("quatre yeux (démo) : une correction est un Vorschlag, la valeur ne change qu'à l'übernahme d'un AUTRE", async () => {
    welt = seed();
    const k = await A.korrigieren("m13", { ref: "c1", feld: "feierabend", neu: iso(16, 30), grund: "vergessen" }, {});
    let z = (await A.protokoll("m13", {}))[0];
    expect(z.feierabendAm).toBe(iso(16, 2));                       // inchangée : seulement proposée
    expect(z.vorschlag.feierabend.neu).toBe(iso(16, 30));
    await expect(A.entscheiden(k.id, "uebernommen", null, {})).rejects.toThrow(/anderer Prüfer/);   // pas par son auteur
    await A.entscheiden("k1", "uebernommen", null, {});               // celle de MA-4
    z = (await A.protokoll("m13", {}))[0];
    expect(z.vorOrtAm).toBe(iso(7, 2)); expect(z.korrigiert).toBe(true); expect(z.vorschlag.vor_ort).toBe(null);
    expect(protokollZeile(z).werte).toContain("Vor Ort 07:02");
    expect(rpc).not.toHaveBeenCalled();
  });
  it("Schulungen (démo) : zuweisen puis archivieren, aucun appel serveur", async () => {
    welt = seed();
    await A.schulungZuweisen("m13", { thema: "Erste Hilfe" }, {});
    expect((await A.schulungen("m13", {})).map((s) => s.thema)).toEqual(["Erste Hilfe", "Gleis"]);
    await A.schulungArchivieren("s1", {});
    expect((await A.schulungen("m13", {})).map((s) => s.thema)).toEqual(["Erste Hilfe"]);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("ligne : valeurs effectives, Vorschlag à part ; p_neu = jour du check-in à l'heure saisie", () => {
    const z = seed().postfachAktionen.protokoll.m13[0];
    const r = protokollZeile(z);
    expect(r.werte).toContain("Vor Ort 07:24");
    expect(r.vorschlag).toBe("Vorschlag zur Prüfung: Vor Ort → 07:02");
    expect(neuAm(z, "07:05")).toBe(iso(7, 5));
    expect(neuAm(z, "7h")).toBe(null);
  });
  it("Postfach : « ⋮ Aktionen » fermé par défaut (Nur-Ansicht), ouvert seulement hors Nur-Ansicht", () => {
    const src = readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8");
    expect(src).toMatch(/export function PostfachPanel\(\{[^}]*nurLesen = true[^}]*\}\)/);
    expect(src).toMatch(/\{!nurLesen && g\.id && <button type="button" className="pf-akte"/);
    const k = readFileSync("src/modules/dispoteam/komm/PostfachAktionen.jsx", "utf8");
    expect(k).toMatch(/nurLesen = true, toast = null, onZurueck/);
  });
});
