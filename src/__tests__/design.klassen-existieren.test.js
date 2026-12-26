// ============================================================
//  UNE CLASSE INVENTÉE NE CASSE RIEN — ELLE NE FAIT RIEN.
//
//  08.08.2026 : trois écrans neufs (Prüfassistent, Material, Kraftstoff)
//  utilisaient `.kf-zahlen` / `.kf-zahl` qui n'avaient JAMAIS été
//  définies. Le navigateur ne signale pas une classe inconnue : il
//  affiche simplement « 1417,09 €Brutto gesamt », valeur et libellé
//  collés. Aucun test ne pouvait le voir, aucune erreur en console.
//
//  Ce banc lit les classes ÉCRITES EN CLAIR dans les écrans et vérifie
//  qu'elles existent dans la feuille de style. Les classes construites
//  (`"tl-" + zustand`) ne sont pas jugées : leur préfixe seul ne dit rien.
// ============================================================
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { klassenOrt, regeln } from "./_klassenOrt.js";
import { css } from "../styles.js"; import { PW_STIL } from "../components/profilWahlStil.js"; import { SUIVI_STIL } from "../modules/ln/sakraLnSuivi.js"; import { LN_DREH_STIL } from "../modules/ln/lnDrehenStil.js"; /* HF21 (17.11.2026) : la feuille propre au suivi LN du Mitarbeiter, posée en <style> par SakraLnSuivi.jsx */ // design-profil : feuille propre à l'écran, posée en <style> (App.jsx:3535)

const SRC = path.resolve(process.cwd(), "src");
// Banc élargi (décision de B, 08.11.2026) : deux feuilles posées dans <head> À L'EXÉCUTION par leur module,
// donc absentes de `css` — comme PW_STIL. Seules ces deux-là (et la feuille KOMM ci-dessous) ; une classe sans aucun style reste rouge.
import { MA_CABLAGE_CSS } from "../modules/maHeute/stil.js"; import { PROJEKT_DETAIL_CSS } from "../modules/projekte/projektDetailStil.js"; // injectée par stilEinsetzen() (maHeute/stil.js:97 ; appelée aussi par KraftstoffHeld.jsx) ; PROJEKT_DETAIL_CSS (M12 04.12) : posée en <style> par le détail du projet (ProjekteBereich)
import { AUDIO_CSS } from "../modules/dispoteam/audio/audioStil.js"; // injectée par audioStilEinhaengen() (AudioBlase.jsx:73)
// B1/B2 (C.rel-cets qsk6) : les feuilles Team sont importées par leur composant (import "./team-b1.css"), donc absentes de `css` — lues ici
const TEAM_CSS = ["src/modules/maTeamB1/team-b1.css", "src/modules/maTeamB2/team-b2.css", "src/modules/kraftstoff/components/geld-lexoffice-vorschau-1214.css"].map((p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8")).join("\n");
import { MODUL_SUCHE_CSS } from "../modules/gemeinsam/modulSucheStil.js"; // 09.11 FUHRPARK-SUCHE : la feuille de <ModulSuche>/<ListenFilter>, posée en <style> par stilEinsetzen
import { MQ2_CSS } from "../modules/maDesign2/stil.js"; // 08.11 MA-DESIGN-2b (A) : la feuille de Plan/Stunden, posée en <style> par mq2StilEinsetzen
// KOMM (C.rel-cets rro8, B15) : la feuille de l'écran Team, importée par son module (KommTeam.jsx:21 `import "./kommRahmen.css"`) —
// Vite la pose dans <head> au chargement du module, donc absente de `css`. Lue ici comme les deux ci-dessus.
const KOMM_RAHMEN_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/kommRahmen.css"), "utf8");
// KOMM-DESIGN-9 (D1) : la feuille des rubriques de Team, importée par KommRubriken.jsx.
const KOMM_RUBRIKEN_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/kommRubriken.css"), "utf8");
// B3 / FIX-TANK (08.11) : ma-b3.css est importée par son composant (TankMa.jsx, MaterialMa.jsx : `import "./ma-b3.css"`), comme les
// feuilles Team — absente de `css`, lue ici. Témoin plus bas : sans elle, .mxb3-datei est signalée.
const B3_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/maB3/ma-b3.css"), "utf8");
// KOMM-12 (10.11) : la carte d'anniversaire du fil Alle (chat/components/GeburtstagKarte.jsx : `import "./geburtstagKarte.css"`), comme les feuilles Team.
const GEB_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/chat/components/geburtstagKarte.css"), "utf8");
// HOTFIX-KRAFT-CSS (11.11) : ma-eingang.css est importée par son composant (KraftstoffMaEingang.jsx : `import "../ma-eingang.css"`),
// comme ma-b3.css et les feuilles Team — Vite la pose au chargement du module, donc absente de `css`. Lue ici, pas d'assertion
// assouplie. Témoin plus bas : sans elle, .kme-ordnung est signalée.
const KME_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/ma-eingang.css"), "utf8");
// H-CSS-POSTFACH (12.11) : la densité téléphone du Baustellen-Postfach, posée en <style> par
// stilEinsetzen() (modules/dateien/postfachTelefon.js ; BaustellenPostfach.jsx l'appelle au montage).
import { POSTFACH_TELEFON_CSS } from "../modules/dateien/postfachTelefon.js"; import { ZVH_CSS } from "../modules/zwillingRegler/verhalten/stil.js"; /* Z1 fix 5 (13.12) : la feuille des panneaux du Zwilling dans les modules, posée en <style> par chaque panneau (clé zwilling:modul_verhalten_1213) */
// HF-FUHRPARK-ÜBERGABE (18.11, M6.FUHRPARK) : deux feuilles posées en <style> à l'exécution, donc absentes de `css` —
// FAHRZEUG_AKTE_CSS par fahrzeugAkteStil() (FahrzeugAkte.jsx, protokollAnsicht.jsx), JOSAN_CSS par josanStil() (josanSheet.jsx).
import { FAHRZEUG_AKTE_CSS } from "../modules/fuhrpark/components/fahrzeugAkteStil.js";
import { JOSAN_CSS } from "../modules/fuhrpark/josanStil.js";
// HF9 (17.11, M6.DIAG) : la feuille de l'écran LN-Zentrale premium, importée par son composant (LnZentrale.jsx:28 `import "../lnZentralePremium.css"`,
// LnZentrale importé en statique par LnManagementView.jsx:82, qui rend LnSec) — Vite la pose au chargement du module, donc absente
// de `css`. Lue ici comme les feuilles Team. Elle définit .lnp-mehr (le « Mehr » de LnSec.jsx:18), sous [data-lnp] seulement.
const LNP_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/lnZentralePremium.css"), "utf8");
// Décision 118 de M10 (05.12, D45 ; suite de B1 e10ca498d1) : la feuille du board « Unbestätigt », posée en <style> par
// boardStilEinsetzen() au premier montage de UnbestaetigtBoard.jsx — absente de `css`, lue ici comme PW_STIL. Elle définit .ub-ic et .ub-nw.
import { BOARD_CSS } from "../modules/bestaetigung/boardStil.js";
// 10.12 (M3 HOTFIX 08.12 projekte:premium_1208) : la feuille `pjp-*` des cartes Projekte, posée en <style> par ProjekteBereich.jsx
// (`{prem && <style>{PROJEKT_PREMIUM_CSS}</style>}`, racine `.pjp`) — absente de `css`, lue ici comme BOARD_CSS. Une classe qu'elle ne définit pas reste rouge.
import { PROJEKT_PREMIUM_CSS } from "../modules/projekte/projektPremium.js"; import { KONTEN_PRUEFUNG_CSS } from "../modules/stammdaten/kontenPruefungStil.js";   // Z1 HOTFIX 5 (13.12) : la feuille `khf-*` de <KontenPruefung>, posée en <style> par le composant (clé verwaltung:konten_hotfix_1213)
import { istPaieName } from "./_c3-paie/bancGarde.js";   // C3 K-BANCS-ATTRAPE 19.12
const STYLE = KONTEN_PRUEFUNG_CSS + ZVH_CSS + PROJEKT_PREMIUM_CSS + BOARD_CSS + css + PW_STIL + SUIVI_STIL + LN_DREH_STIL + MA_CABLAGE_CSS + PROJEKT_DETAIL_CSS + AUDIO_CSS + MQ2_CSS + MODUL_SUCHE_CSS + TEAM_CSS + KOMM_RAHMEN_CSS + KOMM_RUBRIKEN_CSS + B3_CSS + GEB_CSS + KME_CSS + POSTFACH_TELEFON_CSS + LNP_CSS + FAHRZEUG_AKTE_CSS + JOSAN_CSS + fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");

// UNION des feuilles MA-C1/MA-C2 (C.rel-cets, 08.11) : le Profil (ma-profil/profilStil.js) et l'hôte Einreichen (ma-einreichen/ma-c2-host.css)
// sont lus en texte ; un fichier absent de la branche compte pour vide. Posé APRÈS la ligne STYLE (qu'on ne touche pas : B1/B2/B3 la changent aussi).
const lesen = (rel) => { const f = path.resolve(process.cwd(), rel); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; };
// A 08.11 : + la feuille B3 (maB3/ma-b3.css), importée par son module (TankMa.jsx:22, MaterialMa.jsx:22) comme les feuilles Team —
// Vite la pose au chargement du module, donc absente de `css`. Une classe qu elle ne définit pas reste rouge.
const STYLE_MA = lesen("src/modules/ma-profil/profilStil.js") + lesen("src/modules/ma-einreichen/ma-c2-host.css") + lesen("src/modules/maB3/ma-b3.css")
  // KOMM-12 (09.11) : la feuille premium Team MA (src/lib/komm12-ma-premium.css), posée en <style> par komm12MaPremium.js (main.jsx:59) — absente de `css`
  + lesen("src/lib/komm12-ma-premium.css") + lesen("src/modules/kraftstoff/components/belegDatei.css")
  // T51 (12.11, M1.ba-14) : les feuilles du Nachtrag-Tracker, importées par leurs composants (TrackerCockpit.jsx & co. `import "./tracker.css"`,
  // TrackerLoseVergleich.jsx `import "./trackerLoseVergleich.css"`) — Vite les pose au chargement du module, donc absentes de `css`.
  + lesen("src/modules/projekte/components/tracker.css") + lesen("src/modules/projekte/components/trackerLoseVergleich.css")
  // DOK (14.12, projekte:dokumentation_1214) : la feuille de l'onglet « Dokumentation », importée par ProjektDokumentation.jsx (`import "./projektDoku.css"`) — absente de `css`.
  + lesen("src/modules/projekte/components/projektDoku.css")   // Tank MA (14.12, hotfix:tank_ma_premium_1214) : tank-premium-1214.css, importée par tankPremium1214.jsx (`import "./tank-premium-1214.css"`) — absente de `css`
  + lesen("src/modules/maB3/tank-premium-1214.css")
  + lesen("src/modules/projektierung/projektierung.css") + lesen("src/modules/material/components/verlustHint.css")   // M9 (29.11) : verlustHint.css, importée par VerlustMelden (complément du libellé Baustelle)
  // HF 20.11 (planung:vertrag_kontingent_durchgehend_1120) : la feuille de l'écran « Planung nach Vertrag » et du panneau de la pastille,
  // posée en <style> par stilEinsetzen() (modules/stammdaten/planungNachVertragStil.js, appelée par PlanungNachVertrag.jsx) — absente de `css`.
  + lesen("src/modules/stammdaten/planungNachVertragStil.js") + lesen("src/modules/kraftstoff/components/belegWahl.css") + lesen("src/modules/kraftstoff/components/belegKommentar.css") + lesen("src/modules/erfahrung/components/erfahrungWahl.css")
  // Z1 (13.12) : trois feuilles posées à l'exécution, donc absentes de `css` — kf-lexoffice-1212.css (import de LeitstandLexoffice.jsx:21 et
  // LexofficeVerweis.jsx:9), lnPostfachDesign1212.css (import de LnEingangTafel.jsx:45, racine `ln-p1212`), et la feuille `zrg-*` du Regler
  // (const CSS de ReglerSeite.jsx, posée en <style> ; KettenZiele.jsx n'est rendu que dans ReglerSeite.jsx:212). Une classe qu'elles ne définissent pas reste rouge.
  + lesen("src/modules/kraftstoff/kf-lexoffice-1212.css") + lesen("src/modules/ln/lnPostfachDesign1212.css") + lesen("src/modules/zwillingRegler/etape7/ReglerSeite.jsx")
  // AUTO-GELD (14.12) : geld-autopilot-1214.css, importée par GeldAutopilotKarte.jsx (racine `geld-auto`, bornée sous [data-geld-auto="1214"]).
  + lesen("src/modules/kraftstoff/geld-autopilot-1214.css")
  // HF design (13.12) : la feuille `z36-*` des raccordements 3 et 6 (Z36_CSS de zwillingRegler/r36/stil.js), posée en <style> par
  // chacun de ses cinq écrans (BilanzStunden, LehrenNebenan, RadarKurzKarte, VorschlagWirkung, WirkungsRang : `<style>{Z36_CSS}</style>`)
  // — absente de `css`, lue ici comme ReglerSeite.jsx. Une classe qu'elle ne définit pas reste rouge.
  // HOTFIX 3 (13.12) : les feuilles premium `zpl-*` / `zr-*` du Regler, posées en <style> par PremiumStil et ReglerHuelle.
  // Z1 D1 (13.12) : premium/stil.js (ZP_CSS, posée dans <head> par <ZpStil/>) — absente de `css`. Une classe qu'elle ne définit pas reste rouge.
  + lesen("src/modules/zwillingRegler/r36/stil.js") + lesen("src/modules/zwillingRegler/premium/leitstandStil.js") + lesen("src/modules/zwillingRegler/reglerPremium/stil.js") + lesen("src/modules/zwillingRegler/reglerPremium/farbeStil.js") /* Z1 FARBE-R (13.12) : posée en <style> par ReglerHuelle, clé zwilling:farbe_premium_1213 */ + lesen("src/modules/zwillingRegler/premium/stil.js") + lesen("src/modules/zwillingRegler/leitstandPremium/stil.js") + lesen("src/modules/zwillingRegler/q6/stil.js")
  + lesen("src/modules/zwillingRegler/conceptReste/reglerResteStil.js")   // Z1 fusion (13.12) : HF4 a sorti la feuille `zrr-*` de ReglerReste.jsx (ZRR_CSS, posée en <style> par ReglerReste / StoerungMelden / TitulareZiele) — lue ici
  + lesen("src/modules/zwillingRegler/leitstand/Leitstand.jsx") + lesen("src/modules/notifications/components/glockeBuendel1213.css") + lesen("src/modules/zwillingRegler/raccord7/MaZwilling.jsx") + lesen("src/modules/v2/ansicht/stil.js") + lesen("src/modules/v2/ansicht/zwilling/stil.js") + lesen("src/modules/v2/ansicht/terrain/stil.js") + lesen("src/modules/v2/ansicht/lage/stil.js") + lesen("src/modules/v2/ansicht/krise/stil.js") + lesen("src/modules/v2/ansicht/ergebnis/stil.js") + lesen("src/modules/v2/ansicht/tafel/stil.js") + lesen("src/modules/v2/ansicht/karte/stil.js") /* C2-LISTE-KARTE (19.12) : V2K_CSS, posée en <style> par OrtKarte (karte/ListeKarte.jsx) */ /* C2-ZUGANG (19.12) : V2T_CSS, posée en <style> par V2Tafel.jsx:48 (branche c2-maquette fusionnée) */ + lesen("src/modules/planspiel1215/host/pupitre/Pupitre.jsx") + lesen("src/modules/planspiel1215/host/pupitre/PultRegler.jsx")
  // PLANSPIEL-2 (18.12, pose m) : les intérieurs du Planspiel (lesen/innen/ansicht) posent leurs feuilles en <style> à l'exécution —
  // innenCss() de stil.js (jetons .pi-*, InnenAnsicht / QuartiereAnsicht / ZentraleAnsicht) et _spezial.js de PLANSPIEL-3 (.p3a-*,
  // vues spéciales Baustelle / Mitarbeiter / Wochenplan / Profil) — absentes de `css`, lues ici. Une classe qu'elles ne définissent pas reste rouge.
  + lesen("src/modules/planspiel1215/lesen/innen/ansicht/stil.js") + lesen("src/modules/planspiel1215/lesen/innen/ansicht/_spezial.js") + lesen("src/modules/planspiel1215/liste/stil.js") /* P · H6 (18.12) : LISTE_CSS (ps-liste-*, pl-*), posée en <style> par stilSetzen() de la vue Liste */
  + lesen("src/modules/v2/ansicht/dossierwarum/stil.js") /* K-DOSSIER-WARUM (19.12, b841ab01ee5) : DOSSIER_WARUM_CSS (v2dw-*), posée en <style> par DossierWarum.jsx et useDossierWarum.jsx — absente de `css`. Une classe qu'elle ne définit pas reste rouge. */;   /* V2 écrans (plan 1217) : V2E_CSS, posée en <style> par <V2Stil/> ; V2-TERRAIN (18.12) : V2T_CSS, posée en <style> par ses cartes ; R9.3 (18.12) : ERGEBNIS_CSS (v2e-eg-*), posée en <style> par V2Ergebniskontrolle.jsx */   // Z1 N3 (13.12) : glockeBuendel1213.css, importée par son composant (glockeBuendel1213.jsx `import "./glockeBuendel1213.css"`) — absente de `css`, lue ici comme les feuilles Team ; une classe `nc-bd-*` qu'elle ne définit pas reste rouge   // Q6 (13.12) : la feuille <style> du Leitstand (zlv-*), seul parent de q6/Frische.jsx   // B1+B5 (29.11) : importée par BelegAblehnen/BelegTeilannahme · M9 (29.11) : erfahrungWahl.css, importée par ErfahrungAbschnitt.jsx · C23 (17.12, accord de la coordination) : MaZwilling.jsx, sa feuille `mzw-*` (const CSS posée en <style>) sert aussi MaJumeauTeil.jsx, rendu dans ce tiroir   /* PUPITRE 1217 (fenêtre P) : PULT_CSS (Pupitre.jsx) et REGELN_CSS (PultRegler.jsx), posées dans <head> par leur stilSetzen() — les feuilles des classes pp-* de MotorPult / StoppLeiste */   // Z1 N3 (13.12) : glockeBuendel1213.css, importée par son composant (glockeBuendel1213.jsx `import "./glockeBuendel1213.css"`) — absente de `css`, lue ici comme les feuilles Team ; une classe `nc-bd-*` qu'elle ne définit pas reste rouge   // Q6 (13.12) : la feuille <style> du Leitstand (zlv-*), seul parent de q6/Frische.jsx   // B1+B5 (29.11) : importée par BelegAblehnen/BelegTeilannahme · M9 (29.11) : erfahrungWahl.css, importée par ErfahrungAbschnitt.jsx · C23 (17.12, accord de la coordination) : MaZwilling.jsx, sa feuille `mzw-*` (const CSS posée en <style>) sert aussi MaJumeauTeil.jsx, rendu dans ce tiroir


// lots 1221/1222 et V2 zeit (22.12) : feuilles posées en <style> par ces fichiers
const STYLE_1221 = ["host/innenSchicht.jsx", "host/KonzeptKrise1221.jsx", "host/QuartiereTeamBlock1221.jsx", "host/planspiel.gen.js", "host/versucheWenn1222.js"]
  .map((f) => lesen("src/modules/planspiel1215/" + f)).join("") + lesen("src/modules/v2/ansicht/zeit/V2ZeitBand.jsx");

// 26.12.2026 (MA-TELEFON) : plus de liste de feuilles à tenir à la main pour ce contrôle. _klassenOrt.js lit tout src/, dit quel fichier définit une
// classe (un sélecteur, juste avant « { ») et si ce fichier est chargé quand l'écran s'affiche. Deux questions, plus strictes qu'avant :
//   ① la classe existe-t-elle ?   ② sa feuille est-elle là ? (sinon l'écran s'affiche nu, comme le bouton « Im Zwilling » jusqu'au 26.12.)
const ORT = klassenOrt(SRC, (f) => istPaieName(path.relative(process.cwd(), f)));
// Relus un par un : la feuille arrive autrement qu'en important le fichier. Une entrée de trop rougit aussi.
const FEUILLE_ANDERSWO = {
  "modules/dispoteam/audio/AudioIcon.jsx: .dta-ic": "un <svg> qui porte sa taille ; la feuille ne fait que display:block",
  "modules/gemeinsam/ImBlock.jsx: .gu-kopf": "ne paraît que dans <EinBlock>, qui charge ganzUnten.css", "modules/gemeinsam/ImBlock.jsx: .gu-innen": "idem", "modules/gemeinsam/ImBlock.jsx: .eb-woher": "idem",
  "modules/kraftstoff/components/KraftstoffDossier.jsx: .tkp-zeile": "seulement demandé par TankMa.jsx (karte, leerZeile), qui charge tank-premium-1214.css",
  "modules/ma/PsaAusgabeUnterschreiben.jsx: .mx-prof-sm": "dans le Profil de l'app MA, qui pose PROFIL_STIL",
  "modules/wilyPlattform1224/teile/Marke.jsx: .wpl-w": "un <svg> qui porte sa taille ; Warten.jsx la règle elle-même (.wpl-warten-leiste svg)",
  "modules/wilyTeam1224/WilyFaden.jsx: .wtb-leiste": "seulement au bureau : buero.leiste arrive avec buero/buero.css",
};
// Les pièces de l'ancien Planspiel et de l'ancienne V2 : la page qui les tient pose la feuille (WennEins1222.jsx, altbau.css.js, v2/ansicht/stil.js, zeit/V2ZeitBand.jsx).
const FEUILLE_VOM_WIRT = [[/^modules\/planspiel1215\/host\//, /^(?:we|pl)-/], [/^modules\/v2\//, /^v2[ez]-/]];

function jsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.name.startsWith(".")) return [];   // fichiers temporaires d'autres bancs (.basis-ruhig-*.jsx), créés puis effacés pendant la suite
    if (istPaieName(path.relative(process.cwd(), f))) return [];   // C3 K-BANCS-ATTRAPE 19.12 : paie (« lohn » n’importe où, casse ignorée) écartée par le NOM, ni parcourue ni lue
    if (e.isDirectory()) return e.name === "__tests__" ? [] : jsx(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

// Utilitaires de mise en page fournis par le navigateur ou posés par
// d'autres bibliothèques — hors du CSS maison, donc hors de ce contrôle.
const FREMD = new Set(["grow", "on", "sm", "big", "wrap",
  // 23.12.2026 (K1), relus : un simple paragraphe ou une enveloppe, sans mise en forme voulue ; le parent donne la police et la couleur
  "pab-weg-ganz", "pab-ohne", "p22-leer", "pdg-ersatz", "pm-std", "vf-andere", "zp-leise",
  // 26.12.2026 (MA-TELEFON), relus : une enveloppe ; ce qu'elle contient ou ce qui la tient (`.ts-kopf button`, `.abn-liste>li`, `.sch-ende h3`) est mis en forme
  "ln-lage", "ts-zu", "ts-an-wily", "lgn-h-schienen", "aufb", "sch-ende-text", "abn-buendel", "ez-zahl-huelle", "ez-mehrere",
  "pu-quartier-bild"]);   // ancre du <svg> : mis en forme par `.pu-quartier .pu-bild svg` (nurBild.jsx)

describe("chaque classe écrite en clair existe dans la feuille de style", () => {
  it("aucun écran n'utilise une classe qui n'a jamais été définie", () => {
    const fehlend = [], gebraucht = [];
    for (const f of jsx(SRC)) {
      const src = fs.readFileSync(f, "utf8");
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      // On ne juge que les classes SEULES sur leur élément. Un modificateur
      // posé à côté d'une classe définie (`tbl bst-days`, `kf-lt vlf`) est
      // légitime : la mise en forme vient de l'autre. Le défaut à attraper,
      // c'est l'élément qui n'a QUE cette classe — et donc aucun style.
      const tokens = new Set();
      // Un élément qui porte AUSSI un `style={{…}}` est mis en forme sur
      // place : sa classe n'est qu'une ancre (test, sélecteur descendant).
      const allein = (liste, apres) => {
        const t = liste.split(/\s+/).filter(Boolean);
        // (on regarde la suite brute : un onClick contient souvent un `>`,
        //  s'arrêter au premier ferait manquer le style de la ligne d'après)
        if (t.length === 1 && !/\bstyle=\{\{/.test(apres.slice(0, 240))) tokens.add(t[0]);
      };
      for (const m of src.matchAll(/className="([^"{}]*)"/g))
        allein(m[1], src.slice(m.index + m[0].length));
      for (const m of src.matchAll(/className=\{"([^"]*)"/g))
        allein(m[1], src.slice(m.index + m[0].length));
      for (const k of tokens) {
        if (FREMD.has(k)) continue;
        if (k.endsWith("-")) continue;                 // préfixe construit
        if (!/^[a-z][a-z0-9-]{2,}$/.test(k)) continue; // ids, variables, camelCase
        // Certains écrans portent leur propre <style> (AuthGate, fenêtres
        // d'impression) : la définition peut vivre dans le fichier lui-même.
        const re = new RegExp(`\\.${k}(?![a-z0-9-])`);
        if (ORT.wo.has(k)) gebraucht.push([f, rel, k]);
        if (!re.test(STYLE) && !re.test(STYLE_MA) && !re.test(STYLE_1221) && !ORT.wo.has(k) && !re.test(src)) fehlend.push(`${rel}: .${k}`);
      }
    }
    expect([...new Set(fehlend)],
      "ces classes n'existent pas : le texte s'affiche sans mise en forme, sans erreur")
      .toEqual([]);
    // ② la feuille est-elle chargée avec l'écran ? `css` (styles.js) l'est toujours.
    const start = path.join(SRC, "main.jsx"), sicher = ORT.sicher(start), immer = ORT.mit(path.join(SRC, "styles.js")), nach = new Map(), nackt = [];
    const spaeter = (f) => { if (!nach.has(f)) { const s = new Set(); for (const g of ORT.mit(f)) for (const y of ORT.faul.get(g)) for (const z of ORT.mit(y)) s.add(z); nach.set(f, s); } return nach.get(f); };   // la feuille vient avec la pièce que cet écran charge lui-même
    for (const [f, rel, k] of gebraucht) {
      const da = sicher.get(f); if (!da) continue;   // aucun écran ne mène à ce fichier
      if (FEUILLE_VOM_WIRT.some(([wo, was]) => wo.test(rel) && was.test(k))) continue;
      const wo = [...ORT.wo.get(k)]; if (wo.some((x) => da.has(x) || immer.has(x)) || wo.some((x) => spaeter(f).has(x))) continue;
      nackt.push(`${rel}: .${k}`);
    }
    expect([...new Set(nackt)].sort(), "la classe existe, mais l'écran ne charge pas sa feuille : il s'affiche nu").toEqual(Object.keys(FEUILLE_ANDERSWO).sort());
  }, 120000);   // parcourt tout src/ : plus de 20 s sous charge

  it("TÉMOIN · une règle, pas un simple mot : querySelector, commentaire de code et objet JS ne définissent rien", () => {
    expect([...regeln(".a-eins,.b-zwei>i{color:red}@media (max-width:1px){.c-drei:hover{top:0}}", true)]).toEqual(["a-eins", "b-zwei", "c-drei"]);
    expect([...regeln("const S = `.d-vier{top:0}`; el.querySelector('.e-fuenf'); for (const x of o.liste) { y = { a: o.wert }; } if (o.da) { }", false)]).toEqual(["d-vier"]);
    expect(ORT.wo.has("kf-zahlen-die-es-nie-gab")).toBe(false);
  });

  it("TÉMOIN · le banc lit zwillingRegler/r36/stil.js : sans cette feuille, .z36-kopf est signalée ; retirer sa règle la fait rougir", () => {
    const Z36 = lesen("src/modules/zwillingRegler/r36/stil.js");
    const re = /\.z36-kopf(?![a-z0-9-])/;
    expect(re.test(STYLE_MA), "la règle .z36-kopf est dans la feuille lue").toBe(true);
    expect(re.test(STYLE + STYLE_MA.replace(Z36, "")), "sans r36/stil.js, la classe est introuvable (banc rouge)").toBe(false);
    expect(re.test(STYLE_MA.replace(/\.z36-kopf/g, ".z36-xxx")), "règle retirée → rouge").toBe(false);
  });

  it("TÉMOIN · le banc lit innen/ansicht/stil.js : sans cette feuille, .pi-krumel est signalée ; retirer sa règle la fait rougir", () => {
    const PI = lesen("src/modules/planspiel1215/lesen/innen/ansicht/stil.js");
    const re = /\.pi-krumel(?![a-z0-9-])/;
    expect(re.test(STYLE_MA), "la règle .pi-krumel est dans la feuille lue").toBe(true);
    expect(re.test(STYLE + STYLE_MA.replace(PI, "")), "sans stil.js, la classe est introuvable (banc rouge)").toBe(false);
    expect(re.test(STYLE_MA.replace(/\.pi-krumel/g, ".pi-xxx")), "règle retirée → rouge").toBe(false);
  }); it("TÉMOIN · le banc lit liste/stil.js (P · H6) : sans cette feuille, .ps-liste-wahl est signalée ; retirer sa règle la fait rougir", () => { const LI = lesen("src/modules/planspiel1215/liste/stil.js"), re = /\.ps-liste-wahl(?![a-z0-9-])/; expect(re.test(STYLE_MA), "la règle .ps-liste-wahl est dans la feuille lue").toBe(true); expect(re.test(STYLE + STYLE_MA.replace(LI, "")), "sans liste/stil.js, la classe est introuvable (banc rouge)").toBe(false); expect(re.test(STYLE_MA.replace(/\.ps-liste-wahl/g, ".ps-liste-xxx")), "règle retirée → rouge").toBe(false); });

  it("TÉMOIN · le banc lit ma-b3.css : sans cette feuille, .mxb3-datei est signalée ; retirer sa règle la fait rougir", () => {
    const re = /\.mxb3-datei(?![a-z0-9-])/;
    expect(re.test(STYLE), "la règle .mxb3-datei est dans la feuille lue").toBe(true);
    expect(re.test(STYLE.replace(B3_CSS, "")), "sans ma-b3.css, la classe est introuvable (banc rouge)").toBe(false);
    expect(re.test(STYLE.replace(/\.mxb3-datei/g, ".mxb3-xxx")), "règle retirée → rouge").toBe(false);
  });

  it("TÉMOIN · le banc lit lnZentralePremium.css : sans cette feuille, .lnp-mehr est signalée ; retirer sa règle la fait rougir", () => {
    const re = /\.lnp-mehr(?![a-z0-9-])/;
    expect(re.test(STYLE), "la règle .lnp-mehr est dans la feuille lue").toBe(true);
    expect(re.test(STYLE.replace(LNP_CSS, "")), "sans lnZentralePremium.css, la classe est introuvable (banc rouge)").toBe(false);
    expect(re.test(STYLE.replace(/\.lnp-mehr/g, ".lnp-xxx")), "règle retirée → rouge").toBe(false);
  });

  it("TÉMOIN · le banc lit ma-eingang.css : sans cette feuille, .kme-ordnung est signalée ; retirer sa règle la fait rougir", () => {
    const re = /\.kme-ordnung(?![a-z0-9-])/;
    expect(re.test(STYLE), "la règle .kme-ordnung est dans la feuille lue").toBe(true);
    expect(re.test(STYLE.replace(KME_CSS, "")), "sans ma-eingang.css, la classe est introuvable (banc rouge)").toBe(false);
    expect(re.test(STYLE.replace(/\.kme-ordnung/g, ".kme-xxx")), "règle retirée → rouge").toBe(false);
  });

  it("TÉMOIN · le banc lit les feuilles Fuhrpark injectées : sans elles, .fz-akte-formular et .jf-kopf sont signalées", () => {
    for (const [k, feuille] of [["fz-akte-formular", FAHRZEUG_AKTE_CSS], ["jf-kopf", JOSAN_CSS]]) {
      const re = new RegExp(`\\.${k}(?![a-z0-9-])`);
      expect(re.test(STYLE), `la règle .${k} est dans la feuille lue`).toBe(true);
      expect(re.test(STYLE.replace(feuille, "")), `sans sa feuille, .${k} est introuvable (banc rouge)`).toBe(false);
    }
  });

  // MA-13 : le témoin porte sur .mx-team-huelle et non plus sur .mx-team-fab. La raison n'est pas un
  // assouplissement : le plein écran de Team (html[data-ma-team-voll], feuille fabriquée ma-app.js) replace
  // le FAB, donc .mx-team-fab vit maintenant dans DEUX feuilles et ne peut plus témoigner que l'on lit
  // celle-ci. .mx-team-huelle n'est écrite que dans team-b1.css. Les trois mêmes serments, aussi stricts.
  it("TÉMOIN · le banc lit team-b1.css : sans cette feuille, une classe .mx-team-* est signalée ; retirer sa règle la fait rougir", () => {
    const re = /\.mx-team-huelle(?![a-z0-9-])/;
    expect(re.test(STYLE), "la règle .mx-team-huelle est dans la feuille lue").toBe(true);
    expect(re.test(STYLE.replace(TEAM_CSS, "")), "sans les feuilles Team, la classe est introuvable (banc rouge)").toBe(false);
    expect(re.test(STYLE.replace(/\.mx-team-huelle/g, ".mx-team-xxx")), "règle retirée → rouge").toBe(false);
  });
});
