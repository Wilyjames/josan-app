// ============================================================
//  OF-1 · Offenbach (M9, 03.12) — ÉTAPE 3, LE BRANCHEMENT. Clé ln:projekt_buero_1203 (AUS = aujourd'hui, à l'octet).
//   ⓪ neueVersion : la variante reste, la signature et la Freigabe ne suivent pas ;
//   ① lnwVorbereiten : un seul projet Büro → gabarit Büro (ln_management au pad) ; AUS / aucun projet → identique ;
//   ② plusieurs projets Büro → aucun choix, refus « Mehrere Büro-Projekte: bitte zuordnen » + le choix ;
//   ③ planFolger : un LN Büro naît même sous ln:vorbereitet_nur_auf_wunsch / ln:auf_kommando ;
//   ④ lecteurs : variante recalculée (Postfach, varianteFuer) ;
//   ⑤ Freigabe : refusée sans la signature du bureau (porte dokumentAblage.freigeben), texte allemand.
//  Fixtures inventées (préfixe P-), aucune donnée réelle.
// ============================================================
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { PAUSE_DEF, setPausenregel } from "../../../lib/lohn.js";
import { LNW_INFRAGO, LNW_FWD, AUSFALL_NACH_STATUS, normKunde } from "../../../lib/kunden.js";
import { lnwVorbereiten } from "../../../lib/lnw.js";
import { neuesDokument, neueVersion, entscheidungEintrag, D_FREIGABE, letzteFreigabe } from "../../../lib/dokument/objekt.js";
import { gabaritFuerDokument } from "../../../lib/dokument/gabarite.js";
import { zonenVon, darfZoneUnterschreiben } from "../../../lib/dokument/unterschrift.js";
import { BUERO_ZONE_ID, LNW_VARIANTE_INFRAGO_BUERO, INFRAGO_BUERO_UNTERSCHRIFTEN } from "../../../lib/lnwInfragoBuero.js";
import { postfachLesen } from "../postfach.js";
import {
  lnProjektBueroSetzen, LN_MODUS_INFRAGO_BUERO, lnwBueroWahl, mehrereBueroRefus, MEHRERE_BUERO_CODE, MEHRERE_BUERO_TEXT,
  lnwVarianteFuerDokument, bueroVarianteLeser, bueroErzwingtVorbereitung, bueroFreigabeRefus, bueroProjektFuerDokument,
  FREIGABE_NACH_BUERO_CODE, FREIGABE_NACH_BUERO_TEXT,
} from "../projektBuero.js";

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", auftraggeber: "P-Muster Bahn GmbH" };
const P_BUERO = { id: "p-of1", name: "P-Projekt Büro", anrs: ["A-999001"], ln_modus: LN_MODUS_INFRAGO_BUERO };
const P_BUERO2 = { id: "p-of2", name: "P-Projekt Büro 2", baustellen: ["P-Musterhalt"], ln_modus: LN_MODUS_INFRAGO_BUERO };
const P_NORMAL = { id: "p-std", name: "P-Projekt", anrs: ["A-999001"] };
function einsaetze() {
  const out = [];
  for (const d of ["2026-06-15", "2026-06-16"]) {
    out.push({ id: `S-${d}`, sid: `s-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `A-${d}`, sid: `a-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  return out;
}
const istAlle = (es) => Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));
const kunde = (typ = LNW_INFRAGO) => normKunde({ name: "P-Kunde", lnwTyp: typ, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
const vorbereiten = (extra = {}, typ = LNW_INFRAGO) => { const es = einsaetze(); return lnwVorbereiten({ kunde: kunde(typ), einsaetze: es, ist: istAlle(es), kopf: KOPF, material: [], akte: "AKTE-P", heute: "2026-06-20", ...extra }); };
const zonenIds = (g, d = null) => zonenVon(g, d).filter((z) => !z.papier).map((z) => z.id);   // les zones signées dans l'app (la Blockschrift reste une case papier)

// M3 AUDIT C25 (08.12.2026, allumage) — motif : ce banc décrit la règle OF-1 d'avant C25 (« plusieurs projets Büro : jamais de choix
// automatique »). Sous ln:audit_fix_1208 AN (l'état livré), C25 choisit par la règle déterministe (ordre de la propriétaire) :
// prouvé AN par src/__tests__/m3-ln-audit-1208/c25-*. Ici la clé est donc posée AUS, explicitement ; rien d'autre ne change.
const AF1208 = await import("../auditFix1208.js");
beforeEach(() => { setPausenregel(PAUSE_DEF()); AF1208.lnAuditFixSetzen(false); });
afterEach(() => { lnProjektBueroSetzen(null); AF1208.lnAuditFixSetzen(null); });

describe("OF-1 ⓪ neueVersion d'un LN Büro", () => {
  it("la variante reste ; signatures et Freigabe ne suivent pas (à re-signer avant la Freigabe)", () => {
    const v = vorbereiten().vorbereitungen[0];
    const d0 = neuesDokument({ id: "dok-v1", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf });
    const frei = entscheidungEintrag({ art: D_FREIGABE, am: "2026-06-18T07:00:00.000Z", von: "P-Manager", version: 1, grund: "" });
    const signiert = { ...d0, variante: LNW_VARIANTE_INFRAGO_BUERO, entscheidungen: [frei],
      unterschriften: [{ zone: BUERO_ZONE_ID, name: "P-Buero", zeit: "2026-06-18T06:30:00.000Z", bild: STRICH }] };
    const r = neueVersion(signiert, { id: "dok-v2", jetzt: "2026-06-19T06:00:00.000Z", von: "P-Manager", grund: "Korrektur" });
    expect(r.refus).toBeUndefined();
    expect(r.dokument.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(r.dokument.unterschriften).toEqual([]);
    expect(letzteFreigabe(r.dokument)).toBeFalsy();
    expect(bueroFreigabeRefus({ dokument: r.dokument }, { an: true })).toEqual({ code: FREIGABE_NACH_BUERO_CODE, text: FREIGABE_NACH_BUERO_TEXT });
    // Sans variante : la règle d'hier (même résultat, même JSON, qu'on lui donne ou non une variante vide).
    const std = { ...d0, entscheidungen: [frei] };
    expect(JSON.stringify(neueVersion(std, { id: "dok-v2", jetzt: "2026-06-19T06:00:00.000Z", von: "P-Manager" })))
      .toBe(JSON.stringify(neueVersion({ ...std, variante: "" }, { id: "dok-v2", jetzt: "2026-06-19T06:00:00.000Z", von: "P-Manager" })));
  });
});

describe("OF-1 ① lnwVorbereiten", () => {
  const basis = () => JSON.stringify(vorbereiten());
  it("AUS : la liste des projets ne change rien (JSON identique)", () => {
    lnProjektBueroSetzen(false);
    expect(JSON.stringify(vorbereiten({ projekte: [P_BUERO, P_BUERO2] }))).toBe(basis());
  });
  it("AN, aucun projet Büro (ou liste vide) : identique", () => {
    lnProjektBueroSetzen(true);
    expect(JSON.stringify(vorbereiten({ projekte: [P_NORMAL] }))).toBe(basis());
    expect(JSON.stringify(vorbereiten({ projekte: [] }))).toBe(basis());
  });
  it("AN, un seul projet Büro : gabarit Büro, ln_management offerte au pad, l'entwurf = Standard + lnProjekt/lnSchicht (OF-2)", () => {
    lnProjektBueroSetzen(true);
    const std = vorbereiten();
    const r = vorbereiten({ projekte: [P_BUERO, P_NORMAL] });
    expect(r.refus).toBeNull();
    expect(r.buero.projekt.id).toBe("p-of1");
    const v = r.vorbereitungen[0];
    expect(v.gabarit.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(v.gabarit.unterschriften).toBe(INFRAGO_BUERO_UNTERSCHRIFTEN);
    expect(zonenIds(v.gabarit)).toEqual([BUERO_ZONE_ID, "auftraggeber"]);
    const { lnProjekt, lnSchicht, ...rest } = v.entwurf;
    expect(lnProjekt).toBe("p-of1");
    expect(typeof lnSchicht).toBe("string");
    expect(JSON.stringify(rest)).toBe(JSON.stringify(std.vorbereitungen[0].entwurf));
    // le pad : la LN-Leitung (chefin) peut signer la zone bureau, un Mitarbeiter non
    const dok = neuesDokument({ id: "dok-p", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf });
    const z = zonenVon(v.gabarit, dok).find((x) => x.id === BUERO_ZONE_ID);
    expect(darfZoneUnterschreiben(z, { name: "P-Leitung", drole: "chefin" }, dok, [])).toBeNull();
    expect(darfZoneUnterschreiben(z, { name: "P-MA", drole: "mitarbeiter" }, dok, [])).toBeTruthy();
    // … même sous la garde « nur freigegeben » : le bureau signe AVANT la Freigabe
    expect(darfZoneUnterschreiben(z, { name: "P-Leitung", drole: "chefin" }, dok, [], { nurFreigegeben: true })).toBeNull();
  });
  it("un FWD ne prend jamais la variante (gabarit inchangé)", () => {
    lnProjektBueroSetzen(true);
    const r = vorbereiten({ projekte: [P_BUERO] }, LNW_FWD);
    expect(JSON.stringify(r.vorbereitungen.map((v) => v.gabarit))).toBe(JSON.stringify(vorbereiten({}, LNW_FWD).vorbereitungen.map((v) => v.gabarit)));
  });
});

describe("OF-1 ② plusieurs projets Büro : jamais de choix automatique", () => {
  it("refus nommé avec le choix ; le choix du LN-Manager tranche", () => {
    lnProjektBueroSetzen(true);
    const r = vorbereiten({ projekte: [P_BUERO, P_BUERO2] });
    expect(r.vorbereitungen).toEqual([]);
    expect(r.refus.code).toBe(MEHRERE_BUERO_CODE);
    expect(r.refus.text).toBe("Mehrere Büro-Projekte: bitte zuordnen");
    expect(r.refus.projekte).toEqual([{ id: "p-of1", name: "P-Projekt Büro" }, { id: "p-of2", name: "P-Projekt Büro 2" }]);
    const g = vorbereiten({ projekte: [P_BUERO, P_BUERO2], bueroProjektId: "p-of2" });
    expect(g.refus).toBeNull();
    expect(g.buero.projekt.id).toBe("p-of2");
    expect(g.vorbereitungen[0].gabarit.variante).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    // un id hors des candidats ne choisit rien
    expect(vorbereiten({ projekte: [P_BUERO, P_BUERO2], bueroProjektId: "p-std" }).refus.code).toBe(MEHRERE_BUERO_CODE);
    expect(mehrereBueroRefus([P_BUERO]).text).toBe(MEHRERE_BUERO_TEXT);
    expect(bueroErzwingtVorbereitung(lnwBueroWahl({ kopf: KOPF }, [P_BUERO, P_BUERO2], { an: true }))).toBe(false);
  });
});

describe("OF-1 ④ lecteurs : la variante recalculée tant que le LN n'est pas signé", () => {
  it("lnwVarianteFuerDokument / bueroVarianteLeser / Postfach", () => {
    const v = vorbereiten().vorbereitungen[0];
    const dok = neuesDokument({ id: "dok-l", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf });
    expect(lnwVarianteFuerDokument(dok, [P_BUERO], { an: false })).toBeNull();
    expect(lnwVarianteFuerDokument(dok, [P_BUERO], { an: true })).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(lnwVarianteFuerDokument(dok, [P_BUERO, P_BUERO2], { an: true })).toBeNull();
    expect(lnwVarianteFuerDokument({ ...dok, variante: LNW_VARIANTE_INFRAGO_BUERO }, null, { an: false })).toBe(LNW_VARIANTE_INFRAGO_BUERO);
    expect(bueroVarianteLeser([P_BUERO], { an: false })).toBeNull();
    expect(bueroProjektFuerDokument(dok, [P_BUERO, P_NORMAL], { an: true }).id).toBe("p-of1");
    expect(zonenIds(gabaritFuerDokument(dok, { variante: lnwVarianteFuerDokument(dok, [P_BUERO], { an: true }) }))).toEqual([BUERO_ZONE_ID, "auftraggeber"]);
    const leser = bueroVarianteLeser([P_BUERO], { an: true });
    const voll = (r) => r.dossiers[0].nachweise.vollstaendigkeit;
    expect(voll(postfachLesen({ dokumente: [dok], varianteFuer: leser })).offenImApp).toEqual([BUERO_ZONE_ID, "auftraggeber"]);
    expect(voll(postfachLesen({ dokumente: [dok] })).offenImApp).toEqual(["sakra", "auftraggeber"]);
  });
});

describe("OF-1 ⑤ Freigabe : la garde pure", () => {
  it("AUS : jamais ; AN : refus sans signature bureau, levé par la signature ou par le projet (nein)", () => {
    const dok = { unterschriften: [] };
    const G = { id: "LNW-INFRAGO", variante: LNW_VARIANTE_INFRAGO_BUERO };
    expect(bueroFreigabeRefus({ dokument: dok, gabarit: G }, { an: false })).toBeNull();
    expect(bueroFreigabeRefus({ dokument: dok, gabarit: { id: "LNW-INFRAGO" } }, { an: true })).toBeNull();
    expect(bueroFreigabeRefus({ dokument: dok, gabarit: G }, { an: true })).toEqual({ code: FREIGABE_NACH_BUERO_CODE, text: "Freigabe erst nach der Unterschrift des LN-Managements" });
    expect(bueroFreigabeRefus({ dokument: dok, projekt: P_BUERO }, { an: true }).code).toBe(FREIGABE_NACH_BUERO_CODE);
    expect(bueroFreigabeRefus({ dokument: dok, gabarit: G, projekt: { ...P_BUERO, unterschrift_vor_freigabe: false } }, { an: true })).toBeNull();
    expect(bueroFreigabeRefus({ dokument: { unterschriften: [{ zone: BUERO_ZONE_ID }] }, gabarit: G }, { an: true })).toBeNull();
  });
});

describe("OF-1 ② l'écran du LN-Manager (LnwVorbereitung) : « Mehrere Büro-Projekte: bitte zuordnen » + le choix", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: LnwVorbereitung } = await import("../components/LnwVorbereitung.jsx");
  const einsatz = (tag) => ({ id: "E-" + tag, name: "P-Sakra Muster", funktion: "150 SA", zweitfunktion: "", status: "", weekTag: "15.06-21.06.26", block: 0, tag, sid: "s-" + tag,
    datum: "2026-06-1" + (5 + tag), von: "06:00", bis: "14:30", uhrzeit: "06:00-14:30", baustelle: "P-Musterhalt", kunde: "InfraGO", anr: "A-999001" });
  const props = (extra = {}) => ({ stammdaten: { mitarbeiter: [{ id: "m1", name: "P-Sakra Muster" }], kundenStammdaten: [{ name: "InfraGO" }] },
    kundeName: "InfraGO", ist: null, kopf: KOPF, einsaetze: [einsatz(0), einsatz(1)], dokumente: [], darfSchreiben: true, sakra: "P-Sakra Muster",
    onEntwurfAnlegen: () => null, onSenden: () => null, ...extra });
  const html = (extra) => renderToStaticMarkup(createElement(LnwVorbereitung, props(extra)));

  it("AN, deux projets Büro : le message et un bouton par projet ; aucune préparation", () => {
    lnProjektBueroSetzen(true);
    const h = html({ bueroProjekte: [P_BUERO, P_BUERO2] });
    expect(h).toContain("Mehrere Büro-Projekte: bitte zuordnen");
    expect(h).toContain('data-testid="lnwv-buero-wahl-p-of1"');
    expect(h).toContain('data-testid="lnwv-buero-wahl-p-of2"');
  });
  it("AUS (prop absente, comme le hook la rend) : l'écran d'aujourd'hui, octet pour octet", () => {
    lnProjektBueroSetzen(false);
    expect(html({ bueroProjekte: null })).toBe(html({}));
    expect(html({})).not.toContain("Mehrere Büro-Projekte");
  });
});
