// ============================================================
//  09.10.2026 · Wortlaut 526 — « an der LN-Manager zurück ne fonctionne pas,
//  le LN-Manager ne reçoit pas le LN signé … il y a pas d'écran
//  correspondant » et « en bas de chaque baukasten les Leistungsnachweise
//  correspondants … voir et même télécharger … lorsque le LN est déjà
//  zugeordnet ».
//
//  Ce banc tient la RÈGLE (fichier pur `kastenNachweise.js` et la lecture
//  commune `postfachLesen`) : le dossier porte son retour, la file du manager
//  le lit, le Kasten trouve ses LN même renuméroté, et la pièce montrée est
//  la feuille signée.
// ============================================================
import { describe, it, expect } from "vitest";
import { postfachLesen } from "../postfach.js";
import { nachweisDatei, nachweisDateiName, fuerKasten, zurueckgemeldetOffen } from "../kastenNachweise.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../../lib/kunden.js";
import { D_ANGENOMMEN } from "../../../lib/dokument/objekt.js";

const KASTEN = { key: "05.10-11.10.26|2", weekTag: "05.10-11.10.26", bi: 2,
  titel: "Baustelle Muster", kunde: "Kunde Muster", anr: "A-104",
  tage: { 0: "2026-10-05", 1: "2026-10-06" } };

const unterschrift = (zone, name, zeit) => ({
  zone, name, zeit, bild: "data:image/png;base64,AAA", maId: null, geraet: null, von: null,
});

const dok = (over = {}) => ({
  id: "dok-1", wurzel: "dok-1", version: 7,
  vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: KASTEN.key,
  zeitraum: { von: "2026-10-05", bis: "2026-10-09" },
  felder: { anr: { wert: "A-104", schicht: "plan" } },
  zustand: "Entwurf", erstelltAm: "2026-10-09T08:00:00.000Z",
  unterschriften: [unterschrift("bauueberwacher", "ACHILLE", "2026-10-09T10:06:00.000Z")],
  ...over,
});

const rueck = (over = {}) => ({
  am: "2026-10-09T10:07:00.000Z", von: "Alex Muster", dateiId: "f-signiert",
  version: 7, unterschriften: 1, papierOffen: [], original: "orig-1", beiblattSeiten: 0, ...over,
});

const lies = (dokumente) => postfachLesen({ dokumente, klassisch: {}, kaesten: [KASTEN] }).dossiers;

describe("Wortlaut 526 ① · le dossier porte le retour au manager", () => {
  it("un LN rendu signé porte `rueckmeldung` et la marque « Vom Empfänger zurückgemeldet »", () => {
    const [d] = lies([dok({ rueckmeldung: rueck() })]);
    expect(d.rueckmeldung).toMatchObject({ von: "Alex Muster", dateiId: "f-signiert", unterschriften: 1, vomSystem: false });
    expect(d.lageTeile.map((t) => t.code)).toContain("zurueckgemeldet");
  });

  it("un retour d'une AUTRE version ne passe pas pour celui de la version lue", () => {
    const [d] = lies([dok({ rueckmeldung: rueck({ version: 6 }) })]);
    expect(d.rueckmeldung).toBeNull();
    expect(d.lageTeile.map((t) => t.code)).not.toContain("zurueckgemeldet");
  });

  it("une feuille sortie hors de l'original seul se montre, et le dit", () => {
    const [d] = lies([dok({ rueckmeldung: rueck({ beiblattSeiten: 1 }) })]);
    expect(d.rueckmeldung.vomSystem).toBe(true);
    expect(nachweisDatei(d)).toEqual({ fileId: "f-signiert", art: "rueckmeldung", vomSystem: true });
  });

  it("la file du manager : rendu et pas encore accepté, le plus récent d'abord", () => {
    const alt = dok({ id: "dok-a", wurzel: "dok-a", rueckmeldung: rueck({ am: "2026-10-08T09:00:00.000Z" }) });
    const neu = dok({ id: "dok-b", wurzel: "dok-b", rueckmeldung: rueck({ am: "2026-10-09T09:00:00.000Z" }) });
    const ohne = dok({ id: "dok-c", wurzel: "dok-c" });
    const offen = zurueckgemeldetOffen(lies([alt, ohne, neu]));
    expect(offen.map((d) => d.dokumentId)).toEqual(["dok-b", "dok-a"]);
  });

  it("un LN accepté quitte la file du manager", () => {
    const angenommen = dok({ rueckmeldung: rueck(),
      entscheidungen: [{ art: D_ANGENOMMEN, am: "2026-10-09T11:00:00.000Z", von: "LN-Manager", version: 7 }] });
    const [d] = lies([angenommen]);
    expect(d.kontrolle.stand).toBe("angenommen");
    expect(zurueckgemeldetOffen([d])).toEqual([]);
  });

  it("une lecture qui n'a pas eu lieu reste `null`, jamais une file vide", () => {
    expect(zurueckgemeldetOffen(null)).toBeNull();
    expect(fuerKasten(null, { kastenKey: KASTEN.key })).toBeNull();
  });
});

describe("Wortlaut 526 ③ · les LN au pied de leur Kasten", () => {
  const fenster = { anrs: ["A-104"], von: "2026-10-05", bis: "2026-10-11" };

  //  17.10.2026, le propriétaire : « n'a le droit de figurer en bas du
  //  Baustellenkasten que le Leistungsnachweis VOLLSTÄNDIG qui a été
  //  zugeordnet par le LN-Manager » — les cas du pied jouent donc avec un
  //  dossier dont la feuille signée est revenue (rueckmeldung).
  const voll = () => dok({ rueckmeldung: rueck() });

  it("la Zuordnung qui nomme le Kasten suffit", () => {
    const l = fuerKasten(lies([voll()]), { kastenKey: KASTEN.key, ...fenster, anrs: [] });
    expect(l).toHaveLength(1);
  });

  it("un Kasten renuméroté retrouve son LN par l'A-Nr et la période (semaine refaite)", () => {
    const l = fuerKasten(lies([voll()]), { kastenKey: "05.10-11.10.26|5", ...fenster });
    expect(l).toHaveLength(1);
  });

  it("même A-Nr, autre semaine : le LN n'est pas de ce Kasten", () => {
    const l = fuerKasten(lies([voll()]), { kastenKey: "12.10-18.10.26|2", anrs: ["A-104"], von: "2026-10-12", bis: "2026-10-18" });
    expect(l).toEqual([]);
  });

  it("⑦ un LN zugeordnet mais PAS vollständig (zone encore ouverte, rien de revenu) ne figure pas au pied", () => {
    const l = fuerKasten(lies([dok()]), { kastenKey: KASTEN.key, ...fenster, anrs: [] });
    expect(l).toEqual([]);
  });

  it("un LN sans Zuordnung (ni chantier ni période) reste au Postfach", () => {
    const l = fuerKasten(lies([dok({ baustelle: null, zeitraum: null })]), { kastenKey: KASTEN.key, ...fenster });
    expect(l).toEqual([]);
  });

  //  17.10.2026, le propriétaire : « le LN a 2 possibilités — signé sur papier, ou
  //  vorbereitet sur l'app et signé digitalement … am Ende ce qui compte
  //  c'est le LN qui a été zugeordnet par le LN-Manager. »
  //  27.10.2026 (R3.3, Koordinator-Entscheid) — DATIERT NACHGEZOGEN. Ce cas
  //  posait un rec `hochgeladen` (déposé par le Sakra, PAS encore examiné) et
  //  l'attendait au pied. La règle du 17.10, plus jeune que le Wortlaut 526,
  //  tranche : seul le LN que le LN-Manager a zugeordnet — ici, GEPRÜFT dans le
  //  flux classique — y figure. Le papier déposé et non examiné reste au Postfach.
  it("⑤ la DEUXIÈME forme aussi : un LN papier GEPRÜFT par le manager (state:ln) est au pied de son Kasten", () => {
    const lesung = postfachLesen({ dokumente: [],
      klassisch: { "05.10-11.10.26|2|0": { st: "geprueft", fileId: "f-papier", fname: "LN-papier.pdf" } },
      kaesten: [KASTEN] });
    const l = fuerKasten(lesung.dossiers, { kastenKey: KASTEN.key, ...fenster, kaesten: [KASTEN] });
    expect(l).toHaveLength(1);
    expect(l[0].herkunft).toBe("klassisch");
    expect(nachweisDatei(l[0])).toMatchObject({ fileId: "f-papier" });
    const offen = postfachLesen({ dokumente: [],
      klassisch: { "05.10-11.10.26|2|0": { st: "hochgeladen", fileId: "f-papier", fname: "LN-papier.pdf" } },
      kaesten: [KASTEN] });
    expect(fuerKasten(offen.dossiers, { kastenKey: KASTEN.key, ...fenster, kaesten: [KASTEN] }),
      "déposé, pas encore examiné : pas au pied").toEqual([]);
  });

  it("⑥ la Zuordnung fait foi : même A-Nr dans la même semaine, le LN ne double pas au pied du voisin", () => {
    const nachbar = { ...KASTEN, key: "05.10-11.10.26|7", bi: 7, titel: "Baustelle Nachbar" };
    const beide = [KASTEN, nachbar];
    const doss = postfachLesen({ dokumente: [voll()], klassisch: {}, kaesten: beide }).dossiers;
    expect(fuerKasten(doss, { kastenKey: KASTEN.key, ...fenster, kaesten: beide }), "chez lui").toHaveLength(1);
    expect(fuerKasten(doss, { kastenKey: nachbar.key, ...fenster, kaesten: beide }), "pas chez le voisin").toEqual([]);
    //  … et la clé MORTE garde son repêchage : le Kasten assigné sorti du
    //  plan (semaine refaite, clause 527), l'A-Nr retrouve le chantier.
    expect(fuerKasten(doss, { kastenKey: nachbar.key, ...fenster, kaesten: [nachbar] }), "clé morte repêchée").toHaveLength(1);
  });
});

describe("Wortlaut 526 · la pièce montrée et son nom", () => {
  it("l'ordre de la preuve : retour signé, puis scan papier, puis pièce sur l'original", () => {
    expect(nachweisDatei({ rueckmeldung: { dateiId: "r" }, nachweise: { rueckgabe: { dateiId: "p" } }, dateien: [{ fileId: "a" }] }).fileId).toBe("r");
    expect(nachweisDatei({ nachweise: { rueckgabe: { dateiId: "p" } }, dateien: [{ fileId: "a" }] }).fileId).toBe("p");
    expect(nachweisDatei({ nachweise: {}, dateien: [{ fileId: "a", fname: "x.pdf" }] })).toMatchObject({ fileId: "a", art: "ausgabe" });
    expect(nachweisDatei({ nachweise: {}, dateien: [] })).toBeNull();
  });

  it("le nom du fichier dit le chantier, l'A-Nr, la période et la version, sans caractère interdit", () => {
    const n = nachweisDateiName({ baustelle: "Köln/Hbf", anr: "A-104", zeitraum: { von: "2026-10-05", bis: "2026-10-09" }, version: 7 });
    expect(n).toBe("Leistungsnachweis Köln-Hbf A-104 2026-10-05_2026-10-09 v7.pdf");
  });
});
