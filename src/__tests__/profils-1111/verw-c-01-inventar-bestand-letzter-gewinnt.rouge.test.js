// ============================================================
//  PR-verw-c-01 (M2.p-verw-c, 11.11.2026) — ROUGE VOULU. Prio haute : stock faux.
//  Material › Lager & Bestand › ✎ fiche d'article, deux Lageristen (ou deux onglets).
//
//  ① A ouvre la fiche « Leitkegel » (Gesamtbestand 10) : le formulaire garde TOUTE la fiche.
//  ② B enregistre une livraison sur la même fiche : Gesamtbestand 10 → 25.
//  ③ A ne change que la Notiz et enregistre son formulaire ouvert à l'étape ①.
//  Obtenu : « ✓ Artikel gespeichert », Gesamtbestand 10 — les 15 pièces de B ont disparu,
//  sans refus ni message. Attendu : 25 (ou un refus « inzwischen geändert — neu öffnen »).
//
//  Cause : src/modules/material/repository.js:783 + :805 — `bestand: zahl(artikel.bestand) ?? 0`
//  puis `{ ...alt, ...felder }` : la porte relit bien le magasin, mais réécrit les 10 champs
//  du formulaire, y compris ceux que l'utilisateur n'a pas touchés. Aucune base n'est comparée.
//  Écran : src/legacy/App.jsx:15898 (ouvre `setInvForm({...a,bestand:a.bestand,…})`), :15548 (envoie `{...invForm}`).
//  À verdir (au choix du propriétaire) : le formulaire envoie la base lue à l'ouverture
//  (`basis: { bestand, mindest, preis, standort, notiz, … }`) ; la porte n'écrit que les champs
//  qui diffèrent de cette base, et refuse (« Der Artikel wurde inzwischen geändert — bitte neu
//  öffnen ») si le magasin diffère de la base sur un champ que le formulaire change aussi.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";

const ID = "p-verw-c-kegel";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Lagerist A", rolle: "Materialwirtschaft" });
  MEM[MATERIAL_KEY] = { inventar: [{ id: ID, name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 2, preis: 12.5, notiz: null }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
const artikel = () => MEM[MATERIAL_KEY].inventar.find((a) => a.id === ID);

describe("PR-verw-c-01 · fiche d'article : le formulaire périmé d'un Lagerist efface la livraison de l'autre", () => {
  it("A enregistre une Notiz depuis un formulaire ouvert AVANT la livraison de B : le Gesamtbestand reste 25", async () => {
    const formA = { ...artikel(), rolle: "material" };                                      // ① A ouvre (photo : bestand 10)
    await materialRepository.inventarSpeichern({ ...artikel(), bestand: 25, rolle: "material" }); // ② B : livraison
    expect(artikel().bestand, "témoin : la livraison de B est au magasin").toBe(25);
    let refus = null;
    try { await materialRepository.inventarSpeichern({ ...formA, notiz: "Regal 3" }); }     // ③ A : seulement la Notiz
    catch (e) { refus = e; }
    // vert = la livraison tient (25), que A soit refusé ou que sa Notiz soit fusionnée
    expect({ bestand: artikel().bestand, refus: !!refus }, "mesuré aujourd'hui : bestand 10, aucun refus").toMatchObject({ bestand: 25 });
  });
});
