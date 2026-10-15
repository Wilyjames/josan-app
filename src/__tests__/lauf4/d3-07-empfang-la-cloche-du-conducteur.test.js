// ============================================================
//  LAUF 4 · LOT D3 · `fahrgemeinschaftenRepository.empfangBestaetigen`
//  (19 GESTES) — L'AVIS PART BIEN. ON LE CHERCHAIT CHEZ LE MAUVAIS HOMME.
//
//  D'OÙ IL VIENT. Attribuée à D3 par la coordination (règle du domaine ;
//  elle était sans propriétaire). C'est la PLUS GROSSE ligne de
//  `D-AVIS-QUI-NE-PART-PAS` : **19 gestes sur les 45 de la famille**, avec
//  `chatRepository.senden` (5) et `todoSpeichern` (4) — 28 des 45 dans trois
//  portes. Le banc du Vollunternehmenstest la juge FAIL sur une RELECTURE :
//  « 10 ligne(s) au cloche, aucune ne porte « fahrgemeinschaft_empfang »
//  (états vus : gelesen, ungelesen) ».
//
//  VERDICT : **PAS UN DÉFAUT D'APP.** La porte sonne, et elle sonne chez le
//  bon homme. C'est la CLAUSE DE RELECTURE qui regarde la cloche d'un autre.
//  Joué dans les deux sens ci-dessous.
//
//  CE QUE LA PORTE FAIT, MESURÉ. Kamil Nowak (m07) dit « ich komme » sur la
//  Fahrt de Stefan Huber (m14) : l'avis `fahrgemeinschaft_empfang` part chez
//  **`ma:m14`, LE CONDUCTEUR** — « CELUI QUI CONDUIT DOIT L'APPRENDRE », dit
//  le commentaire du 17.09 (Gate Sweep ⑩) : « le conducteur partait sans
//  savoir qui l'attend ». Id déterministe `fg-empfang:<fgId>:<wer>` : une
//  cloche par personne et par Fahrt, qui se remplace (règle 19).
//
//  POURQUOI LA RELECTURE NE LE TROUVE PAS, à la ligne près. Le lecteur du
//  banc compose le destinataire correctement — `{ art: "ma", id: z.maId }`
//  (`banc/leser.mjs:374`), le DESCRIPTEUR et non la chaîne. Mais `z.maId`
//  vient de `zielVon` (`banc/leser.mjs:105`), qui cherche l'homme du geste
//  dans `eingabe.maId`, puis dans `mitarbeiter`, `empfaengerId`,
//  `empfaenger`, `fahrer`, `maName` — et le geste de CETTE porte n'en porte
//  aucun : il niche la personne sous la clef `person`. `zielVon` tombe donc
//  sur son dernier recours, `ctx.akteur.maId` — **m07, celui qui CONFIRME**.
//  On lit la cloche du passager pendant que l'avis est chez le conducteur.
//
//  ET LA FICHE SAIT POURTANT QUI C'EST : son entrée `glocke` nomme
//  `an: "ma:{fahrer.maId}"` ET le compte `p-vt2609-m14`. Le destinataire est
//  écrit ; c'est la clause de relecture qui ne le porte pas.
//
//  À FAIRE, ET CE N'EST PAS DANS L'APP : que la clause de relecture de cette
//  porte porte le `ref` du conducteur, ou que `zielVon` honore le `konto` que
//  l'entrée `glocke` nomme déjà. `scripts/v10/lauf4/banc/leser.mjs` et
//  `scripts/v10/lauf4/kontrollen.mjs` sont les fichiers des lots K2 et K4 :
//  ce lot mesure et nomme, il n'y écrit pas.
//
//  LE PIÈGE DU DESCRIPTEUR EST REPRODUIT ICI, à la demande de la
//  coordination, pour qu'il reste sous mesure dans un banc : la chaîne
//  composée `"ma:m14"` rend ZÉRO avis là où le descripteur en rend deux.
//  Onze instruments faux ont été arrêtés par cette seule règle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const NOTIF = await import("../../modules/notifications/repository.js");
const { fahrgemeinschaftenRepository } = await import("../../modules/fahrgemeinschaft/repository.js");
const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");
const LESER = readFileSync(new URL("../../../scripts/v10/lauf4/banc/leser.mjs", import.meta.url), "utf8");

const FAHRER = { maId: "m14", name: "Stefan Huber" };
const MIT = { maId: "m07", name: "Kamil Nowak" };
const TYP = "fahrgemeinschaft_empfang";

const empfangGlocken = () => NOTIF.notificationsRepository.meldungenVomTyp([TYP]);

async function fahrt() {
  return fahrgemeinschaftenRepository.bestaetigen({
    datum: "2026-11-27", baustelle: "VT2609-B06 Nürnberg", fahrer: FAHRER,
    mitfahrer: [MIT, { maId: "m15", name: "Burak Şahin" }], status: "Bestätigt",
  }, "Carla Ihde");
}

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  const alle = await NOTIF.notificationsRepository.meldungenVomTyp([]);
  await NOTIF.notificationsRepository.zurueckziehenAlle(alle.map((n) => n.id));
  expect(await NOTIF.notificationsRepository.meldungenVomTyp([])).toHaveLength(0);
  setVerlaufAkteur({ name: MIT.name, rolle: "mitarbeiter" });
});

// ------------------------------------------------------------
//  ① LA PORTE SONNE — et chez le conducteur
// ------------------------------------------------------------
describe("① « ich komme » prévient CELUI QUI CONDUIT", () => {
  it("l'avis part, chez le conducteur et pas chez celui qui confirme", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, MIT, MIT.name);
    const g = await empfangGlocken();
    expect(g).toHaveLength(1);
    expect(g[0].an).toBe("ma:" + FAHRER.maId);
    expect(g[0].an).not.toBe("ma:" + MIT.maId);
    expect(g[0].text).toContain(MIT.name);
  });

  it("l'id est déterministe, par personne ET par Fahrt (règle 19)", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, MIT, MIT.name);
    const g = await empfangGlocken();
    expect(g[0].id).toBe(`fg-empfang:${fg.id}:${MIT.maId}`);
  });

  it("dire deux fois « ich komme » ne fait pas deux cloches ni deux traces", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, MIT, MIT.name);
    const avant = ((await verlaufListe("fahrgemeinschaft")) || [])
      .filter((e) => e.aktion === "empfang_bestaetigt").length;
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, MIT, MIT.name);
    expect(await empfangGlocken()).toHaveLength(1);
    expect(((await verlaufListe("fahrgemeinschaft")) || [])
      .filter((e) => e.aktion === "empfang_bestaetigt")).toHaveLength(avant);
  });

  it("TÉMOIN CONTRAIRE : le CONDUCTEUR qui se confirme lui-même ne se sonne pas", async () => {
    // `fg.fahrer.maId !== maId` : une cloche qui se renvoie à elle-même est
    // du bruit. Ici « aucun avis » est la BONNE réponse.
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, FAHRER, FAHRER.name);
    expect(await empfangGlocken()).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ② LE PIÈGE DU DESCRIPTEUR, sous mesure
// ------------------------------------------------------------
describe("② le destinataire est un DESCRIPTEUR, jamais une chaîne composée", () => {
  it("`{ art: \"ma\", id }` trouve l'avis ; `\"ma:<id>\"` n'en trouve aucun", async () => {
    const fg = await fahrt();
    await fahrgemeinschaftenRepository.empfangBestaetigen(fg.id, MIT, MIT.name);
    const parDescripteur = await NOTIF.notificationsRepository.list({ art: "ma", id: FAHRER.maId });
    expect((parDescripteur || []).map((n) => n.typ)).toContain(TYP);
    const parChaine = await NOTIF.notificationsRepository.list("ma:" + FAHRER.maId);
    expect(parChaine || []).toHaveLength(0);
  });
});

// ------------------------------------------------------------
//  ③ LA CAUSE DU ROUGE EST DANS LA CLAUSE DE RELECTURE
// ------------------------------------------------------------
describe("③ le lecteur du banc regarde la cloche d'un autre homme", () => {
  it("le geste niche la personne sous `person` : aucune des clefs que `zielVon` cherche", () => {
    const e = FAKTEN["fahrgemeinschaftenRepository.empfangBestaetigen"].eingabe;
    expect(e.person).toMatchObject({ maId: MIT.maId, name: MIT.name });
    for (const k of ["maId", "mitarbeiter", "empfaengerId", "empfaenger", "fahrer", "maName"])
      expect(e[k], `le geste porte « ${k} » au premier niveau`).toBeUndefined();
  });

  it("`zielVon` tombe donc sur son dernier recours : l'ACTEUR du geste", () => {
    // Le lecteur compose pourtant le destinataire correctement : c'est bien
    // le descripteur qu'il passe, pas la chaîne. Le défaut est l'HOMME, pas
    // la forme.
    expect(LESER).toContain('const who = l.profil === "mitarbeiter" ? { art: "ma", id: z.maId }');
    expect(LESER).toContain('if (!e.maId && ctx.akteur && ctx.akteur.maId) e.maId = ctx.akteur.maId;');
    expect(LESER).toContain('for (const k of ["mitarbeiter", "empfaengerId", "empfaenger", "fahrer", "maName"])');
  });

  it("et la fiche SAIT qui est le destinataire : elle nomme le compte du conducteur", () => {
    const g = FAKTEN["fahrgemeinschaftenRepository.empfangBestaetigen"].glocke;
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ an: "ma:{fahrer.maId}", typ: TYP, konto: "p-vt2609-m14" });
  });
});

// ------------------------------------------------------------
//  ④ LA CONDITION QUI SÉPARE LES 21 DES 19 — ET ELLE EST UNE SEULE
//
//  Tâche nommée par la coordination : « trouve la condition qui sépare les 21
//  des 19 AILLEURS que sur `empfangBestaetigen` ». Relevé : sept avis
//  CONDITIONNELS dans ce module, zéro dans `material` (il n'en porte aucun).
//  Le critère appliqué à chacun — **une condition sur un avis est une
//  DÉCISION quand la maison dit pourquoi ET que les portes sœurs font pareil ;
//  il en manque une ? c'est un défaut** — les range tous du même côté, et pour
//  une seule raison, qui est celle d'`empfangBestaetigen` :
//
//      L'AVIS VA À CELUI QUI DOIT AGIR. QUAND PERSONNE N'A À AGIR,
//      IL N'Y A PERSONNE À PRÉVENIR.
//
//    · l.612 / l.616 (`meldeTeilnehmer`) — `if (fg.fahrer.maId)` et
//      `if (m.maId)` : une personne SANS COMPTE n'a pas de cloche où sonner.
//      Raison dite dans l'en-tête de la fabrique (« le conducteur, chaque
//      passager, l'Einsatzleitung, le Fuhrpark — personne d'autre, §21 ») et
//      les deux branches sont identiques : sœurs unanimes. Et la maison DIT
//      ce cas à voix haute ailleurs — `meldeBelegungOhneKonto` chez
//      Unterkunft existe précisément pour annoncer « cette personne n'a PAS
//      été prévenue ».
//    · l.627 et l.1332 — `if (fg.fahrzeugId !== "privat")` et
//      `if (p.typ === "fahrzeug_problem")` : seul un VRAI véhicule, et seul
//      un problème DE véhicule, concernent le Fuhrpark. Raison dite au même
//      endroit (§21), et la boucle sœur juste au-dessus envoie, elle, sans
//      condition aux destinataires qui sont toujours concernés.
//    · l.1162 (`empfangBestaetigen`) — le conducteur qui confirme sa propre
//      venue n'a personne à prévenir. C'est le cas que M4 a trouvé.
//    · l.1340 — §14 cité en clair : « les passagers d'un conducteur tombé
//      l'apprennent tout de suite ».
//    · l.1007 (`mitarbeiterEntfernt`) — `if (alsFahrer)`. **C'est le seul des
//      sept dont la raison n'était PAS écrite**, et c'est donc le seul que le
//      critère laissait en suspens. Mesuré : les sœurs tranchent, et elles
//      tranchent POUR la porte — `einsteigen` et `aussteigen`, les portes
//      ordinaires par lesquelles un passager monte et descend, n'émettent
//      AUCUN avis, elles ne font que tracer. Un passager retiré fait donc
//      exactement ce que font ses sœurs ; seul un conducteur retiré laisse une
//      Fahrt SANS personne pour la conduire, et là quelqu'un doit agir. Ce
//      qui manquait était la PHRASE, et elle est désormais écrite en bas de
//      `fahrgemeinschaft/repository.js` — pas une seconde cloche.
//
//  AUCUN DÉFAUT DANS CES SIX-LÀ, donc, et la septième était déjà jugée. Le
//  critère n'est pas un laissez-passer : il a été appliqué dans les deux sens,
//  et c'est la mesure des sœurs qui décide, jamais le ton du commentaire.
// ------------------------------------------------------------
describe("④ les avis conditionnels du module : la condition est une décision", () => {
  const SRC = readFileSync(new URL("../../modules/fahrgemeinschaft/repository.js", import.meta.url), "utf8");
  const z = SRC.split("\n");
  const ligne = (n) => z[n - 1];

  it("les sept avis conditionnels sont bien là où ce banc les a relevés", () => {
    expect(ligne(612)).toContain('await melde({ an: "ma:" + fg.fahrer.maId');
    expect(ligne(616)).toContain("if (m.maId) await melde(");
    expect(ligne(627)).toContain('an: "dispo:fuhrpark"');
    expect(ligne(1007)).toContain("await melde({ id: `fg-fahrer-fehlt:${maId}`");
    expect(ligne(1162)).toContain("await melde({ id: `fg-empfang:${id}:${wer}`");
    expect(ligne(1332)).toContain('an: "dispo:fuhrpark"');
    expect(ligne(1340)).toContain("if (m.maId) await melde({ id: `fg-ausfall:");
  });

  it("LA MESURE QUI DÉCIDE l.1007 : les portes ordinaires du passager ne sonnent PAS", () => {
    // `einsteigen` et `aussteigen` : un passager monte, un passager descend —
    // la maison trace et ne sonne personne.
    for (const nom of ["einsteigen", "aussteigen"]) {
      const i = z.findIndex((l) => l.includes(`async ${nom}(`));
      expect(i, `${nom} introuvable`).toBeGreaterThan(0);
      let t = 0, ouvert = false; const corps = [];
      for (let j = i; j < z.length; j++) {
        corps.push(z[j]);
        for (const c of z[j]) { if (c === "{") { t++; ouvert = true; } else if (c === "}") t--; }
        if (ouvert && t <= 0) break;
      }
      const texte = corps.join("\n");
      expect(texte, `${nom} : il trace`).toContain("await logEreignis({");
      expect(texte, `${nom} : il ne sonne personne`).not.toMatch(/await melde\(/);
    }
  });

  it("et la phrase qui manquait à l.1007 est écrite — sans seconde cloche", () => {
    expect(SRC).toContain("L'AVIS VA À CELUI QUI DOIT AGIR");
    // Une seule cloche dans cette porte, et c'est toujours la même.
    const debut = z.findIndex((l, k) => k > 950 && l.includes("async mitarbeiterEntfernt("));
    expect(debut).toBeGreaterThan(0);
    const corps = z.slice(debut, debut + 80).join("\n");
    expect(corps.match(/await melde\(/g) || []).toHaveLength(1);
  });

  it("`material` ne porte AUCUN avis conditionnel : rien à trancher là", () => {
    const mat = readFileSync(new URL("../../modules/material/repository.js", import.meta.url), "utf8");
    expect(mat).toContain("const materialMelden =");
    expect(mat).not.toMatch(/if\s*\([^)]*\)\s*await\s+materialMelden\(/);
  });
});
