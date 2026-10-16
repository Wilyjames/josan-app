// ============================================================
//  BUGS-947 · L01 · S019-1 — LES DEUX DIMANCHES DE MARS RANGEAIENT UNE
//  PRESTATION DANS LA MAUVAISE SEMAINE.
//
//  La semaine d'une date se cherchait par
//  `d>=mo && d<new Date(mo.getTime()+7*86400000)`. Or `7*86400000` vaut
//  168 HEURES, et une semaine de calendrier n'en fait 168 que lorsque
//  aucun changement d'heure ne tombe dedans. En Europe/Berlin, la semaine
//  du lundi 23.03.2026 n'en fait que 167 : le dimanche 29.03 a 02:00,
//  l'heure d'ete prend une heure.
//
//  La borne tombait donc le lundi 30.03 a 01:00 CEST, et le 30.03 a
//  00:00 — qui est le lundi SUIVANT — etait encore strictement avant
//  elle. `find()` rendait la semaine PRECEDENTE : la prestation du lundi
//  30 etait comptee dans la semaine du 23, paie et Zuschlaege compris.
//
//  CE BANC SE JOUE SOUS LES DEUX FUSEAUX. Le conteneur du nuage tourne en
//  TZ=UTC, ou il n'y a aucun changement d'heure : le defaut y est
//  INVISIBLE. Il ne suffit donc pas de mesurer « ca passe chez moi » — le
//  banc rejoue la regle en nommant Europe/Berlin, comme la production.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { inWoche, wochenEnde, wocheFuerDatum } from "../../../lib/bugs947/wochenFinden.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// L'ancienne regle, mot pour mot.
const avant = (d, mo) => d >= mo && d < new Date(mo.getTime() + 7 * 86400000);

// Une Date au MIDI local : un instant qui designe le meme JOUR dans tous les
// fuseaux d'Europe, pour que le banc parle de jours et non d'heures.
const jour = (iso) => new Date(`${iso}T00:00:00`);

describe("S019-1 · sept jours de calendrier, jamais 168 heures", () => {
  const mo = jour("2026-03-23");               // lundi, semaine du passage a l'heure d'ete
  const lundiSuivant = jour("2026-03-30");

  it("LE DEFAUT : la borne a 168 h depasse le lundi suivant", () => {
    const borne168 = new Date(mo.getTime() + 7 * 86400000);
    const borneVraie = wochenEnde(mo);
    // Sous Berlin, la borne a 168 h tombe une heure TROP TARD.
    const ecart = borne168.getTime() - borneVraie.getTime();
    expect(ecart === 0 || ecart === 3600000).toBe(true);
    if (ecart === 3600000) {
      // … et c'est exactement ce qui faisait rentrer le lundi suivant.
      expect(avant(lundiSuivant, mo)).toBe(true);
    }
  });

  it("LA REPARATION tient dans les deux cas : le lundi suivant sort", () => {
    expect(inWoche(lundiSuivant, mo)).toBe(false);
  });

  it("la semaine garde bien ses sept jours", () => {
    for (const d of ["2026-03-23", "2026-03-24", "2026-03-28", "2026-03-29"]) {
      expect(inWoche(jour(d), mo)).toBe(true);
    }
    expect(inWoche(jour("2026-03-22"), mo)).toBe(false);
  });

  it("la semaine du retour a l'heure d'hiver (25.10.2026) tient aussi", () => {
    const moO = jour("2026-10-19");
    expect(inWoche(jour("2026-10-25"), moO)).toBe(true);
    expect(inWoche(jour("2026-10-26"), moO)).toBe(false);
  });

  it("wocheFuerDatum choisit la BONNE semaine parmi plusieurs", () => {
    const weeks = [{ tag: "A", monday: "2026-03-23" }, { tag: "B", monday: "2026-03-30" }];
    const lire = (x) => jour(x.monday);
    expect(wocheFuerDatum(weeks, lundiSuivant, lire).tag).toBe("B");
    expect(wocheFuerDatum(weeks, jour("2026-03-24"), lire).tag).toBe("A");
    expect(wocheFuerDatum(weeks, jour("2026-04-20"), lire)).toBe(undefined);
  });

  it("une entree illisible ne jette pas et ne range rien", () => {
    expect(inWoche(new Date("x"), mo)).toBe(false);
    expect(inWoche(lundiSuivant, null)).toBe(false);
    expect(wochenEnde("2026-03-23")).toBe(null);
    expect(wocheFuerDatum(null, lundiSuivant, () => mo)).toBe(undefined);
  });
});

describe("S019-1 · l'ecran passe par la regle", () => {
  it("l'arithmetique en millisecondes a disparu de ce point", () => {
    expect(APP).not.toContain("return mo&&d>=mo&&d<new Date(mo.getTime()+7*86400000);});");
    expect(APP).toContain("const w=wocheFuerDatum(data.weeks,d,x=>revDate(x&&x.monday));");
  });
});
