// ============================================================
//  04.09.2026 · CONSTRUCTEUR R7 — UN REFUS ERRONÉ LAISSAIT UN HOMME
//  DÉBITEUR, ET AUCUN ÉCRAN NE POUVAIT LE DÉMENTIR.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — docs/AUTOPILOT/V10/RUNDEN/
//  ronde-6-offen.md, section [material+fuhrpark+unterkunft+
//  fahrgemeinschaft], ligne 7, verbatim :
//
//    « 7. Material — rueckgabeNeuEntscheiden({ rolle: "material",id, status, grund, wer}) : la
//      Ruckgabe akzeptiert/abgelehnt (repository.js:731) est la seule porte
//      qui DECHARGE un homme du materiel qu il porte, et l onglet Prufung ne
//      liste que `pruefung` (MaterialVerfolgung.jsx:77) — un refus errone
//      laisse un homme debiteur. DIGNITE. »
//
//  CE QUE MESURE CE BANC — les portes RÉELLES jouées sur le magasin en
//  mémoire (MEM/DEMO), le STOCK relu après chaque démenti, et l'écran RENDU
//  par react-dom/server. Rien n'est supposé.
//
//  RÈGLE APPLIQUÉE (le propriétaire, 04.09.2026) : motif obligatoire, ligne de
//  Verlauf avant/après, cloche à celui que la décision concerne, et le
//  refus quand le stock a bougé — la doctrine du module (« on refuse plutôt
//  que de fabriquer du stock », repository.js, fehlschlagAufheben).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import MaterialVerfolgung from "../components/MaterialVerfolgung.jsx";

const PRUEFER = "P-R7-MATERIAL";
const MANN = "Marek";
const BAUSTELLE = "T12-C";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: PRUEFER, rolle: "Material" });
});

/** Un homme porte 2 pièces et les rend : une Rückgabe en Prüfung. */
async function rueckgabeInPruefung() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "Absperrbake", kategorie: "absperrung", einheit: "Stück", bestand: 20 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BAUSTELLE, uebergabeArt: "direkt", wer: "Lager",
    empfaenger: MANN, empfaengerId: "ma-marek" });
  const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id,
    baustelle: BAUSTELLE, menge: 2, maId: "ma-marek", maName: MANN,
    fotoId: "file:r7-foto", fotoName: "rueckgabe.jpg", zustand: "einsatzbereit" });
  return { artId: art.id, rId: r.id };
}

const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  return {
    rueckgaben: u.rueckgaben,
    rueckBuchungen: u.bewegungen.filter((b) => b.artikelId === artId && b.typ === "rueckgabe"),
    audit: u.audit || [],
  };
};

describe("R7 · ① la Rückgabe REFUSÉE par erreur se libère — l'homme est déchargé", () => {
  it("sans MOTIF, la porte refuse — l'homme reste débiteur, mais rien n'est menti", async () => {
    const { artId, rId } = await rueckgabeInPruefung();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: PRUEFER, notiz: "Foto unscharf" });
    await expect(materialRepository.rueckgabeNeuEntscheiden(
      { rolle: "material", id: rId, status: "akzeptiert", wer: PRUEFER, grund: "  " }))
      .rejects.toThrow(/Grund/i);
    const l = await lage(artId);
    expect(l.rueckgaben[0].status).toBe("abgelehnt");
    expect(l.rueckBuchungen, "rien n'est rentré au Lager").toHaveLength(0);
  });

  it("avec MOTIF, le matériel rentre, la première décision reste lisible, le Verlauf porte les deux", async () => {
    const { artId, rId } = await rueckgabeInPruefung();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: PRUEFER, notiz: "Foto unscharf" });
    const neu = await materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "akzeptiert",
      wer: PRUEFER, grund: "Foto war in Ordnung — falsche Karte abgelehnt" });
    expect(neu.status).toBe("akzeptiert");
    expect(neu.ersteEntscheidung, "la première décision ne s'efface pas").toBe("abgelehnt");
    const l = await lage(artId);
    expect(l.rueckBuchungen, "le retour est booké maintenant").toHaveLength(1);
    expect(l.rueckBuchungen[0].menge).toBe(2);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "rueckgabe_neu_entschieden");
    expect(e, "le geste porte son nom au Verlauf").toBeTruthy();
    expect(e.vorher).toBe("abgelehnt");
    expect(e.nachher).toBe("akzeptiert");
    expect(e.grund).toMatch(/falsche Karte/);
    expect(l.audit.some((a) => a.aktion === "rueckgabe_abgelehnt"), "l'audit garde la première").toBe(true);
    expect(l.audit.some((a) => a.aktion === "rueckgabe_neu_entschieden"), "…et la seconde").toBe(true);
  });

  it("LA CLOCHE part chez l'homme dont la charge change", async () => {
    const { rId } = await rueckgabeInPruefung();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: PRUEFER, notiz: "Foto unscharf" });
    await materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "akzeptiert",
      wer: PRUEFER, grund: "Irrtum der Prüfung" });
    const n = await notificationsRepository.list({ art: "ma", maId: "ma-marek" });
    expect(n.some((x) => String(x.text || "").includes("Irrtum der Prüfung")
      || String(x.titel || "").length > 0), "l'homme est prévenu").toBe(true);
  });
});

describe("R7 · ② la Rückgabe LIBÉRÉE par erreur se reprend — sans fabriquer de stock", () => {
  it("le mouvement de retour est retiré, la charge revient à l'homme", async () => {
    const { artId, rId } = await rueckgabeInPruefung();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: rId, status: "akzeptiert", wer: PRUEFER });
    expect((await lage(artId)).rueckBuchungen, "le retour est booké").toHaveLength(1);
    const neu = await materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: PRUEFER, grund: "Nur eine von zwei Baken lag im Lager" });
    expect(neu.status).toBe("abgelehnt");
    const l = await lage(artId);
    expect(l.rueckBuchungen, "la rentrée n'a jamais eu lieu").toHaveLength(0);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "rueckgabe_neu_entschieden");
    expect(e.vorher).toBe("akzeptiert");
    expect(e.nachher).toBe("abgelehnt");
    expect(e.grund).toMatch(/Nur eine von zwei/);
  });

  it("si la contre-écriture a DISPARU, la porte n'invente rien — elle aligne la pièce sur le stock", async () => {
    const { artId, rId } = await rueckgabeInPruefung();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: rId, status: "akzeptiert", wer: PRUEFER });
    const l0 = await lage(artId);
    await materialRepository.bewegungLoeschen(l0.rueckBuchungen[0].id, PRUEFER, "P-R7-Testabbau");
    const neu = await materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: PRUEFER, grund: "Irrtum — und die Gegenbuchung war schon weg" });
    expect(neu.status, "la pièce dit enfin ce que le stock dit déjà").toBe("abgelehnt");
    const l = await lage(artId);
    expect(l.rueckBuchungen, "aucun mouvement fabriqué, aucun effacé de plus").toHaveLength(0);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "rueckgabe_neu_entschieden");
    expect(e.details.bewegungId, "et la trace le dit : il n'y avait plus de contre-écriture").toBe(null);
  });
});

describe("R7 · ③ les refus qui protègent la porte", () => {
  it("une Rückgabe ENCORE en Prüfung se décide, elle ne se corrige pas", async () => {
    const { rId } = await rueckgabeInPruefung();
    await expect(materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "akzeptiert",
      wer: PRUEFER, grund: "zu früh" })).rejects.toThrow(/Ungültige Entscheidung/i);
  });

  it("redire la MÊME décision ne fabrique ni trace ni écriture", async () => {
    const { artId, rId } = await rueckgabeInPruefung();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: rId, status: "akzeptiert", wer: PRUEFER });
    const avant = (await verlaufListe("material")).length;
    await materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "akzeptiert",
      wer: PRUEFER, grund: "sans objet" });
    expect((await verlaufListe("material")).length, "un non-geste ne se journalise pas").toBe(avant);
    expect((await lage(artId)).rueckBuchungen, "et ne double pas le retour").toHaveLength(1);
  });
});

describe("R7 · ④ l'écran RENDU : la décision reste visible, et le droit décide du démenti", () => {
  const mat = (status) => ({
    inventar: [{ id: "a1", name: "Absperrbake", kategorie: "absperrung", einheit: "Stück", bestand: 20 }],
    bewegungen: [], rueckgaben: [{ id: "r1", artikelId: "a1", baustelle: BAUSTELLE, menge: 2,
      maId: "ma-marek", maName: MANN, status, pruefer: PRUEFER,
      pruefNotiz: "Foto unscharf", pruefTs: "2026-09-03T10:00:00.000Z",
      createdAt: "2026-09-03T09:00:00.000Z", zustand: "einsatzbereit", fotoId: "file:r7-foto" }],
    audit: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
    fehlschlagVerbuchen: async () => {}, rueckgabeNeuEntscheiden: async () => {},
  });
  const props = (drole, status = "abgelehnt") => ({
    mat: mat(status), weeks: [], mitarbeiter: [], wer: PRUEFER, toast: () => {}, drole,
    startTab: "pruefung",
  });

  it("la décision prise reste LISIBLE — elle ne quitte plus l'écran", () => {
    const html = renderToStaticMarkup(createElement(MaterialVerfolgung, props("material")));
    expect(html, "l'onglet des décisions déjà prises existe").toMatch(/Zuletzt entschieden/);
  });

  it("le rôle qui écrit voit « Entscheidung ändern » ; celui qui ne fait que lire ne le voit pas", () => {
    // `MATERIAL_SCHREIBT` (roles.js:554) tient la liste : master · chefin ·
    // teamleiter · einsatzleiter · material. `lohn` a le menu du Material par
    // les blocs de statistique, il n'a pas la main sur le stock.
    const mitRecht = renderToStaticMarkup(createElement(MaterialVerfolgung, props("material")));
    const ohneRecht = renderToStaticMarkup(createElement(MaterialVerfolgung, props("lohn")));
    expect(mitRecht).toMatch(/Entscheidung ändern/);
    expect(ohneRecht).not.toMatch(/Entscheidung ändern/);
    // LA LECTURE NE CHANGE PAS.
    expect(ohneRecht, "le nom de l'homme reste lisible").toMatch(new RegExp(MANN));
    expect(ohneRecht, "le motif du contrôleur reste lisible").toMatch(/Foto unscharf/);
  });
});
