// ============================================================
//  VT10F · G7 — MODULE 17 LN (Leistungsnachweise)
//
//  Cycle complet, profil LNB : anfordern (état par défaut) → Upload/digital
//  (Sakra, `ln/repository.js#einreichen`, puis LN-Manager lui-même,
//  `ln/managementRepository.js#lnHochladen`) → Ablehnung (`ablehnen`, motif +
//  escalade) → Reopen (`akzeptanzZuruecknehmen`, garde de rôle + motif +
//  verrou de mois) → Postfach (la cloche `dispo:lnb` qui déclenche le travail
//  du LN-Management, mesurée via `notificationsRepository.list`).
//
//  §1 du contrat : on n'écrit QUE par les portes — `lnRepository` /
//  `lnManagementRepository` — sous un acteur (`alsAkteur`). PASS seulement si
//  Expected, Actual, Verlauf ET effet aval (Postfach / cloches) concordent.
//  Kein Fake-Success : un dépôt refusé (sans fichier) n'écrit ni rec, ni
//  Verlauf, ni cloche — vérifié explicitement en ①.
//
//  À BLANC : MEM, démo locale, temps piloté (`vi.useFakeTimers`).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen, alsAkteur } from "../welt/welt.js";
import { lnRepository, LN_KEY } from "../../../modules/ln/repository.js";
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";
import { mapStatus } from "../../../modules/ln/logic.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { sGet } from "../../../lib/storage.js";

const LNB = { name: "VT10F-LNB · Rita Voss", drole: "lnb" };
const SAKRA = { name: "VT10F-Sakra · Marko Held", drole: "mitarbeiter" };
const MA_ID = "vt10f-g7-ma-01";

let n = 0;
/** Une clé v1 `${tag}|${bi}|${d}` neuve à chaque appel — aucune collision
 *  entre cas, comme les Schichten réelles du calendrier. */
const neueKey = () => `2026-09-21|0|${n++}`;

const postfachLnb = () => notificationsRepository.list({ art: "dispo", drole: "lnb" });
const boiteMa = () => notificationsRepository.list({ art: "ma", id: MA_ID });
const boiteTeamleiter = () => notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
const boiteEinsatz = () => notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
const boitePm = () => notificationsRepository.list({ art: "dispo", drole: "projektmanager" });

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 21), toFake: ["Date"] });
  await weltBauen();
}, 60000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① ANFORDERN → UPLOAD/DIGITAL → POSTFACH
// ============================================================
describe("① LN · Anfordern (défaut) → Upload/digital → Postfach LNB", () => {
  it("sans rec, le statut v2 dérivé est 'angefordert' — rien n'est encore réclamé", async () => {
    const key = neueKey();
    const ln = await lnRepository.list();
    expect(ln[key]).toBeUndefined();
    expect(mapStatus(ln[key])).toBe("angefordert");
  });

  it("Sakra dépose son Nachweis (digital) → rec 'hochgeladen', Verlauf, Postfach LNB sonne", async () => {
    const key = neueKey();
    let res = null;
    await alsAkteur(SAKRA, async () => {
      res = await lnRepository.einreichen({
        key, fileId: "vt10f-f1", fname: "nachweis.pdf",
        wer: SAKRA.name, quelle: "sakra", baustelle: "VT10F-B01",
      });
    });
    expect(res.verweigert).toBeFalsy();
    expect(res.rec.st).toBe("hochgeladen");
    expect(res.rec.quelle).toBe("sakra");

    const ln = await lnRepository.list();
    expect(ln[key].st).toBe("hochgeladen");
    expect(mapStatus(ln[key])).toBe("eingereicht");

    const log = (await verlaufListe("ln")).filter((e) => e.ref === key);
    expect(log, "une trace, une seule, pour ce dépôt").toHaveLength(1);
    expect(log[0].aktion).toBe("ln_eingereicht");
    expect(log[0].nachher).toBe("hochgeladen");

    const postfach = await postfachLnb();
    expect(postfach.some((m) => m.id === `ln-eingereicht:${key}`),
      "Postfach LNB : le déclencheur de son travail (n°81/82)").toBe(true);
  });

  it("kein Fake-Success : un dépôt SANS fichier est refusé — aucun rec, aucun Verlauf, aucune cloche", async () => {
    const key = neueKey();
    const res = await lnRepository.einreichen({
      key, fileId: null, dateien: [], wer: SAKRA.name, quelle: "sakra",
    });
    expect(res.verweigert).toBe(true);

    const ln = await lnRepository.list();
    expect(ln[key], "aucune écriture pour un dépôt vide").toBeUndefined();

    const log = (await verlaufListe("ln")).filter((e) => e.ref === key);
    expect(log, "kein Fake-Success : pas de trace pour un refus").toHaveLength(0);

    const postfach = await postfachLnb();
    expect(postfach.some((m) => m.id === `ln-eingereicht:${key}`)).toBe(false);
  });

  it("le LN-Manager peut déposer lui-même (Upload direct, quelle='ln_manager')", async () => {
    const key = neueKey();
    let res = null;
    await alsAkteur(LNB, async () => {
      res = await lnManagementRepository.lnHochladen({
        key, fileId: "vt10f-f2", fname: "scan-lnb.pdf",
        akteur: LNB.name, baustelle: "VT10F-B02",
      });
    });
    expect(res.rec.st).toBe("hochgeladen");
    expect(res.rec.quelle).toBe("ln_manager");
    const log = (await verlaufListe("ln")).filter((e) => e.ref === key);
    expect(log.some((e) => e.aktion === "ln_hochgeladen")).toBe(true);
  });
});

// ============================================================
//  ② ABLEHNUNG — motif, note, compteur, escalade
// ============================================================
describe("② LN · Ablehnung — motif obligatoire, compteur, escalade dès le 1er refus", () => {
  it("1er refus : rec 'abgelehnt', pas d'escalade Teamleiter, mais Koordination (einsatzleiter/pm) sonne déjà", async () => {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-f3", fname: "flou.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    let res = null;
    await alsAkteur(LNB, async () => {
      res = await lnManagementRepository.ablehnen({
        key, rec: (await lnRepository.list())[key], grundId: "unleserlich", note: "trop flou",
        akteur: LNB.name, baustelle: "VT10F-B01", wer: SAKRA.name, maId: MA_ID,
        sprache: "de", datum: "2026-09-21",
      });
    });
    expect(res.rec.st).toBe("abgelehnt");
    expect(res.anzahl).toBe(1);
    expect(res.eskalation, "seuil d'escalade Teamleiter = 2").toBe(false);

    const log = (await verlaufListe("ln")).filter((e) => e.ref === key && e.aktion === "ln_abgelehnt");
    expect(log).toHaveLength(1);
    expect(log[0].details.eskalation).toBe(false);

    expect((await boiteMa()).some((m) => m.id === `ln-abgelehnt:${key}`)).toBe(true);
    expect((await boiteTeamleiter()).some((m) => m.id === `ln-eskalation:${key}`)).toBe(false);
    // S06 : les deux cloches de la Koordination partent DÈS le premier refus.
    expect((await boiteEinsatz()).some((m) => m.id === `ln-abgelehnt-esk:einsatzleiter:${key}`)).toBe(true);
    expect((await boitePm()).some((m) => m.id === `ln-abgelehnt-esk:projektmanager:${key}`)).toBe(true);
  });

  it("Korrektur (nouveau dépôt sur une clé abgelehnt) → 'ln_korrigiert', puis 2e refus → escalade Teamleiter", async () => {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-f4", fname: "v1.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    await alsAkteur(LNB, async () => lnManagementRepository.ablehnen({
      key, rec: (await lnRepository.list())[key], grundId: "unvollstaendig", note: "",
      akteur: LNB.name, baustelle: "VT10F-B01", wer: SAKRA.name, maId: MA_ID, sprache: "de",
    }));

    let korr = null;
    await alsAkteur(SAKRA, async () => {
      korr = await lnRepository.einreichen({
        key, fileId: "vt10f-f4b", fname: "v2.pdf", wer: SAKRA.name, quelle: "sakra",
      });
    });
    expect(korr.rec.st).toBe("hochgeladen");
    // n°(S-085) : le compteur de refus SURVIT à la correction.
    expect(korr.rec.anzahlAblehnungen).toBe(1);
    const logKorr = (await verlaufListe("ln")).filter((e) => e.ref === key && e.aktion === "ln_korrigiert");
    expect(logKorr).toHaveLength(1);

    let res2 = null;
    await alsAkteur(LNB, async () => {
      res2 = await lnManagementRepository.ablehnen({
        key, rec: (await lnRepository.list())[key], grundId: "unvollstaendig", note: "toujours incomplet",
        akteur: LNB.name, baustelle: "VT10F-B01", wer: SAKRA.name, maId: MA_ID, sprache: "de",
      });
    });
    expect(res2.anzahl).toBe(2);
    expect(res2.eskalation, "le 2e refus franchit LN_ESKALATION_SCHWELLE").toBe(true);
    expect((await boiteTeamleiter()).some((m) => m.id === `ln-eskalation:${key}`)).toBe(true);
  });
});

// ============================================================
//  ③ REOPEN — akzeptanzZuruecknehmen : garde de rôle + motif
// ============================================================
describe("③ LN · Reopen d'un LN accepté — droit vivant, motif obligatoire", () => {
  async function ln_gepueft() {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-f5", fname: "ok.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    await alsAkteur(LNB, async () => lnManagementRepository.akzeptieren({
      key, rec: (await lnRepository.list())[key], akteur: LNB.name, baustelle: "VT10F-B01", wer: SAKRA.name,
    }));
    return key;
  }

  it("droit retiré : un rôle hors lnEntscheider ne peut PAS reprendre — aucune mutation", async () => {
    const key = await ln_gepueft();
    const rec = (await lnRepository.list())[key];
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key, rec, grund: "Test G7", akteur: "VT10F-Imposteur", rolle: "kraftstoff",
    })).rejects.toThrow();
    const apres = (await lnRepository.list())[key];
    expect(apres.st, "aucune mutation après le refus de la porte").toBe("geprueft");
    const log = (await verlaufListe("ln")).filter((e) => e.ref === key && e.aktion === "ln_akzeptanz_zurueckgenommen");
    expect(log, "kein Fake-Success").toHaveLength(0);
  });

  it("motif manquant refusé, même pour un rôle habilité — aucune mutation", async () => {
    const key = await ln_gepueft();
    const rec = (await lnRepository.list())[key];
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({
      key, rec, grund: "   ", akteur: LNB.name, rolle: "lnb",
    })).rejects.toThrow();
    expect((await lnRepository.list())[key].st).toBe("geprueft");
  });

  it("droit rétabli (lnb/master) + motif → reprise réussie, Verlauf avant/après, cloche au Sakra", async () => {
    const key = await ln_gepueft();
    const rec = (await lnRepository.list())[key];
    const res = await lnManagementRepository.akzeptanzZuruecknehmen({
      key, rec, grund: "Falsche Baustelle vermerkt", akteur: LNB.name, rolle: "lnb", maId: MA_ID,
    });
    expect(res.rec.st).toBe("hochgeladen");
    expect(res.rec.akzeptanzZurueck.grund).toBe("Falsche Baustelle vermerkt");
    expect(res.rec.akzeptanzZurueck.warPruefer).toBe(LNB.name);

    const log = (await verlaufListe("ln")).filter((e) => e.ref === key && e.aktion === "ln_akzeptanz_zurueckgenommen");
    expect(log).toHaveLength(1);
    expect(log[0].vorher).toBe("akzeptiert");
    expect(log[0].nachher).toBe("eingereicht");

    expect((await boiteMa()).some((m) => m.id === `ln-akzeptanz-zurueck:${key}`)).toBe(true);
  });
});

// ============================================================
//  ④ ENTFERNEN — garde négative : un LN déjà jugé ne se retire pas
// ============================================================
describe("④ LN · entfernen — un dépôt encore ouvert se retire, un LN jugé jamais", () => {
  it("un LN 'hochgeladen' (pas encore jugé) se retire normalement", async () => {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-f6", fname: "a-retirer.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    const res = await lnRepository.entfernen({ key, grund: "VT10F: Nachweis zurückgezogen" });
    expect(res.verweigert).toBeFalsy();
    expect((await lnRepository.list())[key]).toBeUndefined();
  });

  it("un LN 'geprueft' (accepté) refuse le retrait — verweigert, rien n'est perdu", async () => {
    const key = neueKey();
    await alsAkteur(SAKRA, async () => lnRepository.einreichen({
      key, fileId: "vt10f-f7", fname: "accepte.pdf", wer: SAKRA.name, quelle: "sakra",
    }));
    await alsAkteur(LNB, async () => lnManagementRepository.akzeptieren({
      key, rec: (await lnRepository.list())[key], akteur: LNB.name,
    }));
    const res = await lnRepository.entfernen({ key, grund: "VT10F: Nachweis zurückgezogen" });
    expect(res.verweigert).toBe(true);
    const apres = (await lnRepository.list())[key];
    expect(apres, "le LN accepté reste intact").toBeDefined();
    expect(apres.st).toBe("geprueft");
  });
});

// Le magasin brut reste rétrocompatible v1 tout du long — dernière vérification
// d'aval, hors des portes : la clé v1 EXISTE bien sous LN_KEY.
describe("⑤ downstream — le magasin v1 reflète les portes", () => {
  it("state:ln contient les recs écrits par les portes ci-dessus", async () => {
    const brut = await sGet(LN_KEY, {});
    expect(Object.keys(brut).length).toBeGreaterThan(0);
  });
});
