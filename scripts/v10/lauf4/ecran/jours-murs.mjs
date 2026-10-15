// ============================================================
//  LAUF 4 · K9 · LES JOURS MÛRS DE LA PORTE D (décision de la coordination,
//  15.10.2026, prise sur recommandation : la porte D se juge PAR JOUR).
//
//  LA DÉFINITION, mot pour mot : « un jour est OUVERT quand ses gestes sont
//  jouables ou nomment eux-mêmes leur dépendance de la porte D ». Donc un jour
//  est mûr quand AUCUN de ses gestes ne porte de faute : les trois états
//  acceptés sont « jouable à l'écran », « écarté par le Drehbuch avec son
//  motif », et « attend la porte D, nommée et datée » (R8, `wartetAufD` de
//  pruefen.mjs). Une faute, elle, se corrige avant de jouer — et une « recette
//  à écrire » est une faute, parce que c'est un gabarit qui manque et non un
//  écran : l'écran ne la ferme pas.
//
//  POURQUOI CET OUTIL EXISTE PLUTÔT QU'UN TABLEAU ÉCRIT À LA MAIN : la liste
//  s'ouvre au fil des trains (un gabarit de CET, une ancre d'ANC, un geste
//  corrigé), donc un tableau recopié serait faux au train suivant. Ici la
//  liste se RECALCULE, et le rapport cite la commande.
//
//  Usage : node scripts/v10/lauf4/ecran/jours-murs.mjs [--drehbuch D] [--still]
//  Sortie 0 : c'est une carte, pas une porte.
// ============================================================
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DREHBUCH_DIR } from "../geste-schema.mjs";
import { pruefeFenster } from "./pruefen.mjs";
import { katalogLesen } from "./rezepte.mjs";

/**
 * LES CAUSES QUI RETIENNENT UN JOUR, nommées et attribuées. Chaque ligne porte
 * le lot qui la ferme, pour que la carte serve à répartir et pas seulement à
 * constater. L'ordre compte : la première qui correspond gagne.
 */
export const URSACHEN = Object.freeze([
  { re: /aucune recette d'écran/, nom: "recette à écrire", bei: "CET" },
  { re: /essai interdit sans ancre d'action/, nom: "essai interdit sans ancre", bei: "CET / ANC" },
  { re: /essai par la base/, nom: "essai par la base incomplet", bei: "Drehbuch" },
  { re: /WRONG ACTOR/, nom: "WRONG ACTOR sans base", bei: "Drehbuch" },
  // 15.10 : cette ligne est née de la case « à classer ». Le premier relevé y
  // rangeait 8 fautes ; mesurées, les 8 ont UNE seule forme — un gabarit du
  // catalogue exige des `eingabe` que le geste ne déclare pas, et tous les 8
  // sont des gestes `#kontrolle`. Ni le gabarit ni le geste n'a tort tout seul :
  // l'un sur-exige ou l'autre sous-déclare, donc la cause porte les DEUX lots.
  // La case « à classer » reste, elle, pour la prochaine inconnue.
  { re: /exige des valeurs que le geste ne porte pas/, nom: "gabarit qui exige des valeurs absentes du geste", bei: "CET / Drehbuch" },
  { re: /^pas \d+ :/, nom: "pas illisible (chemin cité absent)", bei: "Drehbuch" },
  { re: /^lecteur \d+/, nom: "lecteur fautif", bei: "Drehbuch" },
  { re: /ancre/i, nom: "ancre absente", bei: "ANC" },
  { re: /écran|schirm/i, nom: "écran introuvable", bei: "Drehbuch" },
]);

/** La cause nommée d'un message de faute, jamais « autre » sans le dire. */
export function ursacheVon(m) {
  const s = String(m || "");
  const t = URSACHEN.find((x) => x.re.test(s));
  return t ? { nom: t.nom, bei: t.bei } : { nom: "autre (non classée)", bei: "à classer" };
}

/** La carte des jours. PURE au sens où elle ne lit que le Drehbuch et le catalogue. */
export function joursMurs({ drehbuch = DREHBUCH_DIR, katalog = null } = {}) {
  const kat = katalog || katalogLesen().rezepte;
  const r = pruefeFenster(drehbuch, { katalog: kat });
  const tage = r.tage.map((t) => {
    const fehler = t.fehler.filter((x) => x.id !== "(ordre du jour)");
    const ordnung = t.fehler.length - fehler.length;
    const zahl = new Map();
    for (const e of fehler) for (const m of e.fehler) {
      const u = ursacheVon(m);
      const k = `${u.nom}|${u.bei}`;
      zahl.set(k, (zahl.get(k) || 0) + 1);
    }
    const ursachen = [...zahl].map(([k, n]) => ({ nom: k.split("|")[0], bei: k.split("|")[1], zahl: n }))
      .sort((a, b) => b.zahl - a.zahl);
    return {
      tag: t.tag, anzahl: t.anzahl, spielbar: t.spielbar, uebersprungen: t.uebersprungen,
      wartetAufD: t.wartetAufD.length, fehler: fehler.length, ordnung,
      mur: fehler.length === 0 && ordnung === 0, ursachen,
    };
  });
  // LES BLOCS DE JOURS MÛRS D'AFFILÉE, AU CALENDRIER et non dans l'ordre de la
  // liste : la fenêtre saute (les jours d'hiver ciblés sont isolés), donc deux
  // jours mûrs voisins dans la liste peuvent être à huit jours l'un de l'autre.
  // Ce qu'une conductrice peut prendre sans trou est une suite de DATES, et
  // c'est ce qui ouvre la phase F ; dire « 13 jours d'affilée » serait faux.
  const jour = (d) => Math.round(Date.parse(`${d}T00:00:00Z`) / 86400000);
  const blocs = [];
  for (const t of tage.filter((x) => x.mur)) {
    const dernier = blocs[blocs.length - 1];
    if (dernier && jour(t.tag) === jour(dernier[dernier.length - 1]) + 1) dernier.push(t.tag);
    else blocs.push([t.tag]);
  }
  return { tage, murs: tage.filter((t) => t.mur).length, blocs, schema: r.schema };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const r = joursMurs({ drehbuch: arg("--drehbuch", DREHBUCH_DIR) });
  for (const x of r.schema) console.error(`schéma : ${x}`);
  if (!args.includes("--still")) {
    console.log("jour       | gestes | jouables | écartés | attendent D | fautes | verdict");
    for (const t of r.tage) {
      console.log(`${t.tag} | ${String(t.anzahl).padStart(6)} | ${String(t.spielbar).padStart(8)} | ${String(t.uebersprungen).padStart(7)}`
        + ` | ${String(t.wartetAufD).padStart(11)} | ${String(t.fehler).padStart(6)} | ${t.mur ? "MÛR" : "retenu"}`);
      if (!t.mur) for (const u of t.ursachen.slice(0, 3)) console.log(`           ↳ ${u.zahl} × ${u.nom} (${u.bei})`);
    }
  }
  console.log(`LAUF 4 · écran · jours mûrs : ${r.murs} jour(s) sur ${r.tage.length} ouverts au sens de la porte D jugée par jour`
    + ` — blocs consécutifs : ${r.blocs.map((b) => b.length === 1 ? b[0] : `${b[0]} → ${b[b.length - 1]} (${b.length} j)`).join(", ") || "aucun"}`);
  process.exit(0);
}
