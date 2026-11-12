// ============================================================
//  VT2609 · LE JOUEUR DE JOURNÉE (11.09.2026, temps compressé).
//
//  Lit le Drehbuch (docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json), classe
//  chaque geste d'un jour et d'un profil dans une FAMILLE, et joue chaque
//  famille par sa recette (scripts/v10/schirm/proben/rz-<famille>.schirm.mjs)
//  sous le profil Chrome du compte qui pose le geste, avec l'horloge de test
//  au jour du geste. Un geste sans recette (« frei ») est laissé à l'agent
//  de la voie, qui le joue à la main et l'inscrit au registre.
//
//    node scripts/v10/kampagne/spielen.mjs --tag 2026-09-24 --profil einsatzleiter [--familie schicht] [--nur 0,1,2] [--trocken]
//    node scripts/v10/kampagne/spielen.mjs --tag 2026-09-24 --liste            (classement seul, rien n'est joué)
//
//  Registre : docs/AUTOPILOT/VT2609/BEWEIS-<tag>.jsonl, une ligne par pas.
// ============================================================
import { readFileSync, appendFileSync, mkdirSync, existsSync, statSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { homedir } from "node:os";
// 11.09.2026 — MISSION CAMÉRA : `rz-mat-ausgabe-qr` a besoin d'une vidéo
// factice AVANT que schirm.mjs ouvre Chrome (celui-ci ne rouvre pas le
// navigateur en cours de recette, REZEPTE.md §2.5). Le générateur et l'URL
// du QR viennent de LEUR autorité — jamais recopiés ici (qr-video.mjs,
// src/lib/qr.js : la même fonction que l'app utilise pour ses vrais QR).
import { schreibeY4M } from "./qr-video.mjs";
import { matDeepLink } from "../../../src/lib/qr.js";
import { REPO_WURZEL } from "../repo-wurzel.mjs";
// 08.10.2026 (LAUF 3) — LE SOUS-FAIT D'UN RECOURS ET LE CONTEXTE DE SON JOUR.
// Le module n'importe aucun navigateur, pour que `--trocken` le traverse.
import { recoursParams } from "../schirm/proben/_vt2609-l3-recours.mjs";
// 08.10.2026 (LAUF 3, audit lot 2) : l'horloge du jour se pose à 06:00 heure
// de Berlin, avec le décalage de la DATE ; « +02:00 » d'office la mettait à
// 05:00 en hiver.
import { berlin } from "../schirm/proben/_berlin-zeit.mjs";

// 24.09.2026 : la racine se TROUVE (scripts/v10/repo-wurzel.mjs) — elle ne
// s'écrit plus en dur, sinon l'outil ne tourne que sur un seul poste.
const REPO = REPO_WURZEL;
export const DREHBUCH = JSON.parse(readFileSync(REPO + "/docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json", "utf8"));
const REGISTRE = REPO + "/docs/AUTOPILOT/VT2609";
const URL = process.env.JOSAN_V10_URL || "https://josan-app-staging.josan-cockpit.workers.dev";
const PROFILE = join(homedir(), "JosanV10");
const MATERIAL_ARTIKEL = JSON.parse(readFileSync(REPO + "/src/__tests__/vt2609/welt/datensatz.json", "utf8")).material?.artikel || [];

const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const drapeau = (n) => process.argv.includes(n);
const TAG = arg("--tag", "");
const PROFIL = arg("--profil", "");
const FAMILIE = arg("--familie", "");
// LAUF 3 · rattrapage 08.10.2026 (§8 points 2 et 4) — LE MOMENT DE LA
// JOURNÉE. `--kette`/`--maillon` sélectionnent un geste par sa clef du
// Drehbuch v3 (jamais par une famille devinée, voir VAGUE_DOCUMENTAIRE dans
// tag.mjs) ; `--moment` restreint aux PAS du matin, du soir ou du constat
// (matin, soir, konstat — voir MOMENT_PAR_FAMILIE et MOMENT_PAR_REZEPT plus
// bas). Sans `--moment`, tous les pas se jouent, comme avant.
const KETTE = arg("--kette", "");
const MAILLON = arg("--maillon", "");
const MOMENT = arg("--moment", "");
const NUR = (arg("--nur", "") || "").split(",").map((x) => x.trim()).filter(Boolean).map(Number);
const TROCKEN = drapeau("--trocken");
const LISTE = drapeau("--liste");
// 11.09.2026 — `--rouges` : ne rejouer QUE les pas dont le dernier verdict
// n'est pas PASS (FAIL, BLOCKED, sans verdict, jamais joué). Rejouer un jour
// entier coûte le temps de ce qui marchait déjà, et remet la main sur des
// écritures réussies. Les gestes « frei » ne sont jamais rejoués : ils
// n'appartiennent pas au joueur.
const ROUGES = drapeau("--rouges");

const zahl = (t) => Number(String(t).replace(/[ .]/g, "").replace(",", "."));

/** LE CLASSEMENT : profil + motif du texte → famille et pas (profil joueur, recette, paramètres).
 *  Le profil joueur `mNN` est le Mitarbeiter du geste (profil Chrome profil-vt2609-mNN). */
export const FAMILIEN = [
  { profil: "einsatzleiter", re: /^Schicht (M\d\d) · (VT2609-B\d\d) [^·]+ · ([^·]+) · (\d\d:\d\d)-(\d\d:\d\d)/, familie: "schicht",
    pas: (g, m) => {
      const p = { maId: m[1].toLowerCase(), baustelle: m[2].slice(7), code: m[3].trim(), von: m[4], bis: m[5],
        sonntag: /SONNTAG/.test(g.text), samstag: /Samstag/.test(g.text), buero: /Büro am Vormittag/.test(g.text), nacht: /Nacht|NACHT/.test(g.text) };
      const pas = [{ profil: "einsatzleiter", rezept: "rz-el-schicht", params: p }];
      // 11.09.2026 — LES VINGT-DEUX AUSGLEICH N'AVAIENT PERSONNE POUR LES
      //  CONFIRMER. Le Drehbuch écrit une journée de Mitarbeiter (« MNN
      //  confirme sa Schicht … ») pour les 140 Schichten nommées, mais pas pour
      //  les 22 Ausgleich, qui n'existent que comme ligne de plan. Or la Konfig
      //  du Lohn de ce monde compte SEULEMENT le confirmé (`nurBestaetigt`) :
      //  ces 22 journées étaient posées, lues au Kasten, et invisibles à la
      //  paie. Mesuré sur M01 : 646 + 298 minutes manquantes, soit 774,08 € sur
      //  les 3 937,28 € que l'oracle attend pour son mois d'octobre. Un
      //  Ausgleich se confirme comme toute autre Schicht : on lui rend sa
      //  journée de Mitarbeiter et son constat.
      if (/Ausgleich/.test(g.text)) {
        const q = { maId: p.maId, baustelle: p.baustelle, von: p.von, bis: p.bis };
        pas.push({ profil: p.maId, rezept: "rz-ma-schicht", params: q });
        pas.push({ profil: "einsatzleiter", rezept: "rz-el-durchfuehrung", params: q });
      }
      return pas;
    } },
  // À l'écran, l'Anfrage est le stepper du MITARBEITER (KraftstoffAnfrage.jsx, 5 étapes) :
  // le Drehbuch la range sous l'Einsatzleitung, le joueur est le Mitarbeiter.
  { profil: "einsatzleiter", re: /^Kraftstoff-Anfrage nr (\d+) pour (M\d\d), (VT2609-B\d\d)[^,]*, ([\d ]+) €/, familie: "ks-anfrage",
    pas: (g, m) => [{ profil: m[2].toLowerCase(), rezept: "rz-ma-kraftstoff-anfrage", params: { nr: Number(m[1]), maId: m[2].toLowerCase(), baustelle: m[3].slice(7), betrag: zahl(m[4]), fall: g.text.split("·").slice(-1)[0].trim() } }] },
  // Les quatre Anfragen REFUSÉES (nr 28 à 31) : posées par le Mitarbeiter avec leur défaut (adresse invalide,
  // TÜV expiré, Schicht non confirmée, offline sans km) ; le refus est le geste ks-ablehnen du Kraftstoff.
  { profil: "einsatzleiter", re: /^Kraftstoff-Anfrage nr (\d+) pour (M\d\d), (VT2609-B\d\d) [^·]+ · (.+→ refus)$/, familie: "ks-anfrage",
    pas: (g, m) => [{ profil: m[2].toLowerCase(), rezept: "rz-ma-kraftstoff-anfrage", params: { nr: Number(m[1]), maId: m[2].toLowerCase(), baustelle: m[3].slice(7), betrag: null, fall: m[4].trim() } }] },
  { profil: "statistiker", re: /^Affecte la position « (.+?) » \(([\d ]+) €\) à (VT2609-B\d\d) [^,]+, manuell/, familie: "stat-zuordnung",
    pas: (g, m) => [{ profil: "statistiker", rezept: "rz-stat-zuordnung", params: { bezeichnung: m[1], betrag: zahl(m[2]), baustelle: m[3].slice(7) } }] },
  { profil: "mitarbeiter", re: /^(M\d\d) confirme sa Schicht \((B\d\d) (\d\d:\d\d)-(\d\d:\d\d)\)/, familie: "ma-tag",
    pas: (g, m) => [
      { profil: m[1].toLowerCase(), rezept: "rz-ma-schicht", params: { maId: m[1].toLowerCase(), baustelle: m[2], von: m[3], bis: m[4] } },
      { profil: "einsatzleiter", rezept: "rz-el-durchfuehrung", params: { maId: m[1].toLowerCase(), baustelle: m[2], von: m[3], bis: m[4] } },
    ] },
  { profil: "mitarbeiter", re: /^(M\d\d) dépose le Tankbeleg de l'Anfrage nr (\d+) : ([\d ]+) €/, familie: "ma-tankbeleg",
    pas: (g, m) => [{ profil: m[1].toLowerCase(), rezept: "rz-ma-tankbeleg", params: { maId: m[1].toLowerCase(), nr: Number(m[2]), betrag: zahl(m[3]) } }] },
  // ============================================================
  //  13.09.2026 — LES NEUF GESTES COMPOSITES DU MITARBEITER.
  //
  //  CE QU'ILS SONT. Ces lignes du Drehbuch ne nomment pas un clic mais une
  //  SECTION : « Krankmeldung sans AU (M02) ; ganze Woche bestaetigen ; PSA ;
  //  premiers Antraege : Urlaub, Fortbildung, Gespraech » en est une seule. Le
  //  repartiteur rz-frei.schirm.mjs a ete ecrit pour cela des le 11.09 : il
  //  porte vingt-deux sous-faits, chacun avec sa preuve et son verdict. Il ne
  //  lui manquait que la DECOMPOSITION — personne ne lui disait quels
  //  sous-faits jouer pour quelle ligne. Elle est ici.
  //
  //  CHAQUE SOUS-FAIT PORTE SON `teil`, donc son propre identifiant
  //  `<geste>#<teil>` : sans lui, cinq sous-faits du meme homme sous la meme
  //  recette rendaient cinq lignes de meme clef et la derniere effacait les
  //  quatre autres.
  //
  //  L'HOMME, QUAND LE CAHIER NE LE NOMME PAS. « premiers Antraege », « PSA
  //  vollstaendig », « ganze Woche bestaetigen » ne designent personne : le
  //  cahier decrit ce que font les quinze. On les joue sous m01, le premier des
  //  quinze, et cette convention est ECRITE ICI plutot que devinee a la lecture
  //  du code. Quand le cahier nomme un homme (M02, M05, M06, M09, M11, M12,
  //  M14), c'est LUI qui joue, jamais un autre.
  //
  //  LE CHANTIER ET L'HEURE NE SONT PAS DITS, ET C'EST VOULU. Le monde range
  //  son calendrier en SERIES, pas jour par jour : les redire ici obligerait a
  //  refaire la derivation du generateur. On ne passe donc que le JOUR, et
  //  l'ecran de l'homme designe sa carte — il n'en a qu'une, et c'est sa
  //  journee. Le jour ou il en porte deux, `planCarteLesen` le dit et le
  //  sous-fait rend BLOCKED en nommant les cartes vues, au lieu de tirer au
  //  sort (13.09, meme famille que le clic qui tombait sur l'emballage).
  //
  //  CE QU'ON NE REJOUE PAS. Les faits que d'autres familles couvrent deja ne
  //  sont pas redits ici, sous peine de les ecrire deux fois : le check-in et
  //  la confirmation de Schicht sont « ma-tag » (rz-ma-schicht), le Vorschuss
  //  est « ma-vorschuss », le chat de groupe et prive est « chat-team »
  //  (rz-ma-chat-team), la Krankmeldung AVEC AU est « ma-antrag ». Ne restent
  //  ici que les faits qu'aucune famille ne portait.
  // ============================================================
  { profil: "mitarbeiter", re: /^Check-in unterwegs \/ vor Ort \/ Feierabend/, familie: "ma-frei-tag1",
    pas: (g) => [
      // Le cahier nomme M02 pour la premiere Krankmeldung SANS AU : c'est lui.
      { profil: "m02", rezept: "rz-frei", teil: "krank-sans-au-m02", params: { aktion: "krankmeldung_sans_au", datumIso: g.tag } },
      { profil: "m01", rezept: "rz-frei", teil: "woche-bestaetigen", params: { aktion: "woche_bestaetigen" } },
      { profil: "m01", rezept: "rz-frei", teil: "psa", params: { aktion: "psa_vollstaendig", tag: g.tag } },
      { profil: "m01", rezept: "rz-frei", teil: "psa-persistance", params: { aktion: "psa_persistance", tag: g.tag } },
      // 13.09.2026 — CES DEUX-LA PARTAIENT SANS DATE, ET L'ECRAN CHERCHAIT
      // « undefined ». Le releve des parametres avait ete fait sur le corps des
      // actions ; or `antrag_urlaub` et `antrag_fortbildung` delèguent a
      // `antragUrlaubArt`, qui lit `p.datumIso` — le releve ne l'a pas vu parce
      // qu'il ne regardait pas la fonction appelee. Mesure : deux FAIL,
      // « l'ecran Antraege ne relit pas la demande (Urlaub, undefined) ».
      // Lecon : relever les parametres d'une action, c'est aussi relever ceux
      // de ce qu'elle appelle.
      { profil: "m01", rezept: "rz-frei", teil: "antrag-urlaub", params: { aktion: "antrag_urlaub", datumIso: g.tag } },
      { profil: "m01", rezept: "rz-frei", teil: "antrag-fortbildung", params: { aktion: "antrag_fortbildung", datumIso: g.tag } },
      { profil: "m01", rezept: "rz-frei", teil: "antrag-gespraech", params: { aktion: "antrag_gespraech" } },
    ] },
  { profil: "mitarbeiter", re: /^Deuxième Krankmeldung sans AU \(M06\)/, familie: "ma-frei-tag2",
    pas: (g) => [
      { profil: "m06", rezept: "rz-frei", teil: "krank-sans-au-m06", params: { aktion: "krankmeldung_sans_au", datumIso: g.tag } },
      { profil: "m01", rezept: "rz-frei", teil: "antrag-sonstige", params: { aktion: "antrag_sonstige" } },
      // « Tausch demande (premier anneau ouvert) » : le collegue n'est pas
      // nomme, le select prend alors sa premiere option reelle.
      { profil: "m01", rezept: "rz-frei", teil: "tausch-anfrage", params: { aktion: "tausch_anfrage" } },
    ] },
  { profil: "mitarbeiter", re: /^Troisième Krankmeldung sans AU \(M11\)/, familie: "ma-frei-tag3",
    pas: (g) => [
      { profil: "m11", rezept: "rz-frei", teil: "krank-sans-au-m11", params: { aktion: "krankmeldung_sans_au", datumIso: g.tag } },
    ] },
  { profil: "mitarbeiter", re: /^Premier anneau de Tausch accepté/, familie: "ma-frei-tausch-ring",
    pas: () => [
      { profil: "m01", rezept: "rz-frei", teil: "tausch-akzeptieren", params: { aktion: "tausch_akzeptieren" } },
    ] },
  { profil: "mitarbeiter", re: /^Krank \+ Arbeit \(M02, Klärung AH\)/, familie: "ma-frei-perturbe",
    pas: (g) => [
      { profil: "m02", rezept: "rz-frei", teil: "krank-arbeit", params: { aktion: "krank_arbeit_beobachtung", tag: g.tag } },
      { profil: "m03", rezept: "rz-frei", teil: "up-schicht", params: { aktion: "up_schicht_beobachtung", tag: g.tag } },
      { profil: "m09", rezept: "rz-frei", teil: "tausch-m09", params: { aktion: "tausch_anfrage" } },
      { profil: "m01", rezept: "rz-frei", teil: "unterkunft-problem", params: { aktion: "unterkunft_problem" } },
      { profil: "m01", rezept: "rz-frei", teil: "baustelle-problem", params: { aktion: "baustelle_problem", tag: g.tag } },
      // « Notfall 112 teste, Standort senden, GPS indisponible » : les trois
      // tiennent dans un seul sous-fait, qui les mesure sans appeler personne.
      { profil: "m01", rezept: "rz-frei", teil: "notfall", params: { aktion: "notfall_complet" } },
    ] },
  { profil: "mitarbeiter", re: /^Startpunkt change/, familie: "ma-frei-offline",
    pas: (g) => [
      { profil: "m01", rezept: "rz-frei", teil: "startpunkt", params: { aktion: "startpunkt_change", valeur: "Bahnhofstrasse 1, 68159 Mannheim" } },
      { profil: "m12", rezept: "rz-frei", teil: "krank-offline-logout", params: { aktion: "krank_offline_logout", datumIso: g.tag } },
      { profil: "m01", rezept: "rz-frei", teil: "f5", params: { aktion: "f5_reload" } },
      { profil: "m01", rezept: "rz-frei", teil: "double-clic", params: { aktion: "double_clic" } },
    ] },
  { profil: "mitarbeiter", re: /^05:30, M05 \(Fahrer/, familie: "ma-frei-bd-t5",
    pas: (g) => [
      // L'evenement T5 du bloc BD : c'est M05 qui envoie, et lui seul.
      { profil: "m05", rezept: "rz-frei", teil: "krank-m05-t5", params: { aktion: "krankmeldung_sans_au", datumIso: g.tag } },
    ] },
  { profil: "mitarbeiter", re: /^Sakra change \(Stammdaten\)/, familie: "ma-frei-nachweise",
    pas: () => [
      { profil: "m01", rezept: "rz-frei", teil: "nachweise", params: { aktion: "nachweise_observation" } },
    ] },
  { profil: "mitarbeiter", re: /^M14 : Kraftstoff-Anfrage nr 32 en BROUILLON/, familie: "ma-frei-entwurf",
    pas: () => [
      { profil: "m14", rezept: "rz-frei", teil: "kraftstoff-brouillon", params: { aktion: "kraftstoff_brouillon", maId: "m14", zielAdresse: "Total, Mannheimer Strasse 12, 67657 Kaiserslautern" } },
    ] },
  // ============================================================
  //  13.09.2026 — QUATORZE FOIS LE MEME GESTE, ET SA RECETTE ATTENDAIT DEPUIS
  //  LE 12.09 QU'ON LUI ENVOIE QUELQU'UN.
  //
  //  « MNN : Sicherheitsunterweisung (UP) du JJ.MM. » revient quatorze fois
  //  dans le Drehbuch, pour quatorze hommes et cinq jours. `rz-ma-unterweisung`
  //  a ete ecrite pour cette ligne exacte, et son en-tete porte deja la
  //  conclusion, verifiee par quatre lectures du code avant d'ecrire : AUCUNE
  //  porte cote Mitarbeiter ne joue ce geste — ni pour le deposer, ni pour le
  //  voir. Elle rend donc un refus MOTIVE, ce qui est un resultat et non un
  //  echec, la ou « frei » ne disait rien du tout.
  //
  //  Quatorze lignes muettes deviennent quatorze verdicts nommes, tous
  //  identiques, tous explicables par la meme phrase. C'est exactement ce que
  //  la campagne doit rendre lisible.
  // ============================================================
  { profil: "mitarbeiter", re: /^(M\d\d) : Sicherheitsunterweisung \(UP\) du (\d\d\.\d\d\.)/, familie: "ma-unterweisung",
    pas: (g, m) => [{ profil: m[1].toLowerCase(), rezept: "rz-ma-unterweisung", params: { maId: m[1].toLowerCase(), datum: m[2] } }] },
  { profil: "mitarbeiter", re: /^(M\d\d) : Krankmeldung \(AU\) du (\d\d\.\d\d\.)/, familie: "ma-antrag",
    pas: (g, m) => [{ profil: m[1].toLowerCase(), rezept: "rz-ma-antrag", params: { maId: m[1].toLowerCase(), art: "krank", datum: m[2] } }] },
  { profil: "mitarbeiter", re: /^(M\d\d) : Urlaubsantrag du (\d\d\.\d\d\.)/, familie: "ma-antrag",
    pas: (g, m) => [{ profil: m[1].toLowerCase(), rezept: "rz-ma-antrag", params: { maId: m[1].toLowerCase(), art: "urlaub", datum: m[2] } }] },
  // 11.09.2026 — L'UP N'A PAS DE PORTE CÔTÉ MITARBEITER. Son écran Anträge
  // n'ouvre que Kraftstoff, Leistungsnachweise, Urlaub, Krankmeldung, Gespräch,
  // Sonstiger Antrag, Tausch, Vorschuss, Check-in : aucune ne dépose une
  // Sicherheitsunterweisung, vérifié au code et à l'écran. Le MÊME fait est déjà
  // joué par la Verwaltung, famille vw-schulung. Le classer ici fabriquait
  // quinze blocages pour un geste qui n'existe pas ; il reste libre.
  { profil: "mitarbeiter", re: /^(M\d\d) demande un Vorschuss de ([\d ]+) €/, familie: "ma-vorschuss",
    pas: (g, m) => [{ profil: m[1].toLowerCase(), rezept: "rz-ma-vorschuss", params: { maId: m[1].toLowerCase(), betrag: zahl(m[2]) } }] },
  { profil: "mitarbeiter", re: /^(M\d\d) rend (\d+) × (VT2609 [^(]+?) \((B\d\d)\)(.*)$/, familie: "ma-rueckgabe",
    pas: (g, m) => [
      { profil: m[1].toLowerCase(), rezept: "rz-ma-rueckgabe", params: { maId: m[1].toLowerCase(), menge: Number(m[2]), artikel: m[3].trim(), baustelle: m[4], defekt: /DEFEKT/.test(m[5]) } },
      { profil: "material", rezept: "rz-mat-rueckgabe-annehmen", params: { maId: m[1].toLowerCase(), menge: Number(m[2]), artikel: m[3].trim(), baustelle: m[4], defekt: /DEFEKT/.test(m[5]) } },
    ] },
  { profil: "gf", re: /^Krankmeldung \(AU\) de (M\d\d) : décision genehmigt/, familie: "gf-antrag",
    pas: (g, m) => [{ profil: "chefin", rezept: "rz-gf-antrag", params: { maId: m[1].toLowerCase(), art: "krank" } }] },
  { profil: "gf", re: /^Urlaubsantrag de (M\d\d) : décision genehmigt/, familie: "gf-antrag",
    pas: (g, m) => [{ profil: "chefin", rezept: "rz-gf-antrag", params: { maId: m[1].toLowerCase(), art: "urlaub" } }] },
  { profil: "gf", re: /^Vorschuss de (M\d\d) \(([\d ]+) €\) genehmigt/, familie: "gf-vorschuss",
    pas: (g, m) => [{ profil: "chefin", rezept: "rz-gf-vorschuss", params: { maId: m[1].toLowerCase(), betrag: zahl(m[2]) } }] },
  { profil: "lohn", re: /^Bürotag (M\d\d) (\d\d:\d\d)-(\d\d:\d\d)/, familie: "lohn-buero",
    pas: (g, m) => [{ profil: "lohn", rezept: "rz-lohn-buero", params: { maId: m[1].toLowerCase(), von: m[2], bis: m[3] } }] },
  { profil: "lohn", re: /^Vorschuss de (M\d\d) \(([\d ]+) €\) retenu sur (\d{4}-\d\d)/, familie: "lohn-vorschuss",
    pas: (g, m) => [
      // 11.09.2026 — LA RETENUE SE POSE, PUIS SE LIT. La campagne allait
      // jusquà la décision de la direction et sarrêtait là : personne ne
      // cliquait « am 15. abgezogen », donc loracle lisait « Abzüge : – » et
      // le mois de septembre refusait de se clore.
      { profil: "lohn", rezept: "rz-lohn-vorschuss-abziehen", params: { maId: m[1].toLowerCase(), betrag: zahl(m[2]), monat: m[3] } },
      { profil: "lohn", rezept: "rz-lohn-vorschuss", params: { maId: m[1].toLowerCase(), betrag: zahl(m[2]), monat: m[3] } },
    ] },
  // ------------------------------------------------------------------
  //  12.09.2026 — TROIS GESTES QUI N'AVAIENT AUCUNE RECETTE.
  //  Ordre de le propriétaire : « sme les recette ». Les trois recettes sont ecrites ;
  //  deux d'entre elles rendront BLOCKED tant qu'un fait AMONT manque dans le
  //  monde, et c'est voulu : un BLOCKED qui nomme son manque vaut infiniment
  //  mieux qu'un FREI que personne ne regarde. Le detail de chaque manque est
  //  dans l'en-tete de sa recette et dans proben/TROIS-RECETTES.REGLE.md.
  // ------------------------------------------------------------------
  { profil: "teamleiter", re: /^Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung aufheben$/, familie: "tl-aufgabe-blockiert",
    pas: () => [{ profil: "teamleiter", rezept: "rz-tl-aufgabe-blockiert", params: {} }] },
  // La panne ne peut porter son `panneStatus` que par `panneMelden`, qui vit
  // dans le panneau du MITARBEITER (App.jsx:13721) — hors d'atteinte du profil
  // fuhrpark, et aucun geste mitarbeiter des 14 jours ne l'appelle.
  { profil: "fuhrpark", re: /^Panne (B\d\d) \(([^)]+)\) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung$/, familie: "fp-panne",
    pas: (g, m) => [{ profil: "fuhrpark", rezept: "rz-fp-panne", params: { baustelle: m[1], fahrzeug: m[2].trim(), betrag: 2200 } }] },
  // Le radar M06 et la cloche automatique passent seuls ; « AU J+3 relancée
  // (M02) » attend une Krankmeldung de M02 vieille de trois jours au 29.09,
  // que personne n'a encore posée.
  { profil: "verwaltung", re: /^Dokument (M\d\d) à J-7 → nicht planbar → Dokument anfordern ; AU J\+3 relancée \((M\d\d)\)$/, familie: "vw-dokument-anfordern",
    pas: (g, m) => [{ profil: "verwaltung", rezept: "rz-vw-dokument-anfordern", params: { maId: m[1], auMaId: m[2] } }] },
  { profil: "verwaltung", re: /^Schulung de (M\d\d) enregistrée \(([\d,]+) h\)/, familie: "vw-schulung",
    pas: (g, m) => [{ profil: "verwaltung", rezept: "rz-vw-schulung", params: { maId: m[1].toLowerCase(), stunden: Number(m[2].replace(",", ".")) } }] },
  { profil: "material", re: /^Ausgabe par QR : (\d+) × (VT2609 .+?) → (VT2609-B\d\d) [^,]+, destinataire (M\d\d)/, familie: "mat-ausgabe",
    // 11.09.2026 — ordre de le propriétaire (« le scan par caméra, arrange-toi à y mettre ») : la
    // sortie de matériel se joue par la CAMÉRA (rz-mat-ausgabe-qr : caméra factice de
    // Chrome nourrie d'un vrai QR, BarcodeDetector polyfillé par jsqr, l'app scanne
    // elle-même). La recette manuelle rz-mat-ausgabe reste le repli explicite (`--rezept`).
    pas: (g, m) => [{ profil: "material", rezept: "rz-mat-ausgabe-qr", params: { fall: "ausgabe", menge: Number(m[1]), artikel: m[2].trim(), baustelle: m[3].slice(7), maId: m[4].toLowerCase() } }] },
  { profil: "material", re: /^Verlust : (\d+) × (VT2609 .+?) sur (VT2609-B\d\d)[^,]*, porteur (M\d\d)/, familie: "mat-verlust",
    pas: (g, m) => [{ profil: "material", rezept: "rz-mat-verlust", params: { menge: Number(m[1]), artikel: m[2].trim(), baustelle: m[3].slice(7), maId: m[4].toLowerCase() } }] },
  { profil: "kraftstoff", re: /^Anfrage nr (\d+) libérée : ([\d ]+) €/, familie: "ks-freigabe",
    pas: (g, m) => [{ profil: "kraftstoff", rezept: "rz-ks-freigabe", params: { nr: Number(m[1]), betrag: zahl(m[2]) } }] },
  { profil: "kraftstoff", re: /^Beleg nr (\d+) contrôlé : ([\d ]+) €(?: \(différence ([\d ]+) €\))?/, familie: "ks-beleg",
    pas: (g, m) => [{ profil: "kraftstoff", rezept: "rz-ks-beleg-pruefen", params: { nr: Number(m[1]), betrag: zahl(m[2]), differenz: m[3] ? zahl(m[3]) : 0 } }] },
  { profil: "kraftstoff", re: /^Lohnabzug proposé pour (M\d\d) : ([\d ]+) €/, familie: "ks-lohnabzug",
    pas: (g, m) => [
      { profil: "kraftstoff", rezept: "rz-ks-lohnabzug", params: { maId: m[1].toLowerCase(), betrag: zahl(m[2]) } },
      { profil: "lohn", rezept: "rz-lohn-lohnabzug-bestaetigen", params: { maId: m[1].toLowerCase(), betrag: zahl(m[2]) } },
    ] },
  { profil: "kraftstoff", re: /^Rückzahlung demandée à (M\d\d) : ([\d ]+) €/, familie: "ks-rueckzahlung",
    pas: (g, m) => [{ profil: "kraftstoff", rezept: "rz-ks-rueckzahlung", params: { maId: m[1].toLowerCase(), betrag: zahl(m[2]) } }] },
  { profil: "kraftstoff", re: /^Anfrage nr (\d+) REFUSÉE : (.+)$/, familie: "ks-ablehnen",
    pas: (g, m) => [{ profil: "kraftstoff", rezept: "rz-ks-ablehnen", params: { nr: Number(m[1]), grund: m[2].trim() } }] },
  { profil: "fuhrpark", re: /^Kfz-Kosten (\S+) · (\S+ \S+) · (.+?) · ([\d ]+) €/, familie: "fp-kfzkosten",
    pas: (g, m) => [{ profil: "fuhrpark", rezept: "rz-fp-kfzkosten", params: { kategorie: m[1], kennzeichen: m[2], bezeichnung: m[3].trim(), betrag: zahl(m[4]) } }] },
  { profil: "fuhrpark", re: /^Ereignis (\S+) · (\S+ \S+) ([^·]+) · (.+?) · ([\d ]+) €/, familie: "fp-ereignis",
    pas: (g, m) => [{ profil: "fuhrpark", rezept: "rz-fp-ereignis", params: { art: m[1], kennzeichen: m[2], fahrzeug: m[3].trim(), text: m[4].trim(), betrag: zahl(m[5]) } }] },
  { profil: "lnb", re: /^Rechnung (RE-\S+) \(([\d ]+) €\) rattachée à (VT2609-B\d\d)/, familie: "lnb-rechnung",
    pas: (g, m) => [{ profil: "lnb", rezept: "rz-lnb-rechnung", params: { nummer: m[1], betrag: zahl(m[2]), baustelle: m[3].slice(7), nachtrag: /Nachtrag/.test(g.text) } }] },
  // ------------------------------------------------------------
  //  LE COVOITURAGE (11.09.2026) — 44 équipages, dérivés du sol par
  //  `drehbuch.mjs` : « Fahrgemeinschaft <Baustelle> · <heure> · Fahrer <MNN>
  //  (<Kennzeichen>) · Mitfahrer <MNN[, MNN]> · Treffpunkt <lieu>[ · Problem :
  //  <MNN> meldet] ».
  //
  //  DEUX FAMILLES D'ÉCRAN POUR UN SEUL FAIT, donc plusieurs pas :
  //   ① le profil `fahrgemeinschaft` analyse, confirme, pose le Treffpunkt et
  //      relit après rechargement (rz-fg-team) ;
  //   ② CHAQUE homme de l'équipage ouvre SON application et répond : il vient
  //      (✓), ou — pour celui que le Drehbuch nomme — il se décommande avec
  //      son motif (✗), ce qui met la Fahrgemeinschaft en « Problem » sans
  //      toucher à sa Schicht (rz-ma-fahrgemeinschaft).
  //  Le joueur range les pas par PHASE : le premier lancement pose tous les
  //  équipages du jour d'un coup sous le profil fahrgemeinschaft, les suivants
  //  ouvrent l'app de chaque homme. Le conducteur répond avant ses passagers :
  //  c'est lui qui attend au Treffpunkt.
  // ------------------------------------------------------------
  // Le geste en prose du 25.09 : deux faits mesurables (le Startpunkt qui
  // part du logement, et les adresses privées qui ne survivent pas à la
  // confirmation), et rien à poser — il LIT ce que la famille fg-team écrit.
  { profil: "fahrgemeinschaft", re: /^Premières Fahrten : Startpunkt = Unterkunft quand un lit est actif/, familie: "fg-startpunkt",
    pas: () => [{ profil: "fahrgemeinschaft", rezept: "rz-fg-startpunkt", params: {} }] },
  { profil: "fahrgemeinschaft", re: /^Fahrgemeinschaft (VT2609-B\d\d) ([^·]+?) · (\d\d:\d\d) · Fahrer (M\d\d) \(([^)]+)\) · Mitfahrer ([^·]+?) · Treffpunkt ([^·]+?)(?: · Problem : (M\d\d) meldet)?$/,
    familie: "fg-team",
    pas: (g, m) => {
      const fahrer = m[4].toLowerCase();
      const mitfahrer = m[6].split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
      const melder = m[8] ? m[8].toLowerCase() : null;
      const p = { baustelle: m[1].slice(7), uhrzeit: m[3], fahrer, kennzeichen: m[5].trim(),
        mitfahrer, treffpunkt: m[7].trim(), melder };
      return [
        { profil: "fahrgemeinschaft", rezept: "rz-fg-team", params: p },
        ...[fahrer, ...mitfahrer].map((maId) => ({ profil: maId, rezept: "rz-ma-fahrgemeinschaft",
          params: { ...p, maId, rolle: maId === fahrer ? "fahrer" : "mitfahrer",
            aktion: maId === melder ? "problem" : "zusage" } })),
      ];
    } },
  // ------------------------------------------------------------
  //  LE CHAT D'ÉQUIPE (11.09.2026) — gestes ajoutés en fin de liste du profil
  //  mitarbeiter par drehbuch.mjs (CHAT_TEAM_GESTEN), un par jour ouvré où une
  //  équipe à plusieurs hommes existe. Texte : « M01 écrit au chat d'équipe
  //  (B05 06:00-18:00) avec M02 : message de groupe relu et répondu, message
  //  privé et pièce jointe relus, édition et suppression sous 30 min, édition
  //  refusée au-delà ». Trois pas, dans l'ordre où ils DOIVENT se jouer
  //  (phases du joueur) : ① l'homme écrit (rz-ma-chat-team) ; ② le collègue,
  //  sous SA PROPRE session Chrome, relit et répond, c'est la preuve d'équipe
  //  (rz-ma-chat-kollege) ; ③ l'Einsatzleitung relit le même fil de groupe
  //  depuis le Bureau (rz-el-chat-lesen, DispoChatFaeden — jamais le privé).
  { profil: "mitarbeiter", re: /^(M\d\d) écrit au chat d'équipe \((B\d\d) (\d\d:\d\d)-(\d\d:\d\d)\) avec (M\d\d) : message de groupe relu et répondu, message privé et pièce jointe relus, édition et suppression sous 30 min, édition refusée au-delà$/,
    familie: "chat-team",
    pas: (g, m) => {
      const p = { maId: m[1].toLowerCase(), baustelle: m[2], von: m[3], bis: m[4], kollegeId: m[5].toLowerCase() };
      return [
        { profil: p.maId, rezept: "rz-ma-chat-team", params: p },
        { profil: p.kollegeId, rezept: "rz-ma-chat-kollege", params: p },
        { profil: "einsatzleiter", rezept: "rz-el-chat-lesen", params: p },
      ];
    } },
  // ------------------------------------------------------------
  //  UNTERKUNFT (11.09.2026) — les deux phrases du profil « unterkunft »
  //  (Drehbuch 30.09 et 06.10), chacune un résumé de plusieurs actes
  //  distincts : chaque acte reçoit son propre pas, donc son propre
  //  rezept et son propre verdict (jamais un seul PASS pour toute la
  //  phrase). Le fragment « Problem Mitarbeiter » lit ce que le Mitarbeiter
  //  a signalé par rz-ma-uk-problem — jouée EN DIRECT sous un profil
  //  résident (m06…m15), jamais par cette famille : la phrase du 29.09 qui
  //  la porte (« … Unterkunft Problem … ») mélange sept autres faits hors
  //  du mandat Logements et reste « frei » (REZEPTE.md §7.5).
  // ------------------------------------------------------------
  { profil: "unterkunft", re: /^Konflikt de Belegung, Auszug, Auszug zurücknehmen ; Problem Mitarbeiter$/,
    familie: "uk-etat",
    pas: () => [
      { profil: "unterkunft", rezept: "rz-uk-bett-konflikt", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-auszug-heute", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-auszug-ruecknahme", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-problem-gelesen", params: { marqueur: "VT2609-UK-PROBLEM-TEST" } },
    ] },
  { profil: "unterkunft", re: /^Zahlung, Teilzahlung, Restbetrag, Zahlung löschen\/korrigieren ; Leerstand ; Monatsabschluss lock$/,
    familie: "uk-zahlung",
    pas: () => [
      { profil: "unterkunft", rezept: "rz-uk-vertrag-zahlung-voll", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-vertrag-zahlung-teil", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-vertrag-zahlung-korrektur", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-vertrag-zahlung-loeschen", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-leerstand", params: {} },
      { profil: "unterkunft", rezept: "rz-uk-monatssperre", params: {} },
    ] },
  // ============================================================
  //  13.09.2026 — LES TROIS GESTES DU STATISTIKER AVAIENT DEJA LEUR RECETTE,
  //  ET PERSONNE NE LES Y CONDUISAIT. Les trois sondes existent depuis le
  //  11.09 (rz-frei-statistiker-umlage / -defizit / -erloes), ecrites
  //  exactement pour ces trois lignes, et jouees a la main par rz-direkt.
  //  Faute de motif ici, le joueur les rangeait en « frei » et le tableau les
  //  comptait comme non couvertes. Un geste qui a sa recette et ne la trouve
  //  pas se lit comme un geste sans recette : c'est la meme forme que la dette
  //  de registre des migrations, et elle se corrige au meme endroit.
  //  Les motifs visent le DEBUT de la ligne, jamais son entier : le Drehbuch
  //  reecrit sa prose plus souvent que ses actes.
  // ============================================================
  //  08.10.2026 (LAUF 3) — ET ELLES RECEVAIENT UN SAC VIDE (`params: {}`).
  //  Les trois sondes s'aiguillaient sur un IDENTIFIANT DE GESTE ECRIT
  //  (`x.id === "2026-10-05|statistiker|1"`), une clef qui porte le jour ET le
  //  rang du geste et que la fenetre de novembre ne produit plus. Deux d'entre
  //  elles enchainaient sur `if (!g) return;` : la recette s'arretait sans
  //  ouvrir un ecran, et le geste ne recevait AUCUN verdict. La lecon du 13.09
  //  ci-dessus, sous sa deuxieme forme, et en pire : un silence ne se compte
  //  meme pas comme un trou.
  //  Elles recoivent maintenant `recoursParams` comme les treize recours — leur
  //  SOUS-FAIT, nomme par la phrase du geste (_vt2609-l3-recours.mjs), et le
  //  contexte du jour derive du sol. Le motif de l'Erlos ne porte plus le
  //  montant : une phrase qui porte un nombre n'est pas une clef.
  { profil: "statistiker", re: /^Umlage du Statistiker saisie en « aufteilen »/, familie: "stat-umlage-frei",
    pas: (g) => [{ profil: "statistiker", rezept: "rz-frei-statistiker-umlage",
      params: recoursParams("rz-frei-statistiker-umlage", g) }] },
  { profil: "statistiker", re: /^Defizit-Analyse B04/, familie: "stat-defizit-frei",
    pas: (g) => [{ profil: "statistiker", rezept: "rz-frei-statistiker-defizit",
      params: recoursParams("rz-frei-statistiker-defizit", g) }] },
  { profil: "statistiker", re: /^Erlös .* reconstruit par la chaîne/, familie: "stat-erloes-frei",
    pas: (g) => [{ profil: "statistiker", rezept: "rz-frei-statistiker-erloes",
      params: recoursParams("rz-frei-statistiker-erloes", g) }] },
  // ============================================================
  //  13.09.2026 (soir) — LE FUHRPARK N'A JAMAIS RECU SA CLEF.
  //
  //  Mesure du lauf : ses trois gestes ont rendu « geste undefined inconnu de
  //  cette recette ». `rz-fp-frei` ne se repere pas au jour comme ses voisines :
  //  elle s'aiguille sur un parametre `was` (panne, tuev-sb, ereignis-tuev,
  //  nachuntersuchung, l.517-522), et le recours par profil lui passait un sac
  //  vide.
  //
  //  LA LECON, PAYEE PAR TROIS GESTES PERDUS : un recours generique ne vaut que
  //  pour les recettes qui reconnaissent leurs jours SEULES. Des qu'une recette
  //  s'aiguille sur un parametre, il lui faut un motif par geste. Les trois du
  //  statistiker, ecrits ainsi le matin meme, ont tous atteint leur recette ;
  //  les trois du Fuhrpark, branches sur le recours, ont tous echoue. Le
  //  contraste est la demonstration.
  // ============================================================
  { profil: "fuhrpark", re: /^TÜV du Kombi Saarbrücken expiré/, familie: "fp-frei-tuev-sb",
    pas: () => [{ profil: "fuhrpark", rezept: "rz-fp-frei", params: { was: "tuev-sb" } }] },
  { profil: "fuhrpark", re: /^Ereignis tuev/, familie: "fp-frei-ereignis-tuev",
    pas: () => [{ profil: "fuhrpark", rezept: "rz-fp-frei", params: { was: "ereignis-tuev" } }] },
  { profil: "fuhrpark", re: /^TÜV-Nachuntersuchung du Kombi Kaiserslautern/, familie: "fp-frei-nachuntersuchung",
    pas: () => [{ profil: "fuhrpark", rezept: "rz-fp-frei", params: { was: "nachuntersuchung" } }] },
];

// ============================================================
//  13.09.2026 — LE RECOURS PAR PROFIL : DOUZE RECETTES EXISTAIENT, AUCUNE
//  N'ETAIT APPELEE.
//
//  CE QUI A ETE MESURE. Quatre-vingts gestes du Drehbuch etaient classes
//  « frei », donc « sans recette ». Le depot en portait pourtant douze, une par
//  profil, ecrites POUR EUX (rz-frei-<profil>, plus rz-fp-frei pour le
//  Fuhrpark), toutes capables de lire les gestes qu'on leur passe par
//  `gestenLesen()` et d'inscrire leur verdict par `gesteErgebnis`. Elles
//  etaient jouees a la main, par rz-direkt et un script de coquille, et leur
//  resultat n'atteignait le registre que si quelqu'un lancait
//  `beweis-frei.mjs` derriere. Le joueur, lui, ne les appelait jamais.
//
//  CE QUE CE RECOURS CHANGE, ET RIEN DE PLUS. Il ne devine aucun geste : il
//  dit seulement « ce profil a une recette pour ce qu'aucun motif n'a reconnu,
//  conduis-y le geste ». Le tri fin reste dans la recette, qui connait ses
//  jours et refuse en le NOMMANT ceux qu'elle ne couvre pas — un BLOCKED qui
//  dit pourquoi vaut mieux qu'un « frei » qui ne dit rien.
//
//  LE PROFIL MITARBEITER N'EST PAS ICI, ET C'EST VOULU. Ses vingt-quatre
//  gestes libres ne designent pas UN homme mais souvent les quinze : il n'y a
//  pas de profil Chrome « mitarbeiter », seulement m01 a m15. Les y conduire
//  sans choisir l'homme serait un faux vert de plus. Ils restent « frei » tant
//  que leur recette n'existe pas.
//
//  CE QUI EST RESERVE AU PUPITRE LE RESTE. Le geste du 07.10 du master porte
//  le nettoyage par le manifeste VT2609 ; `rz-frei-master` rend BLOCKED pour
//  lui sans toucher a la page (verifie avant ce cablage). le propriétaire a demande
//  que les donnees de test ne soient pas effacees : ce recours ne le permet
//  pas davantage qu'avant.
// ============================================================
export const FREI_REZEPTE = {
  master: { profil: "master", rezept: "rz-frei-master" },
  // Le Drehbuch dit « gf » ; le compte s'appelle « chefin », comme dans les
  // familles gf-antrag et gf-vorschuss ci-dessus.
  gf: { profil: "chefin", rezept: "rz-frei-gf" },
  teamleiter: { profil: "teamleiter", rezept: "rz-frei-teamleiter" },
  einsatzleiter: { profil: "einsatzleiter", rezept: "rz-frei-einsatzleiter" },
  verwaltung: { profil: "verwaltung", rezept: "rz-frei-verwaltung" },
  lnb: { profil: "lnb", rezept: "rz-frei-lnb" },
  kraftstoff: { profil: "kraftstoff", rezept: "rz-frei-kraftstoff" },
  material: { profil: "material", rezept: "rz-frei-material" },
  lohn: { profil: "lohn", rezept: "rz-frei-lohn" },
  // Le Fuhrpark a nomme la sienne autrement : rz-fp-frei, et non rz-frei-fuhrpark.
  fuhrpark: { profil: "fuhrpark", rezept: "rz-fp-frei" },
  projektmanager: { profil: "projektmanager", rezept: "rz-frei-projektmanager" },
  unterkunft: { profil: "unterkunft", rezept: "rz-frei-unterkunft" },
  fahrgemeinschaft: { profil: "fahrgemeinschaft", rezept: "rz-frei-fahrgemeinschaft" },
  // 08.10.2026 (LAUF 3) — TROIS PROFILS SUR SEIZE N'AVAIENT AUCUN RECOURS, ET
  // CELA NE SE VOYAIT PAS. Mesure de deckung-plan.mjs sur le Drehbuch v3 :
  // 86 gestes sortaient « frei » SANS AUCUN pas, donc sans recette, donc sans
  // verdict possible — 52 chez le mitarbeiter, 22 chez le statistiker, 12 chez
  // le nouveau qm. Les trois lignes manquaient simplement a cette table : le
  // statistiker a trois recettes NOMMEES (rz-frei-statistiker-defizit, -erloes,
  // -umlage) mais aucun recours general, le mitarbeiter a ses familles mais
  // aucun recours, et le qm est ne apres cette table.
  // Les ajouter ne FABRIQUE rien : le recours est le mecanisme de la maison, et
  // le plan de couverture dit maintenant precisement quelles TROIS recettes
  // manquent sur le disque, au lieu de 86 gestes anonymes. Les trois fichiers
  // restent a ecrire (concept §9 phase 0 point 5, la fenetre des recettes) ;
  // tant qu'ils manquent, la liste 3 du plan les nomme, un par un.
  statistiker: { profil: "statistiker", rezept: "rz-frei-statistiker" },
  mitarbeiter: { profil: "mitarbeiter", rezept: "rz-frei-mitarbeiter" },
  qm: { profil: "qm", rezept: "rz-frei-qm" },
};

// ============================================================
//  13.09.2026 — UN GESTE COMPOSITE PORTE PLUSIEURS FAITS, ET UN SEUL
//  IDENTIFIANT LES ECRASAIT TOUS.
//
//  Les gestes libres du Mitarbeiter ne nomment pas un clic mais une section :
//  « Krankmeldung sans AU (M02) ; ganze Woche bestaetigen ; PSA ; Antraege
//  Urlaub, Fortbildung, Gespraech ». Les jouer veut dire jouer CINQ sous-faits.
//  Or le registre se classe par `id|recette|joueur` : cinq sous-faits du meme
//  homme sous la meme recette rendaient cinq lignes de MEME clef, et la
//  derniere effacait les quatre autres. Quatre verdicts perdus en silence,
//  et un seul lu — c'est la forme exacte du rejeu qui ecrase.
//
//  Un pas peut donc porter un `teil` : le sous-fait qu'il joue. L'identifiant
//  devient `<geste>#<teil>`, comme rz-frei.schirm.mjs le demande depuis son
//  en-tete du 11.09. Sans `teil`, rien ne change : l'identifiant reste celui
//  du geste, et les centaines de pas deja en place gardent leur clef.
// ============================================================
export const pasId = (gesteId, p) => (p && p.teil ? `${gesteId}#${p.teil}` : gesteId);

// ============================================================
//  08.10.2026 (jour 1 et soir) — LE REGROUPEMENT DES PAS SORT DE LA BOUCLE
//  PRINCIPALE, PARCE QU'UNE RECETTE EN DÉPEND ET QU'IL FAUT POUVOIR LE PROUVER.
//
//  Les pas, par PHASE (tous les premiers pas, puis tous les seconds), puis
//  rassemblés par (profil joueur, recette) dans l'ordre du Drehbuch : c'est de
//  ce rassemblement que `rz-el-durchfuehrung` dépend — elle reçoit tous les
//  constats du jour en UN appel, prend la plus tardive de leurs fins d'heure et
//  n'avance l'horloge qu'une fois. Le code était écrit dans la boucle
//  principale, donc injouable au banc : un banc ne pouvait que le recopier, et
//  une copie dérive. Il vit ici, pur, et la boucle l'appelle.
//
//  LE MOMENT N'Y ENTRE PAS : la liste reçue est déjà celle de la vague
//  (`pasDuMoment` a filtré), et les phases se renumérotent naturellement sur
//  ce qui reste.
// ============================================================
export function gruppieren(gesten, tag) {
  const phases = [];
  for (const g of gesten || []) {
    (g.pas || []).forEach((p, i) => {
      (phases[i] ||= []).push({ profil: p.profil, rezept: p.rezept,
        geste: { id: pasId(g.id, p), tag: tag || g.tag, profil: g.profil, text: g.text, ref: g.ref, familie: g.familie, params: p.params } });
    });
  }
  const groupes = [];
  for (const phase of phases) for (const p of phase) {
    const dernier = groupes[groupes.length - 1];
    if (dernier && dernier.profil === p.profil && dernier.rezept === p.rezept) dernier.gesten.push(p.geste);
    else groupes.push({ profil: p.profil, rezept: p.rezept, gesten: [p.geste] });
  }
  return groupes;
}

// ============================================================
//  LAUF 3 · rattrapage 08.10.2026 (concept §8, points 2 et 4) — LE MOMENT DE
//  LA JOURNÉE DU MITARBEITER (voie 2).
//
//  CE QUE LE CONCEPT DEMANDE. « La voie 2 joue le matin : Bestätigung,
//  Check-in, puis seulement les Kraftstoff-Anfragen (Schicht confirmée
//  obligatoire), les Anträge… » puis « La voie 2 joue le soir : Feierabend,
//  Tankbelege, Rückgaben, Abweichung melden », APRÈS les voies 3 à 6
//  (`PROFILE_C`). Avant ce rattrapage, `tag.mjs` jouait TOUTE la journée du
//  Mitarbeiter d'un seul bloc, avant la voie C : les Tankbelege et les
//  Rückgaben du soir partaient donc avant que le Kraftstoff et le Material
//  n'aient eu leur propre tour.
//
//  LA TABLE CI-DESSOUS CLASSE LES FAMILLES PAR MOMENT — ELLE NE REDÉCOUPE
//  AUCUNE RECETTE. Une famille absente de la table (la plupart des gestes
//  libres composites du Mitarbeiter, le chat d'équipe, le covoiturage...)
//  reste « matin » PAR DÉFAUT : c'est exactement là qu'elle jouait déjà avant
//  ce correctif, donc rien ne se déplace pour elle, et les recettes du
//  LAUF 2 gardent leur comportement (pas une d'elles ne reçoit une date ou un
//  ordre nouveau). Seules les familles du soir, nommées ici une à une,
//  changent de moment.
//
//  « Abweichung melden » (T7 ②) n'est reconnue par AUCUN motif de FAMILIEN :
//  le geste porte une `kette` (voir klassifizieren, voie ②), et sa famille
//  dynamique est `kette-T7`. Elle entre donc ici par ce nom.
// ============================================================
export const MOMENT_PAR_FAMILIE = {
  "ma-tankbeleg": "soir",   // Tankbelege
  "ma-rueckgabe": "soir",   // Rückgaben
  "kette-T7": "soir",       // Abweichung melden (maillon ② de la chaîne T7)
};
/** `null` → aucun moment déclaré, "matin" par défaut (voir l'en-tête ci-dessus). */
export const momentDeFamilie = (familie) => MOMENT_PAR_FAMILIE[familie] || "matin";

// ============================================================
//  LAUF 3 · 08.10.2026 (jour 1 et soir) — LE MOMENT EST CELUI D'UN PAS, PAS
//  SEULEMENT CELUI D'UNE FAMILLE : LA DURCHFÜHRUNG PASSE APRÈS LE SOIR.
//
//  CE QUE LE CONCEPT DEMANDE, MOT POUR MOT (§8, l'ordre des dépendances dans
//  la journée) : « 4. La voie 2 joue le soir : Feierabend, Tankbelege,
//  Rückgaben, Abweichung melden. 5. La voie 1 constate les Durchführungen à
//  l'heure de fin, puis la Zeiterfassung. » Le constat vient donc APRÈS le
//  soir, jamais avant : c'est le constat d'une journée finie.
//
//  CE QUI ÉTAIT EN PLACE, ET POURQUOI CE N'ÉTAIT PAS OK. La table
//  MOMENT_PAR_FAMILIE ci-dessus classe une FAMILLE, et le filtre `--moment`
//  retenait ou jetait le GESTE entier. Or la famille « ma-tag » porte DEUX
//  pas — ① `rz-ma-schicht` (le Mitarbeiter confirme, pointe, Feierabend) et
//  ② `rz-el-durchfuehrung` (l'Einsatzleitung constate) — et le moment d'une
//  famille ne peut pas en décrire deux. Le rattrapage précédent l'a écrit noir
//  sur blanc et a laissé la Durchführung au MATIN pour ne pas casser
//  l'appariement de la boucle principale. Résultat : le constat partait dans la
//  vague B1-matin, avant la voie C et avant le soir du Mitarbeiter, c'est-à-dire
//  l'inverse du point 5.
//
//  CE DONT L'APPARIEMENT DÉPEND VRAIMENT, VÉRIFIÉ EN LISANT LA RECETTE EN
//  ENTIER (rz-el-durchfuehrung.schirm.mjs, 382 lignes). Ce n'est PAS le
//  couplage des deux pas, c'est le REGROUPEMENT des phases : la boucle
//  principale range le i-ème pas de chaque geste dans la phase i, puis
//  rassemble les pas voisins de même (joueur, recette) en UN SEUL appel de
//  recette. La recette dépend de ce rassemblement, et de lui seul — elle
//  reçoit les quinze gestes du jour d'un coup (`gestenLesen`), prend la plus
//  TARDIVE de leurs fins (`zielIso`), avance l'horloge de la page une seule
//  fois et constate les quinze. Du pas ① elle n'exige RIEN : son en-tête le
//  dit (« Il n'exige AUCUNE Bestätigung préalable » ; `arbeitsliste` ne filtre
//  que sur « la Schicht est terminée » et « elle n'est pas annulée »), et elle
//  ouvre sa propre session (`anfangEinsatzleitung`).
//
//  LA CORRECTION : le moment devient un attribut du PAS. Un pas dont la
//  RECETTE est nommée ci-dessous porte ce moment ; tous les autres gardent
//  celui de leur famille, et rien ne bouge pour eux. `--moment` ne jette plus
//  un geste : il ne retient que les PAS de ce moment, et les phases se
//  renumérotent sur ce qui reste. Le rassemblement par (joueur, recette) est
//  donc intact, et la recette reçoit toujours tous les constats du jour en un
//  appel, avec la même horloge et le même verdict qu'avant.
//
//  CE QUE LE DÉPLACEMENT GAGNE EN PLUS. Le commentaire du 11.09 dans la
//  recette nomme un défaut mesuré au jour 2 du LAUF 2 : quatre Ist-Zeiten
//  relues « —–— » parce que « le Feierabend de l'homme à la même heure de
//  test » refusait l'écriture en compare-and-swap. Constater APRÈS le soir
//  écarte cette concurrence au lieu de la contourner.
//
//  L'ORDRE DES MOMENTS EST UNE DONNÉE, lue par le banc comme par
//  l'orchestrateur, et il vient du §8 : matin (point 2), soir (point 4),
//  konstat (point 5).
// ============================================================
export const ORDRE_DES_MOMENTS = ["matin", "soir", "konstat"];
export const REZEPT_BESTAETIGUNG = "rz-ma-schicht";
export const REZEPT_KONSTAT = "rz-el-durchfuehrung";
export const MOMENT_PAR_REZEPT = {
  [REZEPT_KONSTAT]: "konstat",   // §8 point 5 : le constat à l'heure de fin, après le soir
};
/** Le moment d'un PAS : celui de sa recette quand elle est nommée, sinon celui
 *  de sa famille. Pur, donc au banc. */
export const momentDuPas = (familie, rezept) => MOMENT_PAR_REZEPT[rezept] || momentDeFamilie(familie);

/**
 * Les pas d'un geste qui appartiennent à `moment` ; `null` quand le geste n'a
 * rien à jouer à ce moment-là (il sort alors de la vague). Sans moment demandé,
 * tous les pas. Un geste SANS aucun pas (famille « frei », inscrite FREI au
 * registre) n'a pas de pas à classer : c'est sa famille qui décide, comme avant.
 * Pur, donc au banc.
 */
export function pasDuMoment(geste, moment) {
  if (!moment) return geste.pas || [];
  if (!(geste.pas || []).length) return momentDeFamilie(geste.familie) === moment ? [] : null;
  const gardes = (geste.pas || []).filter((p) => momentDuPas(geste.familie, p.rezept) === moment);
  return gardes.length ? gardes : null;
}

/**
 * LA LOI DU §8 POINT 5, ÉCRITE COMME UNE FONCTION PURE : dans un geste qui
 * porte à la fois la journée du Mitarbeiter (`rz-ma-schicht`, la Bestätigung,
 * le Check-in et le Feierabend) et le constat de l'Einsatzleitung
 * (`rz-el-durchfuehrung`), le constat ne passe JAMAIS avant la Bestätigung du
 * même homme. Rend la liste des manquements, vide quand la loi tient.
 *
 * ELLE SE JUGE SUR DEUX CHOSES, et les deux comptent : le MOMENT de la journée
 * (l'ordre des vagues, matin puis soir puis konstat) et, à moment égal, le RANG
 * du pas dans le geste (les phases d'un même appel). Le jour n'a pas à se
 * comparer : les deux pas naissent du MÊME geste, qui est celui d'un seul jour
 * (`gestenDesTages` ne lit qu'un `datum`), et c'est précisément pourquoi la loi
 * se juge geste par geste — un constat ne peut pas emprunter la Bestätigung
 * d'un autre jour.
 */
export function konstatNachBestaetigung(gesten, { ordre = ORDRE_DES_MOMENTS } = {}) {
  const rang = (m) => { const i = ordre.indexOf(m); return i < 0 ? ordre.length : i; };
  const manquements = [];
  for (const g of gesten || []) {
    const pas = (g.pas || []).map((p, i) => ({ i, rezept: p.rezept, maId: (p.params || {}).maId,
      moment: momentDuPas(g.familie, p.rezept) }));
    for (const k of pas.filter((p) => p.rezept === REZEPT_KONSTAT)) {
      const b = pas.find((p) => p.rezept === REZEPT_BESTAETIGUNG && p.maId === k.maId);
      if (!b) {
        manquements.push({ geste: g.id || null, tag: g.tag || null, maId: k.maId || null,
          grund: `le constat (${REZEPT_KONSTAT}) n'a aucune Bestätigung (${REZEPT_BESTAETIGUNG}) pour le même homme dans le même geste` });
        continue;
      }
      if (rang(k.moment) < rang(b.moment) || (rang(k.moment) === rang(b.moment) && k.i < b.i)) {
        manquements.push({ geste: g.id || null, tag: g.tag || null, maId: k.maId || null,
          grund: `le constat passe au moment « ${k.moment} » (pas ${k.i}) alors que la Bestätigung est au moment « ${b.moment} » (pas ${b.i})` });
      }
    }
  }
  return manquements;
}

// ============================================================
//  LAUF 3 · 08.10.2026 — LE CABLAGE DES RECETTES : UN GESTE SE ROUTE PAR SES
//  CHAMPS, PAS PAR SA PROSE.
//
//  CE QUI A ETE MESURE SUR LE DREHBUCH V3. 441 gestes sur 1 153 (38 %) ne sont
//  reconnus par AUCUN motif de `FAMILIEN` : les 130 maillons des quatorze
//  chaines du concept §6, et les gestes des trente-deux ecrans nes depuis le
//  11.09. Pire que « frei » : treize de ces profils ont un recours ecrit POUR
//  SEPTEMBRE, qui cherche un geste par son identifiant exact
//  (« 2026-09-25|fahrgemeinschaft|0 ») — mort dans la fenetre du 26.11 au
//  09.12. Le joueur trouvait la recette, la recette ne trouvait pas le geste,
//  et le registre inscrivait « la recette n'a pas rendu de verdict ». La forme
//  exacte de la lecon du 13.09, a l'envers.
//
//  POURQUOI PAR LES CHAMPS ET NON PAR LE TEXTE. Ecrire 441 motifs de prose
//  aurait fabrique 441 valeurs a deux ecrivains : le Drehbuch reecrit sa prose
//  a chaque regeneration (sept des quatorze chaines ont deja change de rang le
//  08.10), et un motif derive en silence des qu'une phrase bouge. Le Drehbuch
//  v3 porte, LUI, des champs faits pour cela : `kette`, `maillon`, `anker`,
//  `deckt`. L'agent qui l'a ecrit le dit dans son rapport : « le JSON porte
//  `kette` et `maillon` : c'est une clef plus sure que le texte ». Les motifs
//  de prose de `FAMILIEN` restent et passent TOUJOURS les premiers : ils
//  portent l'acte metier, qui vaut plus qu'une lecture.
//
//  DEUX VOIES, DANS CET ORDRE, ET CHACUNE DIT CE QU'ELLE PROUVE.
//   ① LA SONDE D'ECRAN. Le `deckt` du geste nomme un ecran du registre P5
//      (`schirm-p5:<id>`) pour lequel une sonde `u-<id>` existe sur le disque :
//      c'est elle qui joue, avec TOUTES les recettes que le registre donne a
//      cet ecran. C'est exactement ce que le concept §4 demande (« les sondes
//      u-* deviennent des recettes de campagne appelees au jour ou l'objet
//      existe ») et ce que la lecon du 01.10 a paye : jouees sur un sol vide,
//      81 de ces 130 recettes etaient sorties BLOCKED faute d'objet a lire.
//      Elle tourne SOUS MASTER, parce qu'elle est ecrite ainsi
//      (`assurerAdministrator`) et parce que le concept §10 point 2 range la
//      lecture d'ecran sous master et les onze controles de porte au banc.
//   ② LA LECTURE PAR ANCRE. Le geste porte au moins une ancre CONFIRMEE : on
//      ouvre son ecran SOUS SON PROPRE PROFIL et on relit ses ancres
//      (`_vt2609-l3-anker.mjs`). C'est un verdict de LECTURE, et son `lu` le
//      dit ; il ne remplace pas l'acte metier des familles nommees.
//  Puis seulement le recours de septembre, inchange.
//
//  UNE PROPOSITION D'ANCRE N'EST PAS UNE ANCRE. Les 138 `ankerVorschlag` du
//  Drehbuch ne routent rien : le geste part au recours par ancre, qui rend
//  BLOCKED en NOMMANT la proposition a resoudre. Aucune recette ne cherchera ce
//  qui n'existe pas.
// ============================================================

/** Les sondes d'ecran presentes SUR LE DISQUE, lues la ou elles vivent — un
 *  cablage vers une recette absente se lit comme une recette muette (13.09). */
export const U_SONDEN = (() => {
  try {
    return new Set(readdirSync(REPO + "/scripts/v10/schirm/proben")
      .filter((f) => /^u-.+\.schirm\.mjs$/.test(f))
      .map((f) => f.replace(/^u-/, "").replace(/\.schirm\.mjs$/, "")));
  } catch { return new Set(); }
})();

/** Le compte Chrome qui joue pour un profil du Drehbuch.
 *  `gf` s'appelle `chefin` (comme dans gf-antrag) ; le mitarbeiter n'a pas de
 *  compte a lui — c'est l'homme que le texte nomme, et m01 quand le cahier ne
 *  nomme personne, convention ecrite pour les neuf gestes composites du
 *  13.09 et reprise telle quelle. */
export function kontoFuer(profil, text) {
  if (profil === "gf") return "chefin";
  if (profil === "mitarbeiter") {
    const m = String(text || "").match(/\bM(\d\d)\b/);
    return m ? `m${m[1]}` : "m01";
  }
  return profil;
}

/** Le recours PAR ANCRE d'un profil. Les trois profils que le plan de
 *  couverture nommait comme trous (mitarbeiter, qm, statistiker) ont leur
 *  fichier a leur nom, parce que c'est sous ce nom que `FREI_REZEPTE` les
 *  appelle ; les treize autres partagent `rz-l3-anker`. Le corps est le meme
 *  pour les quatre (un seul ecrivain). */
export const ANKER_REZEPT = { mitarbeiter: "rz-frei-mitarbeiter", qm: "rz-frei-qm", statistiker: "rz-frei-statistiker" };
export const ankerRezeptFuer = (profil) => ANKER_REZEPT[profil] || "rz-l3-anker";

/** La voie ① : l'ecran du registre P5, quand UN SEUL de ceux que le geste
 *  couvre a sa sonde. Quand le geste en couvre plusieurs, une seule sonde ne
 *  prouverait pas le geste : il part en voie ②, et le choix n'est pas fait au
 *  hasard dans l'ombre. */
export function uSchirmeVon(g) {
  return [...new Set(((g && g.deckt) || [])
    .filter((x) => String(x).startsWith("schirm-p5:")).map((x) => String(x).slice(10)))]
    .filter((id) => U_SONDEN.has(id)).sort();
}

/** Classe un geste ; rend { familie, pas[] } ou { familie: "frei", pas: [] }. */
export function klassifizieren(profil, g) {
  for (const f of FAMILIEN) {
    if (f.profil !== profil) continue;
    const m = String(g.text).match(f.re);
    if (m) return { familie: f.familie, pas: f.pas(g, m) };
  }
  // ① les sondes des ecrans que le geste couvre
  const schirme = uSchirmeVon(g);
  if (schirme.length) {
    // UN GESTE QUI COUVRE DEUX ECRANS RECOIT DEUX PAS, ET DEUX VERDICTS. Le
    // `teil` leur donne deux identifiants (`<geste>#<ecran>`) : sans lui, le
    // second verdict ecraserait le premier au registre, qui se classe par
    // `id|recette|joueur` — le defaut mesure le 13.09 sur les gestes
    // composites du Mitarbeiter.
    return { familie: schirme.length === 1 ? `u-${schirme[0]}` : "u-schirme",
      pas: schirme.map((schirm) => ({ profil: "master", rezept: `u-${schirm}`, teil: schirm,
        params: { schirm, teil: schirm, kette: g.kette || null, maillon: g.maillon || null, fuerProfil: profil } })) };
  }
  // ② la lecture par ancre, sous le compte du profil du geste
  const anker = [].concat(g.anker || []).filter(Boolean);
  if (anker.length) {
    return { familie: g.kette ? `kette-${g.kette}` : `anker-${profil}`,
      pas: [{ profil: kontoFuer(profil, g.text), rezept: ankerRezeptFuer(profil),
        params: { anker, ankerVorschlag: [].concat(g.ankerVorschlag || []).filter(Boolean),
          deckt: g.deckt || [], kette: g.kette || null, maillon: g.maillon || null } }] };
  }
  // ③ une proposition d'ancre seule : le recours la NOMME et rend BLOCKED
  const vorschlag = [].concat(g.ankerVorschlag || []).filter(Boolean);
  if (vorschlag.length) {
    return { familie: g.kette ? `kette-${g.kette}` : `anker-${profil}`,
      pas: [{ profil: kontoFuer(profil, g.text), rezept: ankerRezeptFuer(profil),
        params: { anker: [], ankerVorschlag: vorschlag, deckt: g.deckt || [], kette: g.kette || null, maillon: g.maillon || null } }] };
  }
  // ④ le recours du profil, AIGUILLE SUR LE JOUR DU GESTE.
  //
  //  CE QUI A CHANGE LE 08.10 (soir). Jusqu'ici ce pas ne portait que `lauf`
  //  et `tagLauf2`, le jumeau de septembre du jour : les treize recours
  //  s'aiguillaient sur une DATE ECRITE (`if (g.tag === "2026-09-24")`, ou
  //  `parId["2026-09-25|kraftstoff|3"]`) et rendaient « jour X non couvert »
  //  pour les 67 gestes du Drehbuch v3 qui leur arrivaient. Un refus qui ne
  //  dit rien de l'application.
  //
  //  Le recours reçoit maintenant SON SOUS-FAIT, nomme par le texte du geste
  //  (`_vt2609-l3-recours.mjs`, la meme mecanique que FAMILIEN ci-dessus),
  //  et LE CONTEXTE DU JOUR derive du sol : le rang du jour dans le lauf, sa
  //  phase, son Leistungsabschnitt AVEC ses jours, sa semaine, les deux mois
  //  de la fenetre. Tout ce qu'un corps ecrivait en dur, il le lit ici.
  //  Le jeu a sec (`--trocken`) montre donc le sous-fait de chacun des
  //  soixante-sept, sans ouvrir un navigateur.
  //
  //  `tagLauf2Von` reste exporte — un relecteur qui compare les deux laufs en
  //  a besoin — mais AUCUN pas ne le porte plus : plus rien ne s'aiguille sur
  //  le jumeau de septembre.
  const recours = FREI_REZEPTE[profil];
  if (recours) return { familie: `frei-${profil}`, pas: [{ ...recours, profil: kontoFuer(profil, g.text),
    params: recoursParams(recours.rezept, { ...g, tag: g.tag }) }] };
  return { familie: "frei", pas: [] };
}

/** Le jumeau de septembre d'un jour du LAUF 3 : 63 jours (neuf semaines) en
 *  arriere. Le decalage se LIT dans le Drehbuch (`periode.von` du v3 contre le
 *  premier jour du LAUF 2) plutot que de s'ecrire en dur, pour qu'une autre
 *  fenetre ne le laisse pas derivé. */
export const LAUF2_VON = "2026-09-24";
export const tagLauf2Von = (tag) => {
  const von = (DREHBUCH.periode && DREHBUCH.periode.von) || (DREHBUCH.tage[0] && DREHBUCH.tage[0].datum);
  if (!von || !tag) return null;
  const jour = 86400000;
  const decalage = Math.round((Date.parse(von + "T00:00:00Z") - Date.parse(LAUF2_VON + "T00:00:00Z")) / jour);
  return new Date(Date.parse(tag + "T00:00:00Z") - decalage * jour).toISOString().slice(0, 10);
};

export function gestenDesTages(tag, profil = null) {
  const t = DREHBUCH.tage.find((x) => x.datum === tag);
  if (!t) throw new Error(`jour ${tag} absent du Drehbuch`);
  const out = [];
  for (const [prof, gs] of Object.entries(t.profile)) {
    if (profil && prof !== profil) continue;
    // 13.09.2026 — LE CLASSEUR NE CONNAISSAIT PAS LE JOUR DU GESTE. Il ne
    // recevait que la ligne brute du Drehbuch (`text`, `ref`) : toute regle
    // voulant passer la date a sa recette rendait `undefined` en silence, et le
    // sous-fait partait sans son parametre. Mesure du 13.09, geste
    // `2026-09-24|mitarbeiter|17` : `{"aktion":"krankmeldung_sans_au"}`, sans
    // `datumIso`. On lui donne le jour ; aucune regle existante ne lisait
    // `g.tag`, l'ajout est purement additif.
    // 08.10.2026 (LAUF 3) — LES CHAMPS DU DREHBUCH V3 VOYAGENT AVEC LE GESTE.
    // `kette`, `maillon`, `anker`, `ankerVorschlag` et `deckt` servent au
    // cablage (voir klassifizieren) ET au bilan par chaine du concept §6 : le
    // geste les porte, pour qu'aucun lecteur n'aille les rechercher dans le
    // Drehbuch par un rapprochement de texte.
    gs.forEach((g, i) => out.push({ id: `${tag}|${prof}|${i}`, tag, profil: prof, index: i, text: g.text, ref: g.ref,
      kette: g.kette || null, maillon: g.maillon || null, anker: g.anker || null, ankerVorschlag: g.ankerVorschlag || null, deckt: g.deckt || null,
      ...klassifizieren(prof, { ...g, tag }) }));
  }
  return out;
}

export const profilPfad = (kurz) => join(PROFILE, `profil-vt2609-${kurz}`);

// ------------------------------------------------------------------
//  MISSION CAMÉRA (11.09.2026) — L'OPTION MINIMALE POUR rz-mat-ausgabe-qr.
//
//  Cette fonction ne fait plus que SEMER le fichier avant le tout premier
//  lancement (JOSAN_V10_KAMERA doit désigner un fichier qui existe déjà,
//  schirm.mjs le refuse sinon). Le contenu réel, geste par geste, est posé
//  PENDANT le lauf par la recette elle-même (rz-mat-ausgabe-qr.schirm.mjs,
//  posterQrPourArticle, via o.kameraChemin) : mesuré le 11.09, Chrome relit
//  ce fichier DEPUIS LE DISQUE à chaque nouvel appel de getUserMedia — une
//  boucle de plusieurs QR ne se traverse PAS en fermant/rouvrant le
//  scanner (on reverrait sans fin la première frame). Semer plusieurs
//  folies ici ne nuit pas (la première sert de repli tant que la recette
//  n'a pas encore écrit la sienne), mais une seule suffirait tout autant.
//
//  N'existe QUE pour cette recette — les autres n'appellent jamais cette
//  fonction, et `rezeptSpielen` ne pose JOSAN_V10_KAMERA que si le rezept
//  demandé est celui-ci. Le classement FAMILIEN (mat-ausgabe → rz-mat-
//  ausgabe) n'est pas touché : c'est au pupitre de décider, un jour, si
//  la campagne doit jouer le QR réel plutôt que la liste — pas à cette
//  option d'en décider en douce.
// ------------------------------------------------------------------
export function kameraFuerGesten(gesten, { profil = "kamera", sekundenProFolie = 8, base = URL } = {}) {
  const vus = new Set();
  const folien = [];
  for (const g of gesten || []) {
    const nom = g && g.params && g.params.artikel;
    if (!nom || vus.has(nom)) continue;
    const art = MATERIAL_ARTIKEL.find((a) => a && a.name === nom);
    if (!art) continue;   // un article que le sol du monde ne connaît pas ne peut pas avoir de QR
    vus.add(nom);
    folien.push({ text: matDeepLink(art.id, base), sekunden: sekundenProFolie });
  }
  if (!folien.length) return null;
  const chemin = join(REPO, "scripts", "v10", "tmp", `kamera-${profil}-${Date.now()}.y4m`);
  return schreibeY4M(chemin, folien);
}

/** Le rapport lu appartient-il AU TOUR qui vient de se jouer ? Une seconde de
 *  marge : certains systemes de fichiers arrondissent la date de modification.
 *  Pur, donc au banc : v10.ein-bericht-von-gestern-ist-kein-bericht.test.js */
export const rapportIstFrisch = (mtimeMs, t0) => Number(mtimeMs) >= Number(t0) - 1000;

/** Joue une recette pour une liste de gestes (même profil joueur, même recette). */
export function rezeptSpielen({ tag, profil, rezept, gesten, uhr = null }) {
  // 11.09.2026 — LAUF 2, jour 1 : deux recettes jouées sous le MÊME profil (m09 : sa
  // journée par la campagne, sa Fahrgemeinschaft par un agent) écrivaient le même
  // rapport ; le joueur relisait celui de l'autre et rendait « sans verdict ». Le
  // rapport porte la recette : deux lanceurs sur un profil ne se lisent plus l'un l'autre.
  const rapport = `VT2609-RZ-${profil}-${rezept}.json`;
  const kamera = rezept === "rz-mat-ausgabe-qr" ? kameraFuerGesten(gesten, { profil }) : null;
  const env = {
    ...process.env, JOSAN_V10_KAMPAGNE: "1", JOSAN_V10_UHR: uhr || berlin(tag, "06:00"),
    JOSAN_V10_GESTEN: JSON.stringify(gesten), JOSAN_V10_SCHIRM_RAPPORT: rapport,
    ...(kamera ? { JOSAN_V10_KAMERA: kamera } : {}),
  };
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [REPO + "/scripts/v10/schirm/schirm.mjs", "--url", URL, "--profil", profilPfad(profil), "--filtre", rezept], { env, encoding: "utf8", cwd: REPO, maxBuffer: 64 * 1024 * 1024 });
  const dauer = Math.round((Date.now() - t0) / 1000);
  // ============================================================
  //  12.09.2026 — UN RAPPORT D'HIER N'EST PAS LE RAPPORT DE CE TOUR.
  //
  //  MESURE (01.10, M13, nr 29) : le coureur n'a écrit AUCUN rapport pour ce
  //  tour, et on relisait celui du même profil et de la même recette, daté de
  //  16 h 56, joué sur le 25.09. `sonde` n'étant pas nul, le verdict devenait
  //  OHNE « la recette n'a pas rendu de verdict » — ce qui accuse la recette de
  //  silence alors que le lanceur n'a rien joué du tout. Deux faits très
  //  différents, et seul le second se corrige.
  //
  //  ET LE DANGER EST PIRE QUE CE ROUGE. Le fichier est nommé par le profil et
  //  la recette, jamais par le JOUR : en rejouant un jour déjà joué, le vieux
  //  rapport porte les MÊMES identifiants de geste. Une `geste:<id>` en PASS y
  //  aurait été relue comme le verdict de ce tour-ci, et la campagne aurait
  //  inscrit un vert pour une mesure qui n'a pas eu lieu. Le rapport doit donc
  //  être POSTÉRIEUR au lancement, sans quoi il n'existe pas.
  // ============================================================
  let sonde = null, rapportZuAlt = false;
  try {
    const chemin = REPO + "/docs/AUTOPILOT/V10/" + rapport;
    if (!rapportIstFrisch(statSync(chemin).mtimeMs, t0)) { rapportZuAlt = true; }
    else {
      const j = JSON.parse(readFileSync(chemin, "utf8"));
      sonde = (j.sondes || []).find((s) => s.nom === rezept) || null;
    }
  } catch { sonde = null; }
  const lanceur = (r.stdout || "").split("\n").filter((l) => /SCHIRM:|profil :/.test(l)).slice(-2).join(" | ").slice(0, 300);
  const lignes = [];
  for (const g of gesten) {
    const m = sonde && sonde.mesures && sonde.mesures[`geste:${g.id}`];
    const asserts = sonde ? (sonde.assertions || []).filter((a) => String(a.phrase || "").startsWith(g.id + " ")) : [];
    // ============================================================
    //  13.09.2026 — « SANS VERDICT » CACHAIT « SAUTEE ».
    //
    //  MESURE : quatorze gestes du 01.10 sont sortis OHNE, « la recette n'a
    //  pas rendu de verdict pour ce geste ». Le rapport, lui, disait
    //  `verdict: "UEBERSPRUNGEN"` avec son motif : la session du profil
    //  n'etait pas vivante, et la recette n'a JAMAIS ete jouee. Deux faits
    //  tres differents — une recette muette se corrige dans la recette, une
    //  recette sautee se corrige dans la SESSION — et un seul mot pour les
    //  deux. On avait meme le motif sous la main, ecrit par le coureur.
    // ============================================================
    const saute = sonde && sonde.verdict === "UEBERSPRUNGEN";
    const statut = m ? m.statut : (sonde ? (saute ? "BLOCKED" : "OHNE") : "BLOCKED");
    const sansRapport = rapportZuAlt
      ? `le lanceur n'a écrit aucun rapport pour ce tour (exit ${r.status}) — celui qui porte ce nom date d'un tour précédent et n'a pas été lu : ${lanceur}`
      : `le lanceur n'a pas joué la recette (exit ${r.status}) : ${lanceur}`;
    lignes.push({
      id: g.id, tag: g.tag, profil_geste: g.profil, spieler: profil, rezept, familie: g.familie, text: g.text, ref: g.ref, params: g.params,
      // 14.09.2026 — LES ANCRES DU DOCUMENT D ABBILDUNG, telles que la recette
      // les a nommees en rendant son verdict (gesteErgebnis, sixieme argument).
      // C est par elles que le registre des 191 pages colore ses 469 lignes :
      // par identite, et non plus par un rapprochement de mots qui laissait
      // grises des fonctions reellement jouees.
      be: (m && Array.isArray(m.be) ? m.be : (Array.isArray(g.be) ? g.be : [])),
      statut, grund: m ? m.grund
        : (saute ? `la recette n'a pas ete JOUEE — le coureur l'a sautee : ${sonde.motif || "sans motif inscrit"}`
          : (sonde ? "la recette n'a pas rendu de verdict pour ce geste" : sansRapport)),
      lu: m ? m.lu : null, assertions: asserts.map((a) => ({ ok: a.ok, phrase: a.phrase })),
      exit: r.status, dauer_s: dauer, zeit: new Date().toISOString(),
    });
  }
  return { lignes, exit: r.status, stdout: r.stdout, stderr: r.stderr };
}

export function registrieren(tag, lignes) {
  mkdirSync(REGISTRE, { recursive: true });
  const datei = `${REGISTRE}/BEWEIS-${tag}.jsonl`;
  for (const l of lignes) appendFileSync(datei, JSON.stringify(l) + "\n");
  return datei;
}

/** Le dernier verdict de chaque pas d'un jour, lu au registre. */
export function verdikte(tag) {
  const f = `${REGISTRE}/BEWEIS-${tag}.jsonl`;
  const d = new Map();
  if (!existsSync(f)) return d;
  for (const ligne of readFileSync(f, "utf8").split("\n").filter(Boolean)) {
    let l; try { l = JSON.parse(ligne); } catch { continue; }
    // 11.09.2026 — la clé porte aussi le JOUEUR : un geste de covoiturage a trois hommes
    // (conducteur, passagers) sous la même recette ; sans le joueur, le FAIL de l'un se
    // cachait derrière le PASS de l'autre et `--rouges` ne le rejouait jamais.
    const k = `${l.id}|${l.rezept || ""}|${l.spieler || ""}`;
    // 11.09.2026 — REZEPTE §7.15 : l'engagement à une Fahrgemeinschaft est un acte
    // unique. Un PASS (« je viens ») reste vrai même si un rejeu ultérieur rend BLOCKED
    // parce que l'équipage est passé « Problem » depuis (le refus d'un autre) : le
    // dernier verdict n'y efface pas le fait posé.
    if (l.rezept === "rz-ma-fahrgemeinschaft" && d.get(k) === "PASS") continue;
    d.set(k, l.statut);
  }
  return d;
}

if (process.argv[1] && /spielen\.mjs$/.test(process.argv[1])) {
  if (!TAG) { console.error("--tag <YYYY-MM-DD> est requis"); process.exit(2); }
  let alle = gestenDesTages(TAG, PROFIL || null).filter((g) => !FAMILIE || g.familie === FAMILIE).filter((g) => !NUR.length || NUR.includes(g.index))
    // LAUF 3 · rattrapage 08.10.2026 — `--kette`/`--maillon` : un geste par sa
    // clef du Drehbuch (jamais par un nom de famille deviné, voir tag.mjs).
    .filter((g) => !KETTE || g.kette === KETTE)
    .filter((g) => MAILLON === "" || String(g.maillon) === MAILLON)
    // `--moment` : matin, soir ou konstat (§8 points 2, 4 et 5). IL NE RETIENT
    // PLUS UN GESTE MAIS SES PAS : la famille « ma-tag » porte la journée du
    // Mitarbeiter et le constat de l'Einsatzleitung, qui ne sont pas du même
    // moment. Voir l'en-tête de MOMENT_PAR_REZEPT.
    .map((g) => { const pas = pasDuMoment(g, MOMENT); return pas ? { ...g, pas } : null; })
    .filter(Boolean);
  if (ROUGES) {
    const v = verdikte(TAG);
    alle = alle.filter((g) => g.familie !== "frei" && (g.pas || []).some((p) => v.get(`${pasId(g.id, p)}|${p.rezept || ""}|${p.profil || ""}`) !== "PASS"));
  }
  if (LISTE || !PROFIL) {
    const parFam = {};
    for (const g of alle) (parFam[g.familie] ||= []).push(g);
    for (const [fam, gs] of Object.entries(parFam)) {
      console.log(`== ${fam} : ${gs.length} geste(s)`);
      for (const g of gs.slice(0, fam === "frei" ? 200 : 4)) console.log(`   ${g.id}  ${g.text.slice(0, 110)}`);
      if (gs.length > 4 && fam !== "frei") console.log(`   … ${gs.length - 4} de plus`);
    }
    process.exit(0);
  }
  for (const g of alle) {
    if (g.familie === "frei") {
      registrieren(TAG, [{ id: g.id, tag: TAG, profil_geste: g.profil, spieler: null, rezept: null, familie: "frei", text: g.text, ref: g.ref, statut: "FREI", grund: "sans recette : à jouer par l'agent de la voie", zeit: new Date().toISOString() }]);
    }
  }
  const groupes = gruppieren(alle.filter((g) => g.familie !== "frei"), TAG);
  let pass = 0, total = 0;
  for (const grp of groupes) {
    console.log(`▶ ${grp.rezept} sous ${grp.profil} : ${grp.gesten.length} geste(s)`);
    if (TROCKEN) { for (const g of grp.gesten) console.log(`   ${g.id}  ${JSON.stringify(g.params)}`); continue; }
    const r = rezeptSpielen({ tag: TAG, profil: grp.profil, rezept: grp.rezept, gesten: grp.gesten });
    const datei = registrieren(TAG, r.lignes);
    for (const l of r.lignes) { total++; if (l.statut === "PASS") pass++; console.log(`   ${l.statut.padEnd(7)} ${l.id}  ${l.text.slice(0, 70)}${l.statut !== "PASS" ? "  — " + String(l.grund).slice(0, 160) : ""}`); }
    console.log(`   registre : ${datei} (${r.lignes.length} ligne(s), ${r.lignes[0] ? r.lignes[0].dauer_s : "?"} s)`);
  }
  if (!TROCKEN) console.log(`${pass}/${total} PASS`);
  process.exit(TROCKEN || pass === total ? 0 : 1);
}
