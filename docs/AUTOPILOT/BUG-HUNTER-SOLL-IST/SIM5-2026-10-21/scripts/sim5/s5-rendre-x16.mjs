// ============================================================
//  SIM5-2026-10-21 · LIGNE S5 · RENDRE X16 : les DEUX colonnes.
//    · les ECARTS  : ce qui a ete VU a l'ecran et qui n'est pas le Soll ;
//    · les BLANCS  : ce qui n'a PAS pu etre mesure, chacun avec sa cause
//                    exacte. Un blanc laisse derriere soi se lit plus tard
//                    comme un vert (CONSIGNES §0).
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const RUN = join(fileURLToPath(new URL(".", import.meta.url)), "..", "..");
import { recopiable, masquerNombres } from "./s5-dico.mjs";

const brut = JSON.parse(readFileSync(join(RUN, "evidence", "s5-formes-base-brut.json"), "utf8"));

// ------------------------------------------------------------
//  LE DERNIER PORTILLON, AVANT TOUTE ECRITURE.
//
//  Le releve brut a ete fait avec un filtre plus large, qui s'est revele
//  troue : `i18n.js#ausWoerterbuch` coupe sur « : » et traduit le morceau
//  qu'il reconnait (un message libre d'une personne passait donc pour un
//  libelle de la maison), et `src/lib/dispo/wocheErsetzenPlan.js` porte EN
//  DUR des noms de personnes reelles. Trois noms qui ne sont pas des cinq du
//  jeu sont ainsi entres dans un premier rendu — CONSIGNES §7 l'interdit.
//
//  Rien ne sort d'ici sans repasser par `recopiable()` DURCI. Ce qui ne
//  passe pas est COMPTE, jamais recopie : le compte reste vrai, le texte ne
//  part pas.
// ------------------------------------------------------------
let refusesParLePortillon = 0;
const sur = (t) => { if (t == null || t === "") return null; if (recopiable(t)) return masquerNombres(t); refusesParLePortillon++; return null; };
const garder = (liste, champ = "vu") => liste.filter((x) => { const ok = recopiable(x[champ]); if (!ok) refusesParLePortillon++; return ok; });
const LANGS_TRAD = ["fr", "en", "tr", "pl", "ro"];

const ecarts = [], blancs = [];
let n = 0;
const idSuivant = (instance) => `ABW-${instance}-${String(++n).padStart(2, "0")}`;

// ------------------------------------------------------------
//  1. L'ALLEMAND QUI RESTE : agrege sur tous les ecrans, par langue.
// ------------------------------------------------------------
const parLangue = {};
for (const [konto, P] of Object.entries(brut.profils)) {
  if (!P.ok) { blancs.push({ id: `BL-X16-${konto}`, instance: "X16-LANG", quoi: `tous les ecrans de ${konto}`, cause: `le profil ne s'est pas pose : ${P.grund}` }); continue; }
  for (const [largeur, L] of Object.entries(P.largeurs)) {
    for (const lang of LANGS_TRAD) {
      const LL = L.langues[lang];
      if (!LL) continue;
      const K = (parLangue[lang] ||= { non_applique: new Map(), sans_entree: new Map(), gabarits: new Map(), ecrans: new Set(), largeurs: new Set() });
      if (!LL.langue_posee) {
        blancs.push({ id: `BL-X16-${lang}-${largeur}`, instance: "X16-LANG", quoi: `la langue « ${lang} » a ${largeur} px chez ${konto}`, cause: LL.grund });
        continue;
      }
      K.largeurs.add(largeur);
      for (const [vue, E] of Object.entries(LL.ecrans)) {
        if (!E.ok) { blancs.push({ id: `BL-X16-${lang}-${vue}`, instance: "X16-LANG", quoi: `l'ecran /${vue} en « ${lang} » a ${largeur} px chez ${konto}`, cause: E.grund || E.cause }); continue; }
        K.ecrans.add(vue);
        const AR = E.allemand_reste; if (!AR) continue;
        for (const e of garder(AR.ecarts || [])) { const m = K.non_applique.get(e.vu) || { vu: e.vu, attendu: e.attendu, ecrans: new Set(), largeurs: new Set() }; m.ecrans.add(vue); m.largeurs.add(largeur); K.non_applique.set(e.vu, m); }
        for (const b of garder(AR.blancs || [])) { const m = K.sans_entree.get(b.vu) || { vu: b.vu, cause: b.cause, ecrans: new Set(), largeurs: new Set() }; m.ecrans.add(vue); m.largeurs.add(largeur); K.sans_entree.set(b.vu, m); }
        for (const g of garder(AR.gabarits || [])) { const m = K.gabarits.get(g.vu) || { vu: g.vu, ecrans: new Set(), largeurs: new Set() }; m.ecrans.add(vue); m.largeurs.add(largeur); K.gabarits.set(g.vu, m); }
      }
    }
  }
}

const liste = (s) => [...s].sort();
for (const [lang, K] of Object.entries(parLangue)) {
  if (K.non_applique.size) ecarts.push({
    id: idSuivant("X16-LANG"), instance: `X16-LANG/${lang}`,
    assertion: "les libelles de l'ecran sont rendus dans la langue choisie",
    soll: `en « ${lang} », un libelle de la maison dont le dictionnaire porte la traduction s'affiche traduit`,
    ist: `${K.non_applique.size} libelle(s) restent EN ALLEMAND a l'ecran alors que le dictionnaire de la maison en porte la traduction`,
    impact: "l'ecran n'est pas dans la langue demandee la ou la traduction existe deja : le travail de traduction est fait, mais il n'arrive pas a l'ecran",
    bloquant: false,
    exemples: [...K.non_applique.values()].slice(0, 15).map((m) => ({ vu: sur(m.vu), attendu_par_le_dictionnaire: sur(m.attendu), ecrans: liste(m.ecrans), largeurs: liste(m.largeurs) })),
    nb_total: K.non_applique.size,
    repro: `1. Ouvrir ${Object.keys(brut.profils)[0]} sur ${brut.staging}. 2. Dans la barre du haut, ouvrir le selecteur de langue (div.jw.mbt-lang > button.jw-knopf) et choisir « ${lang} ». 3. Attendre que document.documentElement.lang vaille la locale de cette langue. 4. Aller sur l'un des ecrans cites. 5. Relever innerText de <main> et comparer chaque ligne au meme relevé en allemand : les lignes identiques citees ci-dessus sont restees allemandes.`,
    niveau_preuve: "BROWSER_STAGING", preuve: "evidence/s5-formes-base-brut.json",
  });
  if (K.sans_entree.size) ecarts.push({
    id: idSuivant("X16-LANG"), instance: `X16-LANG/${lang}`,
    assertion: "les libelles de l'ecran sont rendus dans la langue choisie",
    soll: `en « ${lang} », tout libelle de la maison affiche a l'ecran est traduit`,
    ist: `${K.sans_entree.size} libelle(s) de la maison restent EN ALLEMAND et n'ont AUCUNE entree dans le dictionnaire de cette langue`,
    impact: "ces mots-la ne sont pas traduisibles en l'etat : il manque l'entree, pas seulement son application",
    bloquant: false,
    exemples: [...K.sans_entree.values()].slice(0, 15).map((m) => ({ vu: sur(m.vu), cause: m.cause, ecrans: liste(m.ecrans), largeurs: liste(m.largeurs) })),
    nb_total: K.sans_entree.size,
    repro: `Meme recette que ci-dessus en langue « ${lang} » ; les lignes citees sont presentes a l'identique dans le relevé allemand et dans le relevé « ${lang} ».`,
    niveau_preuve: "BROWSER_STAGING", preuve: "evidence/s5-formes-base-brut.json",
  });
  if (K.gabarits.size) ecarts.push({
    id: idSuivant("X16-LANG"), instance: `X16-LANG/${lang}`,
    assertion: "les libelles de l'ecran sont rendus dans la langue choisie",
    soll: `en « ${lang} », une phrase construite autour d'un nombre est elle aussi rendue dans la langue`,
    ist: `${K.gabarits.size} phrase(s) PORTANT UN NOMBRE restent en allemand`,
    impact: "une phrase a nombre n'est pas une cle de traduction — elle est comptee a part — mais a l'ecran elle reste de l'allemand dans une page qui ne l'est pas",
    bloquant: false,
    note_de_mesure: "colonne separee par construction : la consigne de mesure dit qu'une phrase qui porte un nombre n'est pas une cle de traduction. Les nombres sont masques par « # ».",
    exemples: [...K.gabarits.values()].slice(0, 10).map((m) => ({ vu: sur(m.vu), ecrans: liste(m.ecrans), largeurs: liste(m.largeurs) })),
    nb_total: K.gabarits.size,
    repro: `Meme recette, langue « ${lang} » ; relever innerText de <main> et y chercher les gabarits cites (nombres masques).`,
    niveau_preuve: "BROWSER_STAGING", preuve: "evidence/s5-formes-base-brut.json",
  });
}

// ------------------------------------------------------------
//  2. LA LARGEUR 375 : l'action reste-t-elle complete ?
// ------------------------------------------------------------
for (const [konto, P] of Object.entries(brut.profils)) {
  if (!P.ok) continue;
  const L375 = P.largeurs["375"]; if (!L375) continue;
  const perdues = new Map(); let ecransTouches = 0, dupTotal = 0;
  for (const [lang, LL] of Object.entries(L375.langues)) {
    if (!LL.langue_posee) continue;
    for (const [vue, E] of Object.entries(LL.ecrans)) {
      if (!E.ok || !E.action_a_375 || !E.action_a_375.perdues_hors_doublons) continue;
      if (lang === "de") { ecransTouches++; dupTotal += E.action_a_375.dont_doublons_assumes_m_dup || 0; }
      for (const a of E.action_a_375.exemples_perdues || []) {
        const cle = `${a.source}|${a.cle || a.chemin}`;
        const m = perdues.get(cle) || { source: a.source, cle: a.cle, chemin: a.chemin, ecrans: new Set(), langues: new Set() };
        m.ecrans.add(vue); m.langues.add(lang); perdues.set(cle, m);
      }
    }
  }
  if (perdues.size) ecarts.push({
    id: idSuivant("X16-LANG"), instance: `X16-LANG/375px/${konto}`,
    assertion: "l'action reste complete a 375 px",
    soll: "a 375 px, toute action offerte a 1440 px sur le MEME ecran et dans la MEME langue reste atteignable",
    ist: `${perdues.size} action(s) distinctes offertes a 1440 px ne sont plus VISIBLES a 375 px, hors les doublons que la maison masque expres (classe « m-dup », ${dupTotal} sur les ecrans allemands) ; ${ecransTouches} ecran(s) touches`,
    impact: "sur telephone, une action du bureau n'est plus offerte sur l'ecran ou elle l'etait : le metier doit revenir a un grand ecran pour l'accomplir",
    bloquant: false,
    reserve_de_mesure: "une action peut rester atteignable AILLEURS (tiroir ☰, menu replie) sans etre visible sur l'ecran mesure. Ce releve dit « plus visible sur cet ecran a cette largeur », pas « introuvable dans l'app ». La verification du tiroir est un blanc nomme ci-dessous.",
    exemples: [...perdues.values()].slice(0, 20).map((m) => ({ source: m.source, cle: m.cle, chemin: m.chemin, ecrans: liste(m.ecrans), langues: liste(m.langues) })),
    nb_total: perdues.size,
    repro: `1. Ouvrir ${konto} sur ${brut.staging} en 1440x900. 2. Aller sur l'ecran cite. 3. Relever les boutons/liens/roles=button VISIBLES de <main> avec leur data-anker. 4. page.setViewportSize({width:375,height:812}) et ATTENDRE deux trames ; relire innerWidth DANS la page (matchMedia ne suit pas un redimensionnement deja fait). 5. Relever a nouveau : les cles citees ne sont plus visibles.`,
    niveau_preuve: "BROWSER_STAGING", preuve: "evidence/s5-formes-base-brut.json",
  });
}

// ------------------------------------------------------------
//  3. CE QUI DEBORDE ET CE QUI SE COUPE.
// ------------------------------------------------------------
for (const [konto, P] of Object.entries(brut.profils)) {
  if (!P.ok) continue;
  for (const [largeur, L] of Object.entries(P.largeurs)) {
    const deb = new Map(), cou = new Map(); let pageDeborde = 0;
    for (const [lang, LL] of Object.entries(L.langues)) {
      if (!LL.langue_posee) continue;
      for (const [vue, E] of Object.entries(LL.ecrans)) {
        if (!E.ok) continue;
        if (E.debordement_page_px > 0) pageDeborde++;
        for (const d of E.debordes || []) { const k = d.chemin; const m = deb.get(k) || { chemin: k, balise: d.balise, texte: d.texte, max_px: 0, hors_ecran: false, ecrans: new Set(), langues: new Set() }; m.max_px = Math.max(m.max_px, d.depasse_px || 0); m.hors_ecran = m.hors_ecran || !!d.hors_ecran; m.ecrans.add(vue); m.langues.add(lang); deb.set(k, m); }
        for (const d of E.coupes || []) { const k = d.chemin; const m = cou.get(k) || { chemin: k, balise: d.balise, texte: d.texte, ecrans: new Set(), langues: new Set() }; m.ecrans.add(vue); m.langues.add(lang); cou.set(k, m); }
      }
    }
    if (deb.size) ecarts.push({
      id: idSuivant("X16-LANG"), instance: `X16-LANG/${largeur}px/${konto}`,
      assertion: "le libelle reste lisible",
      soll: `a ${largeur} px, un texte tient dans son cadre`,
      ist: `${deb.size} emplacement(s) distincts ou un texte SORT de son cadre (element dans le flux ; les elements hors du flux — absolute/fixed, badges et pastilles — ne sont pas comptes)`,
      impact: "le texte deborde et se superpose a son voisin ou sort de l'ecran",
      bloquant: false,
      exemples: [...deb.values()].sort((a, b) => b.max_px - a.max_px).slice(0, 15).map((m) => ({ chemin: m.chemin, balise: m.balise, texte_si_de_la_maison: sur(m.texte), depasse_px_max: m.max_px, sort_de_l_ecran: m.hors_ecran, ecrans: liste(m.ecrans), langues: liste(m.langues) })),
      nb_total: deb.size, nb_ecrans_ou_la_page_entiere_deborde: pageDeborde,
      repro: `1. Ouvrir ${konto}, largeur ${largeur}. 2. Aller sur l'ecran cite, langue citee. 3. Pour l'element du chemin cite : lire getBoundingClientRect() et celui de son parent, et getComputedStyle. 4. L'element est dans le flux (position ni absolute ni fixed) et son bord droit depasse celui de son parent, ou bien scrollWidth > clientWidth sans overflow cache.`,
      niveau_preuve: "BROWSER_STAGING", preuve: "evidence/s5-formes-base-brut.json",
    });
    if (cou.size) ecarts.push({
      id: idSuivant("X16-LANG"), instance: `X16-LANG/${largeur}px/${konto}`,
      assertion: "le libelle reste lisible",
      soll: `a ${largeur} px, un libelle se lit en entier`,
      ist: `${cou.size} emplacement(s) distincts ou le texte est COUPE (overflow cache + text-overflow: ellipsis)`,
      impact: "le mot est tronque : son sens depend de ce qui est cache",
      bloquant: false,
      note_de_mesure: "un element DEJA COMPRIME ne dit pas la largeur qu'il lui faudrait : on ne la mesure donc pas, on constate la coupe.",
      exemples: [...cou.values()].slice(0, 15).map((m) => ({ chemin: m.chemin, balise: m.balise, texte_si_de_la_maison: sur(m.texte), ecrans: liste(m.ecrans), langues: liste(m.langues) })),
      nb_total: cou.size,
      repro: `1. Ouvrir ${konto}, largeur ${largeur}. 2. Ecran et langue cites. 3. Pour l'element du chemin cite : getComputedStyle donne overflow cache et text-overflow: ellipsis, et scrollWidth > clientWidth.`,
      niveau_preuve: "BROWSER_STAGING", preuve: "evidence/s5-formes-base-brut.json",
    });
  }
}

// ------------------------------------------------------------
//  4. LES BLANCS, CHACUN AVEC SA CAUSE EXACTE.
// ------------------------------------------------------------
blancs.push(
  { id: "BL-X16-01", instance: "X16-LANG/M01..M05", quoi: "les cinq langues des salaries, vues DANS la session d'un salarie (la langue qui vient de SON dossier, pas du selecteur du bureau)", cause: "droit manquant : les cinq comptes p-sim5-m01..m05 appartiennent a S1 seule (PERIMETRES-SIM5.md). S5 ne possede que p-rolle-unterkunft et p-rolle-fahrgemeinschaft.", ferme_quand: "S1 joue les neuf demandes deposees dans RUN/DEMANDES-MA.jsonl" },
  { id: "BL-X16-02", instance: "X16-LANG/refus", quoi: "le MOTIF d'un refus, lu a 375 px dans la langue d'un salarie", cause: "droit manquant (meme cause que BL-X16-01) ; aucun refus n'est survenu de lui-meme sur les ecrans de bureau mesures, et en provoquer un hors du chemin source serait un geste que le contrat ne prevoit pas.", ferme_quand: "S1 joue la demande « X16-LANG/refus » de RUN/DEMANDES-MA.jsonl" },
  { id: "BL-X16-03", instance: "X16-LANG/anglais-du-bureau", quoi: "« l'anglais du bureau S'IL EST CONFIGURE » — savoir s'il l'est", cause: "decision non prise : le contrat conditionne ce point a une configuration, et aucun ecran de bureau atteint par S5 ne dit si l'anglais du bureau est configure pour cette maison. Mesure faite quand meme : le selecteur offre « en » et l'ecran le rend.", ferme_quand: "la configuration est nommee (PARAMETRES-GELES.json) ou le propriétaire tranche" },
  { id: "BL-X16-04", instance: "X16-LANG/tiroir-375", quoi: "savoir si une action qui disparait a 375 px reste atteignable par le tiroir ☰", cause: "mesure non faite : ouvrir le tiroir change l'ecran mesure, et la comparaison « meme ecran, meme langue, deux largeurs » perdrait son sens. Le releve dit « plus visible sur cet ecran », jamais « introuvable dans l'app ».", ferme_quand: "une mesure dediee ouvre le tiroir a 375 px et releve ce qu'il contient, ecran par ecran" },
);

// Les volets fermes : du texte qui n'a pas pu etre lu.
for (const [konto, P] of Object.entries(brut.profils)) {
  if (!P.ok) continue;
  const L375 = P.largeurs["375"]; if (!L375) continue;
  const fermes = [];
  for (const [lang, LL] of Object.entries(L375.langues)) {
    if (!LL.langue_posee) continue;
    for (const [vue, E] of Object.entries(LL.ecrans)) if (E.ok && E.details_fermes > 0) fermes.push(`${vue} (${E.details_fermes})`);
  }
  if (fermes.length) blancs.push({
    id: `BL-X16-volets-375-${konto}`, instance: `X16-LANG/375px/${konto}`,
    quoi: `le texte sous les volets <details> FERMES, a 375 px : ${[...new Set(fermes)].slice(0, 12).join(", ")}`,
    cause: "mesure non faite a cette largeur : innerText sous un <details> ferme ne rend rien, et les volets n'ont ete ouverts et relus qu'a 1440 px pour ne pas melanger « ce que l'ecran montre a 375 » et « ce qu'il contient ».",
    ferme_quand: "une passe dediee a 375 px ouvre les volets et relit",
  });
}

const sortie = {
  schema: "sim5-ist-crosscut-v1", ligne: "S5", crosscut: "X16-LANG",
  titre: "Langues et mobile", mesure_le: new Date().toISOString(),
  niveau_preuve: "BROWSER_STAGING", staging: brut.staging,
  statut: ecarts.length ? "FAILED" : "PASS",
  portee_mesuree: {
    comptes: Object.keys(brut.profils), langues: brut.langues, largeurs: brut.largeurs,
    ecrans_par_compte: Object.fromEntries(Object.entries(brut.profils).map(([k, P]) => [k, (P.vues || []).map((v) => v.view)])),
    selecteur_de_langue: Object.fromEntries(Object.entries(brut.profils).map(([k, P]) => [k, P.selecteur_langue])),
  },
  soll: "Les cinq langues MA et l'anglais du bureau si configure ; action complete au bureau et 375 px, libelle/motif lisible.",
  colonnes: { nb_ecarts: ecarts.length, nb_blancs: blancs.length },
  ecarts, blancs,
  note_de_confidentialite: "Aucun texte de donnee n'est recopie. Tout texte ecrit ici a repasse le portillon durci de s5-dico.mjs#recopiable : il est soit une CLE EXACTE du dictionnaire de la maison, soit un LITTERAL de src/ dont CHAQUE mot de trois lettres ou plus est un mot allemand que la maison emploie deja. Tout nombre est masque par « # ». Le staging porte des fiches reelles importees.",
  refuses_par_le_portillon_de_confidentialite: refusesParLePortillon,
};
mkdirSync(join(RUN, "ist"), { recursive: true });
writeFileSync(join(RUN, "ist", "formes-X16.json"), JSON.stringify(sortie, null, 1));
console.log(`formes-X16.json : ${ecarts.length} ecart(s), ${blancs.length} blanc(s)`);
for (const e of ecarts) console.log(`  ECART ${e.id} ${e.instance} — ${e.ist}`);
for (const b of blancs) console.log(`  BLANC ${b.id} — ${b.quoi} :: ${b.cause.slice(0, 90)}`);
