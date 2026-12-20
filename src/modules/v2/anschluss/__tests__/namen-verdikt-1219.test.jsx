// HOTFIX N1 (AUDIT-NOMS, 19.12.2026) — fix:v2_namen_verdikt_1219 : la règle des noms sur les textes et personnes des verdicts réels.
//  AUS : les textes d'hier, à l'octet. AN : bureau → vrai nom ; Mitarbeiter → « Du » pour lui seul ; sinon « eine Person » ;
//  « <KW>|<Kasten>|<Tag> » → « Baustelle, Tag ». Jamais un UUID. Données inventées (noms fictifs, ids uuid, SANS Kürzel).
import { describe, it, expect, afterEach, vi } from "vitest";
// I163j (C2-WACHE-TRANSITIF, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";
import { V2_NAMEN_SCHALTER, BUERO, namenTafel, namenFuer, namenErsetzen, leserMitNamen, EINE_PERSON } from "../namenSicht.js";
import { textFuer, aktuellerLeser, leserAus } from "../sicht.js";
import { namenRegel, BUERO as PS_BUERO } from "../../../planspiel1215/lesen/innen/_innen.js";
import { lauf } from "../echt.js";

vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));
const NAMEN = ["Erika Beispiel", "Hans Muster", "Lena Probe", "Omar Testmann", "Ida Fiktiv", "Kai Erfunden"];
const UUID = (i) => `0b0c0d0e-0000-4000-8000-00000000000${i + 1}`;
function stand() {
  let s = JSON.stringify(echtStand());
  for (let i = 0; i < 6; i++) s = s.split(`"e0${i + 1}"`).join(`"${UUID(i)}"`).split(`"MA-0${i + 1}"`).join(`"${NAMEN[i]}"`);
  const o = JSON.parse(s);
  o.sd.mitarbeiter = o.sd.mitarbeiter.map((m, i) => { const x = { ...m, name: NAMEN[i] }; delete x.kuerzel; return x; });
  return o;
}
const BASIS = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_krise_1217": "an" };
const karte = (k) => { _readFromFuerBank(k); schalterLeserSetzen(() => k); };
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); });
const sichtbar = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("HOTFIX N1 · fix:v2_namen_verdikt_1219", () => {
  it("① la règle = namenRegel du Planspiel (mêmes profils du bureau, mêmes réponses ; absent → « eine Person »)", () => {
    expect([...BUERO]).toEqual([...PS_BUERO]);
    const wer = { id: UUID(0), name: NAMEN[0] };
    for (const p of [...BUERO, "mitarbeiter", "sakra", "", "unbekannt"]) for (const selbst of [null, UUID(0), UUID(1)]) {
      const k = namenRegel(p, { selbst, mitarbeiter: [wer] }); k.add(wer.id);
      const erwartet = (k.karte() || {})[`mitarbeiter:${wer.id}`] ?? EINE_PERSON;
      expect(namenFuer(wer, p, selbst), `${p}/${selbst}`).toBe(erwartet);
    }
  });
  it("② namenErsetzen : uuid, « name:… », Einsatz → texte ; jamais un nombre ni un morceau de mot", () => {
    const t = namenTafel(stand());
    const satz = `${UUID(0)} ist im Plan zur selben Zeit zweimal eingeteilt (KW51-2026|0|0 und KW51-2026|1|0). Nur eine Einteilung kann gelten.`;
    expect(namenErsetzen(satz, t, "chefin")).toBe("Erika Beispiel ist im Plan zur selben Zeit zweimal eingeteilt (Nord, Mo 14.12. und Süd, Mo 14.12.). Nur eine Einteilung kann gelten.");
    expect(namenErsetzen(satz, t, "mitarbeiter", UUID(0))).toMatch(/^Du ist im Plan/);
    expect(namenErsetzen(satz, t, "mitarbeiter", UUID(1))).toMatch(/^eine Person ist im Plan/);
    expect(namenErsetzen(satz, t, "")).toMatch(/^eine Person ist im Plan/);
    expect(namenErsetzen("name:hans muster fehlt", t, "fuhrpark")).toBe("Hans Muster fehlt");
    expect(namenErsetzen("KW99-2026|7|9 offen", t, "chefin")).toBe("ein Einsatz offen");
    expect(namenErsetzen(`x${UUID(0)} · 12 Std.`, t, "chefin")).toBe(`x${UUID(0)} · 12 Std.`);
  });
  it("③ clé éteinte : textFuer et le lecteur sont ceux d'hier (aucun champ, rien lu)", () => {
    karte(BASIS); alsProfil("chefin"); appStandMelden(stand(), { an: () => true });
    const L = aktuellerLeser();
    expect("namenText" in L).toBe(false);
    expect(leserMitNamen(leserAus({ profil: "chefin" }), stand())).toEqual(leserAus({ profil: "chefin" }));
    const satz = `${UUID(0)} ist im Plan zur selben Zeit zweimal eingeteilt (KW51-2026|0|0 und KW51-2026|1|0).`;
    expect(textFuer(satz, L)).toBe(satz);
  });
  it("④ clé allumée : les verdicts réels (lauf) passent par la règle — plus aucun uuid ni clé d'Einsatz dans les textes", () => {
    karte({ ...BASIS, [V2_NAMEN_SCHALTER]: "an" }); alsProfil("einsatzleiter"); const S = stand(); appStandMelden(S, { an: () => true });
    const L = aktuellerLeser();
    expect(typeof L.namenText).toBe("function");   // la porte est posée par echt.js (importé ici), sicht.js reste une feuille
    const texte = lauf(S, { heute: "2026-12-14" }).r.verdikte.flatMap((v) => (v.gruende || []).map((g) => textFuer(g.text, L))).filter(Boolean);
    const alles = texte.join(" | ");
    expect(alles).toContain("Erika Beispiel ist im Plan zur selben Zeit zweimal eingeteilt (Nord, Mo 14.12. und Süd, Mo 14.12.)");
    expect(alles).not.toMatch(/0b0c0d0e-|KW\d+-\d{4}\|/);
  });
  it("⑤ écrans (Wochenplan, Dossier, Krise) pour les 15 profils du bureau : vrais noms, 0 uuid ; clé éteinte : les uuid d'hier", async () => {
    const { EchtWochenplan, EchtDossier } = await import("../EchtAnsicht.jsx");
    const { V2Krise } = await import("../../ansicht/V2Krise.jsx");
    for (const an of [true, false]) for (const p of BUERO) {
      karte({ ...BASIS, ...(an ? { [V2_NAMEN_SCHALTER]: "an" } : {}) }); alsProfil(p); _appStandLeeren(); appStandMelden(stand(), { an: () => true });
      const t = sichtbar([h(EchtWochenplan), h(EchtDossier), h(V2Krise)].map((el) => r(el)).join(" "));
      if (p === "master") continue;   // table de droits du banc : master n'a pas ansicht.plan ici (AUDIT-NOMS N2, artefact du banc)
      if (an) { expect(t, p).not.toMatch(/0b0c0d0e-/); expect(t, p).toContain("Erika Beispiel"); expect(t, p).not.toMatch(/KW\d+-\d{4}\|\d+\|\d+/); }
      else expect(t, p).toMatch(/0b0c0d0e-/);
    }
  });
});
