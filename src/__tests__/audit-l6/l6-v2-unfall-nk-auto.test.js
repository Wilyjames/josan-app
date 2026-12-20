// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) · C26 — un Arbeitsunfall avec AU ou BG-Anzeige ouvre sa
//  Nichtkonformität « ereignis » (arbeitsunfall/nkAuto.js, appelé par Verbandbuch.jsx#geste),
//  sous read_from["arbeitsunfall:nk_auto_1130"] (AUS). DONNÉES INVENTÉES.
//   ① AUS (la prod d'aujourd'hui) : traiter la déclaration n'ouvre rien au registre (rouge du besoin)
//   ② AN : AU ou BG erstattet → UNE NK (herkunft ereignis, ref arbeitsunfall:<id>, la Baustelle) ;
//      sans AU ni BG, ou BG nicht_noetig → rien ; le même accident deux fois → un seul dossier
//   ③ rien de médical ne sort : ni Hergang, ni Körperteil, ni nom, ni « arbeitsunfähig »
//   ④ l'écran appelle la suite APRÈS le traitement réussi, sur la ligne fusionnée ; ligne 17 inchangée de place
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { nichtkonformitaetenRepository } from "../../lib/audit/nichtkonformitaeten.js";
import { nkNachBearbeitung, nkAusUnfall, NK_AUTO_SCHALTER, NK_AUTO_TITEL } from "../../modules/arbeitsunfall/nkAuto.js";

afterEach(() => { _readFromFuerBank({}); setVerlaufAkteur(null); });
const Z = (o = {}) => ({ id: "00000000-0000-4000-8000-0000000c2601", ma_id: "m-1", ma_name: "Muster Mitarbeiter", baustelle: "Probe-Baustelle L6",
  unfall_am: "2026-11-28T09:30:00.000Z", hergang: "Beim Abladen gestolpert", koerperteil: "rechte Hand", erste_hilfe: true,
  arbeitsunfaehig: false, bg_anzeige: null, bearbeitet_am: "2026-11-30T08:00:00.000Z", ...o });
const meine = async (ref) => (await nichtkonformitaetenRepository.liste()).filter((n) => n.herkunft && n.herkunft.ref === ref);

describe("L6 v2 · C26 — la NK automatique de l'Arbeitsunfall", () => {
  it("① AUS : rien au registre (le circuit d'aujourd'hui s'arrête au Verbandbuch)", async () => {
    setVerlaufAkteur({ name: "Verwaltung Essai", drole: "verwaltung" });
    _readFromFuerBank({});
    const z = Z({ id: "00000000-0000-4000-8000-0000000c2610", arbeitsunfaehig: true });
    expect(await nkNachBearbeitung(z)).toBe(null);
    expect(await meine("arbeitsunfall:" + z.id)).toEqual([]);
  });
  it("② AN : AU → une NK « ereignis » sur la Baustelle ; rejouer ne double pas", async () => {
    setVerlaufAkteur({ name: "Verwaltung Essai", drole: "verwaltung" });
    _readFromFuerBank({ [NK_AUTO_SCHALTER]: "an" });
    const z = Z({ arbeitsunfaehig: true });
    const r = await nkNachBearbeitung(z);
    expect(r && r.art, JSON.stringify(r && r.refus)).toBe("erfasst");
    await nkNachBearbeitung(z);
    const l = await meine("arbeitsunfall:" + z.id);
    expect(l.length).toBe(1);
    expect(l[0]).toMatchObject({ herkunft: { art: "ereignis", ref: "arbeitsunfall:" + z.id }, ziel: { art: "baustelle", id: "Probe-Baustelle L6" }, titel: NK_AUTO_TITEL });
  });
  it("② AN : BG erstattet → NK ; ni AU ni BG, ou BG nicht_noetig → rien", async () => {
    setVerlaufAkteur({ name: "Verwaltung Essai", drole: "verwaltung" });
    _readFromFuerBank({ [NK_AUTO_SCHALTER]: "an" });
    const bg = Z({ id: "00000000-0000-4000-8000-0000000c2602", bg_anzeige: "erstattet" });
    expect((await nkNachBearbeitung(bg)).art).toBe("erfasst");
    for (const [n, o] of [["03", {}], ["04", { bg_anzeige: "nicht_noetig" }]]) {
      const z = Z({ id: "00000000-0000-4000-8000-0000000c26" + n, ...o });
      expect(await nkNachBearbeitung(z)).toBe(null);
      expect(await meine("arbeitsunfall:" + z.id)).toEqual([]);
    }
  });
  it("③ rien de médical ni de personnel dans la saisie", () => {
    const s = JSON.stringify(nkAusUnfall(Z({ arbeitsunfaehig: true, bg_anzeige: "erstattet" })));
    for (const mot of ["gestolpert", "Hand", "Muster", "m-1", "unfähig", "AU"]) expect(s.includes(mot), mot).toBe(false);
    expect(s).toContain("28.11.2026");
  });
  it("une erreur du registre ne remonte jamais (le traitement est déjà écrit)", async () => {
    _readFromFuerBank({ [NK_AUTO_SCHALTER]: "an" });
    const repo = { erfassen: async () => { throw new Error("hors ligne"); } };
    expect(await nkNachBearbeitung(Z({ arbeitsunfaehig: true }), { repo })).toBe(null);
  });
  it("④ l'écran appelle la suite après le succès, sur la ligne fusionnée ; le fichier garde ses lignes citées", () => {
    const src = fs.readFileSync("src/modules/arbeitsunfall/components/Verbandbuch.jsx", "utf8").split("\n");
    expect(src[16]).toMatch(/toast\(tt\("Gespeichert"\)\); void nkNachBearbeitung\(\{ \.\.\.r, \.\.\.\(neu \|\| \{\}\) \}\);/);
    expect(src[10]).toMatch(/import \{ nkNachBearbeitung \} from "\.\.\/nkAuto\.js";/);
  });
});
