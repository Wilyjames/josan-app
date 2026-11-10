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
