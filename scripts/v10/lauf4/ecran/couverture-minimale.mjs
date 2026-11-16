// ============================================================
//  LAUF 4 · ÉCRAN · L'ENSEMBLE MINIMAL DE GESTES QUI COUVRE TOUT CE QUI SE COUVRE.
//
//  Question : quels gestes jouer à l'écran, et dans quel ordre, pour que
//  chaque cellule du registre (porte × contrôle, src/diagnose/gate-sweep.json)
//  et chaque fonction de la Seiten-Abdeckung (src/diagnose/seiten-abdeckung.json)
//  soit touchée au moins une fois — sans rejouer les 7 500 gestes ?
//
//  CE QU'UN GESTE COUVRE se lit comme le registre le lit, par les MÊMES
//  fonctions (register-spalten.mjs) : `kontrollZiele` pour les cellules
//  (tor + kontrollen, deckt « kontrolle:<porte>|<K> », deckt « tor:<porte> »
//  d'une porte de LECTURE qui pose ses onze cases, et la lecture qui prouve
//  pour la porte de son `nach`), `funktionsAnker` pour les fonctions
//  (deckt « funktion:…|<ancre> »).
//
//  CE QUI EST UTILE : un geste que le juge statique de l'écran déclare
//  jouable (pruefen.mjs, `pruefeTag` : aucune faute, ni écarté par
//  ecran.spielbar=false, ni porte silencieuse), et dont TOUTE la fermeture
//  `nach` du même jour est jouable aussi (sans elle, le joueur rend BLOCKED
//  « le geste dont il dépend n'est pas vert », tagesplan.vorgaengerOffen).
//
//  LES DÉPENDANCES : la fermeture transitive de `nach`, celle du même jour
//  (exigée par le joueur) et celle des jours d'avant (le MONDE DE LA VEILLE :
//  le joueur ne la bloque pas, mais l'objet que le geste lit ou modifie y est
//  né ; elle est incluse quand elle est jouable, et nommée sinon).
//
//  L'ALGORITHME : couverture gloutonne par UNITÉ (le geste plus ses
//  dépendances pas encore choisies) ; à chaque tour, l'unité qui couvre le
//  plus d'éléments non couverts PAR GESTE AJOUTÉ (à égalité : le plus
//  d'éléments, puis le jour le plus tôt) ; puis un élagage à rebours qui
//  retire tout geste devenu inutile (rien d'unique, et aucun choisi n'en
//  dépend). L'ordre de chaque jour est celui du joueur (ordneTag).
//
//  Usage : node scripts/v10/lauf4/ecran/couverture-minimale.mjs [--still] [--code-servi <rev>|aus]
//  (par défaut, la révision de CODE-SERVI.json : voir code-servi.mjs)
//  Écrit docs/AUTOPILOT/VT2609/LAUF-4/ECRAN-COUVERTURE-MINIMALE.{json,md}.
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, DREHBUCH_DIR, KONTROLLEN, RACINE } from "../geste-schema.mjs";
import { ordneTag, testTage } from "./tagesplan.mjs";
import { pruefeTag, stillErwartet } from "./pruefen.mjs";
import { katalogLesen } from "./rezepte.mjs";
import { kontrollZiele, funktionsAnker } from "../register-spalten.mjs";
import { codeServiLesen, codeServiRev, aktionsAnkerFehlend } from "./code-servi.mjs";

export const AUSGABE_JSON = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ECRAN-COUVERTURE-MINIMALE.json");
export const AUSGABE_MD = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ECRAN-COUVERTURE-MINIMALE.md");

const zelleKey = (porte, k) => `${porte}|${k}`;

/** Ce que couvre un geste : { zellen: Set, funktionen: Set }. */
export function deckungVon(g, toreIndex, parId, ankerBekannt) {
  const nachTore = [...new Set((g.nach || []).map((v) => parId.get(v)).filter((v) => v && v.tor).map((v) => String(v.tor)))];
  // Le statut « gespielt » : ce que le geste couvrirait une fois joué ; le
  // verdict n'importe pas ici (verdiktFuer rend null pour un geste non joué).
  const z = { tor: g.tor, kontrollen: g.kontrollen, deckt: g.deckt, be: [], nachTore, stand: "PASS", roh: "PASS" };
  const { ziele } = kontrollZiele(z, toreIndex);
  const zellen = new Set(ziele.map((x) => zelleKey(x.porte, x.kontrolle)));
  const funktionen = new Set(funktionsAnker(z).filter((a) => ankerBekannt.has(a)));
  return { zellen, funktionen };
}

/** La fermeture transitive de `nach` (ids), tous jours confondus. */
function fermeture(id, parId, memo) {
  if (memo.has(id)) return memo.get(id);
  memo.set(id, new Set());                           // garde contre un cycle
  const s = new Set();
  for (const v of (parId.get(id) && parId.get(id).nach) || []) {
    if (!parId.has(v)) continue;
    s.add(v);
    for (const w of fermeture(v, parId, memo)) s.add(w);
  }
  memo.set(id, s);
  return s;
}

export function berechne({ drehbuch = DREHBUCH_DIR, gateSweep, seiten, katalog, codeServi = null } = {}) {
  const { gesten, fehler: schema } = liesDrehbuch(drehbuch);
  const parId = new Map(gesten.map((g) => [g.id, g]));
  const toreIndex = new Map(gateSweep.tore.map((t) => [t.porte, t]));
  const ankerBekannt = new Set(seiten.zeilen.map((z) => z.anker));

  // 1. Le juge statique, jour par jour.
  const jouable = new Set();
  const motifNonJouable = new Map();
  const tage = [...new Set([...testTage(), ...gesten.map((g) => g.tag)])].sort();
  for (const tag of tage) {
    const r = pruefeTag(gesten, tag, { katalog });
    const fautif = new Map(r.fehler.map((e) => [e.id, e.fehler]));
    for (const g of gesten.filter((x) => x.tag === tag)) {
      if (g.ecran && g.ecran.spielbar === false) motifNonJouable.set(g.id, `écarté par le Drehbuch : ${g.ecran.motif}`);
      else if (stillErwartet(g)) motifNonJouable.set(g.id, "porte silencieuse (erwartet still)");
      else if (fautif.has(g.id)) motifNonJouable.set(g.id, `pruefen : ${fautif.get(g.id)[0]}`);
      else {
        // LE CODE SERVI (code-servi.mjs, journal du 26.11) : une ancre
        // d'action que le paquet servi ne porte pas fait un BLOCKED sûr, qui
        // bloque aussi ses dépendants `nach`. Le geste n'entre pas dans la liste.
        const fehlt = codeServi ? aktionsAnkerFehlend(g, codeServi, { katalog }) : [];
        if (fehlt.length) motifNonJouable.set(g.id, `ancre absente du code servi (${String(codeServi.rev).slice(0, 9)}) : ${fehlt.join(", ")}`);
        else jouable.add(g.id);
      }
    }
  }

  // 2. Les dépendances, et l'utilité.
  const memo = new Map();
  const deps = new Map();
  const utile = new Set();
  const motifInutile = new Map();
  const vorTagOffen = new Map();                     // monde de la veille non jouable : nommé
  for (const g of gesten) {
    if (!jouable.has(g.id)) continue;
    const d = fermeture(g.id, parId, memo);
    const memeJourKaputt = [...d].find((v) => parId.get(v).tag === g.tag && !jouable.has(v));
    if (memeJourKaputt) { motifInutile.set(g.id, `dépend le même jour de ${memeJourKaputt}, non jouable`); continue; }
    utile.add(g.id);
  }
  // Une dépendance d'un jour d'avant se joue si elle est UTILE (jouable, et
  // ses propres dépendances du jour aussi) ; sinon elle est nommée.
  for (const id of utile) {
    const g = parId.get(id);
    const d = [...fermeture(id, parId, memo)];
    const veilleKaputt = d.filter((v) => parId.get(v).tag !== g.tag && !utile.has(v));
    if (veilleKaputt.length) vorTagOffen.set(id, veilleKaputt);
    deps.set(id, d.filter((v) => utile.has(v)));
  }

  // 3. L'univers et ce que chaque geste couvre.
  const alleZellen = [];
  for (const t of gateSweep.tore) for (const k of KONTROLLEN) alleZellen.push(zelleKey(t.porte, k));
  const alleFunktionen = seiten.zeilen.map((z) => z.anker);
  const deckt = new Map();
  const genanntVon = new Map();                      // élément → gestes qui le nomment (tous)
  for (const g of gesten) {
    const d = deckungVon(g, toreIndex, parId, ankerBekannt);
    const e = new Set([...[...d.zellen].map((x) => `Z:${x}`), ...[...d.funktionen].map((x) => `F:${x}`)]);
    for (const x of e) { if (!genanntVon.has(x)) genanntVon.set(x, []); genanntVon.get(x).push(g.id); }
    if (utile.has(g.id)) deckt.set(g.id, e);
  }
  const ziel = new Set();
  for (const id of utile) for (const x of deckt.get(id)) ziel.add(x);

  // 4. Le glouton par unité, sous deux règles, et 5. l'élagage à rebours :
  //    on garde la liste la plus courte (les deux comptes sont rendus).
  //    « maximum » : l'unité qui couvre le plus d'éléments non couverts
  //    (la règle demandée) ; « rapport » : le plus d'éléments par geste
  //    ajouté (le glouton classique d'une couverture à coûts).
  const kandidaten = [...utile].filter((id) => deckt.get(id).size);
  const waehlen = (regel) => {
    const gewaehlt = new Set();
    const offen = new Set(ziel);
    while (offen.size) {
      let best = null;
      for (const id of kandidaten) {
        if (gewaehlt.has(id)) continue;
        const einheit = [id, ...deps.get(id)].filter((v) => !gewaehlt.has(v));
        let neu = 0;
        const gesehen = new Set();
        for (const v of einheit) for (const x of deckt.get(v) || []) if (offen.has(x) && !gesehen.has(x)) { gesehen.add(x); neu++; }
        if (!neu) continue;
        const wert = regel === "rapport" ? neu / einheit.length : neu;
        const zweit = regel === "rapport" ? neu : -einheit.length;
        const tag = parId.get(id).tag;
        if (!best || wert > best.wert || (wert === best.wert && (zweit > best.zweit || (zweit === best.zweit && tag < best.tag)))) best = { id, einheit, wert, zweit, tag };
      }
      if (!best) break;
      for (const v of best.einheit) { gewaehlt.add(v); for (const x of deckt.get(v) || []) offen.delete(x); }
    }
    // L'élagage : un geste qui ne couvre rien d'unique et dont aucun choisi
    // ne dépend s'en va (du plus tard au plus tôt).
    const zaehl = new Map();
    for (const v of gewaehlt) for (const x of deckt.get(v)) zaehl.set(x, (zaehl.get(x) || 0) + 1);
    const abhaengig = new Map();                     // geste → nombre de choisis qui en dépendent
    for (const v of gewaehlt) for (const w of deps.get(v)) abhaengig.set(w, (abhaengig.get(w) || 0) + 1);
    const reihe = [...gewaehlt].sort((x, y) => (parId.get(y).uhr || "").localeCompare(parId.get(x).uhr || ""));
    for (const v of reihe) {
      if (abhaengig.get(v)) continue;
      if ([...deckt.get(v)].some((x) => zaehl.get(x) === 1)) continue;
      gewaehlt.delete(v);
      for (const x of deckt.get(v)) zaehl.set(x, zaehl.get(x) - 1);
      for (const w of deps.get(v)) abhaengig.set(w, abhaengig.get(w) - 1);
    }
    return gewaehlt;
  };
  const varianten = { maximum: waehlen("maximum"), rapport: waehlen("rapport") };
  const regelGewaehlt = varianten.rapport.size < varianten.maximum.size ? "rapport" : "maximum";
  const gewaehlt = varianten[regelGewaehlt];
  const nurAbhaengig = [...gewaehlt].filter((v) => ![...deckt.get(v)].length).length;

  // 6. Les jours, dans l'ordre du joueur.
  const jours = {};
  for (const tag of tage) {
    const { plan } = ordneTag(gesten, tag);
    const ids = plan.filter((g) => gewaehlt.has(g.id)).map((g) => g.id);
    if (ids.length) jours[tag] = ids;
  }
  const total = Object.values(jours).reduce((n, l) => n + l.length, 0);

  // 7. Ce qui ne se couvre pas, avec sa cause.
  const motifKlasse = (m) => {
    if (m.startsWith("écarté par le Drehbuch")) return "écarté par le Drehbuch, ecran.spielbar=false";
    if (m.startsWith("porte silencieuse")) return "porte silencieuse";
    if (m.startsWith("ancre absente du code servi")) return "ancre d'action absente du code servi";
    const p = m.replace(/^pruefen : /, "");
    if (p.startsWith("aucune recette d'écran")) return "pruefen : aucune recette d'écran";
    if (p.startsWith("essai interdit sans ancre")) return "pruefen : essai interdit sans ancre d'action";
    if (p.startsWith("essai par la base")) return "pruefen : essai par la base, eingabe.basis fautif ou absent";
    if (p.startsWith("WRONG ACTOR")) return "pruefen : WRONG ACTOR sans eingabe.basis";
    if (/exige des valeurs/.test(p)) return "pruefen : la recette exige des valeurs absentes";
    if (/écran de départ|lecteur \d|pas « geh »/.test(p)) return "pruefen : écran inconnu";
    return "pruefen : autre faute";
  };
  const ursache = (x) => {
    const von = genanntVon.get(x) || [];
    if (!von.length) {
      if (x.startsWith("Z:")) {
        const [porte] = [x.slice(2, x.lastIndexOf("|"))];
        const t = toreIndex.get(porte);
        return t && t.schreibend ? "aucun geste du Drehbuch ne nomme ce contrôle de cette porte d'écriture" : "aucun geste du Drehbuch ne touche cette porte de lecture";
      }
      return "aucun geste du Drehbuch ne nomme cette ancre de fonction";
    }
    const nj = von.filter((id) => !jouable.has(id));
    if (nj.length === von.length) {
      const m = motifNonJouable.get(nj[0]) || "?";
      return `aucun geste jouable à l'écran (${motifKlasse(m)}) ; ex. ${nj[0]} — ${m.slice(0, 240)}`;
    }
    const id = von.find((v) => motifInutile.has(v));
    return `des gestes jouables le nomment, mais chacun dépend le même jour d'un geste non jouable ; ex. ${id} — ${motifInutile.get(id) || "?"}`;
  };
  const nonZ = alleZellen.filter((z) => !ziel.has(`Z:${z}`)).map((z) => ({ zelle: z, cause: ursache(`Z:${z}`) }));
  const nonF = alleFunktionen.filter((a) => !ziel.has(`F:${a}`)).map((a) => ({ anker: a, cause: ursache(`F:${a}`) }));
  const nachKlasse = (l) => {
    const m = {};
    for (const x of l) { const k = x.cause.split(" ; ex.")[0]; m[k] = (m[k] || 0) + 1; }
    return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1]));
  };
  const abgedeckt = new Set();
  for (const v of gewaehlt) for (const x of deckt.get(v)) abgedeckt.add(x);
  const zCouv = [...ziel].filter((x) => x.startsWith("Z:")).length;
  const fCouv = [...ziel].filter((x) => x.startsWith("F:")).length;
  const veilleGewaehlt = [...gewaehlt].filter((id) => vorTagOffen.has(id)).map((id) => ({ id, veilleNonJouable: vorTagOffen.get(id) }));

  return {
    erzeugtAm: new Date().toISOString(),
    quelle: "scripts/v10/lauf4/ecran/couverture-minimale.mjs",
    methode: "Couverture par les fonctions du registre (register-spalten.mjs : kontrollZiele, funktionsAnker) ; jouable = pruefen.mjs (pruefeTag, catalogue des recettes) sans faute, ni ecran.spielbar=false, ni erwartet still, et toute la fermeture nach du même jour jouable ; glouton par unité (geste + dépendances non choisies) sous deux règles — « maximum » (le plus d'éléments non couverts d'abord) et « rapport » (éléments neufs par geste ajouté) — chacune suivie d'un élagage à rebours, la liste la plus courte gardée ; ordre du jour = ordneTag (tagesplan.mjs).",
    drehbuch: { gesten: gesten.length, schemaFehler: schema.length, jouables: jouable.size, utiles: utile.size },
    codeServi: codeServi
      ? { rev: codeServi.rev, regel: "ancre d'action (pas jusqu'à l'action, offre d'un essai interdit, rezept.anker sans pas) présente comme littéral ou bâtie par un préfixe (template, concaténation) dans src au code servi, hors src/diagnose et tests", ecartes: [...motifNonJouable.entries()].filter(([, m]) => m.startsWith("ancre absente du code servi")).map(([id, m]) => ({ id, motif: m })) }
      : { rev: null, regel: "aucun filtre : révision servie inconnue (CODE-SERVI.json absent, ou --code-servi aus)" },
    cellules: {
      total: alleZellen.length,
      couvrables: zCouv,
      couvertesParLaListe: [...abgedeckt].filter((x) => x.startsWith("Z:")).length,
      nonCouvrables: { anzahl: nonZ.length, parCause: nachKlasse(nonZ), liste: nonZ },
    },
    fonctions: {
      total: alleFunktionen.length,
      couvrables: fCouv,
      couvertesParLaListe: [...abgedeckt].filter((x) => x.startsWith("F:")).length,
      nonCouvrables: { anzahl: nonF.length, parCause: nachKlasse(nonF), liste: nonF },
    },
    mondeDeLaVeille: {
      regel: "les dépendances nach des jours d'avant sont incluses quand elles sont jouables ; celles qui ne le sont pas sont nommées ici (le joueur ne les bloque pas, mais l'objet y naît)",
      gestesAvecVeilleNonJouable: veilleGewaehlt,
    },
    glouton: { regelGardee: regelGewaehlt, maximum: varianten.maximum.size, rapport: varianten.rapport.size, gestesSansCouverturePropre: nurAbhaengig },
    jours,
    parJour: Object.fromEntries(Object.entries(jours).map(([t, l]) => [t, l.length])),
    total,
    estimationMinutes: total,
    joueur: "node scripts/v10/lauf4/ecran/spielen.mjs --tag <jour> --liste docs/AUTOPILOT/VT2609/LAUF-4/ECRAN-COUVERTURE-MINIMALE.json [options habituelles], un jour après l'autre, dans l'ordre des clés de jours ; un jour absent de la liste est refusé (sortie 2)",
  };
}

export function markdown(r) {
  const z = [];
  z.push("# LAUF 4 · Écran · couverture minimale", "");
  z.push(`Calculé le ${r.erzeugtAm} par \`${r.quelle}\`.`, "");
  z.push(`**${r.total} gestes** (≈ ${r.estimationMinutes} min à 1 min le geste) couvrent au moins une fois `
    + `**${r.cellules.couvertesParLaListe} cellules** du registre sur ${r.cellules.total} et **${r.fonctions.couvertesParLaListe} fonctions** de la Seiten-Abdeckung sur ${r.fonctions.total} : `
    + "tout ce qu'un geste jouable à l'écran peut toucher.", "");
  z.push("## Méthode", "", r.methode, "");
  z.push(`Drehbuch : ${r.drehbuch.gesten} gestes, ${r.drehbuch.jouables} jouables à l'écran selon pruefen, ${r.drehbuch.utiles} utiles (dépendances du jour jouables).`, "");
  z.push("## Les comptes", "", "| | total | couvrables | couverts par la liste | non couvrables |", "|---|---:|---:|---:|---:|");
  z.push(`| cellules (porte × contrôle) | ${r.cellules.total} | ${r.cellules.couvrables} | ${r.cellules.couvertesParLaListe} | ${r.cellules.nonCouvrables.anzahl} |`);
  z.push(`| fonctions | ${r.fonctions.total} | ${r.fonctions.couvrables} | ${r.fonctions.couvertesParLaListe} | ${r.fonctions.nonCouvrables.anzahl} |`, "");
  for (const [nom, o] of [["cellules", r.cellules], ["fonctions", r.fonctions]]) {
    z.push(`### Pourquoi des ${nom} ne se couvrent pas`, "", "| cause | nombre |", "|---|---:|");
    for (const [c, n] of Object.entries(o.nonCouvrables.parCause)) z.push(`| ${c.replace(/\|/g, "\\|")} | ${n} |`);
    z.push("", "La liste nominative est dans le JSON (`nonCouvrables.liste`).", "");
  }
  z.push("## Les jours", "", "| jour | gestes |", "|---|---:|");
  for (const [t, n] of Object.entries(r.parJour)) z.push(`| ${t} | ${n} |`);
  z.push(`| **total** | **${r.total}** |`, "");
  if (r.mondeDeLaVeille.gestesAvecVeilleNonJouable.length) {
    z.push("## Monde de la veille", "", r.mondeDeLaVeille.regel + ".", "",
      `${r.mondeDeLaVeille.gestesAvecVeilleNonJouable.length} geste(s) choisi(s) dépendent d'un geste d'un jour d'avant non jouable à l'écran (liste dans le JSON) : leur objet doit exister par le banc ou la base.`, "");
  }
  z.push("## Jouer la liste", "", "```", "node scripts/v10/lauf4/ecran/spielen.mjs --tag 2026-11-26 --liste docs/AUTOPILOT/VT2609/LAUF-4/ECRAN-COUVERTURE-MINIMALE.json",
    "node scripts/v10/lauf4/ecran/spielen.mjs --tag 2026-11-26 --liste docs/AUTOPILOT/VT2609/LAUF-4/ECRAN-COUVERTURE-MINIMALE.json --trocken", "```", "");
  z.push("`--liste` ne joue que les ids du jour donné (`jours[<jour>]` du JSON, ou un tableau d'ids), dans l'ordre du joueur ; il se combine avec `--nur`, `--profil`, `--ab`, `--bis`. Les jours se jouent dans l'ordre des clés de `jours` : chaque jour pose le monde du lendemain.", "");
  z.push("## Les ids, jour par jour", "");
  for (const [t, l] of Object.entries(r.jours)) {
    z.push(`<details><summary>${t} — ${l.length} gestes</summary>`, "");
    for (const id of l) z.push(`- \`${id}\``);
    z.push("", "</details>", "");
  }
  return z.join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const still = process.argv.includes("--still");
  const lies = (p) => JSON.parse(readFileSync(join(RACINE, p), "utf8"));
  const kat = katalogLesen();
  const i = process.argv.indexOf("--code-servi");
  const rev = codeServiRev(i > 0 ? process.argv[i + 1] : null);
  const codeServi = rev ? codeServiLesen(rev) : null;
  const r = berechne({ gateSweep: lies("src/diagnose/gate-sweep.json"), seiten: lies("src/diagnose/seiten-abdeckung.json"), katalog: kat.rezepte, codeServi });
  writeFileSync(AUSGABE_JSON, JSON.stringify(r, null, 2) + "\n");
  writeFileSync(AUSGABE_MD, markdown(r) + "\n");
  if (!still) {
    console.log(`cellules ${r.cellules.couvertesParLaListe}/${r.cellules.total} (couvrables ${r.cellules.couvrables}) · fonctions ${r.fonctions.couvertesParLaListe}/${r.fonctions.total} (couvrables ${r.fonctions.couvrables})`);
    console.log(`gestes : ${r.total} sur ${r.drehbuch.gesten} (jouables ${r.drehbuch.jouables}, utiles ${r.drehbuch.utiles}) · ${JSON.stringify(r.parJour)}`);
    console.log(r.codeServi.rev ? `code servi ${r.codeServi.rev.slice(0, 9)} : ${r.codeServi.ecartes.length} geste(s) écarté(s), ancre d'action absente` : r.codeServi.regel);
  }
}
