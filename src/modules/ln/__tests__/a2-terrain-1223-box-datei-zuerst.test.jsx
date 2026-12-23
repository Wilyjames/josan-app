// A2-TERRAIN (23.12), lot 27 — la carte entière suit la règle de la ligne : d'abord les fichiers. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { boxAbgelehnt, boxDateien, boxDateiZuerstAn, BOX_DATEI_SCHALTER } from "../boxDateien.js";
import BoxDateienKnopf from "../components/BoxDateienKnopf.jsx";

const box = { key: "KW51|2|box", tage: [0, 1, 2, 3, 4].map((d) => ({ d, key: `KW51|2|${d}` })) };
const ln = { "KW51|2|0": { st: "hochgeladen", fileId: "f1", fname: "eins.pdf" }, "KW51|2|1": { st: "hochgeladen", dateien: [{ fileId: "f1", fname: "eins.pdf" }, { fileId: "f2", fname: "zwei.pdf" }] },
  "KW51|2|2": { st: "geprueft", fileId: "f3" }, "KW51|2|3": { st: "abgelehnt", fileId: "f4" } };
afterEach(() => _readFromFuerBank({}));

describe("« Akzeptieren » de la carte : les fichiers d'abord", () => {
  it("clé AUS par défaut", () => { _readFromFuerBank({}); expect(boxDateiZuerstAn()).toBe(false); _readFromFuerBank({ [BOX_DATEI_SCHALTER]: "an" }); expect(boxDateiZuerstAn()).toBe(true); });
  it("chaque fichier une fois ; déjà accepté, refusé ou sans remise : rien à ouvrir", () => {
    expect(boxDateien(box, ln).map((d) => d.fileId)).toEqual(["f1", "f2"]);
    expect(boxDateien(box, ln, new Set(["f1"])).map((d) => d.fileId)).toEqual(["f2"]);
    expect(boxDateien(box, ln, new Set(["f1", "f2"]))).toEqual([]);
    expect(boxDateien(box, null)).toEqual([]); expect(boxDateien(null, ln)).toEqual([]);
  });
  it("refusé et rien de neuf : fermé, avec le nombre vrai ; une remise qui attend rouvre", () => {
    const b = { ...box, lnStatus: "abgelehnt" }, nein = { "KW51|2|0": { st: "abgelehnt", fileId: "f1" }, "KW51|2|1": { st: "abgelehnt", fileId: "f2" } };
    expect(boxAbgelehnt(b, nein)).toEqual({ abgelehnt: 2, alle: true });
    expect(boxAbgelehnt(b, { ...nein, "KW51|2|2": { st: "geprueft", fileId: "f3" } })).toEqual({ abgelehnt: 2, alle: false });
    expect(boxAbgelehnt({ ...box, lnStatus: "eingereicht" }, nein)).toBe(null); expect(boxAbgelehnt(b, {})).toBe(null); expect(boxAbgelehnt(null, nein)).toBe(null);
    const h = (zu) => renderToStaticMarkup(<BoxDateienKnopf stand={{ zu, offen: [], alle: 0 }} />);
    expect(h({ abgelehnt: 2, alle: true })).toContain("Alle abgelehnt, neuer Leistungsnachweis fehlt"); expect(h({ abgelehnt: 1, alle: false })).toContain("1 abgelehnt, neuer Leistungsnachweis fehlt");
  });
  it("le bouton compte ce qui est lu, dit pourquoi, et disparaît après le dernier", () => {
    const h = (x) => renderToStaticMarkup(<BoxDateienKnopf id="k" stand={{ weiter() {}, kaputt: false, ...x }} />);
    expect(h({ alle: 3, offen: [{}, {}] })).toContain("Dateien ansehen (1 von 3 gelesen)");
    expect(h({ alle: 1, offen: [{}] })).toContain("Datei ansehen");
    expect(h({ alle: 1, offen: [{}], kaputt: true })).toContain("lässt sich nicht öffnen");
    expect(h({ alle: 2, offen: [] })).toBe(""); expect(renderToStaticMarkup(<BoxDateienKnopf stand={null} />)).toBe("");
  });
});
