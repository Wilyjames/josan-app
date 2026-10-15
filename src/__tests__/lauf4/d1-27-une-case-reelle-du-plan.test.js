// ============================================================
//  LAUF 4 · D1 · UNE CASE RÉELLE DU PLAN, ET LE CHEMIN POUR LA LIRE.
//
//  15.10.2026 — Demandé par la coordinatrice POUR K7, qui est à 5 gestes sur
//  7 et qu'il manque « un `schichtRef` MESURÉ — `{weekTag, block, tag}` d'une
//  case RÉELLE du plan, au jour qu'il choisira — PLUS LE CHEMIN POUR LIRE
//  L'ÉTAT DU PLAN ». Le plan est mon domaine. C'est une LECTURE, pas un
//  chantier : aucun banc rouge ne la précède, la mesure EST la livraison.
//  Ce banc est la garde qui empêche la livraison de devenir fausse en
//  silence — si le monde du banc change, il rougit et nomme ce qui a bougé.
//
//  LE CONTRAT, relevé et non supposé :
//    · `schichtBenannt(ref)` (modules/antraege/logic.js:340) exige les TROIS
//      champs : `weekTag` ET `block != null` ET `tag != null` ;
//    · `schichtOrt(ref)` (data/schichtTor.js:98) les relit, et découpe la
//      forme CHAÎNE par la DROITE (le tag de semaine porte lui-même des
//      points et des tirets) ;
//    · `schichtLage(ref)` (:121) est LE CHEMIN DE LECTURE :
//        schichtOrt(ref) → planungRepository.readWeek(ort.weekTag,
//        { basis: false }) → week.blocks[ort.block].days[ort.tag]
//      et rend `{ gefunden, ort, week, status, findetStatt }`.
//      `basis: false` n'est pas un détail : un lecteur de fond qui prend la
//      base de la fusion déplace l'écran (planung.js:785, la KW 42 effacée).
//
//  CE QUI M'A FAIT MESURER DEUX FOIS :
//    · l'instantané range la semaine PLIÉE (`packWeek`, woche.js:437) : ses
//      blocs portent `a/rn/t/d/p/m`, PAS `days`. Lire le JSON directement
//      ne montre aucune case. On passe par `unpackWeek` ;
//    · mon premier relevé disait « pers=[] » sur les 3 638 cases — un zéro
//      sans témoin. Les personnes sont UNE LIGNE par personne, chacune
//      portant ses sept jours : `block.pers[i].perDay[tag]`.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { schichtLage, schichtOrt, schichtTorFehler } from "../../data/schichtTor.js";
import { schichtBenannt } from "../../modules/antraege/logic.js";
import { casesDesInstantanes } from "../../../scripts/v10/lauf4/d1-plan-cases-reelles.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../../docs/AUTOPILOT/VT2609/LAUF-4");
const INSTANTANES = fs.readdirSync(RACINE)
  .filter((f) => /^SCHNAPPSCHUSS-BANC-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
const JOUR = "SCHNAPPSCHUSS-BANC-2026-11-26.json";
/** LA CASE LIVRÉE À K7 — relevée, pas choisie : la première case occupée du
 *  premier instantané qui en porte, bloc 0, jeudi (tag 3). */
const REF = { weekTag: "23.11-29.11.26", block: 0, tag: 3 };

describe("D1 · une case réelle du plan (livraison à K7)", () => {
  beforeAll(async () => {
    await zustandSetzen(JSON.parse(fs.readFileSync(path.join(RACINE, JOUR), "utf8")).zustand);
  });

  it("① ANTI-CREUX — 29 instantanés, 3 638 cases occupées, et chaque triple est RECONNU par la maison", () => {
    let total = 0, refuses = 0;
    for (const f of INSTANTANES) {
      for (const c of casesDesInstantanes(path.join(RACINE, f)).cases) {
        total++;
        const ref = { weekTag: c.weekTag, block: c.block, tag: c.tag };
        const ort = schichtOrt(ref);
        if (!schichtBenannt(ref) || !ort || ort.weekTag !== c.weekTag
          || ort.block !== c.block || ort.tag !== c.tag) refuses++;
      }
    }
    expect(total, "aucune case lue : un zéro sans témoin").toBe(3638);
    expect(refuses, "des triples que `schichtBenannt`/`schichtOrt` ne reconnaissent pas").toBe(0);
  });

  it("② LA CASE LIVRÉE SE LIT — et le Schicht-Tor la laisse passer", async () => {
    expect(schichtBenannt(REF), "le triple satisfait la décision 37").toBe(true);
    const lage = await schichtLage(REF);
    expect(lage.gefunden, "le plan connaît cette case").toBe(true);
    expect(lage.status, "ce que LE PLAN dit de cette Schicht").toBe("Erfolgreich");
    expect(lage.findetStatt, "elle a lieu").toBe(true);
    expect(lage.week && lage.week.tag, "la semaine rendue est bien celle demandée").toBe(REF.weekTag);
    expect(await schichtTorFehler(REF), "le Tor ne refuse pas une Schicht qui a lieu").toBeNull();
  });

  it("③ CE QUE PORTE LA CASE — client, horaire, personne, et sa clef historique", () => {
    const [c] = casesDesInstantanes(path.join(RACINE, JOUR)).cases
      .filter((x) => x.weekTag === REF.weekTag && x.block === REF.block && x.tag === REF.tag);
    expect(c, "la case relevée existe dans l'instantané").toBeTruthy();
    expect(c.kunde).toBe("HEAG mobilo");
    expect(c.uhrzeit).toBe("13:00-19:00");
    expect(c.status).toBe("Erfolgreich");
    // La clef historique d'une Schicht — `weekTag|bi|d` (lib/schichtId.js:90),
    // la forme que `schichtStorniert({ schichtKey })` attend.
    expect(c.schichtKey).toBe("23.11-29.11.26|0|3");
    expect(c.pers.map((p) => p.gemeldet + " · " + p.funktion + " · " + p.maId))
      .toEqual(["Jonas Weber · 100 SI · m01"]);
  });

  it("④ TROIS FORMES DE « RIEN », ET ELLES NE SE DISENT PAS PAREIL", async () => {
    // J'AVAIS ÉCRIT QUE LA CASE VIDE RENDAIT `gefunden:false`. C'EST FAUX, et
    // le banc me l'a dit au premier tour. Une semaine dépliée porte SES SEPT
    // JOURS pour chaque bloc, vides ou non (champs à "") : l'objet du jour
    // EXISTE, donc `tagDaten` est vrai et `schichtLage` REND LA CASE — avec
    // un `status` vide. `gefunden:false` ne dit pas « la case est vide », il
    // dit « je n'ai pas pu lire » : bloc ou jour HORS DU TABLEAU, ou semaine
    // absente. C'est une distinction qui compte pour qui veut savoir si la
    // Schicht existe : `gefunden` ne répond pas à cette question, `status`
    // y répond.
    const vide = await schichtLage({ weekTag: REF.weekTag, block: 0, tag: 0 });
    expect(vide.gefunden, "une case VIDE est tout de même LUE").toBe(true);
    expect(vide.status, "…et son status est vide").toBe("");
    expect(vide.findetStatt, "un status vide ne fait tomber personne").toBe(true);
    expect(await schichtTorFehler({ weekTag: REF.weekTag, block: 0, tag: 0 })).toBeNull();
    // HORS DU TABLEAU : là, le plan ne peut rien dire.
    const horsBloc = await schichtLage({ weekTag: REF.weekTag, block: 999, tag: 0 });
    expect(horsBloc.gefunden, "un bloc qui n'existe pas").toBe(false);
    expect(horsBloc.week && horsBloc.week.tag, "la semaine, elle, a bien été lue").toBe(REF.weekTag);
    const horsJour = await schichtLage({ weekTag: REF.weekTag, block: 0, tag: 7 });
    expect(horsJour.gefunden, "un huitième jour").toBe(false);
    // SEMAINE ABSENTE : rien à lire du tout.
    const absente = await schichtLage({ weekTag: "01.01-07.01.99", block: 0, tag: 0 });
    expect(absente.gefunden).toBe(false);
    expect(absente.week, "aucune semaine à rendre").toBeNull();
    // ET LE DOUTE NE REFUSE JAMAIS, dans les trois cas (schichtTor.js:118).
    for (const ref of [{ weekTag: REF.weekTag, block: 999, tag: 0 },
      { weekTag: REF.weekTag, block: 0, tag: 7 },
      { weekTag: "01.01-07.01.99", block: 0, tag: 0 }]) {
      expect((await schichtLage(ref)).findetStatt, `findetStatt pour ${JSON.stringify(ref)}`).toBe(true);
      expect(await schichtTorFehler(ref), `le Tor pour ${JSON.stringify(ref)}`).toBeNull();
    }
  });

  it("⑤ AUCUNE CASE RÉELLE DU LAUF 4 NE FAIT TOMBER LE TOR — le fait que K7 doit connaître", () => {
    // 3 638 cases, UN SEUL status : « Erfolgreich ». Ni « Storniert » ni
    // « Ausfallschicht* » (woche.js:1077, `niemandVorOrt`) nulle part.
    // CONSÉQUENCE POUR K7, et c'est une bonne nouvelle pour lui : un
    // `schichtRef` pris dans le plan ne se fera JAMAIS refuser par le
    // Schicht-Tor. CONSÉQUENCE INVERSE, et il faut la dire aussi : il ne peut
    // PAS provoquer le refus « Schicht findet nicht statt » depuis une case
    // réelle — pour l'essayer il lui faudrait écrire un status dans le plan.
    const statuts = new Map();
    for (const f of INSTANTANES)
      for (const c of casesDesInstantanes(path.join(RACINE, f)).cases)
        statuts.set(c.status, (statuts.get(c.status) || 0) + 1);
    expect([...statuts.keys()]).toEqual(["Erfolgreich"]);
    expect(statuts.get("Erfolgreich")).toBe(3638);
  });

  it("⑥ LES TROIS SEMAINES ET LEURS PREMIÈRES CASES — de quoi choisir son jour", () => {
    const dernier = casesDesInstantanes(path.join(RACINE, INSTANTANES[INSTANTANES.length - 1]));
    expect(dernier.weekTags.sort()).toEqual(["07.12-13.12.26", "23.11-29.11.26", "30.11-06.12.26"]);
    const premiere = {};
    for (const c of dernier.cases) if (!premiere[c.weekTag]) premiere[c.weekTag] = c;
    expect(Object.keys(premiere).length, "chaque semaine porte au moins une case").toBe(3);
    for (const [weekTag, c] of Object.entries(premiere)) {
      expect(schichtBenannt({ weekTag, block: c.block, tag: c.tag })).toBe(true);
      expect(c.schichtKey).toBe(weekTag + "|" + c.block + "|" + c.tag);
    }
  });
});
