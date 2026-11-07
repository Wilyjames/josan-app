// LES TROIS CLASSES D'UNE PORTE — mesurées sur les GESTES EN FAUTE, et sur eux seuls.
//
// Quatre versions de cet instrument ont été jetées avant celle-ci, et chacune disait un chiffre
// plus flatteur que la vérité :
//   ① « l'ancre existe » : elle acceptait `[data-id=` parce que le NOM de l'attribut traîne quelque
//      part dans src/. 121 portes « libres ». Nulle.
//   ② sans le verdict du registre : trois des quatre premières « levées » étaient déclarées BLOQUÉES
//      à leur propre ligne, le fichier ouvert, par qui l'avait lue. Le verdict écrit l'emporte.
//   ③ sans regarder l'eingabe : une recette visait `${eingabe.datum}` sur une porte dont l'eingabe
//      ne porte pas de `datum`. Une recette qui nomme une clef absente n'est pas une recette.
//   ④ sur l'UNION des gestes : `datum` existait dans UN geste sur 46. Sur leur INTERSECTION, à
//      l'inverse, tout tombait : les variantes de refus portent une eingabe minimale PAR DESSEIN.
// Le bon dénominateur est donc les gestes EN FAUTE — ceux qu'un gabarit rendrait jouables.
//
// A · LEVÉE        : recette exécutable, et toutes ses valeurs portées par TOUS les gestes en faute.
// B · CANDIDATE    : couverture partielle mesurée, ou une clef visible à l'écran que la recette
//                    n'utilise pas encore. La productrice ouvre le fichier, puis écrit ou motive.
// C · NON ATTRIBUÉE: son prérequis n'est pas levé. Elle reçoit son motif, personne ne l'ouvre.
import { readFileSync, writeFileSync } from "node:fs";
const S = process.argv[2];
const P = JSON.parse(readFileSync(`${S}/levee2.json`, "utf8"));
const F = JSON.parse(readFileSync(`${S}/fautifs.json`, "utf8"));
const REMPL = /^\s*[<{].*[>}]\s*$/;
const VISIBLE = /name|titel|label|bezeichn|text|nummer|kennzeichen|baustelle|monat|datum|tag$|typ|fname|wer|woche/i;
const DUR = new Set(["iii", "v", "vi"]);
// ⑤ ET LA DERNIÈRE, TROUVÉE EN VOULANT POSER : une recette peut être COMPLÈTE en apparence et
// commencer APRÈS une étape qu'elle ne décrit pas — « une fois sur le dossier (par n'importe quel
// chemin) », « une fois la bonne ligne trouvée ». Les cinq portes de `dossierRepository` sont dans
// ce cas : leurs pas sont exacts, mais rien ne dit comment OUVRIR le dossier, et le seul id que
// porte leur eingabe est une valeur de remplacement. Un gabarit ne part pas du milieu d'un écran.
const PARTIELLE = /une fois |d'abord |apr[èe]s avoir |suppose /i;
// ⑥ ET CELLE QUI A FAIT TOMBER LA FAMILLE `dossier` : une recette sans AUCUN pas de navigation
// part du milieu d'un écran. Les cinq portes de `dossierRepository` ont des pas exacts
// (`[data-anker="dossier.geste"]` existe, `dossier.ja` aussi) mais rien n'OUVRE le dossier :
// `DossierSchirm` se monte sur `dossierFaktId` (App.jsx:5682), et le seul id de leur eingabe est
// « <id du dossier du fait beleg_fehlt:VT2609-B04> » — le FAIT est nommé en prose, pas en clef.
const NAVIGUE = /\bgeh\b|\bschirm\b|"nav"|\bnav\b/;
const val = (e, r) => r.split(".").reduce((o, k) => (o == null ? undefined : o[k]), e);
const porte = (e, r) => { const v = val(e, r); return v !== undefined && v !== null && !(typeof v === "string" && REMPL.test(v)); };

// CE QUE J'AI MESURÉ À LA MAIN, GABARIT ÉCRIT ET `essai-pose.mjs` EXÉCUTÉ — un instrument ne
// remplace pas une pose d'essai, et la seule porte que la règle donnait pour levée ne l'était pas.
const MESUREES = {
  "lohnRepository.konfigSetzen": { classe: "B", motif: "MESURÉE À LA POSE D'ESSAI, ET REFUSÉE : le gabarit (onglet Konditionen, garde `lies` sur $eingabe.vorher.ausfallBezahltZuschlaege, clic sur la case) rend **+5 jouables, 0 devenu fautif** — mais DEUX des cinq gains attendent un REFUS, et pour `qm|falscher-akteur` le refus viendrait de l'ONGLET ABSENT (`qm` est dans NUR_SUIVI_ROLLEN, LohnBereich.jsx:2305-2314 ne monte pas le bouton Konditionen), pas de la porte. Faux vert : je ne pose pas. Tranche d'abord la question posée à la coordination" },
};
const out = P.map((p) => {
  if (MESUREES[p.tor]) return { ...p, levee: false, ...MESUREES[p.tor] };
  const fs_ = F[p.tor] || [];
  const refs = p.refs || [];
  const servis = fs_.filter((g) => refs.every((r) => porte(g.eingabe, r)));
  const nonServis = fs_.filter((g) => !refs.every((r) => porte(g.eingabe, r)));
  const refusNonServis = nonServis.filter((g) => /refus/i.test(String(g.attendu || "")));
  if (p.levee && !NAVIGUE.test(p.recette) && fs_.length) return { ...p, classe: "B", levee: false, motif: `les pas de la recette sont exacts, mais elle ne porte AUCUN pas de navigation : elle part du milieu d'un écran. Établis le chemin d'ouverture avant d'écrire — si l'eingabe ne porte pas de quoi le fabriquer, c'est un motif, pas un gabarit` };
  if (p.levee && PARTIELLE.test(p.recette)) return { ...p, classe: "C", levee: false, motif: `la recette du registre commence APRÈS une étape qu'elle ne décrit pas (« ${(p.recette.match(/[^;.]*(?:une fois|d'abord|apr[èe]s avoir|suppose)[^;.]*/i) || [""])[0].trim().slice(0, 90)} ») : le chemin d'ouverture manque, et l'eingabe ne porte pas de quoi le fabriquer` };
  if (p.levee) {
    if (!fs_.length) return { ...p, classe: "C", motif: "plus aucun geste en faute à son nom ce jour : rien à écrire (à vérifier au prochain relevé du registre)" };
    if (servis.length === fs_.length) return { ...p, classe: "A", couverture: `${servis.length}/${fs_.length}` };
    if (!servis.length) return { ...p, classe: "C", levee: false, motif: `la recette du registre interpole ${refs.map((r) => "eingabe." + r).join(", ")}, qu'AUCUN de ses ${fs_.length} gestes en faute ne porte : recette à refaire` };
    return { ...p, classe: "B", couverture: `${servis.length}/${fs_.length}`, motif: `couverture PARTIELLE : ${servis.length} geste(s) en faute sur ${fs_.length} portent ${refs.map((r) => "eingabe." + r).join(", ")}${refusNonServis.length ? ` — et ${refusNonServis.length} des non servis ATTENDENT UN REFUS : faux vert probable, tranche avant de poser (règle 3)` : " — aucun non servi n'attend de refus : le trou serait bruyant, pas faux"}` };
  }
  const L = (p.cause.match(/\b(i{1,3}|iv|v|vi)\b/g) || []);
  if (L.some((l) => DUR.has(l)) || !p.recette || !fs_.length) return { ...p, classe: "C" };
  const visibles = fs_.length ? [...new Set(Object.keys(fs_[0].eingabe))].filter((k) => VISIBLE.test(k) && fs_.every((g) => porte(g.eingabe, k))) : [];
  if (!visibles.length) return { ...p, classe: "C" };
  return { ...p, classe: "B", visibles, motif: `l'eingabe de ses ${fs_.length} gestes en faute porte ${visibles.slice(0, 4).map((k) => "`" + k + "`").join(", ")} avec des valeurs réelles : ouvre le fichier cité au registre, vise par cette valeur si l'écran la rend, sinon rends le motif` };
});
writeFileSync(`${S}/classes.json`, JSON.stringify(out, null, 1));
const c = {}; for (const o of out) c[o.classe] = (c[o.classe] || 0) + 1;
console.log(JSON.stringify(c), "total", out.length);
const g_ = {}; for (const o of out) { g_[o.groupe] = g_[o.groupe] || { A: 0, B: 0, C: 0 }; g_[o.groupe][o.classe]++; }
for (const g of ["V", "IV", "II", "III", "I", "VI"]) console.log(`  ${g} : A ${g_[g].A} · B ${g_[g].B} · C ${g_[g].C}`);
