// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°4 — RETIRER UN VERLUST NE RENDAIT PAS LE
//  BESTAND.
//
//  LE SCÉNARIO : 8 Rotlichter, 2 sortis chez Bertil sur « Ost ». On déclare
//  les 2 perdus (`verlustBuchen`) : le patrimoine tombe à 6 — c'est la loi du
//  Verlust (S43). Puis les 2 lampes réapparaissent dans le camion : la perte
//  était fausse, et son chemin de retour déclaré (`@rueckweg bewegungLoeschen`,
//  façade du repository) la retire. Le mouvement partait — les 2 lampes
//  redevenaient « draußen » chez Bertil — mais le Bestand restait à 6 : le
//  magasin comptait 6 lampes pour 8 réelles, et le disponible tombait à 4.
//  Deux pièces effacées par le geste même qui devait corriger l'erreur.
//
//  LA RÈGLE : retirer un Verlust rend `bestand += menge` sur l'article, dans
//  la MÊME écriture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-OST";
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

async function sol() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Rotlicht",
    kategorie: "absperrung", einheit: "Stück", bestand: 8, mindest: 0, preis: 148.5 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  return art.id;
}
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { art, stand: artikelStand(art, u.bewegungen) };
};

describe("Audit n°4 · le Verlust retiré rend le patrimoine qu'il avait pris", () => {
  it("retirer la perte remet le Bestand à 8 et le disponible à 6", async () => {
    const artId = await sol();
    const v = await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust", baustelle: BS,
      menge: 2, grund: "nicht auffindbar", wer: "Nadja Lager", empfaenger: "Bertil", ...RECHT });
    expect((await lage(artId)).art.bestand, "la loi du Verlust : 8 → 6").toBe(6);
    await materialRepository.bewegungLoeschen(v.id, "Nadja Lager", "im Transporter wiedergefunden");
    const { art, stand } = await lage(artId);
    expect(art.bestand, "les 2 lampes existent : le patrimoine les recompte").toBe(8);
    expect(stand.draussen).toBe(2);
    expect(stand.imLager).toBe(6);
  });

  it("témoin : retirer un Schaden ne touche pas au Bestand (il n'en avait rien pris)", async () => {
    const artId = await sol();
    const s = await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden", baustelle: BS,
      menge: 1, grund: "Glas gesprungen", wer: "Nadja Lager", ...RECHT });
    await materialRepository.bewegungLoeschen(s.id, "Nadja Lager", "doch heil");
    const { art, stand } = await lage(artId);
    expect(art.bestand).toBe(8);
    expect(stand.defekt).toBe(0);
    expect(stand.draussen).toBe(2);
  });
});
