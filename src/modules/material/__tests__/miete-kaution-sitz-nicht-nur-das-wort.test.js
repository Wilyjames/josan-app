// ============================================================
//  11.11.2026 · FAUTE TROUVÉE À LA REVUE DU MODULE (M1.c-material) —
//  LA VUE DES MONTANTS SE JUGEAIT SUR UN MOT QUE L'APPELANT ENVOIE.
//
//  La décision n°34 réserve l'état ET le montant de la Kaution aux profils
//  `mieteGeldSicht` (master, chefin, lohn, material, einsatzleiter).
//  `mieteKautionSetzen` le vérifiait sur son ARGUMENT `rolle`.
//
//  LE CHEMIN MESURÉ. Un Teamleiter à qui l'écriture Material est accordée
//  dans les Stammdaten (`schreibrechte: { material: ["teamleiter"] }`, ce que
//  App.jsx pose par `setSchreibRechteAktuell`) : `darfSchreiben("material",
//  "teamleiter", …)` est VRAI, donc `torWache("material")` le laisse passer.
//  Il appelle alors la porte avec `rolle: "material", schreibRechte: null` —
//  et la Kaution passait à « erstattet · 2026-11-09 · T. Leiter ».
//  Le droit d'ÉCRIRE a deux couches (la garde du tor, sur la SESSION, puis
//  `mieteRecht`) ; cette vue-ci n'en avait qu'une, et c'était la couche non
//  fiable — celle que le client remplit.
//
//  LA RÈGLE POSÉE : la SESSION est jugée aussi, par la règle de `torWache`
//  (`torwache.js:77`) — on ne juge QUE si elle nomme un profil ; hors session,
//  et pour un « mitarbeiter » qui n'est pas un profil, il n'y a rien à juger
//  (et aucun écran du Mitarbeiter ne mène à Mietmaterial). Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell, darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { kautionStand, KAUTION_FEHLER } from "../mieteKaution.js";

const GELD = { rolle: "material", schreibRechte: null };
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
});
afterEach(() => { setSchreibRechteAktuell(null); vi.useRealTimers(); });

const anlegen = () => materialRepository.mieteSpeichern({ daten: { bezeichnung: "Rüttelplatte", menge: "1",
  vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20",
  preisArt: "tag", preis: "30", nebenkosten: [{ art: "kaution", betrag: "500" }] }, wer: "Nadja Lager", ...GELD });
const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
/** La session d'un Teamleiter à qui l'écriture Material est accordée. */
const sessionTeamleiterMitSchreibrecht = () => {
  setVerlaufAkteur({ name: "T. Leiter", rolle: "Teamleiter", drole: "teamleiter" });
  setSchreibRechteAktuell({ material: ["teamleiter"] });
};

describe("le cas de figure est réel : ce Teamleiter PEUT écrire dans Material", () => {
  it("darfSchreiben l'autorise, donc la garde du tor le laisse passer", async () => {
    const a = await anlegen();
    sessionTeamleiterMitSchreibrecht();
    expect(darfSchreiben("material", "teamleiter", schreibRechteAktuell())).toBe(true);
    // Et il écrit bien : un geste de location qui ne touche pas l'argent passe.
    await expect(materialRepository.mieteSpeichern({ daten: { ...(await lesen(a.id)), notiz: "Schlüssel beim Wachmann" },
      wer: "T. Leiter", rolle: "teamleiter", schreibRechte: { material: ["teamleiter"] } })).resolves.toMatchObject({ id: a.id });
  });
});

describe("la Kaution ne se juge plus sur le mot que l'appelant envoie", () => {
  it("`rolle: \"material\"` envoyé depuis une session Teamleiter est REFUSÉ, et la Kaution reste offen", async () => {
    const a = await anlegen();
    sessionTeamleiterMitSchreibrecht();
    await expect(materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "T. Leiter",
      rolle: "material", schreibRechte: null })).rejects.toThrow(KAUTION_FEHLER.recht);
    const m = await lesen(a.id);
    expect(m.kautionErstattet || null).toBe(null);
    expect(kautionStand(m)).toMatchObject({ betrag: 500, status: "offen" });
  });

  it("le retour à « offen » est refusé de la même façon", async () => {
    const a = await anlegen();
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "Nadja Lager", ...GELD });
    sessionTeamleiterMitSchreibrecht();
    await expect(materialRepository.mieteKautionSetzen({ id: a.id, erstattet: false, grund: "egal", wer: "T. Leiter",
      rolle: "material", schreibRechte: null })).rejects.toThrow(KAUTION_FEHLER.recht);
    expect(kautionStand(await lesen(a.id))).toMatchObject({ status: "erstattet", am: "2026-11-09" });
  });

  it("son `rolle` honnête était déjà refusé, et le reste", async () => {
    const a = await anlegen();
    sessionTeamleiterMitSchreibrecht();
    await expect(materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "T. Leiter",
      rolle: "teamleiter", schreibRechte: { material: ["teamleiter"] } })).rejects.toThrow(KAUTION_FEHLER.recht);
  });
});

describe("rien n'est retiré à qui a le droit", () => {
  it("la Materialwirtschaft écrit la Kaution comme avant", async () => {
    const a = await anlegen();
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "Nadja Lager", ...GELD });
    expect(kautionStand(await lesen(a.id))).toMatchObject({ status: "erstattet", am: "2026-11-09", von: "Nadja Lager" });
  });

  it("l'Einsatzleitung aussi (elle est dans MIETE_GELD_ROLLEN)", async () => {
    const a = await anlegen();
    setVerlaufAkteur({ name: "E. Leitung", rolle: "Einsatzleitung", drole: "einsatzleiter" });
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "E. Leitung",
      rolle: "einsatzleiter", schreibRechte: null });
    expect(kautionStand(await lesen(a.id))).toMatchObject({ status: "erstattet", von: "E. Leitung" });
  });

  it("hors session (aucun drole), la porte juge comme avant sur son argument seul", async () => {
    const a = await anlegen();
    setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material" });   // pas de drole
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "Nadja Lager", ...GELD });
    expect(kautionStand(await lesen(a.id))).toMatchObject({ status: "erstattet" });
  });
});
