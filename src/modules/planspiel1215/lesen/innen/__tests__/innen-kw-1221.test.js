// C2-NICHT-GELESEN P1 (22.12.2026) — fix:planspiel_innen_kw_1221 : la ville passe le lundi (« 2026-12-21 ») comme KW.
// AUS : la fenêtre garde la chaîne brute → semaine courante lue « vergangen », KW « nicht gelesen » (le défaut relevé sur
// l'app montée, chaque tiroir du Planspiel). AN : la KW de la date, « aktuell ». Données inventées, aucune I/O.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { kwFenster, mitKw } from "../_kw.js";
import { kwText } from "../ansicht/InnenAnsicht.jsx";

const KEY = "fix:planspiel_innen_kw_1221";
const karte = (an) => schalterLeserSetzen(() => (an ? { [KEY]: "an" } : {}));
const HEUTE = "2026-12-22";
const AUS_LESER = { stand: { heute: HEUTE, kw: "2026-W52", quellen: { a: "gelesen" } },
  objekte: [{ id: "o1", art: "rechnung", werte: { datum: "2026-12-22", offen: 3 } }, { id: "o2", art: "katalog", werte: { bestand: 4 } }] };
const REGEL = { datum: (o) => (o.werte && o.werte.datum) || null, zeitlos: new Set(["katalog"]), jetzt: ["bestand"] };

afterEach(() => schalterLeserSetzen(null));

describe("fix:planspiel_innen_kw_1221 — la semaine d'un tiroir", () => {
  it("AUS : le lundi passé tel quel → « vergangen », KW illisible (le défaut d'aujourd'hui)", () => {
    karte(false);
    const f = kwFenster("2026-12-21", HEUTE);
    expect(f.kw).toBe("2026-12-21");
    expect(f.zeit).toBe("vergangen");
    expect(kwText(mitKw(AUS_LESER, { kw: "2026-12-21", heute: HEUTE }, REGEL).stand.kw)).toBe("nicht gelesen");
  });
  it("AN : le lundi devient sa KW → « aktuell », l'état du jour reste lu", () => {
    karte(true);
    const f = kwFenster("2026-12-21", HEUTE);
    expect(f.kw).toBe("2026-W52");
    expect(f.zeit).toBe("aktuell");
    const aus = mitKw(AUS_LESER, { kw: "2026-12-21", heute: HEUTE }, REGEL);
    expect(aus.stand.kw).toBe("2026-W52");
    expect(kwText(aus.stand.kw)).not.toMatch(/nicht gelesen/);
    expect(aus.objekte.find((o) => o.id === "o2").werte.bestand).toBe(4);   // présent : lu, pas « nicht gelesen »
  });
  it("AN : une semaine passée reste « vergangen » ; une KW « AAAA-Wnn » est inchangée", () => {
    karte(true);
    expect(kwFenster("2026-12-07", HEUTE)).toMatchObject({ kw: "2026-W50", zeit: "vergangen" });
    expect(kwFenster("2027-01-04", HEUTE)).toMatchObject({ kw: "2027-W01", zeit: "kuenftig" });
    const vorher = (karte(false), kwFenster("2026-W51", HEUTE));
    karte(true);
    expect(kwFenster("2026-W51", HEUTE)).toEqual(vorher);
    // passé : ce qui n'existe qu'au présent reste « nicht gelesen » (jamais un faux 0)
    const alt = mitKw(AUS_LESER, { kw: "2026-12-07", heute: HEUTE }, REGEL);
    expect(alt.objekte.find((o) => o.id === "o2").werte.bestand).toBe("nicht gelesen");
  });
  it("AUS et AN : sans kw, la sortie du lecteur à l'octet (même référence)", () => {
    for (const an of [false, true]) { karte(an); expect(mitKw(AUS_LESER, { heute: HEUTE }, REGEL)).toBe(AUS_LESER); }
  });
});

describe("fix:planspiel_innen_kw_1221 — tiroir refusé (« Kein Recht auf dieses Innere »)", () => {
  const lesen = async (an) => {
    karte(an);
    const { innenLesen, INNEN_SCHALTER } = await import("../../../host/innen.js");
    const module = { profil: async () => ({ PROFIL_INNEN: { chefin: () => ({ verweigert: true, text: "Kein Recht auf dieses Innere." }) } }) };
    return innenLesen({ domaene: "profil", ziel: "chefin" }, { profil: "einsatzleiter", heute: HEUTE, kw: "2026-12-21", an: (k) => k === INNEN_SCHALTER.profil, module, jeLaden: async (d, q) => q });
  };
  it("AUS : pas de stand → l'en-tête dit « nicht gelesen » (le défaut relevé)", async () => {
    const r = await lesen(false);
    expect(r.art).toBe("verweigert");
    expect(r.modell.stand).toBeUndefined();
    expect(kwText(r.modell.stand && r.modell.stand.kw)).toBe("nicht gelesen");
  });
  it("AN : la KW de la semaine regardée, et rien d'autre (aucun contenu)", async () => {
    const r = await lesen(true);
    expect(r.art).toBe("verweigert");
    expect(r.modell).toEqual({ verweigert: true, text: "Kein Recht auf dieses Innere.", stand: { kw: "2026-W52" } });
    expect(kwText(r.modell.stand.kw)).not.toMatch(/nicht gelesen/);
  });
});
