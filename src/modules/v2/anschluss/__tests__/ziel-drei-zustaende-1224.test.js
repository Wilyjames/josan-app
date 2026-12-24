// JUMEAU-3 (24.12.2026) — « Gleiches Ziel, vier Blickwinkel » : « Heute bereit: 0 Std. » seul faisait croire que rien ne tient.
// La phrase dit les trois états du moteur (bereit, unter Bedingungen, nicht möglich) ; leur somme est « Angestrebt ».
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _appStandLeeren } from "../appStand.js";
import { aktuellerLeser } from "../sicht.js";
import { _laufLeeren, lauf } from "../echt.js";
import { echtesZiel } from "../zielEcht.js";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const HEUTE = "2026-12-15";
const zahl = (t) => Number(String(t).replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _laufLeeren(); rechteLeeren(); });

describe("Angestrebt : bereit, unter Bedingungen, nicht möglich", () => {
  it("la phrase porte chaque état non nul, et la somme des trois est « Angestrebt »", () => {
    alsProfil("einsatzleiter");
    const stand = echtStand(), z = echtesZiel(stand, { heute: HEUTE, L: aktuellerLeser() }), s = z.spalten.find((x) => x.id === "ziel");
    const l = lauf(stand, { heute: HEUTE }), sum = (k) => l.g.jeEngagement.filter((x) => l.woche.has(x.engagementId)).reduce((n, x) => n + x.minuten[k], 0);
    const [gef, ber, bed, exp] = ["gefordert", "bereit", "bedingt", "exponiert"].map(sum);
    expect(ber + bed + exp).toBe(gef);
    expect(s.satz).toMatch(/^Heute bereit: [\d.,]+ Std\./);
    expect(/unter Bedingungen/.test(s.satz)).toBe(bed > 0);
    expect(/nicht möglich/.test(s.satz)).toBe(exp > 0);
    if (bed > 0) expect(zahl(/Dazu ([\d.,]+) Std\. unter Bedingungen/.exec(s.satz)[1]) * 60).toBeCloseTo(bed, -1);
    if (!bed && !exp) expect(s.satz).not.toMatch(/Dazu/);
    const st = z.spalten.find((x) => x.id === "stoerfall");
    expect(/unter Bedingungen [\d.,]+ Std\. statt [\d.,]+ Std\./.test(st.satz)).toBe(/unter Bedingungen/.test(st.satz));
    expect(st.satz).toMatch(/^(Statt [\d.,]+ Std\. bereit|Die Stunden bleiben gleich;)/); expect(st.satz).toMatch(/angenommen, nichts geändert/);
    // COORD 18:13 : une phrase sans écart ne se dit pas (« 932,5 Std. statt 932,5 Std. ») : alors « Die Stunden bleiben gleich »
    const paare = [...st.satz.matchAll(/([\d.,]+) Std\. statt ([\d.,]+) Std\./g)]; if (paare.length && paare.every((m) => m[1] === m[2])) expect(st.satz).not.toMatch(/^Die Stunden bleiben gleich/);
    if (/^Die Stunden bleiben gleich/.test(st.satz)) expect(st.satz).not.toMatch(/statt/);
    // COORD2 16:06, point 8 : la phrase dit ce que deviennent SES Schichten, même quand aucune heure ne change de colonne.
    expect(st.satz).toMatch(/Sie steht in \d+ Schicht(en)?: (in (ihr|allen) kann eine andere Person den Posten halten, das ist noch zu bestätigen|(sie|alle|\d+ davon) wären? ohne sie nicht möglich)\.$/);
  });
});
