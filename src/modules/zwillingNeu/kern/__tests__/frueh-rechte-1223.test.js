// K11 · 23.12.2026 — ce que l'écran montre AVANT la fin du calcul suit les mêmes droits que la liste entière (demande de COORD4). DONNÉES INVENTÉES.
import { afterEach, describe, expect, it } from "vitest";
import { DROLE_LABEL } from "../../../../lib/roles.js";
import * as RS from "../../../../lib/rechteSpeicher.js";
import { BEISPIEL_JETZT as jetzt, BEISPIEL_TEILE as teile } from "../beispiel.js";
import { wasLiegtBei } from "../liste.js";
import { ruheNeu } from "../ruhig.js";
import { GESCHUETZT } from "../../../zwillingZustand/zustand.js";

const PROFILE = Object.keys(DROLE_LABEL), ARZT = "Bahnarzt-Untersuchung", RECHT = "dokumente.medizinisch.select";
const pflicht = (i, mehr = {}) => ({ id: `pflicht_vor_einsatz:${i}`, regel: "pflicht_vor_einsatz", schwere: "rot", text: "Vor dem Einsatz fehlt ein Pflicht-Nachweis", tag: "2030-01-09", objekte: [ARZT], anzahl: 1, ...mehr });
const MED = [pflicht(1, { person: "Alba Test" }), pflicht(2, { baustelle: "Musterort" }), pflicht(3)];
const FAKTEN = [...MED, ...Object.values(teile.FILES).flatMap((x) => x.faelle || [])].filter((f, i, a) => a.findIndex((g) => g.id === f.id) === i);
/** L'écran pendant le premier calcul, puis après : mêmes faits. */
const beide = (profil, faelle) => { const R = ruheNeu(), L = (rechnet) => wasLiegtBei({ profil, jetzt, teile: { FILES: { [profil]: { faelle } }, BERECHNET: { gelesen: rechnet ? null : jetzt, frisch: !rechnet, rechnet } } }); return { frueh: R.zeigen(profil, L(true)), ganz: R.zeigen(profil, L(false)) }; };
const ROLLE = Object.fromEntries(Object.entries(RS.ROLLE_ZU_DROLE).map(([r, d]) => [d, r]));
const tabelle = (rollen) => { RS.setRechteKatalog([RECHT, "x.y"]); RS.setRechteZeilen([{ rolle: ROLLE.master, permission: "x.y" }, ...rollen.map((d) => ({ rolle: ROLLE[d], permission: RECHT }))]); };
afterEach(() => RS.setRechteZeilen(null));

describe("die frühen Zeilen", () => {
  it("jede frühe Zeile steht Zeichen für Zeichen auch in der ganzen Liste, bei allen 15 Profilen", () => {
    let n = 0; for (const p of PROFILE) { const { frueh, ganz } = beide(p, FAKTEN); expect(frueh.vorlaeufig, p).toBe(true); for (const e of frueh.vorn) { n++; expect(ganz.karten.find((x) => x.id === e.id), `${p} ${e.id}`).toEqual(e); } }
    expect(n).toBeGreaterThan(15);
  });
  it("der Name einer ärztlichen Untersuchung: früh nur bei wem das Recht liegt, auch wenn die Rechte-Tabelle es anders verteilt", () => {
    const mit = () => PROFILE.filter((p) => { const { frueh } = beide(p, MED); expect(frueh.vorn.length, p).toBeGreaterThan(0); return JSON.stringify(frueh.vorn).includes(ARZT); }).sort();
    expect(mit()).toEqual(["chefin", "master", "verwaltung"].sort());
    tabelle(["qm"]); expect(mit()).toEqual(["qm"]);
    tabelle([]); expect(mit()).toEqual([]);
  });
  it("eine geschützte Sache (Krankmeldung, Lohn) nennt auch früh weder Person noch Ort noch Ursache", () => {
    const geheim = GESCHUETZT.map((regel, i) => ({ id: `${regel}:${i}`, regel, schwere: "rot", text: "Text von Alba Test", person: "Alba Test", baustelle: "Musterort", ursache: "Ursache Alba", anzahl: 1 })); let n = 0;
    for (const p of PROFILE) { const { frueh } = beide(p, geheim); n += frueh.vorn.length; expect(JSON.stringify(frueh.vorn), p).not.toMatch(/Alba|Musterort/); }
    expect(n).toBeGreaterThan(0);
  });
});
