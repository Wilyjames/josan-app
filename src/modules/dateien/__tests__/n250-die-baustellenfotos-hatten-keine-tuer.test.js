// ============================================================
//  n°250 — L'APPLICATION RÉCLAMAIT UNE PHOTO QU'AUCUN ÉCRAN NE POUVAIT DONNER
//
//  Wortlaut l. 30, verbatim : « Baustellen-Postfach — tout le dossier d'un
//  chantier (LN, Belege, photos, Ereignisse) au même endroit. »
//  Wortlaut l. 1716 (§12.2), verbatim : « la COMPLÉTUDE par Baustelle — LN,
//  Rechnung, Tankbeleg, Foto, avec la phrase qui l'accompagne : "un point de
//  départ raisonnable, pas une loi". »
//
//  MESURÉ À L'ÉCRAN le 18.08 (chunk `index-BXwscLlZ.js`), aux DEUX bouts —
//  la DEMANDE existait, l'OFFRE n'existait pas :
//
//   · CÔTÉ DEMANDE, Datencenter → 🔍 PRÜFUNG → « ◔ 2 unvollständig » :
//     `🚧 P-TEST17-STORNO 1/4` et `🚧 P-TEST22-JAHRESWECHSEL 1/4`, chacune
//     avec la ligne `📷 BAUSTELLEN-FOTOS: FEHLT`. L'app reproche donc
//     nommément la photo absente, et compte le chantier sur 4.
//   · CÔTÉ OFFRE, Baustellen-Postfach → section `📷 FOTOS` : chip `0`,
//     « Noch keine Fotos. ». Sonde DOM dans le `.sec-b` de cette section :
//     `button` = 0, `input[type=file]` = 0. Et le panneau « ➕ DOKUMENT
//     HINZUFÜGEN » n'offrait que TROIS modes — `✅ Leistungsnachweis`,
//     `🧾 Rechnung`, `⛽ Tankbeleg`. Total des `input[type=file]` de l'écran
//     entier : 2 (le LN et le Tankbeleg).
//
//  CAUSE — FAMILLE (iii), LE DÉCLENCHEUR MANQUANT, 3ᵉ occurrence après les
//  n°248 et n°249 : `dateienRepository.fotoHinzufuegen` et `#fotoLoeschen`
//  sont écrites, exportées par le repository ET par la façade du module, et
//  prouvées au banc par `szenario.01-mitarbeiter` — et AUCUN composant ne les
//  appelle. Le hook `usePostfachSidecars` n'expose que des LECTURES. Le seul
//  moyen d'avoir une photo dans l'app était le seed de démo.
//
//  CE QUE LA MESURE A CORRIGÉ DANS LA LIGNE DE FILE — la file annonçait
//  QUATRE commandes sans porte. Le code dit autre chose pour deux d'entre
//  elles : `statusSetzen`/`wiederherstellen` écrivent le fait
//  `state:dateien_status`, et ce fait A une porte d'écran — le `<select>` du
//  Datencenter (`neu|in_bearbeitung|bearbeitet|archiviert`, mesuré à l'écran
//  sur plusieurs lignes, valeurs `neu`, `in_bearbeitung`, `bearbeitet`), qui
//  passe par `datencenterRepository.bearbStatusSetzen`. Ce n'était donc pas
//  une porte manquante mais une AUTORITÉ DOUBLE — et elle cachait un vrai
//  danger :
//
//   ① DEUX ÉCRIVAINS, DEUX FILES D'ATTENTE, UN SEUL FICHIER. `seriellesRepository`
//      sérialise PAR CLÉ (`sSeriell(key, …)`, une file par clé). Le magasin
//      dateien est sérialisé sur `state:dateien_status`, le Datencenter sur
//      `state:datencenter` : deux portes, deux files, aucune protection entre
//      elles sur le MÊME fichier. C'est exactement la perte que la
//      sérialisation avait été écrite pour empêcher (commentaire du 25.07 :
//      « cinq enregistrements lancés ensemble n'en laissaient qu'un »).
//      Corrigé par DÉLÉGATION : `bearbStatusSetzen` appelle
//      `dateienRepository.statusSetzen` — une écriture, une file, une autorité.
//
//  DÉCISIONS DE CE CORRECTIF, et leur motif :
//   · LA PORTE VA AU BAUSTELLEN-POSTFACH. Motif : le Wortlaut l. 30 attache
//     les photos au dossier du chantier, et c'est ce dossier qui les affiche.
//   · LE PROFIL N'EST PAS CHOISI ICI. Motif : le Datencenter le déclare déjà
//     en toutes lettres pour cette catégorie — `{ id: "foto", label:
//     "Baustellen-Fotos", rollen: ["einsatzleiter"] }` — et le seed du module
//     attribue le suivi à « Einsatzleitung ». On ajoute seulement les trois
//     profils universels, comme chaque liste `DARF_*` voisine. `lnb` reste
//     dehors : le LN est son domaine, la photo ne l'est pas.
//   · LA PHOTO NE SUIT PAS LES `ziele`. Motif : le sidecar est indexé par
//     Kasten et une photo est l'état d'UN lieu à UN moment ; la recopier sur
//     toutes les Baustellen d'un Zeitraum inventerait un fait.
//   · ELLE SE RETIRE. Motif : Wortlaut 19.07, « ce qu'on ajoute, on doit
//     pouvoir le löschen — partout où on upload » — la clause même qui gouverne
//     déjà les trois autres pièces de ce panneau.
//
//  DEUX ÉTAGES :
//    UNIT  — `fotoHinzufuegen`/`fotoLoeschen` par la surface exportée du
//            module : la liste qui s'allonge sans écraser, l'identité qui
//            survit, le retrait ciblé, et les refus silencieux.
//    KETTE — les VRAIS modules voisins, dans les DEUX sens :
//            AVAL   `datencenterRepository.quellen()` → `sammleDokumente()`
//                   (le Datencenter voit la photo, catégorie `foto`, rattachée
//                   au NOM du chantier) → `vollstaendigkeit()` de
//                   `dateien/qualitaet.js` avec le barème §12.2 réel : 1/4 → 2/4,
//                   et `📷 BAUSTELLEN-FOTOS: FEHLT` qui disparaît puis revient.
//            AMONT  la porte d'écran du Datencenter — `bearbStatusSetzen` —
//                   doit atteindre le magasin dateien (autorité unique), et
//                   les DEUX portes lancées ensemble ne doivent perdre aucune
//                   écriture.
//
//  Les valeurs attendues viennent du Wortlaut (l. 30, l. 1716, 19.07), du
//  barème §12.2 tel qu'il est écrit dans `DokumentPruefung` et de la mesure
//  d'écran du 18.08 — jamais de l'implémentation mesurée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY, DATEIEN_STATUS_KEY, STATUS_QK, FOTOS_QK } from "../repository.js";
import { vollstaendigkeit } from "../qualitaet.js";
import { datencenterRepository } from "../../datencenter/repository.js";
import { sammleDokumente } from "../../datencenter/logic.js";

// Le chantier RÉEL que l'écran reprochait le 18.08, et son adresse de sidecar.
const BAUSTELLE = "P-TEST17-STORNO";
const WEEK_TAG = "17.08-23.08.26";
const BI = 0;
const KEY = `${WEEK_TAG}|${BI}`;

// Le barème §12.2, recopié depuis `DokumentPruefung.jsx` — c'est la spec de
// l'écran, pas le calcul mesuré.
const ERWARTET_JE_BAUSTELLE = ["ln", "rechnung", "tankbeleg", "foto"];

/** La semaine minimale que le Datencenter a besoin de lire pour donner un NOM
 *  au chantier (`wochenTitel(tag, bi)`) — la vraie forme de `data.weeks`. */
const WEEKS = [{
  tag: WEEK_TAG,
  blocks: [{ titles: [BAUSTELLE], days: [], rechnr: "" }],
}];

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

/** Ce que le Datencenter voit RÉELLEMENT — ses vraies sources, sa vraie
 *  agrégation. Aucun raccourci : on relit le KV par sa porte. */
async function datencenterDokumente() {
  const q = await datencenterRepository.quellen();
  return sammleDokumente({ weeks: WEEKS, ...q });
}

/** Le verdict §12.2 pour CE chantier, calculé comme l'écran le calcule. */
function pruefung(dokumente) {
  const vorhanden = dokumente
    .filter((d) => (d.bezug || "").toLowerCase() === BAUSTELLE.toLowerCase())
    .map((d) => ({ typ: d.kategorie }));
  return vollstaendigkeit({
    baustelle: BAUSTELLE,
    erwartet: ERWARTET_JE_BAUSTELLE.map((typ) => ({ typ })),
    vorhanden,
  });
}

// ============================================================
//  UNIT — la surface exportée du module dateien
// ============================================================
describe("n°250 UNIT — la photo entre dans le dossier et en ressort", () => {
  it("① le sol : aucune photo, et c'est bien un dossier VIDE, pas absent", async () => {
    expect(await dateienRepository.fotosList()).toEqual({});
  });

  it("② une photo ajoutée est retrouvable sous la clé de SON Kasten", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, {
      fileId: "p-n250-f1", name: "P-N250-zustand-bei-ankunft.jpg",
      note: "Zustand bei Ankunft", von: "Einsatzleitung",
    });
    const liste = (await dateienRepository.fotosList())[KEY];
    expect(liste).toHaveLength(1);
    expect(liste[0].fileId).toBe("p-n250-f1");
    expect(liste[0].name).toBe("P-N250-zustand-bei-ankunft.jpg");
    // Wortlaut 24.07 : toute Zuordnung dit QUI et QUAND.
    expect(liste[0].von).toBe("Einsatzleitung");
    expect(liste[0].ts).toBeTruthy();
    // Une photo sans id ne se retirerait jamais : le magasin doit en forger un.
    expect(liste[0].id).toBeTruthy();
  });

  it("③ la SECONDE photo s'AJOUTE — elle n'écrase pas la première", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f1", name: "vorher.jpg" });
    await dateienRepository.fotoHinzufuegen(KEY, { fileId: "f2", name: "nachher.jpg" });
    const liste = (await dateienRepository.fotosList())[KEY];
    expect(liste).toHaveLength(2);
    expect(liste.map((f) => f.name)).toEqual(["vorher.jpg", "nachher.jpg"]);
    // Deux photos, deux identités : sans cela le retrait en emporterait deux.
    expect(new Set(liste.map((f) => f.id)).size).toBe(2);
  });

  it("④ le retrait ne prend QUE la photo visée, et laisse le dossier debout", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { id: "foto-a", fileId: "f1", name: "vorher.jpg" });
    await dateienRepository.fotoHinzufuegen(KEY, { id: "foto-b", fileId: "f2", name: "unscharf.jpg" });
    await dateienRepository.fotoLoeschen(KEY, "foto-b", "", "", "Unscharf");
    const liste = (await dateienRepository.fotosList())[KEY];
    expect(liste).toHaveLength(1);
    expect(liste[0].id).toBe("foto-a");
  });

  it("⑤ le dossier d'un AUTRE Kasten n'est jamais touché", async () => {
    const autre = `${WEEK_TAG}|1`;
    await dateienRepository.fotoHinzufuegen(KEY, { id: "hier", fileId: "f1", name: "hier.jpg" });
    await dateienRepository.fotoHinzufuegen(autre, { id: "dort", fileId: "f2", name: "dort.jpg" });
    await dateienRepository.fotoLoeschen(KEY, "hier", "", "", "Falsches Foto");
    const S = await dateienRepository.fotosList();
    expect(S[KEY]).toHaveLength(0);
    expect(S[autre]).toHaveLength(1);
    expect(S[autre][0].id).toBe("dort");
  });

  it("⑥ les refus sont SILENCIEUX et n'écrivent rien : pas de clé, pas de binaire", async () => {
    await dateienRepository.fotoHinzufuegen("", { fileId: "f1" });
    await dateienRepository.fotoHinzufuegen(KEY, null);
    await dateienRepository.fotoHinzufuegen(KEY, { name: "ohne-datei.jpg" });
    expect(await sGet(BAUSTELLENFOTOS_KEY, {})).toEqual({});
  });

  it("⑦ retirer une photo inconnue ne détruit pas les autres", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { id: "foto-a", fileId: "f1", name: "vorher.jpg" });
    await dateienRepository.fotoLoeschen(KEY, "foto-inexistant");
    expect((await dateienRepository.fotosList())[KEY]).toHaveLength(1);
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("n°250 KETTE aval — le Datencenter et le reproche du §12.2", () => {
  it("⑧ la photo déposée au Postfach ARRIVE au Datencenter, sous son chantier", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, {
      id: "p-n250", fileId: "p-n250-f1", name: "P-N250-zustand.jpg",
      note: "Zustand bei Ankunft", von: "Einsatzleitung",
    });
    const dok = (await datencenterDokumente()).find((d) => d.id === "foto:p-n250");
    expect(dok, "le Datencenter doit voir la photo").toBeTruthy();
    expect(dok.kategorie).toBe("foto");
    expect(dok.dateiId).toBe("p-n250-f1");
    // C'est ce `bezug` que la Prüfung compare au nom des Baustellen du plan :
    // s'il ne porte pas le NOM du chantier, le reproche ne se lève jamais.
    expect(dok.bezug).toBe(BAUSTELLE);
    expect(dok.wer).toBe("Einsatzleitung");
  });

  it("⑨ le verdict §12.2 passe de 1/4 à 2/4, et « FOTO fehlt » disparaît", async () => {
    // AVANT — ce que l'écran affichait le 18.08 : un LN, rien d'autre.
    const vorher = pruefung([{ bezug: BAUSTELLE, kategorie: "ln" }]);
    expect(vorher.zeilen.filter((z) => z.zustand === "vorhanden")).toHaveLength(1);
    expect(vorher.offen.map((z) => z.typ)).toContain("foto");

    await dateienRepository.fotoHinzufuegen(KEY, { id: "p-n250", fileId: "f1", name: "P-N250.jpg" });

    // APRÈS — la vraie chaîne : magasin → Datencenter → Prüfung.
    const dokumente = await datencenterDokumente();
    const nachher = pruefung([...dokumente, { bezug: BAUSTELLE, kategorie: "ln" }]);
    expect(nachher.zeilen.filter((z) => z.zustand === "vorhanden")).toHaveLength(2);
    expect(nachher.offen.map((z) => z.typ)).not.toContain("foto");
    // Les deux autres manques ne sont PAS effacés au passage.
    expect(nachher.offen.map((z) => z.typ).sort()).toEqual(["rechnung", "tankbeleg"]);
  });

  it("⑩ le RETRAIT rend le reproche — la chaîne fonctionne dans les deux sens", async () => {
    await dateienRepository.fotoHinzufuegen(KEY, { id: "p-n250", fileId: "f1", name: "P-N250.jpg" });
    expect(pruefung([...(await datencenterDokumente()), { bezug: BAUSTELLE, kategorie: "ln" }])
      .offen.map((z) => z.typ)).not.toContain("foto");

    await dateienRepository.fotoLoeschen(KEY, "p-n250", "", "", "Falsches Foto");

    const zurueck = pruefung([...(await datencenterDokumente()), { bezug: BAUSTELLE, kategorie: "ln" }]);
    expect(zurueck.offen.map((z) => z.typ)).toContain("foto");
    expect(zurueck.zeilen.filter((z) => z.zustand === "vorhanden")).toHaveLength(1);
  });
});

describe("n°250 KETTE amont — une seule autorité pour state:dateien_status", () => {
  it("⑪ la porte d'écran du Datencenter atteint bien le magasin dateien", async () => {
    await datencenterRepository.bearbStatusSetzen("foto:p-n250", "in_bearbeitung", "Einsatzleitung");
    // Lu par l'AUTRE module — c'est le passage de frontière qui compte.
    const S = await dateienRepository.statusList();
    expect(S["foto:p-n250"]).toBeTruthy();
    expect(S["foto:p-n250"].status).toBe("in_bearbeitung");
    expect(S["foto:p-n250"].bearbeiter).toBe("Einsatzleitung");
  });

  it("⑫ et réciproquement : ce que le magasin écrit, le Datencenter le lit", async () => {
    await dateienRepository.statusSetzen("foto:p-n250", "bearbeitet", "LN-Management");
    const S = await datencenterRepository.bearbStatusList();
    expect(S["foto:p-n250"].status).toBe("bearbeitet");
  });

  it("⑬ LES DEUX PORTES ENSEMBLE NE PERDENT AUCUNE ÉCRITURE", async () => {
    // Cinq ordres lancés ensemble, alternés entre les deux portes : c'est le
    // cas que la sérialisation par clé était censée couvrir, et que deux files
    // séparées laissaient passer.
    await Promise.all([
      dateienRepository.statusSetzen("dok-1", "bearbeitet", "Verwaltung"),
      datencenterRepository.bearbStatusSetzen("dok-2", "bearbeitet", "Datencenter"),
      dateienRepository.statusSetzen("dok-3", "archiviert", "Verwaltung"),
      datencenterRepository.bearbStatusSetzen("dok-4", "in_bearbeitung", "Datencenter"),
      dateienRepository.statusSetzen("dok-5", "neu", "Verwaltung"),
    ]);
    const S = await sGet(DATEIEN_STATUS_KEY, {});
    expect(Object.keys(S).sort()).toEqual(["dok-1", "dok-2", "dok-3", "dok-4", "dok-5"]);
    expect(S["dok-2"].status).toBe("bearbeitet");
    expect(S["dok-4"].status).toBe("in_bearbeitung");
  });

  it("⑭ `wiederherstellen` ramène à « neu » — et le Datencenter le voit", async () => {
    await datencenterRepository.bearbStatusSetzen("dok-1", "archiviert", "Datencenter");
    await dateienRepository.wiederherstellen("dok-1", "LN-Management");
    const S = await datencenterRepository.bearbStatusList();
    expect(S["dok-1"].status).toBe("neu");
    expect(S["dok-1"].bearbeiter).toBe("LN-Management");
  });

  it("⑮ un ordre vide ne crée aucune ligne fantôme, par l'une ou l'autre porte", async () => {
    expect(await datencenterRepository.bearbStatusSetzen("", "neu", "x")).toBe(null);
    expect(await datencenterRepository.bearbStatusSetzen("dok-1", "", "x")).toBe(null);
    await dateienRepository.statusSetzen("", "neu", "x");
    expect(await sGet(DATEIEN_STATUS_KEY, {})).toEqual({});
  });

  it("⑯ la clé LUE par les hooks et la clé INVALIDÉE en toutes lettres ne divergent pas", () => {
    // Le garde-fou `interaktion.invalidation-clefs` ne voit que des littéraux ;
    // les hooks, eux, lisent ces constantes. Si les deux formes s'écartent,
    // l'invalidation ciblée rate sans que rien ne plante — l'écran attend
    // simplement les 15 s du balayage aveugle. Ce banc les tient ensemble.
    expect(STATUS_QK).toEqual(["dateien", "status"]);
    expect(FOTOS_QK).toEqual(["dateien", "fotos"]);
  });
});
