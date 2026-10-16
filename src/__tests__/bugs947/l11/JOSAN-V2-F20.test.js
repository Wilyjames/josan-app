// ============================================================
//  BUGS-947 / L11 · C-SUR — JOSAN-V2-F20 et S195-2 : LA RELANCE RETIREE
//  REVENAIT, et S195-1 / S194-8 dans la meme porte.
//
//  F20 / S195-2. `aufgabeErinnerungenZuruecknehmen` effacait l'entree du
//  registre (`delete buch[ziel]`). La prochaine ouverture du MEME jour
//  relisait le registre, n'y trouvait plus rien, comptait donc la tache comme
//  « neuve » — et la boucle d'envoi parcourait TOUT ce qui etait echu. La
//  cloche revenait, le retrait etait pourtant annonce fait et son motif ecrit
//  au journal.
//
//  S194-8. La boucle allait sur `faellig`, pas sur `neue` : chaque chargement
//  rappelait la porte des cloches pour chaque echeance. Seul
//  `meldungUnveraendert` cachait les doublons.
//
//  S195-1. Quand `sende` jetait, l'erreur partait dans un console.warn mais
//  `buch[id] = tag` et la ligne « aufgabe_erinnert » s'ecrivaient quand meme :
//  le registre affirmait une relance qui n'avait pas eu lieu, et plus rien ne
//  la reessayait ce jour-la.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { todoRepository, ERINNERUNG_ZURUECK_KEY } from "../../../modules/todo/repository.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { erinnerungsId } from "../../../modules/todo/aufgabe.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const POSEUR = "teamleiter";
const TRAEGER = "lohn";
// 29.09 au matin ; la tache echoit la veille, donc elle est en retard.
const JETZT = new Date("2026-09-29T09:00:00.000Z");

const faellig = () => koordinationRepository.todoSpeichern({
  titel: "Seit gestern fällig", besitzerRolle: TRAEGER, quelle: "zugewiesen",
  zugewiesenVon: POSEUR, deadline: "2026-09-28T10:00:00.000Z" });

const glocken = async (t) =>
  (await notificationsRepository.list({ art: "dispo", drole: TRAEGER }))
    .filter((n) => n.id === erinnerungsId(t.id));

const spuren = async (aktion, ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === aktion && e.ref === ref);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => { vi.restoreAllMocks(); });

describe("BUGS-947 L11 · F20 / S195-2 — une relance retiree ne revient pas le meme jour", () => {
  it("apres le retrait, une seconde ouverture du meme jour ne la fait PAS revenir", async () => {
    const t = await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect(await glocken(t), "la premiere ouverture sonne").toHaveLength(1);

    await todoRepository.aufgabeErinnerungenZuruecknehmen({
      aufgabeId: t.id, drole: POSEUR, grund: "Die Frist wurde verschoben." });
    expect(await glocken(t), "le retrait eteint la cloche").toEqual([]);

    // LE DEFAUT : c'est cette ouverture-ci qui la rallumait.
    const nach = await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect(nach.neu, "une relance retiree ne se renvoie pas le jour de son retrait").toBe(0);
    expect(await glocken(t), "la cloche retiree est revenue").toEqual([]);

    // Et le journal ne raconte pas deux relances pour une.
    expect(await spuren("aufgabe_erinnert", t.id)).toHaveLength(1);
  });

  it("le retrait ne vaut que pour SON jour : le lendemain la relance repart", async () => {
    const t = await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    await todoRepository.aufgabeErinnerungenZuruecknehmen({
      aufgabeId: t.id, drole: POSEUR, grund: "Heute nicht." });

    const morgen = new Date("2026-09-30T09:00:00.000Z");
    const nach = await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: morgen });
    expect(nach.neu, "un jour neuf est une relance neuve").toBe(1);
    expect(await glocken(t)).toHaveLength(1);
  });

  it("le registre public garde sa forme : une entree retiree DISPARAIT", async () => {
    const t = await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBe("2026-09-29");
    await todoRepository.aufgabeErinnerungenZuruecknehmen({
      aufgabeId: t.id, drole: POSEUR, grund: "Weg." });
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBeUndefined();
    // Les paires retirees vivent dans leur propre clef, pas dans celle-la.
    expect(MEM[ERINNERUNG_ZURUECK_KEY][t.id]).toBe("2026-09-29");
  });
});

describe("BUGS-947 L11 · S194-8 — on ne sonne que ce qui est neuf", () => {
  it("une seconde ouverture n'appelle plus la porte des cloches", async () => {
    await faellig();
    await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    const sende = vi.spyOn(notificationsRepository, "sende");
    const b = await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect(b.faellig, "la tache est toujours en retard").toBe(1);
    expect(b.neu).toBe(0);
    expect(sende, "rien de neuf, donc aucune ecriture de cloche").not.toHaveBeenCalled();
  });
});

describe("BUGS-947 L11 · S195-1 — une relance qui echoue n'est pas notee comme partie", () => {
  it("le registre et le journal se taisent, et le jour meme la relance est reessayee", async () => {
    const t = await faellig();
    const sende = vi.spyOn(notificationsRepository, "sende")
      .mockRejectedValueOnce(new Error("Netz weg"));

    const a = await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect(a.neu, "rien n'est parti, donc rien n'est neuf").toBe(0);
    expect(a.faellig, "la tache reste echue").toBe(1);
    expect((await todoRepository.erinnerungsBuch())[t.id],
      "le registre affirmait une relance qui n'avait pas eu lieu").toBeUndefined();
    expect(await spuren("aufgabe_erinnert", t.id),
      "le journal racontait une relance qui n'avait pas eu lieu").toEqual([]);

    // La porte reessaie : c'est tout l'enjeu, la cloche n'est pas perdue.
    sende.mockRestore();
    const b = await todoRepository.aufgabeErinnerungenSenden({ drole: POSEUR, now: JETZT });
    expect(b.neu).toBe(1);
    expect(await glocken(t)).toHaveLength(1);
    expect((await todoRepository.erinnerungsBuch())[t.id]).toBe("2026-09-29");
  });
});
