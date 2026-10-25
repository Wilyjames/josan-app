// « LE REFUS VIENDRAIT-IL DE LA PORTE, OU DE CE QUE LE RÔLE NE VOIT MÊME PAS L'ÉCRAN ? » —
//   node _outils/role-voit-ecran.mjs <porte>...
//
// C'est la question que la fenêtre CET du 15.10 a posée à la coordination sur
// `lohnRepository.konfigSetzen` : son geste `qm|falscher-akteur` devenait jouable parce que `qm` est
// dans NUR_SUIVI_ROLLEN et que l'onglet « Konditionen » ne se monte MÊME PAS pour lui. Un essai
// d'écran qui ne clique rien ne prouve rien sur la porte : le thermomètre monterait d'un gain qui ne
// mesure que l'absence d'un bouton. Elle n'a pas posé, et elle a eu raison.
//
// L'OUTIL GÉNÉRALISE CETTE QUESTION, au lieu de la reposer porte par porte. Pour chaque geste EN
// FAUTE d'une porte, il lit l'écran que le geste NOMME (`rezept.schirm` — celui du geste l'emporte
// sur celui du gabarit) et la liste des profils de cet écran (`APP-STRUKTUR-LAUF-4.json`), puis dit
// si le rôle du geste y est. Un geste dont le rôle N'EST PAS dans la liste ne doit pas être gagné :
// son refus ne viendrait pas de la porte, et son `ok` ne se jouerait pas du tout.
//
// CE QU'IL NE DIT PAS : qu'un rôle présent dans la liste VOIT le bouton. Un droit retiré
// (`recht-entzogen`) peut éteindre un bouton à l'intérieur d'un écran parfaitement atteignable, et
// cela ne se lit qu'en ouvrant le composant. L'outil écarte le cas grossier — l'écran absent — et
// c'est déjà celui qui a piégé konfigSetzen.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const struct = JSON.parse(readFileSync(`${R}/docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json`, "utf8"));
// RÉPARATION CET 15.10.2026 — CE QUI SUIT A MENTI PENDANT TOUTE UNE NUIT.
// L'instrument écrivait `profilsDe.set(e.id, e.profile)` : DERNIER ARRIVÉ GAGNE. Et
// `APP-STRUKTUR-LAUF-4.json` porte CINQ IDS PORTÉS PAR DEUX ÉCRANS (trouvés par CET-S2) —
// `antr`, `bilanz`, `lage`, `material`, `plan`. Mesuré : 346 verdicts « hors écran », dont
// 173 FABRIQUÉS PAR CET ÉCRASEMENT, sur 39 portes, et aucun dans l'autre sens. Un id porté deux
// fois ne manque pas : IL MENT, et un instrument qui le croit ment avec lui.
//
// CE QUI DÉSAMBIGUÏSE N'EST NI L'ORDRE NI L'UNION, C'EST LE CHAMP `art` DE LA TABLE, et il y était
// depuis le début. Les trois arts qui se télescopent :
//   · `ansicht`    — une vue de l'app d'administration, la clef `view` de App.jsx ;
//   · `ma-tab`     — un onglet de l'app Mitarbeiter, `profile: ["mitarbeiter"]` sans exception ;
//   · `schirm-p5`  — un écran P5 décrit sous l'id d'une `ansicht` existante.
// Lu dans l'app, et c'est ce qui tranche : `App.jsx:5845` `view==="antr"` monte
// `SonstigeAntraegeBereich` (l'écran d'administration), tandis que `App.jsx:19829` liste la barre
// d'onglets Mitarbeiter — `heute, plan, stunden, chat, material, antr, profil` — et `App.jsx:21393`
// monte `MaSonstigeAntraege`, UN AUTRE COMPOSANT. Ce sont deux écrans réels dans deux espaces de
// noms, et la table les range dans un seul.
// DONC LA RÈGLE, QUI N'EST PAS UNE DEVINETTE : un geste de rôle `mitarbeiter` nomme le `ma-tab` ;
// tout autre rôle nomme l'`ansicht` (aucun `ma-tab` ne porte un autre profil que `mitarbeiter`, et
// aucune `ansicht` ne porte `mitarbeiter`) ; un `schirm-p5` qui double une `ansicht` de même id est
// écarté. Quand l'art attendu manque, l'instrument retombe sur l'UNION — la lecture maximale, qui
// ne peut pas fabriquer un « hors écran » — et le dit.
// La réparation de fond reste l'unicité des ids à l'extraction (K7) : clef composée `art|id`, ou
// préfixe `ma:` pour les sept onglets Mitarbeiter. Pas ici.
const parIdArt = new Map(), arts = new Map(), union = new Map();
for (const e of struct.elemente || []) if (e && e.id && Array.isArray(e.profile)) {
  parIdArt.set(`${e.art}|${e.id}`, e.profile);
  arts.set(e.id, [...new Set([...(arts.get(e.id) || []), e.art])]);
  union.set(e.id, [...new Set([...(union.get(e.id) || []), ...e.profile])]);
}
const dup = [...arts].filter(([, a]) => a.length > 1);
if (dup.length) {
  console.log(`⚠ TABLE : ${dup.length} id(s) d'écran porté(s) par plusieurs arts — ${dup.map(([i, a]) => i + " (" + a.join("+") + ")").join(", ")}`);
  console.log(`  désambiguïsé par l'art selon le rôle du geste. Réparation de fond : unicité des ids à l'extraction (K7).\n`);
}
// ET LE MÊME DÉFAUT A UNE SECONDE MOITIÉ, SYMÉTRIQUE, QUE PERSONNE N'AVAIT RELIÉE À LA PREMIÈRE.
// Le drehbuch nomme les onglets Mitarbeiter AVEC le préfixe — `ma:chat`, `ma:antr`, `ma:plan`,
// `ma:material`, `ma:profil` — et la table les range SANS (`art: "ma-tab"`, id `chat`, `antr`, …,
// les sept de la barre d'onglets de `App.jsx:19829`). Donc le même choix d'extraction produit DEUX
// dégâts opposés : il écrase trois `ansicht` (173 verdicts fabriqués) ET il rend introuvables
// 111 gestes qui nomment correctement `ma:…`. Un préfixe `ma:` à l'extraction supprime les deux.
// En attendant K7, `ma:X` est résolu ici vers `ma-tab|X`, et c'est une TRADUCTION, pas une
// présomption : les sept onglets portent `profile: ["mitarbeiter"]` sans exception.
const MA = /^ma:/;
// TROISIÈME CHEMIN, ET LUI AUSSI EST UNE ÉQUIVALENCE EXACTE, PAS UNE RESSEMBLANCE. Une partie des
// gestes nomme son écran par son TITRE allemand et non par son id — « Anträge », « Wochenplan »,
// « Leistungsnachweise », « Dokumente & Scheine », « Glocke ». La table porte ce titre dans
// `titel` : l'égalité de chaîne tranche sans deviner. Rien n'est rapproché par ressemblance ; un
// titre qui ne tombe pas sur une égalité reste « introuvable », et doit le rester.
const parTitre = new Map();
for (const e of struct.elemente || []) if (e && e.titel && Array.isArray(e.profile)) {
  const l = parTitre.get(e.titel) || []; l.push(e); parTitre.set(e.titel, l);
}
// profils de l'écran que CE geste atteint, et comment on l'a su
const profilsPour = (id0, role) => {
  const id = MA.test(id0) ? id0.slice(3) : id0;
  const prefere = MA.test(id0) || role === "mitarbeiter" ? "ma-tab" : "ansicht";
  const p = parIdArt.get(`${prefere}|${id}`);
  if (p) return { p, par: `art ${prefere}` };
  const u = union.get(id);
  if (u) return { p: u, par: `UNION de ${(arts.get(id) || []).join("+")} — l'art ${prefere} manque pour cet id` };
  const t = parTitre.get(id0) || [];
  const tp = t.find((e) => e.art === prefere) || (t.length === 1 ? t[0] : null);
  if (tp) return { p: tp.profile, par: `titre exact « ${id0} » → art ${tp.art}, id ${tp.id}` };
  if (t.length > 1) return { p: [...new Set(t.flatMap((e) => e.profile))], par: `titre exact « ${id0} » porté par ${t.length} entrées (${t.map((e) => e.art).join("+")}) — UNION, à relire` };
  return null;
};

const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const parId = new Map(gesten.map((g) => [g.id, g]));
const juge = pruefeFenster(DREHBUCH_DIR, { katalog: katalogLesen(`${R}/scripts/v10/lauf4/ecran/rezepte`).rezepte });
const enFaute = new Map();
for (const t of juge.tage) for (const e of t.fehler) { const g = parId.get(e.id); if (!g?.tor) continue;
  const l = enFaute.get(g.tor) || []; l.push(g); enFaute.set(g.tor, l); }

// Le rôle du geste est le second champ de son id : « 2026-11-26|verwaltung|passage|… ».
// `master` voit tout ; les alias de rôle du drehbuch sont ramenés au nom des profils.
// ET LE TROISIÈME DÉFAUT ÉTAIT À MOI SEUL, ET C'EST LE PLUS BÊTE DES TROIS.
// Cette ligne portait `const ALIAS = { chefin: "gf", statistiker: "statistik" }` et disait « les
// alias de rôle du drehbuch sont ramenés au nom des profils ». MESURÉ : le vocabulaire des profils
// de la table est exactement `einsatzleiter, fahrgemeinschaft, fuhrpark, gf, kraftstoff, lnb,
// lohn, master, material, mitarbeiter, projektmanager, qm, statistiker, teamleiter, unterkunft,
// verwaltung` — il porte `statistiker` 73 fois et JAMAIS `statistik`, et les SEIZE rôles du
// drehbuch y tombent tous juste, `chefin` n'existant même pas comme rôle. L'alias ne ramenait donc
// rien : il TRADUISAIT `statistiker` vers un nom absent de la table, et tout geste de ce rôle
// devenait « hors écran » par construction. 378 gestes du drehbuch portent ce rôle.
// Aucun alias n'est nécessaire. La table et le drehbuch nomment les rôles de la même façon ; c'est
// l'instrument qui inventait un écart. Un instrument qui traduit ce qui n'a pas besoin de l'être
// fabrique exactement le défaut qu'il prétend mesurer.
const VOC = new Set();
for (const e of struct.elemente || []) if (Array.isArray(e.profile)) for (const x of e.profile) VOC.add(x);
// Tous les ids de geste ne portent pas un rôle en second champ : ceux de la couverture K10
// (« k10-…#deckung ») ont une autre grammaire. On ne leur invente pas un rôle, on les range à part.
const roleDe = (g) => { const r = g.id.split("|")[1]; return VOC.has(r) ? r : null; };

// MODE `--tout` : le recensement sur TOUS les gestes en faute, parce qu'un instrument qu'on
// n'applique qu'aux portes dont on a eu l'idée ne protège de rien.
if (process.argv.includes("--tout")) {
  let n = 0, h = 0, d = 0, sans = 0, autreGrammaire = 0; const okHors = [];
  const parEcran = new Map(), portes = new Set();
  for (const [tor, l] of enFaute) for (const g of l) {
    n++;
    const role = roleDe(g);
    if (!role) { autreGrammaire++; continue; }
    const schirm = g.rezept?.schirm;
    const r = schirm ? profilsPour(schirm, role) : null;
    if (!r) { sans++; parEcran.set(schirm || "(aucun)", (parEcran.get(schirm || "(aucun)") || 0) + 1); continue; }
    if (!r.p.includes(role)) { h++; portes.add(tor); if (g.erwartet?.ergebnis === "ok") okHors.push(`${tor} · ${g.id.split("|").slice(1, 3).join("|")} · écran « ${schirm} » (${r.par})`); continue; }
    if (r.par.startsWith("UNION")) d++;
  }
  console.log(`${n} geste(s) en faute · ${h} hors écran sur ${portes.size} porte(s) · ${d} vus par union (à relire) · ${sans} sur un écran absent de la table ou sans liste · ${autreGrammaire} d'une autre grammaire d'id (k10…#deckung), sans rôle en second champ`);
  console.log(`\nDONT ${okHors.length} QUI ATTENDENT « ok » — ceux-là sont le danger : un gabarit qui les gagne gagne un « ok » sur un écran que le rôle n'atteint pas.`);
  for (const x of okHors) console.log(`   ${x}`);
  console.log(`\nÉcrans nommés par un geste et introuvables dans la table (les premiers) :`);
  for (const [e, c] of [...parEcran].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`   ${String(c).padStart(4)}  ${e}`);
  process.exit(0);
}

let total = 0, hors = 0, douteux = 0, autreGrammaire = 0;
for (const tor of process.argv.slice(2)) {
  const l = enFaute.get(tor) || [];
  const mauvais = [];
  for (const g of l) {
    total++;
    const role = roleDe(g);
    if (!role) { autreGrammaire++; continue; }
    const schirm = g.rezept?.schirm;
    const r = schirm ? profilsPour(schirm, role) : null;
    if (!r) { mauvais.push(`${g.id.split("|").slice(1, 3).join("|")} · écran « ${schirm || "(aucun)"} » ABSENT de la table ou sans liste de profils — à vérifier à la main`); continue; }
    if (!r.p.includes(role)) { hors++; mauvais.push(`${g.id.split("|").slice(1, 3).join("|")} attend ${g.erwartet?.ergebnis} · « ${schirm} » n'est pas monté pour « ${role} » (${r.par} : ${r.p.join(", ")})`); continue; }
    if (r.par.startsWith("UNION")) { douteux++; mauvais.push(`${g.id.split("|").slice(1, 3).join("|")} attend ${g.erwartet?.ergebnis} · VU, mais par ${r.par} — à relire`); }
  }
  console.log(`${mauvais.length ? "⚠" : "✓"} ${tor} · ${l.length} geste(s) en faute · ${mauvais.length} à écarter ou à relire`);
  for (const m of mauvais) console.log(`     ${m}`);
}
console.log(`\n${total} geste(s) examiné(s) · ${hors} dont le rôle NE VOIT PAS l'écran que le geste nomme (id unique) : ne pas les gagner.`);
if (douteux) console.log(`${douteux} geste(s) DÉCLARÉ(S) VU par l'union sur un id dupliqué dont le rôle n'est que dans une partie des listes : à relire à la main, l'union peut les blanchir à tort.`);
