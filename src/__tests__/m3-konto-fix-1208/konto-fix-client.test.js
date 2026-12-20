// ============================================================
//  M3 konto-fix 1208 — côté client.
//   B2  `accOf` (la VRAIE ligne des Stammdaten) : le compte d'un sorti (id d'une fiche
//       supprimée) se retrouve sur la fiche neuve de même e-mail ; un compte lié à une
//       autre fiche VIVANTE, non ; un compte Dispo : JAMAIS, clé AUS comme AN
//       (L16 A.2 ; « Verknüpfen » Dispo non livré, arbitrage M3 08.12) ;
//   CLÉ AN (l'état livré) : G11 / G7 / C7 / C6 vérifiés clé allumée ;
//   G7/C7/G11 : les avertissements (purs) ;
//   B4  weltFuerMa : la case de l'HOMONYME (autre maId) n'est pas la sienne ;
//   G1/G2/B4 : App.jsx porte la maId de la fiche trouvée (lignes autorisées).
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { zeile, ausfuehren } from "../u-app1-1111/_app.js";
import { mailGleich, kontoDerAdresse } from "../../modules/verwaltung/einladung.js";
import * as K from "../../modules/stammdaten/kontoFix1208.js";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { quelle } from "../_quelle.js";
import { readFileSync } from "node:fs";


const accOf = (konten, mitarbeiter) => ausfuehren(`${zeile("const accOf=(m)=>kontoDerAdresse(")}\nreturn accOf;`,
  { konten, mailGleich, kontoDerAdresse, kontoFixPerMail: K.kontoFixPerMail, lebendeIds: K.lebendeIds, sd: { mitarbeiter } });

const NEU = { id: "neu-1", name: "Probe Person", email: "probe@x.invalid" };
const ANDERE = { id: "lebt-2", name: "Andere Person", email: "andere@x.invalid" };
const FICHEN = [NEU, ANDERE];

describe("B2 · Wiedereintritt : le compte d'une fiche supprimée", () => {
  it("se retrouve sur la fiche neuve de même e-mail (hier : introuvable → Einladen → 409)", () => {
    const alt = { id: "k1", role: "mitarbeiter", mitarbeiter_id: "geloescht-0", email: "Probe@x.invalid ", aktiv: false };
    expect(accOf([alt], FICHEN)(NEU)).toBe(alt);
    expect(K.kontoVerwaist(alt, NEU, K.lebendeIds(FICHEN))).toBe(true);
  });
  it("un compte lié à une autre fiche VIVANTE n'est pas pris", () => {
    const k = { id: "k2", role: "mitarbeiter", mitarbeiter_id: "lebt-2", email: "probe@x.invalid" };
    expect(accOf([k], FICHEN)(NEU) || null).toBeNull();
  });
  it("le lien explicite gagne ; témoin d'hier (sans id, même e-mail) inchangé", () => {
    const lie = { id: "k3", role: "mitarbeiter", mitarbeiter_id: "neu-1", email: "autre@x.invalid" };
    const ohne = { id: "k4", role: "mitarbeiter", mitarbeiter_id: null, email: "probe@x.invalid" };
    expect(accOf([lie], FICHEN)(NEU)).toBe(lie);
    expect(accOf([ohne], FICHEN)(NEU)).toBe(ohne);
    expect(K.kontoVerwaist(lie, NEU, K.lebendeIds(FICHEN))).toBe(false);
  });
  it("compte Dispo de même e-mail : jamais rattaché, clé AUS comme AN (règle L16 A.2)", () => {
    const d = { id: "d1", role: "disposition", drole: "plan", email: "probe@x.invalid", mitarbeiter_id: null };
    try {
      for (const an of [false, true]) {
        _readFromFuerBank(an ? { [K.KONTO_FIX_1208]: "an" } : {});
        expect(K.kontoFixAn()).toBe(an);
        expect(accOf([d], FICHEN)(NEU) || null).toBeNull();
      }
    } finally { _readFromFuerBank({}); }
  });
});

describe("G7 · C7 · G11 — avertissements", () => {
  it("G7 : compte tenu seulement par e-mail → avertir ; tenu par id → rien", () => {
    const parMail = { role: "mitarbeiter", mitarbeiter_id: null, email: "probe@x.invalid" };
    expect(K.emailWarnungen({ m: NEU, neu: "neu@x.invalid", konto: parMail, mitarbeiter: FICHEN })[0]).toMatch(/nur über die E-Mail/);
    const parId = { role: "mitarbeiter", mitarbeiter_id: "neu-1", email: "probe@x.invalid" };
    expect(K.emailWarnungen({ m: NEU, neu: "neu@x.invalid", konto: parId, mitarbeiter: FICHEN })).toEqual([]);
    expect(K.emailWarnungen({ m: NEU, neu: " PROBE@x.invalid", konto: parMail, mitarbeiter: FICHEN })).toEqual([]);
  });
  it("C7 : e-mail d'une autre fiche → avertir", () => {
    expect(K.emailWarnungen({ m: NEU, neu: "andere@x.invalid", konto: null, mitarbeiter: FICHEN })[0]).toMatch(/Andere Person/);
  });
  it("G11 : compte Mitarbeiter sans mitarbeiter_uuid", () => {
    expect(K.nichtVerknuepft({ role: "mitarbeiter", mitarbeiter_id: "neu-1", mitarbeiter_uuid: null })).toBe(true);
    expect(K.nichtVerknuepft({ role: "mitarbeiter", mitarbeiter_id: "neu-1", mitarbeiter_uuid: "u" })).toBe(false);
    expect(K.nichtVerknuepft({ role: "disposition", mitarbeiter_id: null })).toBe(false);
  });
});

describe("B4 · weltFuerMa et les homonymes", () => {
  const welt = () => ({ weeks: [{ tag: "2026-W02", monday: "2026-01-05", blocks: [{ days: [{}], titles: [""],
    pers: [{ perDay: [{ gemeldet: "Max Muster", maId: "ma-1" }] }, { perDay: [{ gemeldet: "Max Muster", maId: "ma-2" }] }] }] }] });
  it("avec SA maId : sa case reste, celle de l'homonyme disparaît", () => {
    const w = weltFuerMa(welt(), "Max Muster", {}, "2026-12-08", "ma-1");
    const pers = w.weeks[0].blocks[0].pers;
    expect(pers[0].perDay[0].gemeldet).toBe("Max Muster");
    expect(pers[1].perDay[0]).toEqual({});
  });
  it("sans maId (vue empruntée) : le nom, comme hier — les deux cases restent", () => {
    const w = weltFuerMa(welt(), "Max Muster", {}, "2026-12-08", null);
    expect(w.weeks[0].blocks[0].pers.map((p) => p.perDay[0].gemeldet)).toEqual(["Max Muster", "Max Muster"]);
  });
});

describe("G1 · G2 · B4 — App.jsx (lignes autorisées)", () => {
  const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
  it("G1 : les deux entrées Mitarbeiter posent la maId de eigeneAkte", () => {
    for (const n of [1246, 1288]) expect(APP[n - 1], "ligne " + n).toContain("maId:(eigeneAkte({mitarbeiterId:account.mitarbeiter_id,email:account.email");
    expect(APP.join("\n")).not.toMatch(/setSession\(\{role:"ma",name:(z|ziel)\.name,maId:account\.mitarbeiter_id\|\|null\}\)/);
  });
  it("G2 : le nom du MA vient de la fiche de session.maId", () => {
    expect(APP[3291]).toContain("x.id===session.maId)||{}).name||session.name");
  });
  it("B4 : Mappe/Dokumente et MaStunden lisent la maId de la session", () => {
    expect(APP[19584]).not.toContain("maId:maByName(data.stammdaten,name)?.id}");
    expect((APP[19584].match(/\(!viewAs&&maId\)\|\|maByName\(data\.stammdaten,name\)\?\.id/g) || []).length).toBe(3);
    expect(APP[21280]).toContain('a.drole==="mitarbeiter"&&a.maId');
    expect(APP[21285]).toContain('a.drole==="mitarbeiter"&&a.maId');
  });
  it("quelle() lit toujours une seule ligne accOf", () => { expect(quelle().split("\n").filter((l) => l.includes("const accOf=(m)=>kontoDerAdresse(")).length).toBe(1); });
});

describe("CLÉ AN (l'état livré) — les écrans de la clé", () => {
  afterEach(() => _readFromFuerBank({}));
  const SCHIRM = readFileSync("src/modules/stammdaten/StammdatenSchirm.jsx", "utf8");
  it("la clé s'allume par read_from = « an », seulement", () => {
    _readFromFuerBank({ [K.KONTO_FIX_1208]: "an" }); expect(K.kontoFixAn()).toBe(true);
    _readFromFuerBank({ [K.KONTO_FIX_1208]: "AN" }); expect(K.kontoFixAn()).toBe(false);
  });
  it("AN · B2 inchangé : le compte d'une fiche supprimée se retrouve, Dispo jamais", () => {
    _readFromFuerBank({ [K.KONTO_FIX_1208]: "an" });
    const alt = { id: "k1", role: "mitarbeiter", mitarbeiter_id: "geloescht-9", email: "probe@x.invalid" };
    expect(accOf([alt], FICHEN)(NEU)).toBe(alt);
    expect(K.kontoFixPerMail({ role: "disposition", email: "probe@x.invalid", mitarbeiter_id: null }, NEU, FICHEN)).toBe(false);
  });
  it("AN · G11 / G7 / C7 / C6 sont branchés sous kontoFixAn() ; aucun « Verknüpfen » Dispo à l'écran", () => {
    expect(SCHIRM).toContain('{kontoFixAn()&&!verwaist&&(khfAn?appNichtVerknuepft(a,sd.mitarbeiter):nichtVerknuepft(a))&&<span className="fns" data-anker="stammdaten.konto-nicht-verknuepft"');   // Z1 HOTFIX 5 (13.12) : clé verwaltung:konten_hotfix_1213 AUS → nichtVerknuepft(a), comme avant
    expect(SCHIRM).toMatch(/kontoFixAn\(\)\?tt\("„Einladen“ sendet eine E-Mail; die Person legt selbst ihr Passwort fest\. Das Konto hängt an dieser Personalakte \(nicht am Namen\)/);
    expect(SCHIRM).toContain("emailWarnungen(");
    expect(SCHIRM).not.toContain("konto-verknuepfen");
    expect(SCHIRM).not.toContain('st:"dispo"');
  });
});
