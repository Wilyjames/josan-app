// AUDIT 1111 · aup-pj-01 — Renommer une Baustelle (App.jsx, au blur du titre :
// adresseNachUmbenennen) ne déplace que `baustellenAdr`. Les champs vérifiés
// (`baustellenAdrFelder` : lat/lon/geprueft) restent sous l'ancien nom : sous
// le nouveau, l'adresse retombe en « quelle: text », sans coordonnées.
import { describe, it, expect } from "vitest";
import { adresseNachUmbenennen } from "../../lib/adresseUmbenennen.js";
import { mitBaustellenAdresse, baustellenAdresseFelder } from "../../lib/baustellen-adresse.js";

describe("aup-pj-01 · l'adresse vérifiée suit le nouveau nom", () => {
  it("lat/lon/geprueft survivent au renommage « Bahnhof Nord » → « Bahnhof Süd »", () => {
    const sd = mitBaustellenAdresse({}, "Bahnhof Nord",
      { strasse: "Teststraße 1", plz: "69117", ort: "Heidelberg", lat: 49.4, lon: 8.7, geprueft: "2026-11-01" });
    expect(baustellenAdresseFelder(sd, "Bahnhof Nord").quelle).toBe("felder");
    // le geste exact d'App.jsx:8772 — seul baustellenAdr est réécrit
    const umzug = adresseNachUmbenennen({ adrBuch: sd.baustellenAdr, alt: "Bahnhof Nord", neu: "Bahnhof Süd", weeks: [] });
    const sd2 = { ...sd, baustellenAdr: umzug.adrBuch };
    const f = baustellenAdresseFelder(sd2, "Bahnhof Süd");
    expect(f.text).toBe("Teststraße 1, 69117 Heidelberg");
    expect([f.quelle, f.lat, f.lon, f.geprueft]).toEqual(["felder", 49.4, 8.7, "2026-11-01"]);
  });
  it("une adresse rangée sous une autre casse suit aussi le nom", () => {
    const umzug = adresseNachUmbenennen({ adrBuch: { "bahnhof nord": "Teststraße 1, 69117 Heidelberg" },
      alt: "Bahnhof Nord", neu: "Bahnhof Süd", weeks: [] });
    expect(umzug && umzug.adrBuch["Bahnhof Süd"]).toBe("Teststraße 1, 69117 Heidelberg");
  });
});
