// ============================================================
//  LAUF 4 · LOT M4 · CONSTAT ③ — LE VORSCHUSS SANS TRACE.
//
//  CE QUI A ÉTÉ VU. Sur le staging, un Vorschuss de 300 € au nom du
//  Mitarbeiter M01, daté du 26.11, SANS acte au journal d'audit ni avis. Le
//  lot K15 a précisé le fait au relevé du jour zéro
//  (docs/AUTOPILOT/VT2609/LAUF-4/DIAGNOSE-D0-LAUF4.json) : la ligne est au
//  stade « beantragt » — DEMANDÉE, pas accordée — et c'est un reliquat du
//  premier jour d'un essai précédent. Une demande n'est pas une décision :
//  les deux étages s'instruisent séparément.
//
//  LES DEUX PORTES, dans le code d'aujourd'hui (clause 546) :
//    ① LA DEMANDE  — `sonstigeAntraegeRepository.antragStellen`,
//       src/modules/antraege/repository.js:263 ;
//    ② LA DÉCISION — `sonstigeAntraegeRepository.antragBearbeiten`, l.447
//       (status « genehmigt » / « abgelehnt » / « rueckfrage ») ;
//    ③ et la coupe sur la paie — `vorschussAbziehen`, l.784 (16.10 : déplacée), qui est le seul
//       étage où l'argent bouge vraiment.
//
//  CE QUE CE BANC ÉTABLIT. Les trois étages sont JOUÉS sur le magasin en
//  mémoire, et l'on relit ensuite le journal d'audit (`verlaufListe`) et les
//  avis (`notificationsRepository.sende`, intercepté). Puis la dernière
//  section joue l'AUTRE chemin — celui d'un Antrag écrit DIRECTEMENT dans le
//  magasin, comme le fait un semis ou un script — pour voir si l'absence
//  observée accuse une porte ou l'écriture qui a contourné la porte.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

// Les cloches sont interceptées : on veut les LIRE, pas les livrer.
const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { verlaufListe, setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { sonstigeAntraegeRepository, SONSTIGE_KEY } = await import("../../modules/antraege/repository.js");

const SRC = readFileSync(new URL("../../modules/antraege/repository.js", import.meta.url), "utf8");

const M01 = "ma-m01";
const NAME = "Hasan Yildiz";
const BETRAG = 300;

const antraegeLesen = async () => ((await S.sGet(SONSTIGE_KEY, { antraege: [] })).antraege || []);
const spuren = async (aktion) => (await verlaufListe("antraege")).filter((e) => e.aktion === aktion);
const avisAn = (typ) => GESENDET.filter((n) => n.typ === typ).map((n) => n.an).sort();

/** La DEMANDE, poussée par la porte — comme l'écran du Mitarbeiter la pousse. */
const vorschussBeantragen = () => sonstigeAntraegeRepository.antragStellen({
  mitarbeiterId: M01, name: NAME, typ: "vorschuss", betrag: BETRAG,
  grund: "Kaution Wohnung",
});

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  ① LES LIGNES D'AUJOURD'HUI
// ------------------------------------------------------------
describe("① Les deux portes du Vorschuss, relues dans le code d'aujourd'hui", () => {
  it("la DEMANDE est `antragStellen` l.267, la DÉCISION `antragBearbeiten` l.464 (16.10 : déplacées)", () => {
    const l = SRC.split("\n");
    //  16.10, a la fonte (regle de L04 et L11, interdit de L13) : l ancre cite
    //  la PROPRIETE, jamais le numero de ligne - un commit etranger deplacait
    //  l adresse sans toucher le geste, et chaque fonte payait a la main.
    expect(l.findIndex((zPropre) => zPropre.includes("async antragStellen(a)")),
      "le geste a disparu du fichier : " + "async antragStellen(a)").toBeGreaterThanOrEqual(0);
    expect(l.findIndex((zPropre) => zPropre.includes("async antragBearbeiten({ id, status, notiz, bearbeitetVon")),
      "le geste a disparu du fichier : " + "async antragBearbeiten({ id, status, notiz, bearbeitetVon").toBeGreaterThanOrEqual(0);
    expect(l.findIndex((zPropre) => zPropre.includes("async vorschussAbziehen({ id, abgezogenVon")),
      "le geste a disparu du fichier : " + "async vorschussAbziehen({ id, abgezogenVon").toBeGreaterThanOrEqual(0);
  });
});

// ------------------------------------------------------------
//  ② LA DEMANDE — ÉCRIT-ELLE SON ACTE, AVERTIT-ELLE QUI DÉCIDE ?
// ------------------------------------------------------------
describe("② La demande de Vorschuss (300 € · M01), poussée par la porte", () => {
  it("écrit son acte au journal d'audit : `antrag_gestellt`, au stade « beantragt »", async () => {
    const neu = await vorschussBeantragen();
    expect(neu.status).toBe("beantragt");
    expect(neu.betrag).toBe(BETRAG);
    const spur = await spuren("antrag_gestellt");
    expect(spur).toHaveLength(1);
    expect(spur[0].nachher).toBe("beantragt");
    expect(spur[0].grund).toBe("Kaution Wohnung");
    expect(spur[0].ref).toMatchObject({ antragId: neu.id, typ: "vorschuss" });
  });

  it("avertit ceux qui décident et la Verwaltung : Lohn, GF et Verwaltung (n°114 ; GF depuis R3.3 · F3, 27.10.2026)", async () => {
    const neu = await vorschussBeantragen();
    // 27.10.2026 · R3.3 F3 (Inhaber via Koordinator) : la GF décide le Vorschuss
    // avec le Lohn (§6.17 ①) — elle reçoit désormais l'avis elle aussi.
    // 30.10.2026 · QCM Q-144 (ABW.6) : « Cloches des demandes selon l'écran
    // Droits, pour tous les types ». La liste n'est plus écrite dans le code :
    // elle est celle des profils qui portent `antraege.vorschuss_entscheiden`
    // (standard master/GF/Lohn), plus la Verwaltung qui voit tout (n°96).
    expect(avisAn("antrag_neu")).toEqual(["dispo:chefin", "dispo:lohn", "dispo:master", "dispo:verwaltung"]);
    const an = GESENDET.find((n) => n.an === "dispo:verwaltung");
    expect(an.titel).toBe("Neuer Vorschuss-Antrag");
    expect(an.text).toContain(NAME);
    expect(an.text).toContain("300");          // le montant est dans l'avis
    expect(an.id).toBe("antrag:" + neu.id);    // id déterministe (règle 19)
    expect(an.prioritaet).toBe("wichtig");
  });

  it("TÉMOIN CONTRAIRE : un Schichttausch ne sonne PAS chez le Lohn", async () => {
    // Un Tausch exige sa Schicht et son collègue (logic.js:353-355) : il naît
    // donc « kollege », pas « beantragt ».
    const t = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: M01, name: NAME, typ: "tausch", grund: "Familientermin",
      schichtRef: { weekTag: "23.11-29.11.26", block: 0, tag: 3, label: "Do · B01" },
      zielMitarbeiterId: "ma-m02",
    });
    expect(t.status).toBe("kollege");
    expect(avisAn("antrag_neu")).not.toContain("dispo:lohn");
    // Et le collègue nommé, lui, est prévenu.
    expect(avisAn("tausch_anfrage")).toEqual(["ma:ma-m02"]);
  });
});

// ------------------------------------------------------------
//  ③ LA DÉCISION — ACTE, AVIS AU DEMANDEUR, MOTIF D'UN REFUS
// ------------------------------------------------------------
describe("③ La décision : accorder, refuser", () => {
  it("l'ACCORD trace `antrag_genehmigt`, avise le demandeur ET le Lohn, et fixe l'échéance", async () => {
    const neu = await vorschussBeantragen();
    GESENDET.length = 0;
    const nach = await sonstigeAntraegeRepository.antragBearbeiten({
      id: neu.id, status: "genehmigt", notiz: "ok", bearbeitetVon: "Verwaltung",
    });
    expect(nach.status).toBe("genehmigt");
    expect(nach.abzugFaellig).toMatch(/^\d{4}-\d{2}-15$/);   // n°115 : la coupe a sa date

    const spur = await spuren("antrag_genehmigt");
    expect(spur).toHaveLength(1);
    expect(spur[0].vorher).toBe("beantragt");
    expect(spur[0].nachher).toBe("genehmigt");

    expect(avisAn("antrag_entschieden")).toEqual(["ma:" + M01]);
    // Q-144 (ABW.6) : « vom Lohn abziehen » est le travail de QUI PEUT
    // déduire — le domaine `lohn_abzuege` que `vorschussAbziehen` exige à sa
    // porte (standard master/GF/Lohn), pas une adresse écrite dans le code.
    expect(avisAn("vorschuss_genehmigt")).toEqual(["dispo:chefin", "dispo:lohn", "dispo:master"]);
    const anLohn = GESENDET.find((n) => n.typ === "vorschuss_genehmigt" && n.an === "dispo:lohn");
    expect(anLohn.titel).toBe("Vorschuss genehmigt — vom Lohn abziehen");
    expect(anLohn.text).toContain("300");
    expect(anLohn.text).toContain("fällig " + nach.abzugFaellig.slice(8, 10) + "." + nach.abzugFaellig.slice(5, 7) + "." + nach.abzugFaellig.slice(0, 4));   // 11.11.2026 (P065-G2) : la même échéance, au format de l'écran (TT.MM.JJJJ) — plus l'ISO brut
    expect(anLohn.text).not.toContain(nach.abzugFaellig);
  });

  it("le REFUS exige son motif (n°221), puis le porte au demandeur", async () => {
    const neu = await vorschussBeantragen();
    await expect(sonstigeAntraegeRepository.antragBearbeiten({
      id: neu.id, status: "abgelehnt", notiz: "", bearbeitetVon: "Verwaltung",
    })).rejects.toThrow(/Ablehnung braucht einen Grund/);
    // Rien n'a bougé : le refus du refus laisse la demande ouverte.
    expect((await antraegeLesen())[0].status).toBe("beantragt");

    GESENDET.length = 0;
    const nach = await sonstigeAntraegeRepository.antragBearbeiten({
      id: neu.id, status: "abgelehnt", notiz: "Kasse zu knapp", bearbeitetVon: "Verwaltung",
    });
    expect(nach.status).toBe("abgelehnt");
    expect(await spuren("antrag_abgelehnt")).toHaveLength(1);
    expect((await spuren("antrag_abgelehnt"))[0].grund).toBe("Kasse zu knapp");
    const anMa = GESENDET.find((n) => n.typ === "antrag_entschieden");
    expect(anMa.an).toBe("ma:" + M01);
    expect(anMa.text).toContain("Kasse zu knapp");
    expect(anMa.prioritaet).toBe("wichtig");
  });

  it("LA COUPE sur la paie trace `vorschuss_abgezogen` et l'homme l'apprend", async () => {
    const neu = await vorschussBeantragen();
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: neu.id, status: "genehmigt", notiz: "ok", bearbeitetVon: "Verwaltung",
    });
    GESENDET.length = 0;
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: neu.id, abgezogenVon: "Lohn", betrag: BETRAG,
    });
    expect(await spuren("vorschuss_abgezogen")).toHaveLength(1);
    expect(avisAn("vorschuss_abgezogen")).toEqual(["ma:" + M01]);
  });
});

// ------------------------------------------------------------
//  ④ L'AUTRE CHEMIN — CELUI QUI N'ÉCRIT NI ACTE NI AVIS
// ------------------------------------------------------------
describe("④ Un Vorschuss « beantragt » SANS acte : ce que l'absence accuse", () => {
  it("écrit DIRECTEMENT dans le magasin, il est lisible partout — et le journal reste vide", async () => {
    // C'est la forme exacte d'un semis, d'un script de reprise ou d'un import :
    // l'état est posé, la porte n'est jamais poussée. Le journal d'audit n'est
    // pas tenu par le magasin, il est tenu par la PORTE : rien ne l'écrit ici.
    await S.sSet(SONSTIGE_KEY, { antraege: [{
      id: "saat-m01", mitarbeiterId: M01, name: NAME, typ: "vorschuss",
      betrag: BETRAG, status: "beantragt", grund: null,
      createdAt: "2026-11-26T08:00:00.000Z", updatedAt: "2026-11-26T08:00:00.000Z",
    }] });
    const { antraege } = await sonstigeAntraegeRepository.uebersicht();
    expect(antraege.some((a) => a.id === "saat-m01" && a.status === "beantragt"
      && a.betrag === BETRAG)).toBe(true);
    // Ni acte, ni avis — et aucune porte n'a failli.
    expect(await verlaufListe("antraege")).toHaveLength(0);
    expect(GESENDET).toHaveLength(0);
  });

  it("et la même demande par la PORTE laisse les deux traces (la comparaison qui tranche)", async () => {
    await vorschussBeantragen();
    expect((await verlaufListe("antraege")).length).toBeGreaterThan(0);
    // Q-144 (ABW.6) : un avis PAR LECTEUR du droit — Verwaltung (n°96) plus
    // les porteurs de `antraege.vorschuss_entscheiden` (master, GF, Lohn).
    expect(GESENDET.length).toBe(4);
  });

  it("la décision prise sur une ligne semée trace quand même — la porte ne dépend pas du passé", async () => {
    await S.sSet(SONSTIGE_KEY, { antraege: [{
      id: "saat-m01", mitarbeiterId: M01, name: NAME, typ: "vorschuss",
      betrag: BETRAG, status: "beantragt", grund: null,
      createdAt: "2026-11-26T08:00:00.000Z", updatedAt: "2026-11-26T08:00:00.000Z",
    }] });
    const nach = await sonstigeAntraegeRepository.antragBearbeiten({
      id: "saat-m01", status: "genehmigt", notiz: "ok", bearbeitetVon: "Verwaltung",
    });
    expect(nach.status).toBe("genehmigt");
    expect(await spuren("antrag_genehmigt")).toHaveLength(1);
    expect(avisAn("antrag_entschieden")).toEqual(["ma:" + M01]);
    // Donc un acte manquant AU DÉPÔT ne se rattrape pas, mais il ne se
    // propage pas non plus : la décision écrit le sien.
  });
});

// ------------------------------------------------------------
//  ⑤ LE REGISTRE — SON VERT EST-IL MÉRITÉ, ICI ?
// ------------------------------------------------------------
describe("⑤ Gate Sweep : AUDIT et NOTIFICATION des trois portes du Vorschuss", () => {
  const SWEEP = JSON.parse(readFileSync(new URL("../../diagnose/gate-sweep.json", import.meta.url), "utf8"));
  const tor = (n) => SWEEP.tore.find((t) => t.porte === n);

  it("les trois sont vertes, et chaque preuve est un APPEL relu dans le fichier", () => {
    const l = SRC.split("\n");
    for (const n of ["sonstigeAntraegeRepository.antragStellen",
      "sonstigeAntraegeRepository.antragBearbeiten",
      "sonstigeAntraegeRepository.vorschussAbziehen"]) {
      const t = tor(n);
      expect(t, n).toBeTruthy();
      for (const k of ["AUDIT", "NOTIFICATION"]) {
        const c = t.kontrollen[k];
        expect(c.stand, `${n} ${k}`).toBe("gruen");
        // La ligne citée porte bien un appel — `spure` pour l'acte, `melde`
        // pour l'avis — et non la définition du garde (le piège du constat ①).
        expect(l[c.zeile - 1], `${n} ${k}`).toContain(k === "AUDIT" ? "spure(" : "melde(");
        expect(l[c.zeile - 1].trim(), `${n} ${k}`).toMatch(/^await /);
      }
    }
  });
});
