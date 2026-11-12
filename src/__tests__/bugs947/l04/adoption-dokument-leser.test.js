// ============================================================
//  BUGS-947 · lot L04 — `src/lib/dokument/leser.js`, PERIMETRE ETENDU
//  (le propriétaire, 16.10.2026). Trois choses y ont change, et elles ne sont PAS de
//  la meme nature : il faut le dire, sinon le rapport mentirait.
//
//  ① UNE VRAIE REPARATION, mesurable : `tagIso`. Le JOUR d'un horodatage
//     etait lu par `isoDay`, c'est-a-dire sur les champs LOCAUX du poste.
//     Une piece arrivee a 22:30 UTC le 31.08 — soit 00:30 a Berlin le 1er
//     septembre — se rangeait sous le 31 AOUT depuis un poste a Los Angeles,
//     et sous le 1er SEPTEMBRE depuis Berlin. Le meme depot, deux classements.
//     Mesure sur le code d'avant, `gruppieren({nach:"tag", achse:"eingang"})` :
//         Europe/Berlin       -> ["2026-09-01"]
//         America/Los_Angeles -> ["2026-08-31"]   <-- ROUGE
//     Ici `isoDay` etait la MAUVAISE face du dilemme : l'entree qui arrive
//     jusque-la est toujours un INSTANT (un jour nu est rendu tel quel par la
//     ligne du dessus), donc son jour est celui de Berlin. C'est pourquoi
//     `isoDay` reste refusee en general et corrigee ICI, au site d'appel —
//     exactement ce que l'en-tete de `berlinTag` demande depuis le 12.10.
//
//  ② UNE ADOPTION, PAS UNE REPARATION : `tageZwischen` et
//     `isoWochenSchluessel` construisaient une Date de MIDI (`new Date(jour +
//     "T12:00:00")`) pour que l'ecart de fuseau ne franchisse pas la
//     frontiere du jour. CE CONTOURNEMENT MARCHAIT — midi insule des deux
//     cotes, et je l'ai mesure vert sous Berlin comme sous Los Angeles sur le
//     code d'avant. Il est retire parce qu'il n'a plus d'objet depuis que
//     `isoWeek` nomme Europe/Berlin (`9e3ac31a3`) et que `isoJahr` existe, et
//     parce qu'une regle de fuseau ecrite au site d'appel est une regle de
//     plus a maintenir. CES DEUX BANCS SONT DONC DES GARDES, pas des preuves
//     de defaut : ils seraient verts sur le code d'avant aussi, et leur objet
//     est qu'une adoption future ne puisse pas les faire mentir.
//
//  ③ UN BORD QUE MA PREMIERE ECRITURE AVAIT CASSE, et c'est reste dans le
//     banc : `tagIso` laisse passer un jour de la FORME d'un jour mais hors
//     calendrier (« 2025-02-30 »), parce que le regard n°252 veut qu'un jour
//     ecrit reste un jour. Sans normalisation, ma boucle de chaines partait
//     du 30 fevrier et SAUTAIT le 1er et le 2 mars. Mesure : le code d'avant
//     rendait ["2025-03-02"], ma premiere version ["2025-03-03","2025-02-30"].
//     `berlinTagPlus(x, 0)` ramene la borne au jour reel, et le bord est de
//     nouveau celui du socle.
// ============================================================
import { spawnSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { gruppieren } from "../../../lib/dokument/leser.js";

const FUSEAUX = ["Europe/Berlin", "UTC", "America/Los_Angeles"];

const groupesSousFuseau = (tz, eintrag, opt) => {
  const proc = globalThis.process;
  const r = spawnSync(proc.execPath, ["--input-type=module", "-e",
    `const m = await import("./src/lib/dokument/leser.js");
     const g = m.gruppieren([${JSON.stringify(eintrag)}], ${JSON.stringify(opt)});
     process.stdout.write(JSON.stringify(g.gruppen.map((x) => x.schluessel).sort()));`],
  { cwd: proc.cwd(), encoding: "utf8", env: { ...proc.env, TZ: tz } });
  if (r.status !== 0) throw new Error(`${tz} : ${r.stderr || "pas de sortie"}`);
  return JSON.parse(r.stdout);
};

// 22:30 UTC le 31.08 = 00:30 a Berlin le 1er septembre.
const ARRIVEE_DE_NUIT = { wurzel: "w1", id: "e1", eingangAm: "2026-08-31T22:30:00.000Z", leistung: null };

describe("leser.js · le jour d'une arrivee est celui de Berlin", () => {
  it("① la piece arrivee a 00:30 heure de Berlin se range au MEME jour partout", () => {
    const vus = Object.fromEntries(FUSEAUX.map((tz) =>
      [tz, groupesSousFuseau(tz, ARRIVEE_DE_NUIT, { nach: "tag", achse: "eingang" })]));
    expect(vus).toEqual({
      "Europe/Berlin": ["2026-09-01"],
      UTC: ["2026-09-01"],
      "America/Los_Angeles": ["2026-09-01"],
    });
  }, 45000);

  it("① et le mois suit le jour : pas de piece rangee sous le mois d'avant", () => {
    const vus = FUSEAUX.map((tz) =>
      groupesSousFuseau(tz, ARRIVEE_DE_NUIT, { nach: "monat", achse: "eingang" }));
    expect(vus).toEqual([["2026-09"], ["2026-09"], ["2026-09"]]);
  }, 45000);

  it("② GARDE — la semaine du 30.12.2025 est la KW 1 de 2026, dans les trois fuseaux", () => {
    // Verte sur le code d'avant aussi : l'emprunt de midi tenait. Elle garde
    // l'invariant maintenant que l'annee et le numero viennent d'une seule
    // autorite, `isoJahr` et `isoWeek`, qui ne peuvent plus se contredire.
    const e = { wurzel: "w3", id: "e3", leistung: { von: "2025-12-30", bis: "2025-12-30", tage: ["2025-12-30"] } };
    const vus = FUSEAUX.map((tz) => groupesSousFuseau(tz, e, { nach: "woche" }));
    expect(vus).toEqual([["2026-W01"], ["2026-W01"], ["2026-W01"]]);
  }, 45000);

  it("② GARDE — une plage de jours rend TOUS ses jours, et les memes partout", () => {
    const e = { wurzel: "w4", id: "e4", leistung: { von: "2025-02-27", bis: "2025-03-02", tage: null } };
    const attendu = ["2025-02-27", "2025-02-28", "2025-03-01", "2025-03-02"];
    expect(gruppieren([e], { nach: "tag" }).gruppen.map((x) => x.schluessel).sort()).toEqual(attendu);
    for (const tz of FUSEAUX) expect(groupesSousFuseau(tz, e, { nach: "tag" }), tz).toEqual(attendu);
  }, 45000);

  it("② GARDE — la plage traverse la nuit de bascule sans perdre ni doubler un jour", () => {
    // 29.03.2026 : la nuit ou Berlin perd une heure. Quatre jours, quatre clefs.
    const e = { wurzel: "w5", id: "e5", leistung: { von: "2026-03-28", bis: "2026-03-31", tage: null } };
    expect(gruppieren([e], { nach: "tag" }).gruppen.map((x) => x.schluessel).sort())
      .toEqual(["2026-03-28", "2026-03-29", "2026-03-30", "2026-03-31"]);
    // Et en automne, la nuit de 25 heures.
    const a = { wurzel: "w6", id: "e6", leistung: { von: "2026-10-24", bis: "2026-10-26", tage: null } };
    expect(gruppieren([a], { nach: "tag" }).gruppen.map((x) => x.schluessel).sort())
      .toEqual(["2026-10-24", "2026-10-25", "2026-10-26"]);
  });

  it("③ un jour ECRIT hors calendrier revient au jour reel, comme sur le socle", () => {
    // « 2025-02-30 » n'existe pas. Le socle rendait ["2025-03-02"] ; ma
    // premiere ecriture rendait ["2025-03-03","2025-02-30"] et sautait deux
    // jours. La normalisation remet le bord a sa place.
    const e = { wurzel: "w7", id: "e7", leistung: { von: "2025-02-30", bis: "2025-03-02", tage: null } };
    expect(gruppieren([e], { nach: "tag" }).gruppen.map((x) => x.schluessel)).toEqual(["2025-03-02"]);
  });

  it("S051-8 porte — une prestation qui ne porte que son `bis` garde sa date", () => {
    // Ce banc ne mesure PAS un defaut de mon lot : il mesure que ma
    // reecriture de `tageZwischen` n'efface pas le correctif S051-8 d'un
    // autre lot, qui vit dans la meme fonction. Sans la ligne portee, la
    // piece tombe dans `ohneDatum` alors qu'elle porte une date.
    const e = { wurzel: "w9", id: "e9", leistung: { von: null, bis: "2026-10-05", tage: null } };
    const g = gruppieren([e], { nach: "tag" });
    expect(g.gruppen.map((x) => x.schluessel)).toEqual(["2026-10-05"]);
    expect(g.ohneDatum).toEqual([]);
    // Et la borne seule marche dans l'autre sens aussi, comme sur le socle.
    const v = { wurzel: "wA", id: "eA", leistung: { von: "2026-10-05", bis: null, tage: null } };
    expect(gruppieren([v], { nach: "tag" }).gruppen.map((x) => x.schluessel)).toEqual(["2026-10-05"]);
  });

  it("une entree sans date reste sans date : rien n'est invente", () => {
    const e = { wurzel: "w8", id: "e8", eingangAm: "pas une date", leistung: null };
    const g = gruppieren([e], { nach: "tag", achse: "eingang" });
    expect(g.gruppen).toEqual([]);
    expect(g.ohneDatum.map((x) => x.id)).toEqual(["e8"]);
  });
});
