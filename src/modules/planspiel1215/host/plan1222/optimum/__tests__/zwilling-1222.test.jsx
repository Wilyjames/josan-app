// OPTIMUM — ce que « Der Zwilling » montre, sur la semaine inventée de SIMKERN (calculée à la main : _woche.js).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { vorschlagen, heuteLesen, zieleVon, umkehrenFuer, schwachLauf, schonAusgefallen, wocheHolen, punktName, nachweisBis, ersatzText, allesSichtbar } from "../zwillingModell.js";
import { firmaRechnen } from "../../simkern/firma.js";
import Zwilling from "../Zwilling.jsx";
import Bahnhof from "../Bahnhof.jsx";
import WennFragen from "../WennFragen.jsx";
import Loesung from "../Loesung.jsx";
import { voll, SUED, MI, DO, MO, FUHRPARK } from "../../simkern/__tests__/_woche.js";
import { ART } from "../../hand/_vertrag.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";

const krank = { antraege: [{ id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: "p3", maId: "p3", von: MI, bis: DO }] };
const E = (mehr = {}, uhr = "05:00", tag = MO) => ({ stand: voll(mehr), heute: tag, jetzt: berlinMinuten(tag, uhr), wege: null, gruppen: null });

describe("M.4 : la meilleure combinaison, cherchée seule", () => {
  it("semaine entière : rien à faire, et c'est dit", () => {
    const r = vorschlagen(E());
    expect(r.gelesen).toBe(true); expect(r.lage.danach.minutenOffen).toBe(0); expect(r.optionen).toEqual([]);
    expect(r.ueberblick).toBe("Diese Woche ist jede Stunde besetzt. Nichts zu tun.");
  });
  it("une personne inscrite est déjà absente : trouvée sans question, avec un geste que la main sait faire", () => {
    const e = E(krank), avant = JSON.stringify(e), w = wocheHolen(e);
    expect(schonAusgefallen(w.welt, w.jetzt)).toEqual([{ id: "da1", art: "ausfall", personId: "p3", von: MI, bis: MI, schichtId: SUED }]);
    const r = vorschlagen(e);
    expect(r.lage.danach.minutenOffen).toBe(900);
    expect(r.optionen[0]).toMatchObject({ minutenGerettet: 900, minutenOffen: 0 });
    expect(r.optionen[0].aktionen.map((a) => a.art)).toContain(ART.ersatz);
    expect(r.ueberblick).toMatch(/^15 Std\. sind offen\. Der beste Weg rettet 15 Std\./);
    expect(JSON.stringify(e)).toBe(avant);
  });
  it("une Schicht finie n'est plus à pourvoir : le même nombre que « Geht die ganze Woche auf? »", () => {
    for (const [uhr, tag] of [["05:00", MO], ["12:00", MI], ["20:00", MI]]) {
      const e = E(krank, uhr, tag), r = vorschlagen(e), f = firmaRechnen(e);
      expect(r.ueberblick, uhr).toMatch(f.heute.minutenOffen ? new RegExp(`^${f.heute.stunden.offen.replace(".", "\\.")} sind offen`) : /jede Stunde besetzt/);
    }
    expect(vorschlagen(E(krank, "20:00", MI)).ueberblick).toMatch(/jede Stunde besetzt/);
  });
  it("une Baustelle cachée à ce lecteur : rien n'est montré", () => {
    expect(allesSichtbar(E(), null, () => true)).toBe(true); expect(allesSichtbar(E(), null, (o) => o !== "Süd")).toBe(false);
  });
  it("sans plan : « nicht gelesen », aucun chiffre", () => {
    for (const f of [vorschlagen, heuteLesen, zieleVon]) expect(f({ stand: null, heute: MO })).toMatchObject({ gelesen: false, grund: expect.stringMatching(/nicht gelesen/) });
    expect(schwachLauf({ stand: null, heute: MO }).lauf).toBe(null);
  });
});
describe("P3, M.1, M.5 sur la même semaine", () => {
  it("le matin de la Schicht : elle est rouge à 06:00, la veille non", () => {
    const h = heuteLesen(E(krank, "04:00", MI));
    expect(h.punkte.filter((p) => p.art === "SCHICHT").map((p) => [p.rotText, p.engagementIds[0]])).toEqual([["06:00 Uhr", SUED]]);
    expect(heuteLesen(E(krank, "05:00", MO)).punkte.filter((p) => p.art === "SCHICHT")).toEqual([]);
  });
  it("les buts : la semaine d'abord, puis la Baustelle qui ne tient pas ; le chemin est rendu", () => {
    const e = E(krank), z = zieleVon(e);
    expect(z.ziele.map((x) => [x.id, x.minutenOffen])).toEqual([["woche", 900], ["naechte", 0], ["bau:Süd", 900]]);
    expect(umkehrenFuer(e, z.ziele[2])).toMatchObject({ gelesen: true, erreichbar: "mit_uns", fehlt: [] });
    // la même main que la proposition : mêmes gestes pour le même trou ; un but qui tient n'offre rien
    const hand = umkehrenFuer(e, z.ziele[2]).uebernehmen;
    expect(hand.aktionen).toEqual(vorschlagen(e).optionen[0].aktionen); expect(hand.minuten).toBe(900);
    expect(umkehrenFuer(E(), { id: "woche", engagementIds: [SUED] }).uebernehmen).toBe(null);
  });
  it("les points fragiles, et leur nom sans id", () => {
    const { lauf, welt } = schwachLauf(E()); let x = lauf.next(); while (!x.done) x = lauf.next();
    expect(x.value.geprueft).toBeGreaterThan(4);
    expect(punktName({ art: "fahrzeug", id: "F1" }, welt)).toBe(`Fahrzeug ${FUHRPARK.fahrzeuge[0].kennzeichen}`);
    expect(punktName({ art: "haus", id: "H1" }, welt)).toBe("Unterkunft Haus Süd");
    expect(punktName({ art: "person", id: "p3" }, welt)).toBe("Eine Person");
  });
});
describe("la date du Nachweis vient du registre, jamais de la semaine lue", () => {
  it("la vraie fin ; sans fin ; un vieux titre à côté d'un neuf ; registre non lu", () => {
    const s = voll(), x = { art: "person", id: "p5", funktion: "100", gueltig: true }, name = () => "Eva";
    expect(nachweisBis(s, "p5", "100")).toBe("2027-12-31"); expect(ersatzText(x, {}, name, s)).toMatch(/^Eva \(.+, Nachweis gültig bis 31\.12\.2027\)$/);
    s.qualis.push({ maId: "p5", name: "Prüfungsschein SIPO", ablauf: "2020-01-01" }); expect(nachweisBis(s, "p5", "100")).toBe("2027-12-31");
    s.qualis.push({ maId: "p5", name: "Prüfungsschein SIPO" }); expect(nachweisBis(s, "p5", "100")).toBe("ohne");
    expect(ersatzText(x, {}, name, { ...s, qualis: null })).toMatch(/für diese Schicht gültig/); expect(ersatzText({ ...x, gueltig: null }, {}, name, s)).toMatch(/noch zu prüfen/);
  });
});
describe("l'écran", () => {
  it("sans droit sur le plan : rien n'est calculé ni montré", () => {
    const h = renderToStaticMarkup(<Zwilling leser={{ profil: "mitarbeiter", gelesen: true, darf: {} }} eingang={() => { throw new Error("lu"); }} />);
    expect(h).toContain("Keine Berechtigung"); expect(h).not.toContain("Wo es reißt");
  });
  it("avec le droit : quatre parties, d'abord « rechnet »", () => {
    const h = renderToStaticMarkup(<Zwilling leser={{ profil: "chefin", gelesen: true, darf: { plan: true } }} eingang={E()} />);
    for (const t of ["vorschlag", "heute", "umkehren", "schwach"]) expect(h).toContain(`data-teil="${t}"`);
    expect(h).toContain("sucht die beste Kombination");
    const einer = renderToStaticMarkup(<Zwilling nur={["umkehren"]} ziel="bau:Süd" leser={{ profil: "chefin", gelesen: true, darf: { plan: true } }} eingang={E()} />);
    expect(einer.match(/data-teil="\w+"/g)).toEqual(['data-teil="umkehren"']);
  });
  it("la gare : prévu, arrivé, erreur, depuis quand ; non lu dit « nicht gelesen »", () => {
    const zeilen = [["2026-11-23", 10], ["2026-11-30", 20], ["2026-12-07", 30], ["2026-12-14", 40]].map(([montag, stunden]) => ({ montag, glied: 3, stunden }));
    const h = renderToStaticMarkup(<Bahnhof nr={3} historie={zeilen} heute="2026-12-22" />);
    expect(h).toContain("Gemessen seit 23.11.2026"); expect(h).toContain("20 Std. vorhergesagt, 40 Std. eingetroffen"); expect(h).toContain("war genauer (10 Std. daneben)");
    expect(renderToStaticMarkup(<Bahnhof nr={3} historie={null} heute="2026-12-22" />)).toContain("nicht gelesen");
  });
  it("ni <select>, ni px sauf 1px, ni date ISO ; les moteurs restent purs", () => {
    const D = resolve(__dirname, "..");
    for (const f of readdirSync(D).filter((x) => /\.jsx?$/.test(x))) {
      const t = readFileSync(resolve(D, f), "utf8");
      expect(t, f).not.toMatch(/<select/); expect((t.match(/\b\d+px/g) || []).filter((x) => x !== "1px"), f).toEqual([]);
      if (f.endsWith(".js")) expect(t.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, ""), f).not.toMatch(/Date\.now|new Date\(\)|fetch\(|localStorage|supabase/);
    }
  });
});
describe("les entrées : « Wenn? » et la fiche d'une Schicht", () => {
  it("« Frag den Plan » : les mots du Chef, rien d'ouvert, et la question ouverte survit à un nouveau dessin", () => {
    const h = renderToStaticMarkup(<WennFragen />);
    for (const t of ["Beste Kombination", "Ziel rückwärts", "Reicht es für alles?", "Wo sind wir verwundbar?"]) expect(h).toContain(t);
    expect(h).not.toContain('aria-pressed="true"');
    const F = [{ id: "x", frage: "X", kurz: "x", Teil: () => <i data-moteur="" /> }];
    expect(renderToStaticMarkup(<WennFragen merk={{ planFrage: "x" }} fragen={F} />)).toContain("data-moteur");
  });
  it("une seule Schicht comme but ; un id illisible n'offre rien ; une Schicht passée n'est pas un but", () => {
    expect(zieleVon(E(krank), SUED).ziele).toEqual([{ id: `schicht:${SUED}`, titel: "diese Schicht hält", engagementIds: [SUED], minutenOffen: 900 }]);
    expect(zieleVon(E(krank, "20:00", DO), SUED).ziele).toEqual([]);
    expect(renderToStaticMarkup(<Loesung schichtId={SUED} />)).toContain("Beste Kombination suchen"); expect(renderToStaticMarkup(<Loesung schichtId="x" />)).toBe("");
  });
});
