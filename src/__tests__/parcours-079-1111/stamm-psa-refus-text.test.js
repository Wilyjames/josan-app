// LOT K 6 (11.11.2026) : banc du parcours 079 repris VERT (sans « .rouge ») avec la correction de src/lib/lohnsaetze.js (lohnTeilGeaendert) ; trois clauses ajoutées en bas (P073-F6b, forme brute, changement que normSd effacerait).
// ROUGE VOULU : P079-02 — Stammdaten › « PSA & Sicherheit je Funktion » : les zones de texte sont modifiables par le QM ;
// au blur, la sauvegarde est refusée avec « … dein Profil darf die STUNDENSÄTZE nur lesen » (le QM n'a touché aucun
// taux) et le texte refusé reste affiché — à verdir par la correction dans src/lib/lohnsaetze.js:809-810
// (lohnTeilGeaendert compare la forme normSd des deux côtés, comme lohnTeilWieGelesen) ; côté écran :
// src/legacy/App.jsx:19491 et :19493, `disabled={!stammDarf}` sur les deux <textarea> (remplacement 1 pour 1).
//
// Mesuré au navigateur (parcours 079, compte p-rolle-qm@bank.test) : « 100 SI » › taper « QM-TEST » › Tab →
// toast « Keine Berechtigung für diese Änderung … — Keine Berechtigung — dein Profil darf die Stundensätze nur lesen. »,
// app:stammdaten inchangé (le serveur refuse aussi : RLS, 0 ligne), le champ garde « QM-TEST ».
// Cause : l'écran passe un sd normalisé (normSd ajoute les Zuschlag-Regeln par défaut) ; lohnTeilGeaendert le compare
// au blob BRUT lu : la part paie « diffère » pour tout geste, et le refus nomme les taux.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { demoData } from "../../lib/demoData.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen } from "../../lib/lohnsaetze.js";
import { normSd } from "../../lib/lohn.js";

beforeEach(async () => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); lohnsaetzeVergessen();
  await sSet("app:stammdaten", demoData().stammdaten);   // monde inventé (demoData), comme l'écran le lit
});

const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return e; } };

describe("P079-02 · un geste PSA du QM n'est pas refusé au nom des Stundensätze", () => {
  it("sd normalisé (comme l'écran), seule la PSA change : le refus, s'il y en a un, ne parle pas des taux", async () => {
    const sd = normSd(await stammdatenLesen());
    const e = await fehlerVon(stammdatenSchreiben({ ...sd, psa: { ...(sd.psa || {}), "100 SI": { k: ["Helm"] } } },
      { schreiben: async () => true, drole: "qm" }));
    expect(String((e && e.message) || ""), "le QM n'a changé aucun taux").not.toContain("Stundensätze");
  });

  it("témoin (vert avant et après) : un taux changé par le QM reste refusé, nommé", async () => {
    const sd = normSd(await stammdatenLesen());
    const loehne = JSON.parse(JSON.stringify(sd.loehne || {}));
    const k = Object.keys(loehne)[0];
    loehne[k] = { ...(loehne[k] || {}), std: Number((loehne[k] || {}).std || 0) + 7 };   // un vrai taux, +7 €/h
    const e = await fehlerVon(stammdatenSchreiben({ ...sd, loehne }, { schreiben: async () => true, drole: "qm" }));
    expect(String((e && e.message) || "")).toContain("Stundensätze");
  });
});

describe("LOT K 6 · la détection reste une garde : ce qui change la paie est refusé, ce qui ne la change pas ne l'est pas", () => {
  it("P073-F6b : un champ hors paie (adresse d'une Baustelle) changé par le QM sur le sd de l'écran — aucun refus au nom des taux", async () => {
    const sd = normSd(await stammdatenLesen());
    const e = await fehlerVon(stammdatenSchreiben({ ...sd, baustellenAdressen: { "BV-K1": "Musterweg 1, 12345 Musterstadt" } }, { schreiben: async () => true, drole: "qm" }));
    expect(String((e && e.message) || "")).not.toContain("Stundensätze");
  });
  it("forme BRUTE (telle que lue), rien de changé : pas de refus ; forme brute avec un taux changé : refusé", async () => {
    const roh = await stammdatenLesen();
    expect(await fehlerVon(stammdatenSchreiben({ ...roh, psa: { x: { k: ["Helm"] } } }, { schreiben: async () => true, drole: "qm" }))).toBeNull();
    const loehne = JSON.parse(JSON.stringify(roh.loehne || {}));
    const k = Object.keys(loehne)[0];
    loehne[k] = typeof loehne[k] === "object" && loehne[k] ? { ...loehne[k], std: Number(loehne[k].std || 0) + 1 } : Number(loehne[k] || 0) + 1;
    const e = await fehlerVon(stammdatenSchreiben({ ...roh, loehne }, { schreiben: async () => true, drole: "qm" }));
    expect(String((e && e.message) || "")).toContain("Stundensätze");
    expect(e.code).toBe("kein_recht");
  });
  it("chaque champ de paie, changé sur le sd de l'écran, reste refusé (loehne, zuschlaege, funktionsZusaetze, vma)", async () => {
    const sd = normSd(await stammdatenLesen());
    const faelle = {
      zuschlaege: { ...sd.zuschlaege, feiertage: [...((sd.zuschlaege && sd.zuschlaege.feiertage) || []), "2031-03-03"] },
      funktionsZusaetze: { ...(sd.funktionsZusaetze || {}), 100: 9.99 },
      vma: { ...(sd.vma || {}), satz: 99 },
    };
    for (const [feld, wert] of Object.entries(faelle)) {
      const e = await fehlerVon(stammdatenSchreiben({ ...sd, [feld]: wert }, { schreiben: async () => true, drole: "qm" }));
      expect(String((e && e.message) || ""), feld).toContain("Stundensätze");
    }
  });
});
