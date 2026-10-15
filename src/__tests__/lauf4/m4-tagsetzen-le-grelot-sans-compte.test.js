// ============================================================
//  M4 · `unterkunftRepository.tagSetzen` — LE GRELOT QUI NE SONNE QUE POUR
//       CELUI QUI N'A PAS DE COMPTE.
//
//  CE QUE J'AVAIS ÉCRIT, ET QUI ÉTAIT FAUX. Ma file disait : « aucun envoi
//  d'avis dans la porte (unterkunft/repository.js:428-475) ». C'est vrai au
//  sens littéral et c'est SANS VALEUR, pour la seconde fois de la nuit : le
//  corps délègue, à la ligne 469,
//      for (const { u, b } of neuOhneKonto) await meldeBelegungOhneKonto(u, b);
//  et le délégué sonne trois profils (`:854-862`). LE REGISTRE AVAIT SUIVI LE
//  DÉLÉGUÉ AVANT MOI : il cite `:858`, la ligne même du `melde`. C'est la
//  leçon de `belegPruefen` reçue une troisième fois, et je l'écris ici pour
//  qu'elle ne se reperde pas : « RIEN DANS LE CORPS » N'EST PAS UNE MESURE.
//
//  LA CONDITION, LUE DANS LA SOURCE (`:460-464`). Le grelot ne part que pour
//  une occupation qui NAÎT SANS COMPTE :
//      if (u.id === unterkunftId && !belegungen.some(…))   ← une maison cible
//        const nb = { id: rid(), maId, name, von: datum, bis: datum };
//        if (!maId) neuOhneKonto.push({ u, b: nb });        ← et SANS maId
//  Trois conditions, dont une seule est en cause. Et le monde dit que les deux
//  premières ont été remplies : le Verlauf du geste a été relu par le lecteur
//  du banc avec `soll: "tag_gesetzt"` / `gelesen: "tag_gesetzt"`, `ok: true`.
//  Reste `!maId`, et AUCUN champ de la preuve ne le porte — `aufruf.objekt`
//  est `null`, le geste passe en mode `objet`. DONC ON REJOUE.
//
//  COMMENT. Le jour est rejoué DEUX FOIS avec la chaîne de son jour : une fois
//  arrêtée AVANT le geste, une fois APRÈS. L'occupation qui apparaît entre les
//  deux est celle que ce geste a écrite, et elle porte `maId` et `name` en
//  clair. C'est l'état écrit qui répond, pas moi.
//
//  ET LA MESURE M'A PRIS EN FAUTE, UNE QUATRIÈME FOIS. J'avais écrit ici,
//  AVANT de jouer, que l'occupation née porterait un `maId` — donc que l'app
//  avait raison de ne pas sonner. Le banc a rendu ZÉRO occupation née. Mon
//  raisonnement tenait au Verlauf relu par le lecteur (`soll: "tag_gesetzt"`,
//  `ok: true`), et ce Verlauf NE PROUVE PAS qu'une journée a été posée :
//      aktion: unterkunftId ? "tag_gesetzt" : "tag_entfernt"   (`:471`)
//  l'intitulé ne dépend QUE de la présence de l'argument, pas de l'effet. Les
//  pas réels vivent dans `details.schritte`, et ce geste n'en a AUCUN.
//  LEÇON, À L'ENDROIT DE LA FAUTE : UN INTITULÉ DE JOURNAL N'EST PAS UNE
//  MESURE DE L'EFFET. J'ai cru l'app sur son propre libellé.
//
//  ET LA CLAUSE QUE J'AVAIS AJOUTÉE POUR LEVER L'AMBIGUÏTÉ M'A CORRIGÉ UNE
//  SECONDE FOIS DANS LE MÊME BANC. J'allais écrire : « les maisons existent,
//  le geste n'en désigne aucune, l'`unterkunftId` exposé ne vaut l'identifiant
//  d'aucune maison ». J'ai posé `maisons > 0` pour que cette cause-là soit
//  prouvée et non supposée, et elle a rendu ZÉRO.
//
//  ET LA SECONDE CORRECTION ÉTAIT ELLE-MÊME FAUSSE, PAR MA FAUTE ENCORE.
//  La clause a rendu zéro et j'ai cru à un monde sans logement : j'allais
//  inscrire « `state:unterkunft` absent des vingt-neuf instantanés ». C'ÉTAIT
//  MON LECTEUR : l'état vit sous `zustand.mem`, pas à la racine
//  (`sandkasten.mjs:59`, `{ mem, meldungen }`). LES QUATRE MAISONS SONT LÀ.
//  LEÇON : AVANT DE CONCLURE D'UN ZÉRO, PROUVER QUE LE LECTEUR VOIT QUELQUE
//  CHOSE. Un zéro rendu par un mauvais lecteur ressemble trait pour trait à un
//  zéro du monde, et il est bien plus facile à publier.
//
//  CE QUE LA MESURE DIT, AVEC LE BON LECTEUR, ET QUI TRANCHE ENFIN. Quatre
//  maisons, ZÉRO occupation née, et un Verlauf qui montre LE SEUL PAS FAIT :
//      { aktion: "umgezogen", haus: "VT2609-U01 Mannheim",
//        vorher: "2026-11-26→2026-12-09", nachher: "2026-11-26→2026-11-26" }
//  Or ce pas-là ne peut venir QUE de la branche des AUTRES maisons,
//  `if (u.id !== unterkunftId)` (`:443`). Il a été pris DANS U01, donc
//  l'`unterkunftId` du geste NE VAUT PAS l'identifiant d'U01 — et U01 est la
//  seule maison occupée. La branche de la maison CIBLE, seule à sonner, n'a
//  donc jamais pu être prise : LE GESTE DÉSIGNE UNE MAISON QUI N'EXISTE PAS.
//  C'est une conséquence de la forme de l'appel : porte EXPOSÉE (déclarée à
//  DEUX arguments, `({…}, akteur)`) appelée en mode `objet` avec un objet
//  unique, dont l'`unterkunftId` est fabriqué.
//  LE REGISTRE A RAISON de citer `:858`, L'APP A RAISON de ne rien annoncer,
//  et le rouge est à la FORME DE L'APPEL : K2, pas K3, pas l'app.
//
//  CE BANC N'AFFIRME QUE CE QU'IL MESURE : le verdict, l'absence totale
//  d'écriture dans les occupations, l'existence des maisons (sans quoi la
//  cause serait « pas de maison » et non « aucune maison désignée »), et
//  l'intitulé de Verlauf sans un seul pas. Si un jour le grelot part, ou si
//  le balayage se met à désigner une vraie maison, c'est ICI que ça tombe.
//
//  À blanc : MEM, horloge pilotée, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { tagSpielen, schnappschussLesen, ordnen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandNehmen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const LAUF4 = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const SORTIE = process.env.M4_TAGSETZEN_SORTIE || null;

const CAS = {
  id: "2026-11-26|einsatzleiter|passage|unterkunftRepository.tagSetzen#kontrolle",
  tor: "unterkunftRepository.tagSetzen",
  delegue: "src/modules/unterkunft/repository.js:469 → meldeBelegungOhneKonto (:854), melde (:858)",
  condition: 'if (!maId) neuOhneKonto.push({ u, b: nb })  — unterkunft/repository.js:464',
  empfaenger: ["dispo:unterkunft", "dispo:verwaltung", "dispo:einsatzleiter"],
};
const UK = "state:unterkunft";

/** Le dernier instantané STRICTEMENT antérieur — les 28 jours ne se suivent pas. */
function veilleDeLaCampagne(tag) {
  const d = new Date(`${tag}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - 1);
  const veille = d.toISOString().slice(0, 10);
  if (existsSync(join(LAUF4, `SCHNAPPSCHUSS-BANC-${veille}.json`))) return null;
  const jours = readdirSync(LAUF4)
    .map((f) => /^SCHNAPPSCHUSS-BANC-(\d{4}-\d{2}-\d{2})\.json$/.exec(f))
    .filter(Boolean).map((m) => m[1]).filter((j) => j < tag).sort();
  const dernier = jours[jours.length - 1];
  return dernier ? join(LAUF4, `SCHNAPPSCHUSS-BANC-${dernier}.json`) : null;
}
const jourEntier = (tag) => readdirSync(join(LAUF4, "drehbuch"))
  .filter((f) => f.startsWith(`${tag}.`) && f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(LAUF4, "drehbuch", f), "utf8")).gesten || []);

/** Les entrées de Verlauf du domaine « unterkunft » que le geste a écrites. */
function verlaufDe(z) {
  const out = [];
  for (const [k, v] of Object.entries((z || {}).mem || {})) {
    if (!/^state:eventlog/.test(k)) continue;
    for (const e of (Array.isArray(v) ? v : (v && v.eintraege) || [])) {
      if (e && e.domaene === "unterkunft") out.push({ aktion: e.aktion, details: e.details });
    }
  }
  return out;
}

/** Toutes les occupations de l'état, aplaties avec leur maison. */
function belegungen(z) {
  // L'ÉTAT VIT SOUS `z.mem`, PAS À LA RACINE. `zustandNehmen()` rend
  // `{ mem, meldungen }` (sandkasten.mjs:59) et les instantanés ont la même
  // forme. J'ai lu `z["state:unterkunft"]` pendant trois tours de banc et
  // obtenu « aucune maison » : c'était MON lecteur, pas le monde. Les quatre
  // maisons sont là, dans les vingt-neuf instantanés.
  const roh = ((z || {}).mem || {})[UK];
  const u = (roh && roh.unterkuenfte) || [];
  return u.flatMap((h) => (h.belegungen || []).map((b) => ({ haus: h.name, hausId: h.id, ...b })));
}

const RESULTATS = [];
beforeAll(() => { vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] }); });
afterAll(() => {
  vi.useRealTimers();
  if (SORTIE) writeFileSync(SORTIE, RESULTATS.map((x) => JSON.stringify(x)).join("\n") + "\n");
});

describe("M4 · tagSetzen : le grelot délégué, et la seule condition qui reste", () => {
  it("l'occupation que le geste écrit porte-t-elle un maId ?", async () => {
    const tag = CAS.id.split("|")[0];
    const tous = ordnen(jourEntier(tag).filter((g) => g.tag === tag));
    const i = tous.findIndex((g) => g.id === CAS.id);
    expect(i, `geste absent du jour ${tag}`).toBeGreaterThanOrEqual(0);
    const start = veilleDeLaCampagne(tag);
    const depart = start ? { start: schnappschussLesen(start).zustand } : {};

    // LE JOURNAL DU MODULE DES AVIS, CAPTÉ : il sépare « rien n'est parti » de
    // « quelque chose est parti et n'est arrivé nulle part ».
    const dits = [];
    const vrai = console.warn;
    console.warn = (...a) => {
      const t = a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" ");
      if (/\[notif\]/.test(t)) dits.push(t); else vrai(...a);
    };

    let avant, apres, r;
    try {
      // ① la chaîne du jour ARRÊTÉE AVANT le geste.
      await tagSpielen({ tag, aus: LAUF4, schreiben: false, ...depart, gesten: tous.slice(0, i) });
      avant = belegungen(await zustandNehmen());
      // ② la même chaîne, le geste INCLUS.
      r = await tagSpielen({ tag, aus: LAUF4, schreiben: false, ...depart, gesten: tous.slice(0, i + 1) });
      apres = belegungen(await zustandNehmen());
    } finally { console.warn = vrai; }

    const connues = new Set(avant.map((b) => b.id));
    const nees = apres.filter((b) => !connues.has(b.id));
    const etat = await zustandNehmen();
    const maisons = ((((etat || {}).mem || {})[UK] || {}).unterkuenfte || []).length;
    const verlauf = verlaufDe(etat);

    const z = r.zeilen.find((x) => x.id === CAS.id);
    expect(z, "ligne de preuve absente").toBeTruthy();
    const k = (z.kontrollen || []).find((x) => x.kontrolle === "NOTIFICATION") || null;
    expect(k, "le contrôle NOTIFICATION").toBeTruthy();

    RESULTATS.push({ ...CAS, chaine: i + 1, verdict: z.verdict,
      notif: { verdict: k.verdict, motif: k.motif, mesure: k.mesure },
      neeDuGeste: nees, maisons, verlauf, journalAvis: dits.length,
      sansDestinataire: dits.filter((t) => /ohne Empfänger/.test(t)).length,
      inconnus: dits.filter((t) => /unbekannter Empfänger/.test(t)).length });
    // ---- CE QUE CE BANC AFFIRME, écrit APRÈS la mesure et pas avant. ----
    // Le contrôle retombe FAIL, et rien n'est parti.
    expect(k.verdict, "NOTIFICATION sur tagSetzen").toBe("FAIL");
    expect((k.mesure || {}).avis, "les avis de tagSetzen").toEqual([]);
    // ---- CE QUE LA MESURE A DIT, ET QUI M'A PRIS EN FAUTE ----
    // J'avais écrit ici trois affirmations tirées du Verlauf : une occupation
    // née, d'un seul jour, portant un maId. LA PREMIÈRE EST TOMBÉE : zéro
    // occupation née. Les trois sont remplacées par ce que l'état dit.
    // Diagnostic écrit dans la sortie, affirmations posées après lecture.
    // ---- LES AFFIRMATIONS, ÉCRITES APRÈS LA MESURE ET CONTRE DEUX DE MES
    // CONCLUSIONS. Chacune tombe si la chaîne se défait quelque part.
    // ① LES MAISONS EXISTENT. La clause qui disait le contraire était mon
    // lecteur ; celle-ci le prouve dans l'autre sens.
    expect(maisons, "maisons dans le monde du jour").toBe(4);
    // ② ET AUCUNE OCCUPATION N'EST NÉE : la branche de la maison cible, la
    // seule qui sonne, n'a pas été prise.
    expect(nees, "occupations nées du geste").toEqual([]);
    // ③ LE GESTE A POURTANT AGI, ET SON SEUL PAS DIT OÙ. `umgezogen` ne peut
    // venir que de la branche `if (u.id !== unterkunftId)` (:443) : prise DANS
    // une maison, elle prouve que l'`unterkunftId` du geste ne vaut pas
    // l'identifiant de CETTE maison. C'est la pièce qui tranche.
    expect(verlauf.length, "entrées de Verlauf du domaine unterkunft").toBeGreaterThan(0);
    const mien = verlauf[0];
    expect(mien.aktion, "l'intitulé du journal").toBe("tag_gesetzt");
    const pas = (mien.details || {}).schritte || [];
    expect(pas.length, "les pas réels du geste").toBe(1);
    expect(pas[0].aktion, "la nature du seul pas fait").toBe("umgezogen");
    expect(pas[0].haus, "la maison où le pas a été fait").toBeTruthy();
    // ④ ET L'INTITULÉ MENT SUR L'EFFET : il dit « tag_gesetzt » alors qu'aucun
    // jour n'a été posé — `:471` ne regarde que la présence de l'argument.
    // C'est ce libellé qui m'avait trompé ; il est désormais au dossier.
    expect(pas.some((x) => x.aktion === "tag_gesetzt"), "un pas « tag_gesetzt » parmi les pas réels").toBe(false);
    // Et aucun avis n'a été jeté faute de destinataire connu.
    expect(dits.filter((t) => /unbekannter Empfänger/.test(t)), "avis jetés").toEqual([]);

  }, 1800000);
});
