// ============================================================
//  DÉCISION 39 — UNE QUANTITÉ CONFIRMÉE INFÉRIEURE À LA COMMANDE.
//  01.10.2026 · agent D-MATERIAL · `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md`.
//
//  « Les manuels font foi, donc la quantité COMMANDÉE descend dans le
//  document, et l'écart est signalé. [...] quand le confirmé est inférieur au
//  commandé, l'écran le dit avant l'envoi, nommément, avec les deux nombres. »
//
//  CE BANC EST UN BANC DE SOURCE ET DE RENDU SERVEUR. Il ne clique sur rien et
//  ne pose aucun pixel : que la boîte d'envoi montre l'écart au clic se voit
//  dans un navigateur, par une recette. Monde inventé : « Musterstadt »,
//  personnes « Muster ».
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PAUSE_DEF, setPausenregel } from "../lohn.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// LE CHARGEMENT SE PAIE AVANT LA MONTRE (jspdf, les écrans).
await import("../dokument/pdf.js");
await import("../../modules/dateien/components/DokumentAnsicht.jsx");

const { mengeAmTag, mengeUnterschreitung, unterschreitungenAmTag, UNTERSCHREITUNG_HINWEIS } =
  await import("../lnwMaterial.js");
const { lnwVorbereiten, lnwEntwurf, lnwPerioden } = await import("../lnw.js");
const { normKunde, LNW_INFRAGO, LNW_FWD } = await import("../kunden.js");
const O = await import("../dokument/objekt.js");
const LnwVorbereitung = (await import("../../modules/ln/components/LnwVorbereitung.jsx")).default;
const DokumentAnsicht = (await import("../../modules/dateien/components/DokumentAnsicht.jsx")).default;

beforeEach(() => { setPausenregel(PAUSE_DEF()); });

const T1 = "2026-10-05";
const T2 = "2026-10-06";
const e = (datum, name, funktion = "100 SI") => ({
  id: `${datum}-${name}`, datum, name, funktion, zweitfunktion: "",
  von: "07:00", bis: "15:30", status: "", sid: null,
});
const EINS = () => [e(T1, "Berta Muster", "150 SA"), e(T1, "Cem Muster"),
  e(T2, "Berta Muster", "150 SA"), e(T2, "Cem Muster")];
const KOPF = { baustelle: "Musterstadt", anr: "A-MUSTER-39", pnr: "P-39", interneNr: "39" };
const MATERIAL = [
  { artikel: "sh2", menge: 6, von: T1, bis: T2, modus: "aufenthalt" },
  { artikel: "fa", menge: 1, meter: 350, von: T1, bis: T2, modus: "aufenthalt" },
];
const INFRA = () => normKunde({ name: "DB InfraGO AG", lnwTyp: LNW_INFRAGO });
const ist = () => Object.fromEntries(EINS().map((x) => [x.id, { st: "ok", von: x.von, bis: x.bis }]));

// ------------------------------------------------------------
//  ① LA RÈGLE PURE.
// ------------------------------------------------------------
describe("D39 ① — l'écart se lit à côté de mengeAmTag, qui ne change pas", () => {
  it("mengeAmTag écrit toujours la commande quand le confirmé est en dessous", () => {
    expect(mengeAmTag(4, 3)).toEqual({ menge: 4, bestellt: 4, gemeldet: 3, zusatz: 0 });
  });

  it("mengeUnterschreitung : les deux nombres et l'écart, sinon rien", () => {
    expect(mengeUnterschreitung(4, 3)).toEqual({ bestellt: 4, gemeldet: 3, fehlt: 1 });
    expect(mengeUnterschreitung(4, 0), "zéro est une mesure").toEqual({ bestellt: 4, gemeldet: 0, fehlt: 4 });
    expect(mengeUnterschreitung(4, 4)).toBeNull();
    expect(mengeUnterschreitung(6, 8), "le surplus se nomme déjà dans la remarque").toBeNull();
    expect(mengeUnterschreitung(null, 3), "un inconnu ne fabrique pas d'écart").toBeNull();
    expect(mengeUnterschreitung(4, null)).toBeNull();
    expect(mengeUnterschreitung("8,5", "6")).toEqual({ bestellt: 8.5, gemeldet: 6, fehlt: 2.5 });
  });

  it("par jour : pièces ET mètres de la FA, chacun avec SA déclaration", () => {
    const u = unterschreitungenAmTag({ material: MATERIAL, tag: T1,
      gemeldet: [{ artikel: "sh2", menge: 4 }, { artikel: "fa", meter: 300 }] });
    expect(u).toEqual([
      { tag: T1, artikel: "sh2", kuerzel: expect.any(String), feld: "menge", einheit: expect.any(String), bestellt: 6, gemeldet: 4, fehlt: 2 },
      { tag: T1, artikel: "fa", kuerzel: expect.any(String), feld: "meter", einheit: "m", bestellt: 350, gemeldet: 300, fehlt: 50 },
    ]);
    // Un jour hors commande ne porte rien.
    expect(unterschreitungenAmTag({ material: MATERIAL, tag: "2026-10-09",
      gemeldet: [{ artikel: "sh2", menge: 1 }] })).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ② LE BROUILLON : LA COMMANDE AU DOCUMENT, L'ÉCART À CÔTÉ.
// ------------------------------------------------------------
describe("D39 ② — lnwVorbereiten porte la commande et relève l'écart", () => {
  const bauen = (extra = {}) => {
    const r = lnwVorbereiten({ kunde: INFRA(), einsaetze: EINS(), ist: ist(), kopf: KOPF,
      material: MATERIAL, sakraProTag: {}, akte: "AKTE-MUSTER-39", ...extra });
    expect(r.refus).toBeNull();
    return r.vorbereitungen[0];
  };

  it("4 Sh2 confirmés sur 6 commandés : le document dit 6, l'écart dit 6 et 4", () => {
    const v = bauen({ gemeldetProTag: { [T1]: [{ artikel: "sh2", menge: 4 }] } });
    expect(v.unterschreitungen).toHaveLength(1);
    expect(v.unterschreitungen[0]).toMatchObject({ tag: T1, artikel: "sh2", bestellt: 6, gemeldet: 4, fehlt: 2 });
    expect(v.entwurf.tabellen.material_unterschreitung).toEqual(v.unterschreitungen);
    // LE DOCUMENT : la ligne de la Sakra du jour porte 6 dans la colonne Sh2.
    const sakra = v.entwurf.tabellen.blatt1.find((z) => z.name && /Berta/.test(z.name) && z.datumLang && z.sh2 != null);
    expect(sakra.sh2).toBe("6");
    expect(sakra.bemerkungen).not.toMatch(/4 x/);
  });

  it("sans quantités confirmées passées : NON MESURÉ (null), et aucune table", () => {
    const v = bauen();
    expect(v.unterschreitungen).toBeNull();
    expect("material_unterschreitung" in v.entwurf.tabellen).toBe(false);
  });

  it("des quantités confirmées sans écart : [] — mesuré, rien sous la commande", () => {
    const v = bauen({ gemeldetProTag: { [T1]: [{ artikel: "sh2", menge: 8 }] } });
    expect(v.unterschreitungen).toEqual([]);
    expect(v.entwurf.tabellen.material_unterschreitung).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRAN DE PRÉPARATION LE DIT AVANT L'ENVOI.
// ------------------------------------------------------------
describe("D39 ③ — LnwVorbereitung montre l'écart avec les deux nombres", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(LnwVorbereitung, {
    stammdaten: { mitarbeiter: [] }, kundeName: "DB InfraGO AG", einsaetze: EINS(), ist: ist(),
    kopf: KOPF, material: MATERIAL, sakraProTag: {}, dokumente: [], ...props,
  }));

  it("l'écart est nommé dans la période, avec bestellt, bestätigt et ce que le Nachweis imprime", () => {
    const html = rendre({ gemeldetProTag: { [T1]: [{ artikel: "sh2", menge: 4 }] } });
    const m = html.match(/data-testid="lnwv-unterschreitung-[^"]+"[\s\S]*?<\/ul>/);
    expect(m, "le bloc de l'écart est absent").not.toBeNull();
    expect(m[0]).toContain(UNTERSCHREITUNG_HINWEIS);
    expect(m[0]).toContain('data-bestellt="6"');
    expect(m[0]).toContain('data-bestaetigt="4"');
    expect(m[0]).toMatch(/6 bestellt, 4 bestätigt — im Nachweis: 6/);
    expect(m[0]).toContain("05.10.2026");
  });

  it("sans quantités confirmées : l'écran dit qu'il n'a pas vérifié, il ne dit pas « aucun écart »", () => {
    const html = rendre({});
    expect(html).toContain("lnwv-unterschreitung-ungemessen-");
    expect(html).not.toMatch(/data-testid="lnwv-unterschreitung-2026/);
  });
});

// ------------------------------------------------------------
//  ④ LA SYNTHÈSE DU DOCUMENT À L'OUVERTURE.
// ------------------------------------------------------------
describe("D39 ④ — DokumentAnsicht : la cinquième ligne de la synthèse", () => {
  const dok = (gemeldetProTag) => {
    const r = lnwEntwurf({ kunde: normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_FWD }),
      periode: lnwPerioden({ von: T1, bis: T2 })[0], einsaetze: EINS(), kopf: KOPF,
      material: MATERIAL, gemeldetProTag });
    expect(r.refus).toBeUndefined();
    return { gabarit: r.gabarit, d: O.neuesDokument({ id: "d39-dok", ...r.entwurf, jetzt: "2026-10-07T08:00:00.000Z" }) };
  };
  const peins = ({ gabarit, d }) => renderToStaticMarkup(createElement(DokumentAnsicht, {
    dokument: O.normDokument(d), gabarit, kette: [], darfSchreiben: false, darfSenden: false,
    akteur: "Frida Muster", einsaetze: EINS(),
  }));
  const zeile = (html) => (html.match(/data-testid="dka-synthese-unterschreitung"[\s\S]*?<\/li>/) || [""])[0];

  it("l'écart relevé se lit avec ses deux nombres", () => {
    const z = zeile(peins(dok({ [T1]: [{ artikel: "sh2", menge: 4 }] })));
    expect(z).toContain(UNTERSCHREITUNG_HINWEIS);
    expect(z).toMatch(/wchip amber[^>]*>1</);
    expect(z).toMatch(/05\.10\.2026: 6 bestellt, 4 bestätigt/);
  });

  it("un brouillon sans quantités confirmées : « nicht gemessen », jamais zéro", () => {
    const z = zeile(peins(dok(null)));
    expect(z).toContain("wchip slate");
    expect(z).not.toMatch(/wchip green[^>]*>0</);
  });
});
