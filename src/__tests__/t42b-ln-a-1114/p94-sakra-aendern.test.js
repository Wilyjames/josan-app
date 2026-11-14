// ============================================================
//  TRAIN 42 · P3 P94 — le Sakra modifie le LN digital de son chantier
//  (nouvelle Fassung tracée) tant que le client n'a pas signé. Repris de
//  feat/sakra-ln-aendern@f69c47201d, côté CLIENT, sous ln:sakra_aendern (AUS).
//  Le banc serveur de la source (k3/sakra-ln-aendern-pglite) suit la migration
//  (A.mig, 4334xx) : il n'est pas dans cette branche.
//   ① AUS (défaut) : aucun fil pour l'écran, la porte refuse « sakra_aus » ;
//   ② AN : la règle — client signé, LN-Manager accepté, pas Sakra, pas LN : refus nommés ;
//   ③ AN : Sakra avec le droit, LN ouvert : permis ;
//   ④ AN : la porte refuse un compte qui n'est pas Sakra du Kasten ;
//   ⑥ AN : sans profil, refus « kein_recht » (A2-droits-01 : aucun repli sur mitarbeiter) ;
//   ⑤ l'écran : sans `sakraPruefen`, DokumentAnsicht garde la règle d'hier ; MaDokument passe les fils.
//  Données inventées (TEST-…). Aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const O = await import("../../lib/dokument/objekt.js");
const SA = await import("../../lib/dokument/sakraAendern.js");

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const ln = (x = {}) => ({ ...O.neuesDokument({ id: "dok-p94", vorlage: "LNW-FWD", vorlageVersion: 1, akte: "A-P94", baustelle: "26.10-01.11.26|0", zeitraum: { von: "2026-10-26", bis: "2026-11-01" }, jetzt: "2026-10-27T08:00:00.000Z" }), ...x });
const pruefen = (dokument, extra = {}) => SA.sakraAendernPruefen({ dokument, recht: true, istSakra: true, ...extra });

afterEach(() => { SA.lnSakraAendernSetzen(null); for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("P3 P94 · le Sakra modifie son LN, sous ln:sakra_aendern", () => {
  it("① AUS (défaut) : aucun fil pour l'écran, et la porte refuse « sakra_aus »", async () => {
    SA.lnSakraAendernSetzen(false);
    expect(SA.sakraFaeden({ dokument: ln(), person: { name: "TEST-SAKRA" }, data: { weeks: [] } })).toEqual({});
    const r = await SA.sakraLnAendern("dok-p94", null, { aenderungen: [], person: { name: "TEST-SAKRA" }, weeks: [] });
    expect(r.refus && r.refus.code).toBe("sakra_aus");
  });
  it("② AN : client signé, LN-Manager accepté, pas Sakra, pas un LN — refus nommés", () => {
    SA.lnSakraAendernSetzen(true);
    expect(pruefen(ln({ unterschriften: [{ zone: "auftraggeber", name: "TEST-KUNDE", zeit: "2026-10-28T10:00:00.000Z", bild: "data:image/png;base64,AAAA" }] })).code).toBe("sakra_kunde");
    expect(pruefen(ln({ entscheidungen: [O.entscheidungEintrag({ art: O.D_ANGENOMMEN, am: "2026-10-28T10:00:00.000Z", von: "TEST-LNM", version: 1 })] })).code).toBe("sakra_angenommen");
    expect(pruefen(ln(), { istSakra: false }).code).toBe("sakra_kein_sakra");
    expect(pruefen(ln(), { recht: false }).code).toBe("sakra_kein_recht");
    expect(pruefen(ln({ vorlage: "CHECKLISTE-TEST" })).code).toBe("sakra_kein_ln");
    expect(pruefen(ln(), { liste: [{ id: "dok-p94b", vorgaenger: "dok-p94" }] }).code).toBe("sakra_nicht_aktuell");
  });
  it("③ AN : Sakra avec le droit, LN ouvert : permis", () => {
    SA.lnSakraAendernSetzen(true);
    expect(pruefen(ln())).toBeNull();
  });
  it("④ AN : la porte refuse un compte qui n'est pas Sakra du Kasten (aucune Fassung écrite)", async () => {
    SA.lnSakraAendernSetzen(true);
    await S.sSet("state:dokumente", [ln()]);
    const r = await SA.sakraLnAendern("dok-p94", null, { aenderungen: [], person: { name: "TEST-AUTRE" }, weeks: [], drole: "mitarbeiter" });
    expect(r.refus && r.refus.code).toBe("sakra_kein_sakra");
    expect((await S.sGet("state:dokumente", [])).length).toBe(1);
  });
  it("⑤ l'écran : DokumentAnsicht garde la règle d'hier sans `sakraPruefen` ; MaDokument passe les fils", () => {
    const da = lies("src/modules/dateien/components/DokumentAnsicht.jsx");
    expect(da).toContain("onKorrigieren, sakraPruefen = null,");
    expect(da).toContain("const korrekturOffen = !!onKorrigieren && (darfSchreiben || typeof sakraPruefen === \"function\") && istLnw;");
    const ma = lies("src/components/MaDokument.jsx");
    expect(ma).toContain("darfSchreiben={false} darfSenden={false} empfaenger={null} {...sakraFaeden({ dokument, kette, gabarit, data, person, nurLesen, onOeffnen, toast: sag })}");
  });
  it("⑥ AN : sans profil (aucun drole, aucun acteur), la porte refuse « kein_recht » et l'écran n'a aucun fil (A2-droits-01)", async () => {
    SA.lnSakraAendernSetzen(true);
    await S.sSet("state:dokumente", [ln()]);
    const r = await SA.sakraLnAendern("dok-p94", null, { aenderungen: [], person: { name: "TEST-OHNE-PROFIL" }, weeks: [] });
    expect(r.refus && r.refus.code).toBe("sakra_kein_recht");
    expect((await S.sGet("state:dokumente", [])).length).toBe(1);
    expect(SA.darfSakraAendern(null)).toBe(false);
    expect(SA.darfSakraAendern("")).toBe(false);
  });
});
