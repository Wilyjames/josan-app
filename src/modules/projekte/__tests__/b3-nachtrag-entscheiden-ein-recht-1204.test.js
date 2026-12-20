// ============================================================
//  04.12.2026 · M10-B3 — TRANCHER UN NACHTRAG : TROIS JUGES, DEUX CLÉS.
//  L'écran (ProjekteBereich `darfEntscheiden`) et l'étape « droits » de la commande lisent la ligne de la matrice
//  « Nachträge entscheiden » (schreiben.nachtrag_entscheiden), comme le serveur (trg_18). L'étape « contrôle » de la
//  commande (befehle.metier.js, prüfen ET schreiben) relisait l'ancienne permission `nachtrag.entscheiden`.
//  La Leitung donne la ligne au Projektmanager → il voit le bouton, la commande le refuse (« nur die GF ») ; elle la
//  retire à la chefin → plus de bouton, la commande l'aurait laissée trancher.
//  DÉCISION DE LA PROPRIÉTAIRE (04.12, session B3, « tranche selon ton Vorschlag ») : la ligne de la matrice fait foi,
//  pour la commande aussi. Standard (table non lue) inchangé : master, chefin.
//  ROUGE sur ecb654f141, VERT après. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as RS from "../../../lib/rechteSpeicher.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { befehlDefinition } from "../../../lib/befehle.js";
import "../../../lib/befehle.metier.js";
import { projekteRepository } from "../repository.js";

const nur = (recht, rollen) => RS.setRechteZeilen(rollen.map((rolle) => ({ rolle, permission: recht })));
beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
afterEach(() => { RS.setRechteZeilen([]); setDemo(false); });

const eingereicht = async () => {
  const n = await projekteRepository.nachtragErfassen({ projektId: "P-B3", betreff: "B3 Mehrstunden", betrag: 500 }, "B3-PM");
  await projekteRepository.nachtragStatus(n.id, "pruefung", "B3-PM", ""); await projekteRepository.nachtragStatus(n.id, "eingereicht", "B3-PM", "");
  return (await projekteRepository.nachtraege()).find((x) => x.id === n.id);
};
const pruefen = (nachtrag, drole) => befehlDefinition("nachtragEinreichen").pruefen({ nachtrag, status: "genehmigt", drole, notiz: "B3 Kunde einverstanden" });

describe("B3 · un seul droit pour trancher : la ligne « Nachträge entscheiden »", () => {
  it("ligne donnée au Projektmanager (et retirée à la chefin) : l'écran ET la commande disent la même chose", async () => {
    nur("schreiben.nachtrag_entscheiden", ["projektmanager"]);
    const n = await eingereicht();
    for (const d of ["projektmanager", "chefin"]) {
      const schirm = darfSchreiben("nachtrag_entscheiden", d);
      const befehl = (await pruefen(n, d)) == null;
      expect(befehl, `${d} : écran ${schirm}, commande ${befehl}`).toBe(schirm);
    }
  });
  it("table non lue : le standard d'aujourd'hui (master, chefin tranchent ; projektmanager non)", async () => {
    RS.setRechteZeilen([]);
    const n = await eingereicht();
    expect((await pruefen(n, "chefin")) == null).toBe(true);
    expect((await pruefen(n, "projektmanager")) == null).toBe(false);
  });
});
