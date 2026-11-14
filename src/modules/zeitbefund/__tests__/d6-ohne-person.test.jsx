// ============================================================
//  D6 (14.11.2026, M2.a2-droits) — « Stunden ohne Person » : le CLIENT.
//  Banc SANS navigateur (rendu React côté serveur) ; aucun réseau. Monde inventé.
//   ① la liste : seules les cases sans maId dont la cellule n'a pas de maId ; Vorschlag
//     unique / mehrdeutig / keine_fiche ; semaine non lue comptée à part ;
//   ② visibilité : AUS → personne ; AN → Administrator, Geschäftsführung, Lohn seulement
//     (standard du catalogue) ; le droit est LU (la table passe avant le standard) ;
//   ③ rendu : AUS → rien pour les 16 profils (DOM d'aujourd'hui) ; AN + droit → le bouton ;
//   ④ personenZuordnen : version FRAÎCHE passée à la RPC ; une case qui a déjà une personne
//     → rien n'est appelé ; un refus serveur est rendu, rien d'autre.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { ROLLEN_16 } from "../../../../scripts/w4/rollen-tabelle.mjs";
import { emptyBlock } from "../../../lib/woche.js";

const KARTE = vi.hoisted(() => ({ wert: {} }));
const LAGER = vi.hoisted(() => ({ ist: {}, version: 7 }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => ({ ...KARTE.wert }) }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, fb) => (k === "state:ist" ? LAGER.ist : fb),
  gelesenVersion: (k) => (k === "state:ist" && LAGER.version != null ? { da: true, v: LAGER.version } : null),
  versionVergessen: () => {} }));

const { ohnePersonListe, vorschlagFuer, zuordnenSichtbar, personenZuordnen, ZUORDNEN_RECHT } = await import("../istOhnePerson.js");
const { default: IstOhnePerson } = await import("../components/IstOhnePerson.jsx");
const { ROLLE_ZU_DROLE, setRechteZeilen, setRechteKatalog } = await import("../../../lib/rechteSpeicher.js");

// T41 · P1 P18 (M3.rech) : ② et ③ lisent le standard du droit `sonder.ist_person_zuordnen` au catalogue
// (src/lib/rechteKatalog.js, ligne écrite par M4 a2-droits, pas dans ce lot). Tant que la ligne n'est pas au
// catalogue de l'arbre, ces deux cas attendent ; dès qu'elle y est, ils jouent — rien n'est retiré.
const KATALOG_HAT_RECHT = readFileSync(new URL("../../../lib/rechteKatalog.js", import.meta.url), "utf8").includes(`"${ZUORDNEN_RECHT}"`);
const PROFILE = ROLLEN_16.map(([r]) => ({ rolle: r, drole: ROLLE_ZU_DROLE[r] }));
const SCHREIBER = ["master", "chefin", "lohn"];
const TAG = "02.11-08.11.26";
const STAMM = { mitarbeiter: [{ id: "ma-a", name: "Anna Dsechs" }, { id: "ma-z1", name: "Zwei Namen" }, { id: "ma-z2", name: "zwei  namen" }, { id: "ma-b", name: "Bert Dsechs" }] };
function woche() {
  const b = emptyBlock();
  const z = (x) => Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: "100 SI", auto: "", gemeldet: "", abgerechnet: "", ...x } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: z({ gemeldet: "Anna Dsechs" }) }, { perDay: z({ gemeldet: "Zwei Namen" }) }, { perDay: z({ gemeldet: "Niemand Bekannt" }) },
    { perDay: z({ gemeldet: "Bert Dsechs", maId: "ma-b" }) }, { perDay: z({ gemeldet: "Anna Dsechs" }) }];
  return { tag: TAG, monday: "2026-11-02T00:00:00.000Z", blocks: [b] };
}
const k = (pi) => `${TAG}_0_0_${pi}`;
const IST = {
  [k(0)]: { von: "07:00", bis: "15:00" }, [k(1)]: { von: "07:00", bis: "15:00" }, [k(2)]: { von: "07:00", bis: "15:00" },
  [k(3)]: { von: "07:00", bis: "15:00" }, [k(4)]: { von: "07:00", bis: "15:00", maId: "ma-a" },
  ["09.11-15.11.26_0_0_0"]: { von: "07:00", bis: "15:00" },
};
afterEach(() => { KARTE.wert = {}; LAGER.ist = {}; LAGER.version = 7; setRechteZeilen(null); setRechteKatalog(null); });

describe("D6 · Stunden ohne Person — client", () => {
  it("① la liste et le Vorschlag", () => {
    const r = ohnePersonListe({ ist: IST, wochen: { [TAG]: woche() }, stammdaten: STAMM });
    expect(r.ohneWoche).toBe(1);
    expect(r.faelle.map((f) => [f.key, f.name, f.vorschlag, f.vorschlagGrund])).toEqual([
      [k(0), "Anna Dsechs", "ma-a", "eindeutig"], [k(1), "Zwei Namen", "", "mehrdeutig"], [k(2), "Niemand Bekannt", "", "keine_fiche"]]);
    expect(vorschlagFuer("", STAMM)).toEqual({ maId: "", grund: "kein_name" });
  });

  it.skipIf(!KATALOG_HAT_RECHT)("② visibilité : AUS personne ; AN Administrator, Geschäftsführung, Lohn ; le droit est lu", () => {
    for (const p of PROFILE) expect(zuordnenSichtbar(p.drole, {}), p.rolle).toBe(false);
    const an = { "zeit:ist_person_zuordnen": "an" };
    const sicht = PROFILE.filter((p) => zuordnenSichtbar(p.drole, an)).map((p) => p.drole).sort();
    expect(sicht).toEqual([...SCHREIBER].sort());
    expect(zuordnenSichtbar("master", { "zeit:ist_person_zuordnen": "ein" })).toBe(false);   // seule la valeur « an » allume
    setRechteZeilen([{ rolle: "teamleiter", permission: ZUORDNEN_RECHT }]);
    expect(zuordnenSichtbar("teamleiter", an)).toBe(true);
  });

  it.skipIf(!KATALOG_HAT_RECHT)("③ rendu : AUS rien (16 profils) ; AN + droit → le bouton", () => {
    for (const p of PROFILE) expect(renderToStaticMarkup(createElement(IstOhnePerson, { drole: p.drole, karte: {} })), p.rolle).toBe("");
    const an = { "zeit:ist_person_zuordnen": "an" };
    expect(renderToStaticMarkup(createElement(IstOhnePerson, { drole: "lohn", karte: an }))).toContain('data-anker="ze-ohne-person"');
    expect(renderToStaticMarkup(createElement(IstOhnePerson, { drole: "teamleiter", karte: an }))).toBe("");
  });

  it("④ personenZuordnen : version fraîche ; case déjà rattachée → rien d'appelé ; refus rendu", async () => {
    LAGER.ist = { [k(0)]: { von: "07:00" }, [k(4)]: { von: "07:00", maId: "ma-a" } };
    const rufe = [];
    const rpc = async (name, args) => { rufe.push([name, args]); return { ok: true, version: 8, zugeordnet: 1 }; };
    expect(await personenZuordnen([{ key: k(0), maId: "ma-a" }], { rpc })).toEqual({ ok: true, zugeordnet: 1 });
    expect(rufe).toEqual([["ist_person_zuordnen", { p_version: 7, p_eintraege: [{ key: k(0), maId: "ma-a", quelle: "hand" }] }]]);
    rufe.length = 0;
    const schon = await personenZuordnen([{ key: k(4), maId: "ma-b" }], { rpc });
    expect(schon.ok).toBe(false); expect(rufe).toEqual([]);
    LAGER.version = null;
    const frisch = await personenZuordnen([{ key: k(0), maId: "ma-a" }], { rpc });
    expect(frisch.ok).toBe(false); expect(rufe).toEqual([]);
    LAGER.version = 7;
    const nein = await personenZuordnen([{ key: k(0), maId: "ma-a" }], { rpc: async () => { throw new Error("ist_person_zuordnen : 1 Eintrag abgelehnt — nichts wurde geschrieben : x : monat_geschlossen"); } });
    expect(nein).toEqual({ ok: false, fehler: "ist_person_zuordnen : 1 Eintrag abgelehnt — nichts wurde geschrieben : x : monat_geschlossen" });
  });
});
