// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC · S68.
//
//  « Dokumentprüfung : Notiz und Anforderung ». Le 68.fix.json porte huit
//  lignes de `repariert`. La première — L'ÉCRAN LUI-MÊME, la boîte
//  `DokumentPruefDialog` construite de zéro — n'a pour `beweis` que :
//
//     « eslint 0 ; data-testid pruefen-<id>, pruef-status, pruef-notiz,
//       pruef-anfordern-<id>, pruef-speichern, stand-notiz-<id> pour la
//       sonde SCHIRM »
//
//  C'est-à-dire : une promesse faite à une sonde. Or Wilfrid a tranché le
//  05.09 à 11 h 30 — « tout ce qui reste se fait À BLANC […] jamais sur
//  l'application ». La sonde qui devait lire ces six repères ne sera pas
//  rejouée. Sans banc, la boîte de S68 n'est donc tenue par RIEN : ni par
//  l'écran (plus de mesure), ni par le code (eslint ne juge pas une absence).
//
//  CE BANC LA TIENT, sans navigateur : il lit le TEXTE de la boîte et celui de
//  l'écran qui la monte, comme la maison le fait déjà pour ses écrans partagés.
//  Il mesure quatre choses, et rien de plus :
//    ① la boîte EXISTE et porte les cinq champs que le scénario nomme ;
//    ② le Datencenter l'OUVRE (bouton 🔍 Prüfen sur chaque ligne) ;
//    ③ « prüfen » n'est pas « bearbeiten » : la boîte ne touche ni au fichier,
//       ni à sa catégorie — elle ne connaît que le stand et la note ;
//    ④ ses mots vivent dans les cinq langues.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import auto from "../../../i18n.auto.js";

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const BOITE = lis("../components/DokumentPruefDialog.jsx");
const VUE = lis("../components/DatencenterView.jsx");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

describe("S68 ① — la boîte de Prüfung existe et porte ses cinq champs", () => {
  it("elle est un composant à part entière, avec ses quatre crochets d'appelant", () => {
    expect(BOITE).toContain(
      "export default function DokumentPruefDialog({ dok, akteur = \"\", onStand, onAnfordern, onClose, toast })");
  });

  it("le STAND se choisit dans la liste officielle — jamais une liste recopiée", () => {
    // `BEARB_STATUS` vient de logic.js : un second catalogue d'états dans
    // l'écran aurait dérivé du magasin au premier ajout.
    expect(BOITE).toContain('import { BEARB_STATUS, bearbMeta, katMeta, traegerVon } from "../logic.js"');
    expect(BOITE).toContain('data-testid="pruef-status"');
    expect(BOITE).toContain("BEARB_STATUS.map((st) =>");
  });

  it("la NOTE est un vrai champ de texte, et elle explique à qui vient après", () => {
    expect(BOITE).toContain('data-testid="pruef-notiz"');
    expect(BOITE).toContain('{tt("Notiz zur Prüfung")}');
    expect(BOITE).toContain(
      "Notiz und Stand gehören zusammen: sie sagen dem nächsten Kollegen, warum diese Datei noch offen ist.");
  });

  it("la VALIDITÉ se lit en allemand, jamais en ISO brut (le faux rouge du 04.09)", () => {
    // 48.fix ② nommait ce reste : « 2026-09-09 » à l'écran d'un homme.
    // `berlinDatum` est la seule autorité de format du dépôt.
    expect(BOITE).toContain('import { berlinDatum } from "../../../lib/dates.js"');
    expect(BOITE).toContain('data-testid="pruef-gueltig"');
    expect(BOITE).toContain('{dok.gueltigBis ? berlinDatum(dok.gueltigBis) : tt("ohne Ablaufdatum")}');
  });

  it("RÉCLAMER n'existe QUE pour une pièce qui appartient à quelqu'un", () => {
    // Un bouton qui existe et ne fait rien est pire qu'un bouton absent.
    expect(BOITE).toContain("const traeger = traegerVon(dok);");
    expect(BOITE).toContain("{traeger &&");
    expect(BOITE).toContain('data-testid={"pruef-anfordern-" + dok.id}');
  });

  it("et la boîte a ses deux sorties : enregistrer, ou renoncer", () => {
    expect(BOITE).toContain('data-testid="pruef-speichern"');
    expect(BOITE).toContain('{tt("Abbrechen")}');
  });
});

describe("S68 ② — le Datencenter ouvre la boîte, et relit le stand à chaque rendu", () => {
  it("chaque ligne porte son bouton 🔍 Prüfen", () => {
    expect(VUE).toContain('data-testid={"pruefen-" + d.id}');
    expect(VUE).toContain('onClick={() => setPruefen(d)}>🔍 {tt("Prüfen")}</button>');
  });

  it("la boîte est montée sur la pièce RELUE, jamais sur la photo du clic", () => {
    // Un collègue peut avoir écrit entre-temps : la boîte RELIT la liste du
    // hook, elle ne se monte pas sur l'objet capturé au clic.
    //
    // 16.10.2026 · BUGS-947 S102-8 — la liste relue était `dz.sichtbar`, qui
    // porte le filtre de la SOUS-CHAÎNE du champ de recherche. Une pièce
    // trouvée par le TEXTE seul (WORTLAUT 455 : la table part de
    // `sichtbarOhneSuche`) n'y figure pas : la boîte retombait justement sur
    // la photo du clic, c'est-à-dire sur ce que ce banc interdit. Elle relit
    // `dz.meine`, la liste du DROIT — aussi vivante (même source de données,
    // même rendu), sans le filtre de recherche, et le voile de n°468 y tient
    // (hooks.js : `nurMeineKategorien` / `nurSichtbareKategorien`).
    //
    // CE QUE LE BANC GARDE, inchangé : la lecture est une RECHERCHE dans une
    // liste du hook, par l'identifiant du clic, et la photo n'est qu'un
    // dernier recours.
    expect(VUE).toContain('import DokumentPruefDialog from "./DokumentPruefDialog.jsx"');
    expect(VUE).toContain("dok={dz.meine.find((x) => x.id === pruefen.id) || pruefen}");
    // La photo du clic ne sert QUE de repli : elle n'est jamais la source.
    expect(VUE).not.toContain("dok={pruefen}");
    // Et la liste relue n'est pas celle que la recherche rétrécit.
    expect(VUE).not.toContain("dz.sichtbar.find((x) => x.id === pruefen.id)");
  });

  it("les deux gestes de la boîte repartent vers les portes du module, pas vers un calcul d'écran", () => {
    expect(VUE).toContain("onStand={(id, st, wer, notiz) => dz.bearbStatusSetzen(id, st, wer, notiz)}");
    expect(VUE).toContain("onAnfordern={(d, wer, notiz) => dz.unterlageAnfordern(d, wer, notiz)}");
  });

  it("et la note se relit SUR la ligne, une fois la boîte refermée", () => {
    expect(VUE).toContain('data-testid={"stand-notiz-" + d.id}');
  });
});

describe("S68 ③ — prüfen n'est pas bearbeiten : le sol reste le sol", () => {
  it("la boîte ne connaît NI le renommage, NI la catégorie, NI la corbeille", () => {
    // Le scénario le dit et 68.fix le répète : « ni la note ni la demande ne
    // touchent le fichier, sa source, ni la couche document du centre ».
    // La boîte n'a donc aucun chemin vers ces portes-là.
    for (const interdit of ["dokumentSpeichern", "dokumentLoeschen", "umbenennen",
      "kategorieSetzen", "wiederherstellen"]) {
      expect(BOITE, `la boîte de Prüfung ne doit pas connaître ${interdit}`)
        .not.toContain(interdit);
    }
  });

  it("elle n'écrit que par les deux crochets que l'appelant lui donne", () => {
    // Aucun import de repository : une boîte qui écrirait seule échapperait
    // aux gardes de rôle du module.
    expect(BOITE).not.toContain("repository.js");
    expect(BOITE).toContain("onStand(");
    expect(BOITE).toContain("onAnfordern(");
  });

  it("réclamer une pièce est une DÉCISION : frage() avant l'envoi", () => {
    expect(BOITE).toContain('import { frage } from "../../../lib/frage.js"');
    expect(BOITE).toContain('titel: tt("Dokument beim Mitarbeiter anfordern?")');
    expect(BOITE).toContain('okLabel: tt("Anforderung senden")');
    expect(BOITE).toContain("if (!a || !a.ok) return;");
  });

  it("et un refus de la porte ne se raconte JAMAIS comme un envoi", () => {
    // n°250 ⑥ : le magasin refuse en silence. L'écran, lui, doit parler —
    // dire « envoyé » quand rien n'est parti est le pire des deux.
    expect(BOITE).toContain("if (!r) { toast && toast(tt(\"Anforderung nicht gesendet");
    expect(BOITE).toContain('toast && toast(tt("Anforderung gesendet — im Verlauf dokumentiert."))');
  });
});

describe("S68 ④ — les mots de la boîte vivent dans les cinq langues", () => {
  it("aucun mot neuf n'est resté en allemand chez le lecteur", () => {
    const mots = ["Dokument prüfen", "Bearbeitungsstand", "Notiz zur Prüfung",
      "Dokument anfordern", "ohne Ablaufdatum", "gültig bis"];
    for (const m of mots) {
      for (const l of LANGUES) expect(auto[l], `${l} · ${m}`).toHaveProperty(m);
    }
  });
});
