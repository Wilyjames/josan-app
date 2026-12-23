// 23.12 (C2) · Trois raccourcis de vitesse, et la preuve qu'ils ne changent aucun nombre.
import { describe, it, expect } from "vitest";
import { mitUezTagesVorlauf } from "../lohn.js";
import { nurMonatsTage } from "../../modules/lohn/zeilenLauf1223.js";
import { minutenSeitBasis, dayDate, isoDay } from "../dates.js";
import { wochenTage } from "../../modules/kraftstoff/verbrauchSchaetzung.js";

let saat = 7; const z = (n) => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat % n; };
const montag = (i) => isoDay(new Date(2026, 0, 5 + 7 * i));
const hm = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

describe("nurMonatsTage", () => {
  it("le cumul du mois est le même qu'avec tous les mois", () => {
    for (let r = 0; r < 40; r++) {
      const alle = Array.from({ length: 300 }, (_, i) => {
        const monday = montag(z(52)), tag = z(7), ab = z(1440), d = dayDate(monday, tag);
        // un `date` qui contredit parfois monday+tag, en texte ou en Date, ou absent
        const art = z(10), date = art < 5 ? d : art < 8 ? isoDay(d) : art === 8 ? isoDay(new Date(2026, z(12), 1 + z(28))) : "kaputt";
        return { id: "e" + i, maId: "m" + z(2), monday, tag, date, von: hm(ab), bis: hm(ab + 60 + z(600)), net: z(3) ? z(600) : 0 };
      });
      for (const monat of ["2026-01", "2026-03", "2026-10", "2026-12"]) {
        const imMonat = (l) => l.filter((e) => isoDay(dayDate(e.monday, e.tag)).slice(0, 7) === monat);
        const kurz = nurMonatsTage(alle, monat);
        expect(kurz.length).toBeLessThan(alle.length);
        expect(imMonat(mitUezTagesVorlauf(kurz))).toEqual(imMonat(mitUezTagesVorlauf(alle)));
      }
    }
  });
  it("sans monat lisible : rien, comme la boucle d'après", () => { expect(nurMonatsTage([{ monday: "2026-01-05", tag: 0 }], null)).toEqual([]); });
});

describe("minutenSeitBasis pour une Date", () => {
  it("rend la même valeur au premier et au second appel, nuits d'heure comprises, sans toucher la Date", () => {
    for (const iso of ["2026-03-29T00:00:00", "2026-10-25T00:00:00", "2026-07-01T00:00:00"]) for (const t of [0, 1]) for (const m of [0, 90, 180, 1380]) {
      const d = new Date(iso), avant = d.getTime(), a = minutenSeitBasis(d, t, m);
      expect(minutenSeitBasis(new Date(iso), t, m)).toBe(a); expect(d.getTime()).toBe(avant);
      expect(minutenSeitBasis(d, String(t), m)).toBe(a);   // tage en texte : le chemin sans mémoire
    }
    expect(minutenSeitBasis(new Date(NaN), 0, 60)).toBe(null);
  });
});

describe("wochenTage", () => {
  it("une liste neuve à chaque appel", () => {
    const w = { monday: "2026-12-21" }, a = wochenTage(w); a.push("x");
    expect(wochenTage(w)).toHaveLength(7); expect(wochenTage({ monday: "" })).toEqual([]);
  });
});
