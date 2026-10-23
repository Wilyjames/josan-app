// ============================================================
//  BUGS-947 · L08 · PREMIER PAQUET DE MEDIUM — dateien et datencenter.
//
//  Sept defauts, mesures ensemble parce qu'ils partagent une seule faute de
//  forme : UN ECRAN QUI ANNONCE CE QU'IL N'A PAS FAIT, ou un magasin qui
//  classe une piece la ou personne ne la lira.
//
//   S100-5  le plan portait « RE ✓ » sans aucune Zuordnung derriere.
//   S101-1  un document heritait de l'etat d'ecran du precedent.
//   S101-4  `zielBefund` avait sa propre definition du jour planifie.
//   S101-5  une seule borne de periode desarmait le filtre entier.
//   S101-6  la surcharge des droits n'arrivait jamais a la porte de depot.
//   S102-1  le journal pouvait emporter une photo a la poubelle avec lui.
//   S103-3  la boite de Pruefung disait « gespeichert » sur un refus.
//   S103-4  (le meme defaut, cite deux fois par le rapport)
//   S103-6  un chantier ecrit de deux facons faisait deux groupes incomplets.
//   S104-7  une piece archivee sans categorie etait invisible pour TOUS.
//
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb, bisMarke, bisDeps } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { zielBefund } from "../../../modules/dateien/logic.js";
import { dateienRepository, DATEIEN_STATUS_KEY, BAUSTELLENFOTOS_KEY } from "../../../modules/dateien/repository.js";
import { sammleDokumente, nurSichtbareKategorien, sichtbareKategorien, KATEGORIEN } from "../../../modules/datencenter/logic.js";

const src = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const POSTFACH = src("../../../modules/dateien/components/BaustellenPostfach.jsx");
const ANSICHT = src("../../../modules/dateien/components/DokumentAnsicht.jsx");
const PRUEFDIALOG = src("../../../modules/datencenter/components/DokumentPruefDialog.jsx");
const PRUEFUNG = src("../../../modules/datencenter/components/DokumentPruefung.jsx");
const LOHNEXPORT = src("../../../modules/dateien/lohnexport.js");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

// ------------------------------------------------------------
describe("S100-5 · la porte d'abord, la marque du plan ensuite", () => {
  it("`zeitraumZuordnen` precede la boucle qui pose rechnr et la croix RE", () => {
    const i = POSTFACH.indexOf("const addRechnung = async () => {");
    expect(i).toBeGreaterThan(0);
    const bloc = koerperAb(POSTFACH, i);
    const porte = bloc.indexOf("await rechnungRepository.zeitraumZuordnen({");
    const marque = bloc.indexOf("b.rechnr = n;");
    expect(porte, "la porte est appelee").toBeGreaterThan(0);
    expect(marque, "la marque est posee").toBeGreaterThan(0);
    expect(porte, "et la marque ne se pose qu'apres que la porte a tenu").toBeLessThan(marque);
  });

  it("le `catch` ne revient sur rien — c'est pourquoi l'ordre est la seule garde", () => {
    const i = POSTFACH.indexOf("const addRechnung = async () => {");
    const bloc = koerperAb(POSTFACH, i);
    expect(bloc).toContain('toast && toast(tt("Zuordnung fehlgeschlagen"), "err");');
    expect(bloc, "aucun retour arriere n'est tente, et il n'en faut plus")
      .not.toMatch(/b\.rechnr = ""/);
  });
});

// ------------------------------------------------------------
describe("S101-1 · l'ecran d'un document oublie le document d'avant", () => {
  it("il compare l'identite de la piece d'un rendu a l'autre", () => {
    expect(ANSICHT).toContain('const stueckId = dokument && dokument.id != null ? String(dokument.id) : "";');
    expect(ANSICHT).toContain("const [gesehenId, setGesehenId] = useState(stueckId);");
    expect(ANSICHT).toContain("if (stueckId && stueckId !== gesehenId) {");
  });

  it("et il remet a zero les ONZE etats d'ecran, pas trois sur onze", () => {
    const i = ANSICHT.indexOf("if (stueckId && stueckId !== gesehenId) {");
    const bloc = ANSICHT.slice(i, ANSICHT.indexOf("}", ANSICHT.indexOf("setSammel(\"\");", i)) + 1);
    for (const geste of ["setLaeuft(false)", 'setRefusText("")', 'setMeinRefus("")',
      "setAnsicht(null)", "setZeichnen(null)", "setLeser(null)", "setKundePad(null)",
      'setBauueRefus("")', "setBearbeiten(false)", "setAbgewaehlt(new Set())", 'setSammel("")']) {
      expect(bloc, `${geste} fait partie de la remise a zero`).toContain(geste);
    }
  });

  it("la regle est posee dans l'ECRAN, donc elle vaut pour ses trois hotes", () => {
    // Aucun des trois ne passe de `key` : c'est le constat qui justifie de
    // reparer ici plutot que chez un seul appelant.
    for (const hote of ["../../../modules/phasec/PhaseCSchirme.jsx",
      "../../../components/MaDokument.jsx",
      "../../../modules/projekte/components/KontrolleVorbereiten.jsx"]) {
      const t = src(hote);
      const i = t.indexOf("<DokumentAnsicht");
      expect(i, `${hote} monte bien cet ecran`).toBeGreaterThan(0);
      expect(bisMarke(t, i, "/>"), `${hote} ne passe toujours pas de key`).not.toContain("key=");
    }
  });
});

// ------------------------------------------------------------
describe("S101-4 et S101-5 · le jour planifie, et les bornes de la periode", () => {
  const BS = "Musterbahnhof Nord";
  /** Une semaine du lundi 01.06.2026. `tage` : les jours a garnir. */
  const woche = (garnir) => {
    const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", re: "", status: "" }));
    for (const [d, D] of Object.entries(garnir)) days[d] = { ...days[d], ...D };
    return [{ tag: "01.06-07.06.26", monday: new Date(2026, 5, 1).toISOString(),
      blocks: [{ titles: Array(7).fill(BS), days, pers: [], mat: [] }] }];
  };

  it("S101-4 · un jour planifie par la seule MARQUE obtient sa cible", () => {
    // Ni heure, ni client, ni ANR : seulement `marken.geplant`. C'est bien un
    // jour au plan — `tagGeplant` le dit, et le reste du fichier s'y fie.
    const w = woche({ 2: { marken: { geplant: true } } });
    const r = zielBefund(w, { name: BS });
    expect(r.ziele.length, "le chantier est une cible").toBe(1);
    expect(r.ziele[0].tage, "et c'est bien le mercredi").toEqual([2]);
  });

  it("S101-4 · les jours ordinaires restent des cibles — rien n'a ete perdu", () => {
    const w = woche({ 1: { uhrzeit: "07:00-15:00" }, 3: { kunde: "Musterkunde" }, 4: { anr: "A-1000" } });
    expect(zielBefund(w, { name: BS }).ziele[0].tage).toEqual([1, 3, 4]);
  });

  it("S101-5 · un `von` SEUL filtre vraiment", () => {
    const w = woche({ 0: { uhrzeit: "07:00-15:00" }, 1: { uhrzeit: "07:00-15:00" },
      4: { uhrzeit: "07:00-15:00" } });
    // Du jeudi 04.06 : le lundi 01 et le mardi 02 tombent dehors.
    const r = zielBefund(w, { name: BS, vonISO: "2026-06-04" });
    expect(r.ziele[0].tage, "seul le jeudi reste").toEqual([4]);
  });

  it("S101-5 · un `bis` SEUL filtre vraiment", () => {
    const w = woche({ 0: { uhrzeit: "07:00-15:00" }, 4: { uhrzeit: "07:00-15:00" } });
    const r = zielBefund(w, { name: BS, bisISO: "2026-06-02" });
    expect(r.ziele[0].tage, "seul le lundi reste").toEqual([0]);
  });

  it("S101-5 · les deux bornes ensemble marchent comme avant", () => {
    const w = woche({ 0: { uhrzeit: "07:00-15:00" }, 2: { uhrzeit: "07:00-15:00" },
      5: { uhrzeit: "07:00-15:00" } });
    const r = zielBefund(w, { name: BS, vonISO: "2026-06-02", bisISO: "2026-06-04" });
    expect(r.ziele[0].tage).toEqual([2]);
  });

  it("S101-5 · sans aucune borne, tous les jours planifies entrent", () => {
    const w = woche({ 0: { uhrzeit: "07:00-15:00" }, 5: { uhrzeit: "07:00-15:00" } });
    expect(zielBefund(w, { name: BS }).ziele[0].tage).toEqual([0, 5]);
  });
});

// ------------------------------------------------------------
describe("S101-6 · la surcharge des droits arrive a la porte de depot", () => {
  it("la porte lit la surcharge postee par la maison", () => {
    expect(LOHNEXPORT).toContain('import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";');
    expect(LOHNEXPORT).toContain("const ablageRechte = (schreibRechte) =>");
    expect(LOHNEXPORT).toContain("(schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte)");
  });

  it("`hinterlegen` la recoit et la TRANSMET — c'etait tout le defaut", () => {
    expect(LOHNEXPORT).toContain('async hinterlegen(eintrag, { akteur = "", drole = "", schreibRechte } = {}) {');
    expect(LOHNEXPORT).toContain("if (!darfAblegen(drole, ablageRechte(schreibRechte))) return null;");
    expect(LOHNEXPORT, "l'appel a un seul argument est parti").not.toContain("if (!darfAblegen(drole)) return null;");
  });

  it("et la porte que les huit boutons appellent la fait traverser aussi", () => {
    expect(LOHNEXPORT).toContain('export async function lohnExportAblegen(art, ref, { inhalt = null, akteur = "", drole = "", schreibRechte } = {}) {');
    expect(LOHNEXPORT).toContain("{ akteur, drole, schreibRechte }");
  });
});

// ------------------------------------------------------------
describe("S102-1 · le journal n'emporte plus la photo avec lui", () => {
  const KASTEN = "KW23|0";
  const FOTO = { id: "bau-1", fileId: "file:bau-1", name: "Wandaufbau.jpg", von: "Ida", ts: "2026-06-01T08:00:00.000Z" };

  it("les SEPT `logEreignis` de ce depot sont desormais tous sous un `try`", () => {
    const REPO = src("../../../modules/dateien/repository.js").split("\n");
    const nus = [];
    REPO.forEach((l, i) => {
      if (!/^\s*await logEreignis\(\{/.test(l)) return;
      // La ligne qui precede un appel garde est `try {` — c'est la forme des
      // cinq appels que ce depot gardait deja.
      if (!/^\s*try \{\s*$/.test(REPO[i - 1] || "")) nus.push(i + 1);
    });
    expect(REPO.filter((l) => /^\s*await logEreignis\(\{/.test(l)).length,
      "les sept appels sont bien la").toBe(7);
    expect(nus, `appels nus restants aux lignes ${JSON.stringify(nus)}`).toEqual([]);
  });

  it("un retrait de photo passe par la corbeille, et le suivi est nettoye", async () => {
    MEM[BAUSTELLENFOTOS_KEY] = { [KASTEN]: [FOTO] };
    await dateienRepository.statusSetzen("bau-1", "bearbeitet", "Ida", "verwaltung");
    expect(MEM[DATEIEN_STATUS_KEY]["bau-1"].status).toBe("bearbeitet");

    await dateienRepository.fotoLoeschen(KASTEN, "bau-1", "Ida", "verwaltung", "Falscher Kasten");
    expect((MEM[BAUSTELLENFOTOS_KEY][KASTEN] || []).length, "la photo quitte le dossier").toBe(0);
    const korb = await sGet("state:baustellenfotos_papierkorb", []);
    expect(korb.map((f) => f.id), "et elle est A LA CORBEILLE, donc recuperable").toContain("bau-1");
    expect(MEM[DATEIEN_STATUS_KEY]["bau-1"], "le suivi ne survit pas a la piece").toBeFalsy();
  });

  it("la photo se recupere depuis la corbeille", async () => {
    MEM[BAUSTELLENFOTOS_KEY] = { [KASTEN]: [FOTO] };
    await dateienRepository.fotoLoeschen(KASTEN, "bau-1", "Ida", "verwaltung", "Falscher Kasten");
    const zurueck = await dateienRepository.fotoWiederherstellen(KASTEN, "bau-1",
      { wer: "Ida", drole: "verwaltung", grund: "Doch richtig" });
    expect(zurueck, "le retour rend la piece a son appelant").toBeTruthy();
    expect((MEM[BAUSTELLENFOTOS_KEY][KASTEN] || []).map((f) => f.id)).toContain("bau-1");
  });
});

// ------------------------------------------------------------
describe("S103-3 et S103-4 · la boite de Pruefung ne dit plus « gespeichert » sur un refus", () => {
  it("elle lit la reponse de la porte et refuse de se fermer sans elle", () => {
    expect(PRUEFDIALOG).toContain("const r = await onStand(dok.id, status, akteur, notiz);");
    expect(PRUEFDIALOG).toContain('if (!r) { toast && toast(tt("Keine Berechtigung für dieses Dokument"), "warn"); return; }');
    const i = PRUEFDIALOG.indexOf("const r = await onStand(");
    const refus = PRUEFDIALOG.indexOf("if (!r) {", i);
    const succes = PRUEFDIALOG.indexOf('tt("Bearbeitungsstand gespeichert.")', i);
    expect(refus, "le refus precede le mot de succes").toBeLessThan(succes);
  });

  it("la clef du refus est deja traduite dans les cinq langues", () => {
    const i18n = src("../../../i18n.auto.js");
    expect(i18n.split(JSON.stringify("Keine Berechtigung für dieses Dokument") + ": ").length - 1).toBe(5);
  });

  it("premisse : la porte rend bien `null` sur un refus, et un objet sur un NO-OP", async () => {
    // C'est ce qui rend le test `!r` juste : reposer le meme statut n'est pas
    // un refus, et il ne doit pas afficher le mot du refus.
    const refus = await dateienRepository.statusSetzen("d-1", "bearbeitet", "X", "material");
    expect(refus, "« material » n'ecrit pas le domaine dateien").toBeFalsy();
    const ok = await dateienRepository.statusSetzen("d-1", "bearbeitet", "Ida", "verwaltung");
    expect(ok, "une ecriture rend l'overlay").toBeTruthy();
    const noop = await dateienRepository.statusSetzen("d-1", "bearbeitet", "Ida", "verwaltung");
    expect(noop, "et un no-op le rend AUSSI — il n'est pas un refus").toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("S103-6 · un chantier ne fait qu'UN groupe, quelle que soit son orthographe", () => {
  it("l'index est normalise et le libelle vient de la planification", () => {
    expect(PRUEFUNG).toContain("const nameVon = new Map();");
    expect(PRUEFUNG).toContain("const b = roh && nameVon.get(roh.toLowerCase());");
    expect(PRUEFUNG, "l'index par l'orthographe brute est parti")
      .not.toContain("if (!b || !gueltig.has(b.toLowerCase())) continue;");
  });
});

// ------------------------------------------------------------
describe("S104-7 · une piece archivee sans categorie reste visible", () => {
  it("premisse : « sonstige » n'est pas un identifiant de categorie, « sonstiges » l'est", () => {
    const ids = KATEGORIEN.map((k) => k.id);
    expect(ids).not.toContain("sonstige");
    expect(ids).toContain("sonstiges");
    expect(sichtbareKategorien("master"), "le repli d'avant n'etait visible de PERSONNE")
      .not.toContain("sonstige");
  });

  it("elle porte « sonstiges », donc elle traverse les deux filtres de visibilite", () => {
    const docs = sammleDokumente({ weeks: [], archivierte: [
      { id: "arch-1", dokId: "arch-1", dateiId: "file:a1", name: "Plan Musterstrasse.pdf",
        bezug: "Musterbahnhof Nord", datum: "2026-05-02", wer: "Ida" },
    ] });
    const piece = docs.find((d) => d.id === "arch-1");
    expect(piece, "la piece est bien collectee").toBeTruthy();
    expect(piece.kategorie).toBe("sonstiges");
    for (const drole of ["master", "verwaltung", "material", ""]) {
      expect(nurSichtbareKategorien([piece], drole).length,
        `le profil « ${drole || "(muet)"} » la voit`).toBe(1);
    }
  });

  it("et une categorie DONNEE n'est pas ecrasee par le repli", () => {
    const docs = sammleDokumente({ weeks: [], archivierte: [
      { id: "arch-2", dokId: "arch-2", dateiId: "file:a2", name: "LN.pdf", kategorie: "ln" },
    ] });
    expect(docs.find((d) => d.id === "arch-2").kategorie).toBe("ln");
  });
});

// ------------------------------------------------------------
//  16.10.2026 — RELECTURE APRES LA QUESTION DE L02 : L'OUBLI D'ETAT
//  N'ARRIVE QU'EN ARRIVANT SUR UNE PIECE, JAMAIS EN LA QUITTANT.
//
//  L02 s'est repris sur deux lignes d'oubli ajoutees « par symetrie » avec
//  trois voisines : la porte venait d'ecrire l'etat, et l'oubli le detruisait
//  — un compte sans droit passait de REFUSE a ADMIS en silence. La question
//  m'a ete relayee ; en la rejouant sur S101-1 j'ai trouve une fragilite de
//  la meme famille, non vivante mais reelle.
//
//  `stueckId` vaut "" sans document, et le `return null` du composant arrive
//  APRES le bloc d'oubli : avec la condition nue, A -> "" -> A faisait DEUX
//  oublis, et ce que quelqu'un tapait partait avec. Les trois hotes gardent
//  tous contre le nul, donc rien ne le declenchait — mais le quatrieme hote
//  l'aurait trouve.
// ------------------------------------------------------------
describe("S101-1 — l'oubli ne frappe qu'a l'arrivee sur une piece", () => {
  const SRC = ANSICHT;

  it("la garde exige un identifiant NON VIDE", () => {
    expect(SRC).toContain("if (stueckId && stueckId !== gesehenId) {");
    // La condition nue ne doit plus exister : elle oubliait aussi en quittant.
    expect(SRC).not.toContain("if (stueckId !== gesehenId) {");
  });

  it("les trois hotes gardent contre un document nul — la mesure, pas la parole", () => {
    expect(src("../../../modules/phasec/PhaseCSchirme.jsx")).toContain("if (!dokument) return leer(");
    expect(src("../../../components/MaDokument.jsx")).toContain("if (!dokument) return (");
    expect(src("../../../modules/projekte/components/KontrolleVorbereiten.jsx")).toContain("{aktuellesDokument &&");
  });

  it("l'ecrivain voisin de `ansicht` garde sa vivacite — l'oubli ne le detruit pas", () => {
    // L'effet pose `ansicht` pour le NOUVEAU document ; un effet passe APRES
    // le rendu, donc apres l'oubli, et `lebt` annule une ecriture tardive si
    // le document a change entre-temps.
    const i = SRC.indexOf("typeof onAnsehen !== \"function\"");
    expect(i).toBeGreaterThan(0);
    const effet = bisDeps(SRC, i);
    expect(effet).toContain("let lebt = true;");
    expect(effet).toContain("if (lebt && r && !r.refus");
    expect(effet).toContain("return () => { lebt = false; };");
  });
});
