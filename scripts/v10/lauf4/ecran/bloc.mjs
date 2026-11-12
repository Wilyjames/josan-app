// ============================================================
//  LAUF 4 · K9 · LE DOSSIER DE JEU D'UN BLOC DE JOURS MÛRS (demande de la
//  coordination du 15.10.2026 : « prépare le bloc des 7 jours »).
//
//  CE QUE CET OUTIL REND, et qui est exactement ce qu'une conductrice doit
//  savoir avant d'ouvrir un navigateur :
//    · QUELS gestes, DANS QUEL ORDRE (la règle de `tagesplan.mjs` : l'heure du
//      test, puis `nach`, puis le rang des sources) ;
//    · QUELS COMPTES, et combien de FOIS il faut changer de compte dans la
//      journée — c'est le coût réel du jeu, et il ne se lit nulle part ailleurs ;
//    · QUELLES COLONNES D'ÉCRAN SE REMPLISSENT PAR LE JEU, et lesquelles
//      attendent la porte D EN LE NOMMANT (R8) ;
//    · CE QUI MANQUE, ligne par ligne, en séparant ce qui est pose de le propriétaire
//      (la clef du staging) de ce qui est travail d'un lot.
//
//  LE BLOC N'EST PAS UN LITTÉRAL. Par défaut c'est LE PLUS LONG bloc de jours
//  mûrs d'affilée au calendrier, pris de `jours-murs.mjs`. Si CET ferme des
//  gabarits, le bloc s'allonge tout seul et ce dossier suit ; un « du 10 au 16 »
//  écrit en dur serait faux au train suivant. `--von/--bis` ou `--jours` pour
//  forcer, et un bloc forcé peut contenir des jours RETENUS : le dossier le dit
//  au lieu de le cacher.
//
//  Usage : node scripts/v10/lauf4/ecran/bloc.mjs [--von J] [--bis J]
//          [--jours J,J,J] [--drehbuch D] [--still] [--gestes]
//  Sortie 0 : c'est un dossier, pas une porte.
// ============================================================
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, DREHBUCH_DIR } from "../geste-schema.mjs";
import { ordneTag } from "./tagesplan.mjs";
import { pruefeTag } from "./pruefen.mjs";
import { katalogLesen } from "./rezepte.mjs";
import { joursMurs } from "./jours-murs.mjs";
import { kontoFuerLeser, MITARBEITER_KONTEN, PROFIL_KONTO } from "./konten.mjs";

/**
 * LES COMPTES QUE LA CAMPAGNE POSSÈDE VRAIMENT (rollen-konten.mjs) : 15 rôles
 * de bureau et 15 Mitarbeiter. `kontoPruefen` ne vérifie que la FORME d'un nom
 * — il devient un nom de fichier — donc un compte que le Drehbuch invente
 * passe toutes les gardes statiques et ne casse qu'à la connexion, le jour du
 * jeu. Ce dossier le dit AVANT.
 */
export const KAMPAGNE_KONTEN = Object.freeze([...new Set([...Object.values(PROFIL_KONTO), ...MITARBEITER_KONTEN])].sort());

/**
 * LES MOTIFS D'ÉCART, nommés et attribués. Un écarté n'est pas une perte
 * définitive, et c'est tout l'intérêt de les classer : un geste écarté FAUTE
 * D'ANCRE revient dès qu'ANC la pose, tandis qu'une cascade sans geste propre
 * à l'écran ne reviendra jamais, parce qu'il n'y a rien à cliquer. Sans ce
 * partage, « 22 écartés » se lit comme 22 pertes.
 */
// 15.10 : les deux premiers jets de cette table laissaient 2 écartés du bloc en
// « à classer » ; mesurés, ils disent deux choses différentes et aucune n'était
// « autre ». L'un est un DÉFAUT DE L'APP déjà rapporté (l'écran Verträge passe
// toujours heute() comme terme, sans champ de date : un terme au 31.12 décidé le
// 12.12 ne se saisit pas), et c'est un résultat du test, pas un manque d'outil.
// L'autre est une ancre absente écrite SANS le mot « ancre » (« balise la zone
// … mais aucun des trois boutons »), donc chez ANC comme les autres.
export const ECARTS = Object.freeze([
  { re: /défaut rapporté/i, nom: "défaut de l'app rapporté : l'écran ne permet pas le geste", bei: "aucun lot — c'est un résultat du test" },
  { re: /ancre|data-anker|balise/i, nom: "ancre absente dans le composant", bei: "ANC" },
  { re: /cascade|aucun bouton propre|aucun écran propre/i, nom: "cascade sans geste propre à l'écran", bei: "personne (structurel)" },
]);

/** Le motif nommé d'un écart, jamais « autre » sans le dire. */
export function ecartArt(m) {
  const t = ECARTS.find((x) => x.re.test(String(m || "")));
  return t ? { nom: t.nom, bei: t.bei } : { nom: "autre motif (non classé)", bei: "à classer" };
}

/** Les portes par lesquelles le Drehbuch fait NAÎTRE un homme ou son compte. */
const GEBURT = /invite|neuerMitarbeiter|einstell/i;

/**
 * UN COMPTE INCONNU DE LA CAMPAGNE EST-IL NÉ DANS LE BLOC LUI-MÊME ? La
 * question n'est pas rhétorique et elle change entièrement le remède : un
 * compte simplement absent s'ouvre avant de jouer, tandis qu'un compte que
 * le JEU crée ne peut pas être ouvert avant sans démentir l'attente du geste
 * qui le crée. Ce relevé rend les gestes de naissance, pour que la
 * coordination tranche sur des id et pas sur une impression.
 */
export function geburtImBlock(konto, gesten) {
  const kurz = String(konto).replace(/^p-/, "").replace(/^vt2609-/, "");   // p-vt2609-m16 → m16
  if (!kurz) return [];
  const re = new RegExp(`\\b${kurz.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  return gesten.filter((g) => GEBURT.test(String(g.tor || "")) && re.test(JSON.stringify(g.eingabe || {}) + g.id)).map((g) => g.id);
}

/**
 * LES FAMILLES DE DÉPENDANCE DE LA PORTE D, nommées — parce que « 283 gestes
 * attendent la porte D » ne se répartit pas, alors que « 283 attendent la
 * confrontation d'un état écrit en phrase » se répartit. Même discipline que
 * `URSACHEN` de jours-murs : l'inconnue se DIT au lieu de se ranger sous une
 * voisine.
 */
export const WARTEN = Object.freeze([
  { re: /attend l'état/, nom: "un état écrit en phrase, qui se juge sur l'élément", schliesst: "le jeu à l'écran" },
  { re: /aucun pas de sa recette n'agit/, nom: "une porte qui part au montage : sa preuve est sur le fil", schliesst: "le jeu à l'écran (gesteBezeugt)" },
]);

/** La famille nommée d'une dépendance, jamais « autre » sans le dire. */
export function warteArt(m) {
  const t = WARTEN.find((x) => x.re.test(String(m || "")));
  return t ? { nom: t.nom, schliesst: t.schliesst } : { nom: "autre dépendance (non classée)", schliesst: "à classer" };
}

/** Le plus long bloc de jours mûrs d'affilée au calendrier, mesuré et non écrit. */
export function laengsterBlock(opts = {}) {
  const r = joursMurs(opts);
  const b = r.blocs.slice().sort((x, y) => y.length - x.length || (x[0] < y[0] ? -1 : 1))[0] || [];
  return { jours: b, murs: r.murs, tage: r.tage.length, blocs: r.blocs };
}

/** Le dossier de jeu d'un bloc. Pur : ne lit que le Drehbuch et le catalogue. */
export function blockDossier({ drehbuch = DREHBUCH_DIR, katalog = null, jours = null } = {}) {
  const kat = katalog || katalogLesen().rezepte;
  const wahl = jours && jours.length ? { jours } : laengsterBlock({ drehbuch, katalog: kat });
  const { gesten } = liesDrehbuch(drehbuch);
  const tage = wahl.jours.map((tag) => {
    const { plan } = ordneTag(gesten, tag);
    const j = pruefeTag(gesten, tag, { katalog: kat });
    // LES COMPTES DU JOUR, et les BASCULES : un geste se joue dans le compte de
    // son acteur, et chaque lecteur lit dans le SIEN (kontoFuerLeser). Ce que
    // la conductrice paie n'est pas le nombre de comptes, c'est le nombre de
    // fois où la fenêtre change de compte dans l'ordre du jeu.
    const konten = new Set(), leserKonten = new Set();
    const akteurGesten = new Map();        // compte → les gestes qu'il JOUE ce jour-là
    let bascules = 0, vorher = null, kontoFehler = 0;
    const uhren = new Set();
    let lesungen = 0;
    const anker = new Set(), schirme = new Set();
    const ecarts = new Map();
    for (const g of plan) {
      if (g.ecran && g.ecran.spielbar === false) {
        const a = ecartArt(g.ecran.motif);
        const c = `${a.nom}|${a.bei}`;
        ecarts.set(c, (ecarts.get(c) || 0) + 1);
      }
      const k = (g.akteur && g.akteur.konto) || null;
      if (k) {
        konten.add(k); if (vorher && k !== vorher) bascules++; vorher = k;
        if (!akteurGesten.has(k)) akteurGesten.set(k, []);
        akteurGesten.get(k).push(g.id);
      }
      if (g.uhr) uhren.add(String(g.uhr).slice(11, 16));
      if (g.rezept && typeof g.rezept.schirm === "string") schirme.add(g.rezept.schirm);
      for (const l of g.lesen || []) {
        lesungen++;
        if (typeof l.schirm === "string") schirme.add(l.schirm);
        if (l.anker) anker.add(String(l.anker));
        // `kontoFuerLeser` JETTE quand le geste ne nomme pas l'homme qui lit
        // (c'est le « sans compte » du leseplan). Un jour mûr n'en a aucun —
        // mesuré — mais un bloc FORCÉ peut contenir un jour retenu, et un
        // dossier qui tombe en panne au lieu de compter ne sert à rien.
        try { const kl = kontoFuerLeser(l, g); if (kl && kl.konto) leserKonten.add(kl.konto); }
        catch { kontoFehler++; }
      }
    }
    const zahl = new Map();
    for (const w of j.wartetAufD) for (const m of w.warum) {
      const a = warteArt(m);
      zahl.set(a.nom, (zahl.get(a.nom) || 0) + 1);
    }
    return {
      tag, anzahl: j.anzahl, spielbar: j.spielbar, uebersprungen: j.uebersprungen,
      fehler: j.fehler.filter((x) => x.id !== "(ordre du jour)").length,
      ordnung: j.fehler.length - j.fehler.filter((x) => x.id !== "(ordre du jour)").length,
      wartetAufD: j.wartetAufD.length,
      warten: [...zahl].map(([nom, n]) => ({ nom, zahl: n })).sort((a, b) => b.zahl - a.zahl),
      von: plan.length ? String(plan[0].uhr || "").slice(11, 16) : null,
      bis: plan.length ? String(plan[plan.length - 1].uhr || "").slice(11, 16) : null,
      stunden: uhren.size, konten: [...konten].sort(), leserKonten: [...leserKonten].sort(),
      bascules, profile: j.profile, schirme: [...schirme].sort(), lesungen, anker: anker.size,
      kontrollen: j.kontrollen.length, ohneAnkerPruefung: j.ohneAnkerPruefung, kontoFehler,
      ecarts: [...ecarts].map(([c, n]) => ({ nom: c.split("|")[0], bei: c.split("|")[1], zahl: n })).sort((a, b) => b.zahl - a.zahl),
      akteurGesten: [...akteurGesten].map(([konto, ids]) => ({ konto, ids })),
      plan: plan.map((g) => g.id),
    };
  });
  const somme = (f) => tage.reduce((n, t) => n + f(t), 0);
  const alleKonten = [...new Set(tage.flatMap((t) => [...t.konten, ...t.leserKonten]))].sort();
  const imBlock = gesten.filter((g) => wahl.jours.includes(g.tag));
  const unbekannt = alleKonten.filter((k) => !KAMPAGNE_KONTEN.includes(k))
    .map((k) => ({ konto: k, geburt: geburtImBlock(k, imBlock) }));
  const warten = new Map();
  for (const t of tage) for (const w of t.warten) warten.set(w.nom, (warten.get(w.nom) || 0) + w.zahl);
  const ecarts = new Map();
  for (const t of tage) for (const e of t.ecarts) ecarts.set(`${e.nom}|${e.bei}`, (ecarts.get(`${e.nom}|${e.bei}`) || 0) + e.zahl);
  // LA DÉPENDANCE D'INTENDANCE DE COMPTE, NOMMÉE GESTE PAR GESTE (décision de
  // la coordination du 15.10 : « les 6 gestes RESTENT dans le bloc, avec leur
  // dépendance nommée, exactement comme tes 81 gestes du 16.12 qui attendent
  // la porte D ». Un geste qui nomme ce qui lui manque est honnête ; un geste
  // retiré disparaît des comptes et on l'oublie.) Elle ne se calcule qu'ici,
  // parce qu'elle a besoin de la liste des comptes inconnus, donc du bloc
  // entier : un jour seul ne sait pas si le compte naît la veille.
  const inconnus = new Map(unbekannt.map((u) => [u.konto, u]));
  for (const t of tage) {
    t.wartetAufKonto = (t.akteurGesten || []).filter((a) => inconnus.has(a.konto)).flatMap((a) => {
      const u = inconnus.get(a.konto);
      const ne = u.geburt.length
        ? `il NAÎT dans le bloc (${u.geburt.join(" ; ")}), donc l'ouvrir d'avance démentirait le geste qui le crée :`
          + " son état de session ne peut naître qu'APRÈS, pendant le bloc"
        : "aucun geste du bloc ne le crée : il s'ouvre avant de jouer";
      return a.ids.map((id) => ({ id, warum: `dépendance d'intendance de compte : « ${a.konto} » n'existe pas dans la campagne et ${ne}` }));
    });
    delete t.akteurGesten;
  }
  return {
    jours: wahl.jours, tage,
    summe: {
      gesten: somme((t) => t.anzahl), spielbar: somme((t) => t.spielbar),
      uebersprungen: somme((t) => t.uebersprungen), fehler: somme((t) => t.fehler),
      wartetAufD: somme((t) => t.wartetAufD), lesungen: somme((t) => t.lesungen),
      wartetAufKonto: somme((t) => t.wartetAufKonto.length),
      bascules: somme((t) => t.bascules), konten: alleKonten.length,
      kontoFehler: somme((t) => t.kontoFehler),
      schirme: new Set(tage.flatMap((t) => t.schirme)).size,
    },
    konten: alleKonten,
    unbekannteKonten: unbekannt,
    warten: [...warten].map(([nom, n]) => ({ nom, zahl: n, schliesst: (WARTEN.find((x) => x.nom === nom) || {}).schliesst || "à classer" }))
      .sort((a, b) => b.zahl - a.zahl),
    ecarts: [...ecarts].map(([c, n]) => ({ nom: c.split("|")[0], bei: c.split("|")[1], zahl: n })).sort((a, b) => b.zahl - a.zahl),
    murs: wahl.murs ?? null, fenster: wahl.tage ?? null, blocs: wahl.blocs ?? null,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const liste = arg("--jours");
  const von = arg("--von"), bis = arg("--bis");
  let jours = liste ? liste.split(",").map((x) => x.trim()).filter(Boolean) : null;
  const dreh = arg("--drehbuch", DREHBUCH_DIR);
  if (!jours && (von || bis)) {
    const alle = joursMurs({ drehbuch: dreh }).tage.map((t) => t.tag);
    jours = alle.filter((t) => (!von || t >= von) && (!bis || t <= bis));
  }
  const r = blockDossier({ drehbuch: dreh, jours });
  if (!args.includes("--still")) {
    console.log(`BLOC ${r.jours[0]} → ${r.jours[r.jours.length - 1]} · ${r.jours.length} jour(s)`
      + (r.murs !== null ? ` · choisi par mesure : le plus long bloc mûr d'affilée (${r.murs} jours mûrs sur ${r.fenster})` : " · bloc forcé"));
    console.log("jour       | gestes | jouables | écartés | attendent D | fautes | de    à     | comptes | bascules | lectures | ancres | écrans");
    for (const t of r.tage) {
      if (t.wartetAufKonto.length) console.log(`           ↓ ${t.wartetAufKonto.length} geste(s) attendent un COMPTE, et restent au bloc avec leur dépendance nommée :`
        + ` ${t.wartetAufKonto.map((w) => w.id).join(" ; ")}`);
      console.log(`${t.tag} | ${String(t.anzahl).padStart(6)} | ${String(t.spielbar).padStart(8)} | ${String(t.uebersprungen).padStart(7)}`
        + ` | ${String(t.wartetAufD).padStart(11)} | ${String(t.fehler).padStart(6)} | ${t.von}-${t.bis} | ${String(t.konten.length).padStart(7)}`
        + ` | ${String(t.bascules).padStart(8)} | ${String(t.lesungen).padStart(8)} | ${String(t.anker).padStart(6)} | ${t.schirme.length}`);
      if (t.fehler) console.log(`           ⚠ ${t.fehler} faute(s) : ce jour n'est PAS mûr, il se corrige avant de jouer`);
      if (t.kontoFehler) console.log(`           ⚠ ${t.kontoFehler} lecteur(s) mitarbeiter sans compte nommé : le jeu ne saurait pas QUI lit`);
    }
    console.log(`\nCE QUE LE JEU REMPLIT : ${r.summe.spielbar} geste(s) jouables sur ${r.summe.gesten}`
      + ` ; ${r.summe.uebersprungen} écarté(s) avec motif (colonne vide et c'est juste) ; ${r.summe.fehler} faute(s).`);
    if (r.summe.uebersprungen) {
      console.log(`CE QUE LE DREHBUCH ÉCARTE, ET CHEZ QUI ÇA REVIENDRAIT (${r.summe.uebersprungen} geste(s)) :`);
      for (const e of r.ecarts) console.log(`  · ${e.zahl} × ${e.nom} (${e.bei})`);
    }
    console.log(`CE QUI ATTEND LA PORTE D, NOMMÉ (${r.summe.wartetAufD} geste(s) concerné(s)) :`);
    for (const w of r.warten) console.log(`  · ${w.zahl} × ${w.nom} — ferme par : ${w.schliesst}`);
    console.log(`\nLES ÉTATS DE SESSION À ENREGISTRER AVANT DE JOUER (${r.konten.length} comptes, acteurs ET lecteurs) :`);
    console.log(`  node scripts/v10/lauf4/ecran/anmelden.mjs --pruefen --konten ${r.konten.join(",")}`);
    console.log(`  ${r.summe.bascules} bascule(s) de compte sur le bloc : c'est le coût réel du jeu, et il est déjà payé par les états.`);
    if (r.unbekannteKonten.length) {
      console.log(`\n  ⚠ ${r.unbekannteKonten.length} COMPTE(S) QUE LA CAMPAGNE N'A PAS : ${r.unbekannteKonten.map((u) => u.konto).join(", ")}`);
      console.log("    La forme du nom est valide, donc aucune garde statique ne les arrête, et `anmelden.mjs --konten` prend la liste"
        + " telle quelle : la panne arriverait À LA CONNEXION, le jour du jeu, sur un jour que la carte déclare mûr.");
      for (const u of r.unbekannteKonten) {
        if (!u.geburt.length) { console.log(`    · ${u.konto} : aucun geste du bloc ne le crée — il s'ouvre AVANT de jouer.`); continue; }
        console.log(`    · ${u.konto} : NÉ DANS LE BLOC, par ${u.geburt.length} geste(s) — ${u.geburt.join(" ; ")}`);
        console.log("      Donc l'ouvrir d'avance DÉMENTIRAIT le geste qui le crée (son attente dit l'état d'avant)."
          + " C'est une question de séquence, et elle est à la coordination : l'état de session de ce compte ne peut naître"
          + " qu'APRÈS son geste de naissance, pendant le bloc.");
      }
    } else console.log("  Tous les comptes du bloc existent dans la campagne (rollen-konten.mjs) : rien à ouvrir.");
    if (args.includes("--gestes")) for (const t of r.tage) console.log(`\n${t.tag} (${t.plan.length}) :\n  ${t.plan.join("\n  ")}`);
  }
  console.log(`LAUF 4 · écran · bloc : ${r.jours.length} jour(s), ${r.summe.gesten} geste(s), ${r.summe.spielbar} jouable(s),`
    + ` ${r.summe.wartetAufD} qui nomment leur dépendance de la porte D, ${r.summe.wartetAufKonto} qui attendent un compte,`
    + ` ${r.summe.fehler} faute(s), ${r.konten.length} compte(s), ${r.summe.lesungen} lecture(s).`);
  process.exit(0);
}
