// ============================================================
//  TAGESBERICHT · KOMPAKT (clé tagesbericht:kompakt, 26.11.2026) — CLÉ AUS = LE RENDU DE LA BASE, MÊMES OCTETS.
//  Les empreintes sha256 ci-dessous ont été prises sur 08e40a60a5 (tête de m3/tb-jeton), AVANT ce lot, par CE banc,
//  avec ces mêmes doubles et ces mêmes données (le magasin de démo de demo.js, sans option).
//  Chaque écran du module (« Mein Tagesbericht » dans ses vues, en lecture et sous la bande ; « Tagesberichte · Team »
//  dans ses onglets ; TagEditor aujourd'hui, hier, en lecture) est rendu sous des cartes où la clé kompakt est
//  ABSENTE, « aus », ou « an » SANS le module ; les autres clés de la saisie (schnell, ziele, vorschlag, diktat, josan,
//  design, datenschutz, erinnerung, lernen) éteintes puis allumées.
//  Sentinelle (ROUGE sans le lot) : la même carte avec kompakt « an » change l'éditeur (la clé agit).
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TagEditor from "../components/TagEditor.jsx";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";                      // mercredi, jour de Berlin
const GESTERN = "2026-11-24";
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", K = "tagesbericht:kompakt";
const SAISIE = { "tagesbericht:schnell": "an", "tagesbericht:ziele": "an", "tagesbericht:vorschlag": "an", "tagesbericht:diktat": "an",
  "tagesbericht:josan": "an", "tagesbericht:design": "an", "tagesbericht:datenschutz": "an", "tagesbericht:erinnerung": "an", "tagesbericht:lernen": "an" };
const KARTEN = {
  "ohne Karte": undefined,
  "Modul": { [M]: "an" },
  "Modul, kompakt aus": { [M]: "an", [K]: "aus" },
  "kompakt an ohne Modul": { [K]: "an" },
  "Modul, kompakt autre valeur": { [M]: "an", [K]: "ja" },
  "saisie an": { [M]: "an", ...SAISIE },
  "saisie an, kompakt aus": { [M]: "an", ...SAISIE, [K]: "aus" },
  "saisie + kompakt an ohne Modul": { ...SAISIE, [K]: "an" },
};
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const FAELLE = {
  "mein tag": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" />,
  "mein kw": () => <MeinTagesbericht heute={HEUTE} ansicht="kw" />,
  "mein monat": () => <MeinTagesbericht heute={HEUTE} ansicht="monat" />,
  "mein gestern": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" datum={GESTERN} />,
  "mein lesen": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />,
  "mein band": () => { D.bandAn = true; return <MeinTagesbericht heute={HEUTE} ansicht="tag" />; },
  "team cockpit": () => <TagesberichteTeam heute={HEUTE} start="cockpit" />,
  "team kalender": () => <TagesberichteTeam heute={HEUTE} start="kalender" />,
  "team lesen": () => <TagesberichteTeam heute={HEUTE} start="lesen" />,
  "editor heute": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={HEUTE} onGespeichert={() => {}} />,
  "editor gestern": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={GESTERN} onGespeichert={() => {}} />,
  "editor lesen": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={GESTERN} nurLesen />,
};

// Les empreintes de 08e40a60a5 (avant le lot), par carte et par cas. M8 design3 (m3/tb-design3, clé tagesbericht:design
// seulement) : sous les deux cartes « saisie an… » (design allumée), « mein tag / kw / monat / gestern / band » re-mesurés —
// la case « Wer liest meinen Bericht? » descend en bas de la colonne de contexte (n° 13) ; aucune autre carte ne bouge.
// M8 design3 r2 : mêmes cartes re-mesurées — l'en-tête du jour (n° 3), kompakt garde « Zielbezug & Hindernisse » (audit 1.4)
// et le lien « Datenschutz & meine Daten » au pied de la colonne (datenschutz AUS) ; aucune autre carte ne bouge.
// M3 train10 (clé design) : sous les deux cartes « saisie an… », « team cockpit » seul re-mesuré — la colonne « Verteilung »
// du Status-Spiegel dit la part dominante en texte, sans mini-barre ; aucune autre case, aucune autre carte ne bouge.
// M3 train11 (clé design) : sous les deux cartes « saisie an… », « mein tag / gestern / band / monat » re-mesurés — « Diese Woche »
// montre le vrai statut de chaque jour (pastille tb-status-*) et une somme qui compte la liste (wocheAnsicht) ;
// la colonne KW du Monat compte la semaine montrée (un jour posé Feiertag sort des Arbeitstage) ; clé AUS,
// aucune autre carte ne bouge (la ligne « kein Arbeitstag » prend la case du hinweis : mêmes useId).
// M3 légende (hotfix de la propriétaire, 27.11.2026, clé design) : sous les deux cartes « saisie an… », « mein tag / gestern /
// band » (« Diese Woche » : le marqueur unique de l'état), « mein kw » (marqueurs + légende de la KW), « mein monat » (marqueurs,
// title, légende à marqueurs) et « team kalender » (marqueur, title et légende à marqueurs) re-mesurés
// (KOMPAKT_EMPREINTE_AUFNEHMEN) ; aucune autre carte ne bouge, clé AUS au bit près.
// M3 hotfix « Diese Woche » (décision de la propriétaire, 27.11.2026, clé design) : sous les deux cartes « saisie an… »,
// « mein tag / gestern / band » re-mesurés (KOMPAKT_EMPREINTE_AUFNEHMEN) — le statut du jour remplace le mot « erfasst » dans
// l'unique colonne d'état (plus de pastille près de la date) ; aucune autre carte ne bouge, clé AUS au bit près.
// M3 hotfix Monat au téléphone (capture de la propriétaire, 27.11.2026, clé design) : sous les deux cartes « saisie an… »,
// « mein monat » seul re-mesuré (KOMPAKT_EMPREINTE_AUFNEHMEN) — l'unité des heures dans un <span data-einheit> (case et
// colonne KW), « x / n » en <span data-luft> ; textContent identique ; aucune autre carte ne bouge, clé AUS au bit près.
// Audit TB lot A (28.11.2026, clé design) : sous les deux cartes « saisie an… », « team kalender » seul re-mesuré
// (KOMPAKT_EMPREINTE_AUFNEHMEN) — le Kalender ne compte plus « offen » un jour posé Feiertag ni un jour hors affectation
// (sollTage reçoit zuordnungen et tage, comme le serveur et le Cockpit) ; aucune autre case, aucune autre carte ne bouge.
// NZ berichte-leer (05.12, demande M3, relecture M13) : sous les deux cartes « saisie an… » (clé design allumée), « team lesen »
//  seul re-mesuré (KOMPAKT_EMPREINTE_AUFNEHMEN) — l'état vide de PersonLeser dit « … erscheint hier. Schreiben kann ihn nur die
//  Person selbst. » au lieu de « … erscheint hier, nur zum Lesen. » ; aucune autre carte, aucun autre écran ne bouge.
// DSGVO2 (20261128413000, 28.11) : le texte Art. 13 v5 corrigé (sans les deux champs retirés, Vermerk sans personne) —
//  les écrans « mein … » des cartes qui allument tagesbericht:datenschutz REMESURÉS par ce banc, les autres inchangés ;
//  konstanten.js de a4bd41e9d2 remis rend les anciennes empreintes à l'octet (vérifié) : la cause est le texte seul.
const EMPREINTE = {
  "ohne Karte": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "editor gestern": "ebd8bad77053d188f62fbc72cd05d88f92b2e6b37fc543851d70368d356ad973",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
  "Modul": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "editor gestern": "ebd8bad77053d188f62fbc72cd05d88f92b2e6b37fc543851d70368d356ad973",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
  "Modul, kompakt aus": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "editor gestern": "ebd8bad77053d188f62fbc72cd05d88f92b2e6b37fc543851d70368d356ad973",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
  "kompakt an ohne Modul": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "editor gestern": "ebd8bad77053d188f62fbc72cd05d88f92b2e6b37fc543851d70368d356ad973",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
  "Modul, kompakt autre valeur": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "editor gestern": "ebd8bad77053d188f62fbc72cd05d88f92b2e6b37fc543851d70368d356ad973",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
  // Intégration M9 : cette carte allume tagesbericht:design, que Schrift (7065fe24a1) et design-rest (400b405cc5) changent
  // à dessein ; empreintes REMESURÉES par ce banc sur la même intégration SANS kompakt (c77f684d60 + Schrift + D5 + schnell
  // + design-rest, arbre local), égales à l’octet sur la tête d’intégration.
  // Konzept-Rest B (design n° 9 et n° 10, sous la clé design) : « {x} von {n} Aufgaben » (éditeur, Mein Tag) et la quote
  // neutre par personne (Cockpit) changent à dessein ; ces six empreintes REMESURÉES par ce banc, les autres inchangées.
  // Art. 13 v3 (M9, 20261126210000) : cette carte allume tagesbericht:datenschutz, la carte du Hinweis montre le texte v3 (sans clé) ; empreintes remesurées, le texte v2 remis les redonne à l'octet ; Art. 13 v4 (20261126240000) : remesurées de même (texte v4, « Fassung x.4 ») ; le texte v3 et la Fassung 3 remis redonnent celles de la v3 ; Art. 13 v5 (20261128301000) : remesurées de même (texte v5, paragraphe « Anhänge ») ; le texte v4 remis redonne celles de la v4.
  // Fusion konzept-b × m9 (k97p R3) : les deux changements à dessein se cumulent ; empreintes REMESURÉES par ce banc sur l'arbre fusionné.
  // M9 schrift2 (26.11, demande de la GF) : cette carte allume tagesbericht:design ; « Schrift » et « Größe » quittent le dessus du jour pour la barre d'outils de chaque Kasten — écrans remesurés, la tête d'avant rendue par ce banc redonne celles d'avant.
  // M8 design3, 2e passe (clé design) : l'en-tête du jour (n° 2), la colonne de droite de la KW (n° 4) les Aufgaben repliées au bureau (audit n° 8) le lien « Datenschutz & meine Daten » retiré (n° 7, il menait à 42501) et data-tagkopf (n° 8, la barre de période sans :has) changent à dessein ; les écrans « mein … » REMESURÉS par ce banc, ceux de Team inchangés.
  // M8 design3, 2e passe (clé design) : l'en-tête du jour (n° 2) et la colonne de droite de la KW (n° 4) changent à dessein ; « mein tag », « mein band » et « mein kw » REMESURÉES par ce banc.
  // M8 design3c (27.11, retours de la GF sur 3.png/4.png) : cette carte allume tagesbericht:design ; Team Cockpit, Kalender et Lesen
  // changent à dessein (écrans design3c ; 2e passe : grille de 12, tableaux sans barres, Spiegel en familles) — ces trois empreintes
  // REMESURÉES par ce banc dans les deux cartes, les Mein/éditeur inchangées ;
  // la clé design AUS reste au bit près (design3c-aus-empreintes).
  // M8 heute (HOTFIX 27.11, demande de la propriétaire, clé design) : « Wie immer » porte le statut de l'habitude (mein tag,
  //  mein gestern, mein band), la barre dit « Automatisch gespeichert », et la carte « Heute » ouvre le Cockpit (team cockpit) —
  //  ces quatre écrans REMESURÉS par ce banc (KOMPAKT_EMPREINTE_AUFNEHMEN) ; clé design AUS : heute-aus-empreintes.
  "saisie an": {
    "mein tag": "29f8e77a65d26a405c3774fb7e0c1d9d79938c184e9525e8703f04fb689bf6b0",
    "mein kw": "f5356189a6805a65f01bbb966133b57c9ad12eb8ee4f7e544ec84509b40c4f46",
    "mein monat": "8bc5d05b5058a593a606d8761ee29147b46d4b315e4537f7f1afb105a0029d0c",
    "mein gestern": "af571144af45d62076ebb95f0b28375eecdcafcf04bd91547ce078a3ecc6bc51",
    "mein lesen": "e18697a2cdf55e9450f35e433c45d442437ac8356f93cd62096f27250cdd4f0a",
    "mein band": "c7f5578faf29284c5c5c0b0202745715dec708c83789d9272a2150794e8847e4",
    "team cockpit": "c3c9b8444532bc9ddd7869f57c084a691175aa2f6a85ce0b733b638c73a7f26b",
    "team kalender": "2e452fea2d5a2cd3796c4f5c0e27b2a4af8c2bd4d854b6a51ced16beaf7edabb",
    "team lesen": "32bfaa74502e1e4bfdc99d8162d90a908b69bb733281f46368f1663774061573",
    "editor heute": "afa49c6f0363a5b5db8fed11276a01b1cf4034ba1424032b898a2409560ef22b",
    "editor gestern": "d9b4242465c4012688b3b91afe02b8030c026ff5be60128690d8d5c45e58e6a1",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
  // Intégration M9 : cette carte allume tagesbericht:design, que Schrift (7065fe24a1) et design-rest (400b405cc5) changent
  // à dessein ; empreintes REMESURÉES par ce banc sur la même intégration SANS kompakt (c77f684d60 + Schrift + D5 + schnell
  // + design-rest, arbre local), égales à l’octet sur la tête d’intégration.
  // Konzept-Rest B (design n° 9 et n° 10, sous la clé design) : « {x} von {n} Aufgaben » (éditeur, Mein Tag) et la quote
  // neutre par personne (Cockpit) changent à dessein ; ces six empreintes REMESURÉES par ce banc, les autres inchangées.
  // Art. 13 v3 (M9, 20261126210000) : cette carte allume tagesbericht:datenschutz, la carte du Hinweis montre le texte v3 (sans clé) ; empreintes remesurées, le texte v2 remis les redonne à l'octet ; Art. 13 v4 (20261126240000) : remesurées de même (texte v4, « Fassung x.4 ») ; le texte v3 et la Fassung 3 remis redonnent celles de la v3 ; Art. 13 v5 (20261128301000) : remesurées de même (texte v5, paragraphe « Anhänge ») ; le texte v4 remis redonne celles de la v4.
  // Fusion konzept-b × m9 (k97p R3) : les deux changements à dessein se cumulent ; empreintes REMESURÉES par ce banc sur l'arbre fusionné.
  // M9 schrift2 (26.11, demande de la GF) : cette carte allume tagesbericht:design ; « Schrift » et « Größe » quittent le dessus du jour pour la barre d'outils de chaque Kasten — écrans remesurés, la tête d'avant rendue par ce banc redonne celles d'avant.
  // M8 design3, 2e passe (clé design) : l'en-tête du jour (n° 2), la colonne de droite de la KW (n° 4) les Aufgaben repliées au bureau (audit n° 8) le lien « Datenschutz & meine Daten » retiré (n° 7, il menait à 42501) et data-tagkopf (n° 8, la barre de période sans :has) changent à dessein ; les écrans « mein … » REMESURÉS par ce banc, ceux de Team inchangés.
  // M8 heute (HOTFIX 27.11, demande de la propriétaire, clé design) : « Wie immer » porte le statut de l'habitude (mein tag,
  //  mein gestern, mein band), la barre dit « Automatisch gespeichert », et la carte « Heute » ouvre le Cockpit (team cockpit) —
  //  ces quatre écrans REMESURÉS par ce banc (KOMPAKT_EMPREINTE_AUFNEHMEN) ; clé design AUS : heute-aus-empreintes.
  "saisie an, kompakt aus": {
    "mein tag": "29f8e77a65d26a405c3774fb7e0c1d9d79938c184e9525e8703f04fb689bf6b0",
    "mein kw": "f5356189a6805a65f01bbb966133b57c9ad12eb8ee4f7e544ec84509b40c4f46",
    "mein monat": "8bc5d05b5058a593a606d8761ee29147b46d4b315e4537f7f1afb105a0029d0c",
    "mein gestern": "af571144af45d62076ebb95f0b28375eecdcafcf04bd91547ce078a3ecc6bc51",
    "mein lesen": "e18697a2cdf55e9450f35e433c45d442437ac8356f93cd62096f27250cdd4f0a",
    "mein band": "c7f5578faf29284c5c5c0b0202745715dec708c83789d9272a2150794e8847e4",
    "team cockpit": "c3c9b8444532bc9ddd7869f57c084a691175aa2f6a85ce0b733b638c73a7f26b",
    "team kalender": "2e452fea2d5a2cd3796c4f5c0e27b2a4af8c2bd4d854b6a51ced16beaf7edabb",
    "team lesen": "32bfaa74502e1e4bfdc99d8162d90a908b69bb733281f46368f1663774061573",
    "editor heute": "afa49c6f0363a5b5db8fed11276a01b1cf4034ba1424032b898a2409560ef22b",
    "editor gestern": "d9b4242465c4012688b3b91afe02b8030c026ff5be60128690d8d5c45e58e6a1",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
  "saisie + kompakt an ohne Modul": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team kalender": "20fff15c4db5f33336c6b3292eba808939d5cba6911d79043d63e64e798b2add",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "editor gestern": "ebd8bad77053d188f62fbc72cd05d88f92b2e6b37fc543851d70368d356ad973",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0",
  },
};

function rendern(fall) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  D.speicher.hinweisAngabenSchreiben({ p_felder: { verantwortlich: "Beispiel GmbH, Musterweg 1, 00000 Musterstadt",
    kontakt: "datenschutz@beispiel.invalid", auftragsverarbeiter: "Beispiel-KI-Anbieter; Vertrag nach Art. 28 DSGVO vom 01.11.2026",
    rechtsgrundlagen: "Rechtsgrundlagen geprüft am 20.11.2026", freigabe: "Die Geschäftsführung", freigabe_am: "2026-11-24" }, p_version: 0 });
  const h = renderToStaticMarkup(FAELLE[fall]());
  D.bandAn = false;
  return h;
}

describe("kompakt · clé tagesbericht:kompakt AUS = le rendu de la base 08e40a60a5, mêmes octets", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it.each(Object.keys(KARTEN))("carte « %s » : chaque écran = l'empreinte de 08e40a60a5", (name) => {
    karte(KARTEN[name]);
    const ist = {};
    for (const fall of Object.keys(FAELLE)) ist[fall] = sha(rendern(fall).replaceAll("Wily", "Josan"));   // WILY-1224 : seul le nom de l'assistant a changé, le reste au même octet
    // N5 (k97p) : le mode d'enregistrement écrit les empreintes PUIS échoue — jamais un vert sans vérification
    if (process.env.KOMPAKT_EMPREINTE_AUFNEHMEN) {
      appendFileSync(process.env.KOMPAKT_EMPREINTE_AUFNEHMEN, JSON.stringify({ [name]: ist }) + "\n");
      throw new Error("KOMPAKT_EMPREINTE_AUFNEHMEN posée : empreintes enregistrées, rien vérifié");
    }
    expect(ist).toEqual(EMPREINTE[name]);
    for (const fall of Object.keys(FAELLE)) {
      const h = rendern(fall);
      expect(h.length, fall).toBeGreaterThan(400);
      expect(h, fall).not.toContain("tagesbericht.tag-geplant");
    }
  });

  it("sentinelle : kompakt « an » (avec le module) change l'éditeur du jour — la clé agit", () => {
    karte({ [M]: "an", ...SAISIE, [K]: "an" });
    const an = sha(rendern("editor heute"));
    expect(an).not.toBe(EMPREINTE["saisie an"]["editor heute"]);
    expect(rendern("editor heute")).toContain("tagesbericht.tag-geplant");
  });
});
