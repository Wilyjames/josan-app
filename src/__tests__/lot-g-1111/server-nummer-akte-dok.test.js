// ============================================================
//  LOT G 3, suite (11.11.2026) — les compteurs restés locaux, branchés sur
//  nummer_ziehen derrière le même interrupteur `nummern_server` :
//  dossiers AKTE (lib/akteNummer.js) et pièces DOK (dokumentation/archivNummer.js).
//  Fonctions RÉELLES (akte.js, archiv.js) ; seule la porte du serveur est feinte.
//   · AUS / repli : le résultat local d'avant, à l'octet, aucun appel ;
//   · EIN : le numéro du serveur, à la forme de la maison, le compteur du
//     carnet suit ; rien n'est tiré quand rien de neuf ne naît ;
//   · DOK : deux appareils sur le même carnet lu — avant, le second est
//     refusé (« zaehler:… ») ; avec le numéro du serveur, les deux passent,
//     deux numéros différents. Un numéro déjà porté reste un conflit.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _nummernTuerFuerBank } from "../../lib/serverNummer.js";
import { akteKonsolidieren } from "../../lib/akte.js";
import { akteKonsolidierenMitServer } from "../../lib/akteNummer.js";
import { normArchiv, archivEintragBauen, archivEintragEinfuegen } from "../../modules/dokumentation/archiv.js";
import { archivBasisMitServer } from "../../modules/dokumentation/archivNummer.js";

afterEach(() => { _nummernTuerFuerBank(null); });
const porte = (antwort, an = true) => {
  const appels = [];
  _nummernTuerFuerBank({ an: () => an, rpc: async (name, args) => { appels.push({ name, ...args }); return typeof antwort === "function" ? antwort(args) : antwort; } });
  return appels;
};
/** Un serveur feint qui compte comme le vrai : max(compteur, plancher) + 1 par zone. */
const zaehlServer = () => { const st = new Map(); return (a) => { const k = a.p_domaene + "|" + a.p_bereich; const n = Math.max(st.get(k) || 0, a.p_boden) + 1; st.set(k, n); return { ok: true, nummer: n }; }; };

const JETZT = new Date("2026-11-11T08:00:00Z");
const G1 = { baustelle: "Gleis 4 Nord", aNummern: ["A-7001"], namen: ["Gleis 4 Nord"], projektNrn: [] };
const G2 = { baustelle: "Weiche Süd", aNummern: ["A-7002"], namen: ["Weiche Süd"], projektNrn: [] };
const REG = { eintraege: [], zaehler: { "akte|2026": 6 } };

describe("LOT G 3 · dossier AKTE", () => {
  it("témoin : la fonction pure tire 0007 pour deux grappes différentes sur le même registre lu (le défaut)", () => {
    const a = akteKonsolidieren(REG, { gruppe: G1, jetzt: JETZT }), b = akteKonsolidieren(REG, { gruppe: G2, jetzt: JETZT });
    expect(a.neu && b.neu).toBe(true);
    expect([a.eintrag.nummer, b.eintrag.nummer]).toEqual(["AKTE-2026-0007", "AKTE-2026-0007"]);
  });
  it("AUS : exactement le résultat local, aucun appel", async () => {
    const appels = porte({ ok: true, nummer: 99 }, false);
    expect(await akteKonsolidierenMitServer(REG, { gruppe: G1, jetzt: JETZT }, "anfrage-a-0001")).toEqual(akteKonsolidieren(REG, { gruppe: G1, jetzt: JETZT }));
    expect(appels).toEqual([]);
  });
  it("EIN : deux appareils, deux numéros ; zone = l'année, plancher = le compteur vu ; le compteur du carnet suit", async () => {
    const appels = porte(zaehlServer());
    const a = await akteKonsolidierenMitServer(REG, { gruppe: G1, jetzt: JETZT }, "anfrage-a-0002");
    const b = await akteKonsolidierenMitServer(REG, { gruppe: G2, jetzt: JETZT }, "anfrage-a-0003");
    expect([a.eintrag.nummer, b.eintrag.nummer]).toEqual(["AKTE-2026-0007", "AKTE-2026-0008"]);
    expect(b.register.zaehler["akte|2026"]).toBe(8);
    expect(appels[0]).toMatchObject({ name: "nummer_ziehen", p_domaene: "akte", p_bereich: "2026", p_boden: 6, p_anfrage: "anfrage-a-0002" });
  });
  it("EIN : le plancher tient compte d'un numéro déjà PORTÉ au-dessus du compteur", async () => {
    const reg = { eintraege: [{ nummer: "AKTE-2026-0011", schluessel: ["x:1"] }], zaehler: { "akte|2026": 2 } };
    const appels = porte(zaehlServer());
    expect((await akteKonsolidierenMitServer(reg, { gruppe: G1, jetzt: JETZT }, "anfrage-a-0004")).eintrag.nummer).toBe("AKTE-2026-0012");
    expect(appels[0].p_boden).toBe(11);
  });
  it("EIN : le dossier existe déjà — rien n'est tiré", async () => {
    const appels = porte(zaehlServer());
    const eins = akteKonsolidieren(REG, { gruppe: G1, jetzt: JETZT });
    const r = await akteKonsolidierenMitServer(eins.register, { gruppe: G1, jetzt: JETZT }, "anfrage-a-0005");
    expect(r.neu).toBe(false);
    expect(r.eintrag.nummer).toBe("AKTE-2026-0007");
    expect(appels).toEqual([]);
  });
  it("EIN mais le serveur répond « aus » ou tombe : le résultat local", async () => {
    porte({ ok: false, grund: "aus" });
    expect((await akteKonsolidierenMitServer(REG, { gruppe: G1, jetzt: JETZT }, "anfrage-a-0006")).eintrag.nummer).toBe("AKTE-2026-0007");
  });
});

const DOK = (titel) => ({ titel, abschnitte: [{ titel: "A", zeilen: [titel] }] });
const BAU = (titel, schluessel = "2026-W45") => ({ abteilungId: "einsatzleitung", art: "woche", schluessel, dok: DOK(titel), erstelltVon: { name: "Bank", rolle: "—" }, jetzt: JETZT });
const CARNET = normArchiv({ eintraege: [], zaehler: { "2026|EL": 6 } });

describe("LOT G 3 · pièce DOK", () => {
  it("AUS : le carnet lu tel quel, serverNr faux, aucun appel — la pièce porte le numéro d'avant", async () => {
    const appels = porte({ ok: true, nummer: 99 }, false);
    const r = await archivBasisMitServer(CARNET, BAU("Woche 45"));
    expect(r).toEqual({ alt: CARNET, serverNr: false });
    expect(appels).toEqual([]);
    expect(archivEintragBauen(r.alt, BAU("Woche 45")).eintrag.nummer).toBe("DOK-2026-EL-0007");
  });
  it("témoin : deux appareils sur le même carnet lu, sans serveur — le même numéro, et le second est refusé « zaehler »", () => {
    const a = archivEintragBauen(CARNET, BAU("Woche 45")), b = archivEintragBauen(CARNET, BAU("Woche 46", "2026-W46"));
    expect([a.eintrag.nummer, b.eintrag.nummer]).toEqual(["DOK-2026-EL-0007", "DOK-2026-EL-0007"]);
    const nachA = archivEintragEinfuegen(CARNET, { alt: CARNET, archiv: a.archiv, eintrag: a.eintrag }).archiv;
    expect(archivEintragEinfuegen(nachA, { alt: CARNET, archiv: b.archiv, eintrag: b.eintrag }).konflikt).toBe("zaehler:2026|EL");
  });
  it("EIN : deux appareils, deux numéros, et les DEUX entrent au carnet ; le compteur finit au plus haut", async () => {
    const appels = porte(zaehlServer());
    const A = await archivBasisMitServer(CARNET, BAU("Woche 45"));
    const B = await archivBasisMitServer(CARNET, BAU("Woche 46", "2026-W46"));
    expect(appels[0]).toMatchObject({ p_domaene: "dokumentation", p_bereich: "2026-EL", p_boden: 6 });
    const a = archivEintragBauen(A.alt, BAU("Woche 45")), b = archivEintragBauen(B.alt, BAU("Woche 46", "2026-W46"));
    expect([a.eintrag.nummer, b.eintrag.nummer]).toEqual(["DOK-2026-EL-0007", "DOK-2026-EL-0008"]);
    // l'appareil B écrit d'abord, puis A arrive sur le carnet où le compteur est déjà à 8
    const nachB = archivEintragEinfuegen(CARNET, { alt: B.alt, archiv: b.archiv, eintrag: b.eintrag, serverNr: B.serverNr });
    expect(nachB.konflikt).toBe(null);
    const nachA = archivEintragEinfuegen(nachB.archiv, { alt: A.alt, archiv: a.archiv, eintrag: a.eintrag, serverNr: A.serverNr });
    expect(nachA.konflikt, "A porte 0007, donné par le serveur : pas un conflit").toBe(null);
    expect(nachA.archiv.eintraege.map((e) => e.nummer).sort()).toEqual(["DOK-2026-EL-0007", "DOK-2026-EL-0008"]);
    expect(nachA.archiv.zaehler["2026|EL"], "le compteur ne recule pas sous un numéro donné").toBe(8);
  });
  it("EIN : une nouvelle VERSION d'une lignée existante garde son numéro — rien n'est tiré", async () => {
    const eins = archivEintragBauen(CARNET, BAU("Woche 45"));
    const appels = porte(zaehlServer());
    const r = await archivBasisMitServer(eins.archiv, BAU("Woche 45 korrigiert"));
    expect(r.serverNr).toBe(false);
    expect(appels).toEqual([]);
    expect(archivEintragBauen(r.alt, BAU("Woche 45 korrigiert")).eintrag.nummer).toBe("DOK-2026-EL-0007");
  });
  it("EIN : un numéro DÉJÀ porté au carnet (ancien client passé entre-temps) reste un conflit — jamais deux pièces sous un numéro", async () => {
    porte({ ok: true, nummer: 9 });
    const A = await archivBasisMitServer(CARNET, BAU("Woche 45"));
    const a = archivEintragBauen(A.alt, BAU("Woche 45"));
    expect(a.eintrag.nummer).toBe("DOK-2026-EL-0009");
    const fremd = normArchiv({ eintraege: [{ id: "fremd", nummer: "DOK-2026-EL-0009", schluesselLinie: "autre", version: 1 }], zaehler: { "2026|EL": 9 } });
    expect(archivEintragEinfuegen(fremd, { alt: A.alt, archiv: a.archiv, eintrag: a.eintrag, serverNr: true }).konflikt).toBe("zaehler:2026|EL");
  });
  it("sans serverNr, un compteur qui a bougé reste un conflit, comme avant (ancien chemin intact)", () => {
    const a = archivEintragBauen(CARNET, BAU("Woche 45"));
    const bewegt = normArchiv({ eintraege: [], zaehler: { "2026|EL": 5 } });
    expect(archivEintragEinfuegen(bewegt, { alt: CARNET, archiv: a.archiv, eintrag: a.eintrag }).konflikt).toBe("zaehler:2026|EL");
  });
});
