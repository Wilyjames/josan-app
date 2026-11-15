// ============================================================
//  14.11.2026 · LAUF 4 · UNE REMISE EN PLACE N'EST PAS UNE ÉMISSION.
//
//  CE QUE CE BANC GARDE. `zustandSetzen` (l'outil du bac à sable) reposait les
//  avis d'un monde enregistré en les faisant passer par la porte d'ÉMISSION
//  (`notificationsRepository.sendeAlle`). Depuis que cette porte refuse ce qui
//  n'est PAS un avis — P72, décision du propriétaire du 30.10.2026 : un refus
//  dans le lot refuse le lot, parce qu'une cloche passée sous silence serait
//  pire —, un monde enregistré portant un objet mal formé faisait JETER la
//  remise en place, et le jour ne se jouait plus. Six essais de
//  `m4-rejeu-des-presumes` mouraient ainsi (2026-12-06, 12-11, 12-14, 12-15,
//  2027-01-06, et la chaîne du 12-06).
//
//  L'OBJET EST RÉEL. UNE seule entrée, la même dans 19 instantanés de la
//  campagne : le descripteur `basis` d'un geste de couverture, fusionné au
//  contexte d'acteur et rangé comme une cloche sous un id FABRIQUÉ, du temps où
//  la porte l'acceptait. Le geste qui l'a produite ATTEND un refus — c'est son
//  métier. Le décor ci-dessous en reprend la FORME exacte (sans le champ
//  `akteur`, qui porte un nom de personne).
//
//  CE QUE LE REMÈDE NE FAIT PAS, et ces clauses le tiennent : il n'adoucit pas
//  la règle (⑤), et il ne la RECOPIE pas (④) — une règle recopiée dans l'outil
//  dériverait de celle de la porte. Il n'écarte JAMAIS en silence (③).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { zustandSetzen, avisAussortieren, letzteAussortierung }
  from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";

/** La FORME du cadavre de la campagne, champ pour champ (sans `akteur`). */
const CADAVRE = Object.freeze({
  id: "nx-1796467320000-912zzf",
  created_at: "2026-12-05T10:42:00.000Z",
  prioritaet: "info",
  basis: { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "state:notifv2" } },
  drole: "mitarbeiter",
  rolle: "mitarbeiter",
  clientRequestId: "lauf4:2026-12-05|k10-mitarbeiter-refus-profil-notificationsrepository-sende#deckung",
});
const BON = Object.freeze({ id: "probe-gut", an: "dispo:teamleiter", typ: "info", text: "Probe" });

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("① le tri : ce qui peut être reposé, et ce qui ne peut pas", () => {
  it("un avis bien formé passe ; le cadavre est écarté avec le motif de la règle", () => {
    const { avis, aussortiert } = avisAussortieren([BON, CADAVRE]);
    expect(avis).toEqual([BON]);
    expect(aussortiert).toHaveLength(1);
    expect(aussortiert[0].motif).toMatch(/ohne Empfänger|keine Meldung/);
  });

  it("l'écarté est NOMMÉ : son id et LE GESTE qui l'a produite", () => {
    const [x] = avisAussortieren([CADAVRE]).aussortiert;
    expect(x.id).toBe("nx-1796467320000-912zzf");
    expect(x.geste, "le clientRequestId dit QUEL geste l'a fabriquée").toMatch(/k10-mitarbeiter-refus-profil/);
  });

  it("et RIEN DE PLUS n'est nommé : aucun champ de personne ne sort du tri", () => {
    // Ces entrées portent un `akteur` qui est un nom. Le tri n'en rend jamais.
    const [x] = avisAussortieren([{ ...CADAVRE, akteur: "NE DOIT PAS SORTIR" }]).aussortiert;
    expect(Object.keys(x).sort()).toEqual(["geste", "id", "motif"]);
    expect(JSON.stringify(x)).not.toMatch(/NE DOIT PAS SORTIR/);
  });

  it("le tri ne jette JAMAIS, quoi qu'on lui donne", () => {
    for (const faux of [null, undefined, "x", 3, {}, [null], [[]], [{ n: { an: "ma:1" } }]])
      expect(() => avisAussortieren(faux), JSON.stringify(faux)).not.toThrow();
    expect(avisAussortieren(null)).toEqual({ avis: [], aussortiert: [] });
  });
});

describe("② un monde qui porte un cadavre se remet en place SANS émission", () => {
  it("la remise en place ne jette plus, et le cadavre n'est pas reposé", async () => {
    const avant = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      await expect(zustandSetzen({ mem: {}, meldungen: [BON, CADAVRE] }),
        "elle ne jette plus").resolves.toBeUndefined();
      const dans = await notificationsRepository.meldungenVomTyp(null);
      const ids = dans.map((n) => n && n.id);
      expect(ids, "le cadavre n'est PAS entré dans le magasin").not.toContain(CADAVRE.id);
    } finally { avant.mockRestore(); }
  });

  it("un monde PROPRE se remet en place comme avant, et rien n'est écarté", async () => {
    await expect(zustandSetzen({ mem: {}, meldungen: [BON] })).resolves.toBeUndefined();
    expect(letzteAussortierung(), "aucun écarté sur un monde propre").toEqual([]);
  });
});

describe("③ jamais en silence : l'écart est COMPTÉ et NOMMÉ", () => {
  it("l'avertissement dit le compte, l'id et le geste — et aucun nom de personne", async () => {
    const dits = [];
    const espion = vi.spyOn(console, "warn").mockImplementation((...a) => { dits.push(a.map(String).join(" ")); });
    try { await zustandSetzen({ mem: {}, meldungen: [BON, { ...CADAVRE, akteur: "NE DOIT PAS SORTIR" }] }); }
    finally { espion.mockRestore(); }
    const ligne = dits.find((s) => s.includes("remise en place"));
    expect(ligne, "la remise en place a parlé").toBeTruthy();
    expect(ligne).toMatch(/1 entrée\(s\) ÉCARTÉE\(S\)/);
    expect(ligne).toMatch(/nx-1796467320000-912zzf/);
    expect(ligne).toMatch(/k10-mitarbeiter-refus-profil/);
    expect(ligne, "aucun nom de personne dans l'avertissement").not.toMatch(/NE DOIT PAS SORTIR/);
  });

  it("`letzteAussortierung` ne MENT pas : elle est remise à zéro à chaque remise en place", async () => {
    const espion = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      await zustandSetzen({ mem: {}, meldungen: [CADAVRE] });
      expect(letzteAussortierung()).toHaveLength(1);
      await zustandSetzen({ mem: {}, meldungen: [BON] });
      expect(letzteAussortierung(), "le précédent écart ne s'accumule pas").toEqual([]);
      await zustandSetzen({ mem: {}, meldungen: [] });
      expect(letzteAussortierung()).toEqual([]);
    } finally { espion.mockRestore(); }
  });
});

describe("④ la règle n'est PAS recopiée dans l'outil", () => {
  const SRC = readFileSync(new URL("../../../scripts/v10/lauf4/banc/sandkasten.mjs", import.meta.url), "utf8");
  const code = SRC.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  it("l'outil IMPORTE `nichtAvisMotif` du dépôt, il ne la redéfinit pas", () => {
    expect(code).toMatch(/import \{[^}]*nichtAvisMotif[^}]*\} from "\.\.\/\.\.\/\.\.\/\.\.\/src\/modules\/notifications\/repository\.js"/);
    expect(code, "aucune définition locale de la règle").not.toMatch(/function nichtAvisMotif/);
  });

  it("et il ne juge pas le destinataire à la main : c'est la règle qui tranche", () => {
    const bloc = code.slice(code.indexOf("export function avisAussortieren"));
    expect(bloc.slice(0, 500)).toMatch(/nichtAvisMotif\(n\)/);
    expect(bloc.slice(0, 500), "pas de lecture directe de `an` à la place de la règle").not.toMatch(/\.an\b/);
  });
});

describe("⑤ LA PORTE RESTE INTACTE — le remède n'a rien adouci", () => {
  it("`sendeAlle` refuse TOUJOURS le cadavre, et le lot avec lui", async () => {
    await expect(notificationsRepository.sendeAlle([CADAVRE]))
      .rejects.toThrow(/ohne Empfänger|keine Meldung/);
    await expect(notificationsRepository.sendeAlle([BON, CADAVRE]),
      "un seul non-avis refuse le lot entier — décision du propriétaire")
      .rejects.toThrow(/ohne Empfänger|keine Meldung/);
  });

  it("`sende` refuse toujours le cadavre tout seul", async () => {
    await expect(notificationsRepository.sende(CADAVRE))
      .rejects.toThrow(/ohne Empfänger|keine Meldung/);
  });
});
