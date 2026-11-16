// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°14 — LA CLOCHE DU RETOUR AU COMPTOIR
//  SONNAIT CHEZ LE DERNIER SERVI, PAS CHEZ CELUI QUE LE RETOUR DÉCHARGE.
//
//  LE SCÉNARIO : Bertil reçoit 3 Schienenklemmen sur « Nord », puis Chris 2
//  sur le même chantier. Bertil rapporte 2 pièces au comptoir, à son nom.
//  Le rejeu de la maison (n°295) décharge BERTIL — c'est lui que le retour
//  nomme. La cloche « Material-Rückgabe akzeptiert » partait pourtant chez
//  CHRIS (destinataire de la DERNIÈRE sortie du couple article × chantier),
//  qui apprenait la décharge d'un matériel qu'il porte toujours, pendant
//  que Bertil n'apprenait rien. Un retour anonyme (booké par l'opérateur)
//  décharge du dernier servi au premier : il doit sonner chez CHACUN des
//  porteurs déchargés, pas chez un seul.
//
//  ET LE MOT DE LA PRIORITÉ : la cloche du storno partait avec
//  `prioritaet: "normal"`, qui n'est pas du vocabulaire de la maison
//  (`info` / `wichtig` / `kritisch`). Un storno qui rend du matériel au
//  Lager informe : `info`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const BS = "AUDIT-GLOCKE";
const RECHT = { rolle: "material" };
const warten = () => new Promise((r) => { setTimeout(r, 5); });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });
});

async function sol() {
  const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-Schienenklemme",
    kategorie: "werkzeug", einheit: "Stück", bestand: 10, mindest: 0, preis: 17 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 3,
    baustelle: BS, wer: "Lager", empfaenger: "Bertil", empfaengerId: "p-bertil" });
  await warten();
  const chris = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 2,
    baustelle: BS, wer: "Lager", empfaenger: "Chris", empfaengerId: "p-chris" });
  await warten();
  return { artId: art.id, chrisId: chris.id };
}
const glocken = async (typ) => (await notificationsRepository.meldungenVomTyp([typ]))
  .filter((n) => String(n.an || "").startsWith("ma:p-"));
// La cloche « Rückgabe akzeptiert » de la porte du comptoir — et seulement elle.
const akzeptiert = async () => (await glocken("material_rueckgabe_akzeptiert")).map((n) => n.an).sort();

describe("Audit n°14 · la cloche du retour va aux porteurs que CE retour décharge", () => {
  it("Bertil rend 2 à son nom : la cloche sonne chez Bertil, pas chez Chris", async () => {
    const { artId } = await sol();
    await materialRepository.bewegungBuchen({ artikelId: artId, typ: "rueckgabe", menge: 2,
      baustelle: BS, wer: "Bertil" });
    expect(await akzeptiert()).toEqual(["ma:p-bertil"]);
  });

  it("un retour anonyme de 3 décharge Chris (2) puis Bertil (1) : les DEUX l'apprennent", async () => {
    const { artId } = await sol();
    await materialRepository.bewegungBuchen({ artikelId: artId, typ: "rueckgabe", menge: 3,
      baustelle: BS, wer: "Nadja Lager" });
    expect(await akzeptiert()).toEqual(["ma:p-bertil", "ma:p-chris"]);
  });

  it("la cloche du storno parle le vocabulaire de la maison : `info`", async () => {
    const { chrisId } = await sol();
    await materialRepository.ausgabeStornieren(chrisId, "Nadja Lager", "falsch erfasst", RECHT);
    const storno = await glocken("material_storno");
    expect(storno.map((n) => [n.an, n.prioritaet])).toEqual([["ma:p-chris", "info"]]);
  });
});
