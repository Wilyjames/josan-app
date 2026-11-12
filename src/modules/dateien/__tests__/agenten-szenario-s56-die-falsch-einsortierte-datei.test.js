// ============================================================
//  05.09.2026, scénarios terrain · S56 — BANC DE CONSTRUCTION :
//  « LA PIÈCE QUI S'EST TROMPÉE DE BOÎTE AUX LETTRES ».
//
//  LE ROUGE MESURÉ À L'ÉCRAN (remesure S56, 05.09, sonde s56-postfach-voie4) :
//  le tableau d'impact du scénario attend, ligne « Dateien (déplacement) » :
//    « Le compteur des deux Postfächer bouge de −1 / +1 · Bahnhof 8 → 7 ·
//      Brücke 0 → 1 »
//  — quand Nadja Ritter reclasse, le lundi 21.09 à 08:40, la photo du carton
//  qui appartient au Postfach de la Brücke et pas à celui du Bahnhof.
//  Le mesureur a cherché le bouton dans le DOM du Baustellen-Postfach : rien.
//  Il a cherché la fonction dans `dateien/repository.js` : rien non plus —
//  `fotoHinzufuegen` et `fotoLoeschen` étaient les deux seuls gestes du
//  magasin. ÉCRAN ET PORTE MANQUANTS, pas un calcul faux.
//
//  Le chemin de contournement (« entfernen ici, hochladen là ») n'est PAS le
//  geste du scénario, et ce banc le prouve : il écrirait `foto_geloescht` au
//  Verlauf — une preuve retirée alors que personne n'a rien retiré — puis
//  rendrait à la photo un NOUVEL auteur et une NOUVELLE heure. Une photo de
//  chantier est ce sur quoi se règle un litige de Nachtrag : elle change de
//  dossier, elle ne change pas d'histoire.
//
//  Rien n'est lu dans le texte des sources : on joue la porte sur le magasin
//  en mémoire, puis on demande au magasin ce qu'il porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY, DATEIEN_STATUS_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const BAHNHOF = "KW38|0";   // P-S41-BAHNHOF-NORD
const BRUECKE = "KW38|1";   // P-S41-BRUECKE-SUED

const KARTON = { id: "foto-s56-karton", fileId: "file-s56-karton",
  name: "Karton_Lieferung.jpg", note: "Anlieferung 07:30",
  von: "Rolf Zeidler", ts: "2026-09-18T13:10:00.000Z" };
// Les sept autres pièces du Postfach du Bahnhof : le scénario en compte 8.
const REST = Array.from({ length: 7 }, (_, i) => ({
  id: "foto-s56-" + i, fileId: "file-s56-" + i, name: "Gleis_" + i + ".jpg",
  note: "", von: "Rolf Zeidler", ts: "2026-09-18T13:0" + i + ":00.000Z" }));

// `dateien` : le domaine de la matrice (lib/roles.js l.811). Ces profils ne
// l'ont pas — et `material`, le profil de Nadja Ritter, EN FAIT PARTIE.
//
//  LE POINT QUI N'EST PAS TRANCHÉ ICI, et qui part dans `offen` : S56 fait
//  déplacer la photo par Ritter (profil `material`) le 21.09 à 08:40. La
//  matrice du 03.09 nomme explicitement les cinq profils « qui VOIENT le
//  Postfach sans y écrire » — statistiker, MATERIAL, projektmanager,
//  unterkunft, fahrgemeinschaft — et ajoute : « la Geschäftsführung peut les
//  ajouter d'un clic ». C'est donc un RÉGLAGE de la maison, pas un défaut de
//  code : ce banc ne se l'arroge pas. Il joue le geste avec `einsatzleiter`,
//  qui tient le Postfach du chantier, et prouve au passage que `material` est
//  refusé aujourd'hui — pour que la décision de le propriétaire porte sur un fait.
const OHNE_RECHT = ["statistiker", "unterkunft", "fahrgemeinschaft", "material"];

const dossier = (k) => (MEM[BAUSTELLENFOTOS_KEY] || {})[k] || [];
const spuren = async (aktion) => (await verlaufListe("dateien"))
  .filter((e) => e && e.aktion === aktion);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  MEM[BAUSTELLENFOTOS_KEY] = { [BAHNHOF]: [...REST, KARTON], [BRUECKE]: [] };
});

// ------------------------------------------------------------
describe("① le geste du 21.09 08:40 existe enfin — et les deux compteurs bougent", () => {
  it("Bahnhof 8 → 7, Brücke 0 → 1 : la valeur exacte du tableau d'impact", async () => {
    expect(dossier(BAHNHOF), "l'état du vendredi soir, 8 pièces").toHaveLength(8);
    expect(dossier(BRUECKE), "la Brücke n'a encore rien").toHaveLength(0);

    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Nadja Ritter", drole: "einsatzleiter",
        grund: "Gehört zum Postfach der Brücke, nicht zum Bahnhof" });

    expect(dossier(BAHNHOF), "Bahnhof 8 → 7").toHaveLength(7);
    expect(dossier(BRUECKE), "Brücke 0 → 1").toHaveLength(1);
    expect(dossier(BAHNHOF).some((f) => f.id === KARTON.id),
      "la pièce n'est plus dans les deux à la fois").toBe(false);
  });

  it("LA PIÈCE VOYAGE ENTIÈRE : même auteur, même heure de prise, même binaire", async () => {
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "falsch einsortiert" });
    const [angekommen] = dossier(BRUECKE);
    expect(angekommen.id, "l'identité de la pièce ne change pas").toBe(KARTON.id);
    expect(angekommen.fileId, "le binaire reste le même — rien n'est ré-uploadé").toBe("file-s56-karton");
    expect(angekommen.von, "celui qui l'a prise reste celui qui l'a prise").toBe("Rolf Zeidler");
    expect(angekommen.ts, "l'heure de la PRISE, pas l'heure du classement").toBe("2026-09-18T13:10:00.000Z");
    expect(angekommen.name).toBe("Karton_Lieferung.jpg");
    expect(angekommen.note, "la note du dépôt suit la pièce").toBe("Anlieferung 07:30");
  });

  it("le déménagement se lit SUR la pièce : d'où elle vient, qui l'a bougée, pourquoi", async () => {
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "Karton gehört zur Brücke" });
    const [angekommen] = dossier(BRUECKE);
    expect(angekommen.herkunftKasten, "le dossier d'arrivée ne montre pas une photo tombée du ciel").toBe(BAHNHOF);
    expect(angekommen.verschobenVon).toBe("Nadja Ritter");
    expect(angekommen.verschobenGrund).toBe("Karton gehört zur Brücke");
    expect(angekommen.verschobenAm, "et quand").toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("② le Verlauf dit un DÉPLACEMENT, jamais une suppression suivie d'un dépôt", () => {
  it("une seule ligne `foto_verschoben`, qui nomme les deux Kästen et le motif (n°158)", async () => {
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "Karton gehört zur Brücke" });
    const [z] = await spuren("foto_verschoben");
    expect(z, "le geste a laissé sa trace").toBeTruthy();
    expect(z.akteur).toBe("Nadja Ritter");
    expect(z.ref).toBe(KARTON.id);
    expect(z.grund, "le motif au PREMIER RANG — c'est la colonne que le Verlauf affiche")
      .toBe("Karton gehört zur Brücke");
    expect(String(z.vorher), "d'où").toContain(BAHNHOF);
    expect(String(z.nachher), "vers où").toContain(BRUECKE);
    expect(z.details.anzahlQuelle, "et les deux compteurs, écrits noir sur blanc").toBe(7);
    expect(z.details.anzahlZiel).toBe(1);
  });

  it("AUCUNE ligne de suppression ni de dépôt : le contournement mentait, la porte ne ment pas", async () => {
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "x" });
    expect(await spuren("foto_geloescht"),
      "personne n'a retiré de preuve — le dire serait un faux au journal").toHaveLength(0);
    expect(await spuren("foto_hinzugefuegt"),
      "et personne n'a déposé une pièce neuve").toHaveLength(0);
  });

  it("le suivi de traitement reste accroché à la MÊME pièce — rien à recoller", async () => {
    MEM[DATEIEN_STATUS_KEY] = { ["foto:" + KARTON.id]: { status: "bearbeitet", ts: "x", bearbeiter: "Julia Frank" } };
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "x" });
    expect(MEM[DATEIEN_STATUS_KEY]["foto:" + KARTON.id],
      "le déplacement n'est pas une disparition : le statut suit la pièce").toBeTruthy();
    expect(MEM[DATEIEN_STATUS_KEY]["foto:" + KARTON.id].status).toBe("bearbeitet");
  });
});

// ------------------------------------------------------------
describe("③ la règle du 04.09 : rôle habilité, motif obligatoire, bords fermés", () => {
  it("un profil sans le domaine `dateien` ne déplace rien, EN SILENCE (n°250 ⑥)", async () => {
    for (const drole of OHNE_RECHT) {
      const r = await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
        { wer: "X", drole, grund: "je veux" });
      expect(r, `${drole} : refus silencieux`).toBeNull();
    }
    expect(dossier(BAHNHOF), "les 8 pièces sont toujours là").toHaveLength(8);
    expect(dossier(BRUECKE)).toHaveLength(0);
    expect(await spuren("foto_verschoben"), "un refus n'écrit rien").toHaveLength(0);
  });

  it("l'appelant MUET passe, comme ses deux portes voisines (R21 ④)", async () => {
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Kaskade", grund: "Umbau der Kästen" });
    expect(dossier(BRUECKE), "les cascades et les hooks ne portent pas de profil").toHaveLength(1);
  });

  it("sans MOTIF, la porte refuse et le DIT — porte neuve, née à la règle du 04.09", async () => {
    await expect(dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id,
      { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "   " })).rejects.toThrow(/Grund/);
    expect(dossier(BAHNHOF), "et rien n'a bougé").toHaveLength(8);
  });

  it("le même Kasten des deux côtés n'est pas un déplacement", async () => {
    await expect(dateienRepository.fotoVerschieben(BAHNHOF, BAHNHOF, KARTON.id,
      { wer: "N", drole: "einsatzleiter", grund: "x" })).rejects.toThrow(/derselbe/);
    expect(dossier(BAHNHOF)).toHaveLength(8);
  });

  it("une pièce qui n'est nulle part ne se déplace pas — et le dit", async () => {
    await expect(dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, "foto-die-es-nicht-gibt",
      { wer: "N", drole: "einsatzleiter", grund: "x" })).rejects.toThrow(/nicht in diesem Postfach/);
    expect(dossier(BAHNHOF), "le Bahnhof n'a rien perdu").toHaveLength(8);
    expect(dossier(BRUECKE), "la Brücke n'a rien gagné").toHaveLength(0);
  });

  it("le sens INVERSE d'un déplacement déjà fait est un no-op, pas un doublon", async () => {
    // La pièce est déjà au Bahnhof et n'est pas à la Brücke : demander
    // « Brücke → Bahnhof » décrit un état DÉJÀ atteint. Le magasin le rend tel
    // quel — c'est le même garde-fou que le F5 du bord ①, vu de l'autre côté.
    const avant = JSON.stringify(MEM[BAUSTELLENFOTOS_KEY]);
    await dateienRepository.fotoVerschieben(BRUECKE, BAHNHOF, KARTON.id,
      { wer: "N", drole: "einsatzleiter", grund: "x" });
    expect(JSON.stringify(MEM[BAUSTELLENFOTOS_KEY]), "rien n'a bougé d'un octet").toBe(avant);
    expect(await spuren("foto_verschoben"), "et rien ne s'est écrit au journal").toHaveLength(0);
  });

  it("les arguments creux ne fabriquent pas de Kasten fantôme (la faute de `fotoLoeschen`, 02.09)", async () => {
    expect(await dateienRepository.fotoVerschieben("", BRUECKE, KARTON.id,
      { wer: "N", drole: "einsatzleiter", grund: "x" })).toBeNull();
    expect(await dateienRepository.fotoVerschieben(BAHNHOF, "", KARTON.id,
      { wer: "N", drole: "einsatzleiter", grund: "x" })).toBeNull();
    expect(await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, "",
      { wer: "N", drole: "einsatzleiter", grund: "x" })).toBeNull();
    expect(Object.keys(MEM[BAUSTELLENFOTOS_KEY]),
      "aucune clé `undefined` dans le magasin").toEqual([BAHNHOF, BRUECKE]);
  });
});

// ------------------------------------------------------------
describe("④ le bord ① du scénario, rejoué sur le déplacement : F5 et double clic", () => {
  it("REJEU du même geste : la pièce déjà arrivée ne se dédouble pas, et rien ne se réécrit", async () => {
    const opt = { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "Karton gehört zur Brücke" };
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id, opt);
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id, opt);
    expect(dossier(BRUECKE), "un seul exemplaire — le F5 de 15:14 relu ici").toHaveLength(1);
    expect(dossier(BAHNHOF)).toHaveLength(7);
    expect(await spuren("foto_verschoben"),
      "Q20 : on ne journalise pas un no-op").toHaveLength(1);
  });

  it("le retour en arrière est un déplacement de plus, pas une exception", async () => {
    const opt = { wer: "Nadja Ritter", drole: "einsatzleiter", grund: "x" };
    await dateienRepository.fotoVerschieben(BAHNHOF, BRUECKE, KARTON.id, opt);
    await dateienRepository.fotoVerschieben(BRUECKE, BAHNHOF, KARTON.id,
      { ...opt, grund: "doch der Bahnhof" });
    expect(dossier(BAHNHOF), "8 de nouveau").toHaveLength(8);
    expect(dossier(BRUECKE)).toHaveLength(0);
    expect(await spuren("foto_verschoben"), "deux gestes, deux lignes").toHaveLength(2);
  });
});
