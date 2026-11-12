// aup-pj-01 (A.chef-lib b067ba4b55 ; part App.jsx:8772). Au renommage d'un Kasten, le carnet baustellenAdr suit le nom
// (W1-h 06-H1) ; les champs vérifiés baustellenAdrFelder (lat, lon, geprueft) restaient sous l'ancien nom. Ils suivent
// maintenant, EN MÊME TEMPS que le texte, et SEULEMENT avec le droit (garde W3 : darfBaustellenAdresseBearbeiten).
// Ce banc EXÉCUTE la vraie ligne d'App.jsx avec la vraie lib. Monde inventé.
import { describe, it, expect } from "vitest";
import { APP, ausfuehren } from "../u-app1-1111/_app.js";
import { adresseNachUmbenennen } from "../../lib/adresseUmbenennen.js";
import { adressSchluessel } from "../../lib/baustellen-adresse.js";

const z = APP.find((l) => l.includes("const umzug=setStammdaten&&darfBaustellenAdresseBearbeiten(drole)&&adresseNachUmbenennen("));
const stueck = z.slice(z.indexOf("const umzug="), z.lastIndexOf("}};") + 1);   // jusqu’à la fermeture du if(umzug){…}

const FELDER = { strasse: "Teststr. 1", plz: "99999", ort: "Testort", land: "Deutschland", lat: 50.1, lon: 8.6, geprueft: "2026-11-01" };
function umbenennen({ recht = true, weeks, sd }) {
  const geschrieben = [], log = [];
  ausfuehren(stueck, {
    setStammdaten: (x) => geschrieben.push(x), darfBaustellenAdresseBearbeiten: () => recht, drole: "einsatzleiter",
    adresseNachUmbenennen, adressSchluessel, logEreignis: (e) => { log.push(e); return Promise.resolve(); },
    data: { stammdaten: sd, weeks }, eintrag: { vorher: "Alt-Bau", nachher: "Neu-Bau" },
    week: { tag: "09.11-15.11.26" }, bi: 0,
  });
  return { geschrieben, log };
}
const EINE = [{ tag: "09.11-15.11.26", blocks: [{ titles: ["Neu-Bau"] }] }];
const ZWEI = [...EINE, { tag: "16.11-22.11.26", blocks: [{ titles: ["Alt-Bau"] }] }];
const SD = () => ({ baustellenAdr: { "Alt-Bau": "Teststr. 1, 99999 Testort" }, baustellenAdrFelder: { "Alt-Bau": { ...FELDER } } });

describe("aup-pj-01 — les coordonnées vérifiées suivent le renommage", () => {
  it("déplacement : texte ET champs passent sous le nouveau nom, l'ancien disparaît des deux", () => {
    const { geschrieben } = umbenennen({ weeks: EINE, sd: SD() });
    expect(geschrieben).toHaveLength(1);
    expect(geschrieben[0].baustellenAdr).toEqual({ "Neu-Bau": "Teststr. 1, 99999 Testort" });
    expect(geschrieben[0].baustellenAdrFelder).toEqual({ "Neu-Bau": FELDER });
  });
  it("copie (un autre Kasten porte encore l'ancien nom) : les champs sont copiés, l'ancien reste", () => {
    const { geschrieben } = umbenennen({ weeks: ZWEI, sd: SD() });
    expect(geschrieben[0].baustellenAdrFelder).toEqual({ "Alt-Bau": FELDER, "Neu-Bau": FELDER });
  });
  it("clé de l'ancien nom à une autre casse (« alt-bau ») : trouvée comme à la lecture", () => {
    const sd = { baustellenAdr: { "alt-bau": "Teststr. 1, 99999 Testort" }, baustellenAdrFelder: { "alt-bau": { ...FELDER } } };
    const { geschrieben } = umbenennen({ weeks: EINE, sd });
    expect(geschrieben[0].baustellenAdrFelder).toEqual({ "Neu-Bau": FELDER });
  });
  it("le nouveau nom a déjà ses champs : rien n'est écrasé", () => {
    const sd = { baustellenAdr: { "Alt-Bau": "Teststr. 1, 99999 Testort" },
      baustellenAdrFelder: { "Alt-Bau": { ...FELDER }, "Neu-Bau": { ...FELDER, lat: 1, lon: 2 } } };
    const { geschrieben } = umbenennen({ weeks: EINE, sd });
    expect(geschrieben[0].baustellenAdrFelder).toEqual(sd.baustellenAdrFelder);   // inchangés : seul le texte bouge (comme avant)
  });
  it("pas de champs (texte seul) : seul le texte bouge, baustellenAdrFelder n'est pas écrit", () => {
    const { geschrieben } = umbenennen({ weeks: EINE, sd: { baustellenAdr: { "Alt-Bau": "Teststr. 1, 99999 Testort" } } });
    expect(geschrieben[0]).toEqual({ baustellenAdr: { "Neu-Bau": "Teststr. 1, 99999 Testort" } });
  });
  it("garde W3 : sans le droit, ni le texte ni les champs ne bougent", () => {
    const { geschrieben, log } = umbenennen({ recht: false, weeks: EINE, sd: SD() });
    expect(geschrieben).toEqual([]);
    expect(log).toEqual([]);
  });
});
