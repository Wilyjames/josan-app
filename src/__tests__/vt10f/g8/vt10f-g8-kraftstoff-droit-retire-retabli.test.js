// ============================================================
//  VT10F · G8 · §5 DU CONTRAT — LE DROIT LIVE, RETIRÉ PUIS RÉTABLI.
//
//  Récit EXACT du contrat (l'exemple Kraftstoff nommé §5) :
//    « Anfrage ouverte → droit d'écriture retiré → annuler sans F5 →
//      repository refuse → droit rétabli → la même Anfrage se traite. »
//
//  T02 (FR, Fahrer — §2 du contrat) ouvre une Kraftstoff-Anfrage. Le
//  Kraftstoff-Manager (VT10F Kraftstoff · Hakan Öz) tente de l'ANNULER
//  (`ablehnen`) pendant que la maison lui retire, EN VOL, le domaine
//  `kraftstoff` (surcharge `schreibRechte`, S71 — pas un bouton caché, la
//  porte `repository.js#ablehnen`). « Sans F5 » : c'est le MÊME appel de
//  fonction, sous le MÊME acteur JS, sans remontage ni relecture externe —
//  exactement ce qu'un rechargement de page produirait de mieux, et le
//  refus n'attend même pas ça. Puis le droit revient, et LE MÊME
//  `anfrageId` — jamais une nouvelle Anfrage — se traite.
//
//  Monde À BLANC (weltBauen — §1 du contrat) : `src/modules/kraftstoff
//  /repository.js#ablehnen`, garde `entscheidungsRechtFehler` →
//  `darfSchreiben("kraftstoff", rolle, schreibRechte)` (lib/roles.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltBauen, alsAkteur, AKTEURE, DATENSATZ } from "../welt/welt.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const t02 = DATENSATZ.mitarbeiter.find((m) => m.testRolle === "T02");
const AKT_T02 = { name: t02.name, drole: "mitarbeiter" };

// 06 h 20 : la maison retire le domaine `kraftstoff` — la surcharge NOMME
// des profils connus et ne porte plus `kraftstoff` (S71, storage.js#SCHREIB
// _BEREICHE.kraftstoff.standard = [master, chefin, kraftstoff]).
const DROIT_RETIRE = { kraftstoff: ["master", "chefin"] };
const DROIT_RETABLI = { kraftstoff: ["master", "chefin", "kraftstoff"] };

const ausLeitstand = async (id) =>
  (await kraftstoffRepository.leitstand()).anfragen.find((x) => x.id === id);

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 26, 6, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 60000);

afterAll(() => vi.useRealTimers());

describe("§5 · Kraftstoff — Anfrage ouverte, droit retiré en vol, rétabli, même Anfrage traitée", () => {
  it("l'Anfrage de T02 est ouverte — « eingereicht », attend une décision", async () => {
    const a = await alsAkteur(AKT_T02, () => kraftstoffRepository.einreichen({
      maId: t02.id, maName: t02.name, name: t02.name, schichtId: null,
      besonderheit: true, besonderheitGrund: "VT10F-G8 · Materialfahrt B01",
      betragVorschlag: 38.5,
    }));
    expect(a.status).toBe("eingereicht");
    globalThis.__vt10fG8AnfrageId = a.id;
  });

  it("DROIT RETIRÉ — « annuler » (ablehnen) tombe sur le droit, SANS F5, le repository refuse", async () => {
    const id = globalThis.__vt10fG8AnfrageId;
    await expect(
      alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.ablehnen({
        anfrageId: id, grund: "Privatfahrt vermutet",
        bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff", schreibRechte: DROIT_RETIRE,
      })),
      "06 h 21 : la porte refuse sur la session vivante — aucun rechargement n'a eu lieu",
    ).rejects.toThrow(/Kein Schreibrecht/);

    // RIEN N'EST ÉCRIT : le statut n'a pas bougé, et le refus n'a laissé
    // aucune trace de décision dans le Verlauf du domaine.
    const k = await ausLeitstand(id);
    expect(k.status, "un refus de droit n'écrit rien").toBe("eingereicht");
    const verlauf = await verlaufListe("kraftstoff");
    expect(verlauf.some((e) => e.ref === id && /abgelehnt/.test(e.aktion || "")),
      "aucune ligne « anfrage_abgelehnt » n'a été tracée pendant le refus").toBe(false);
  });

  it("DROIT RÉTABLI — LE MÊME anfrageId, le même acteur, le même geste : il réussit désormais", async () => {
    const id = globalThis.__vt10fG8AnfrageId;
    const avant = await ausLeitstand(id);
    expect(avant.status, "toujours ouverte — rien n'a été perdu pendant le refus").toBe("eingereicht");

    const r = await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.ablehnen({
      anfrageId: id, grund: "Privatfahrt vermutet",
      bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff", schreibRechte: DROIT_RETABLI,
    }));

    expect(r.status, "la MÊME Anfrage se traite désormais").toBe("abgelehnt");
    const apres = await ausLeitstand(id);
    expect(apres.status).toBe("abgelehnt");
    expect(apres.id, "aucune nouvelle Anfrage n'a été créée").toBe(id);

    const verlauf = await verlaufListe("kraftstoff");
    expect(verlauf.some((e) => e.ref === id && /abgelehnt/.test(e.aktion || "")),
      "le geste RÉUSSI, lui, laisse sa trace").toBe(true);
  });

  it("une SECONDE Anfrage — vérifie le chemin `annehmen` (l'argent) sous la même bascule de droit", async () => {
    const a = await alsAkteur(AKT_T02, () => kraftstoffRepository.einreichen({
      maId: t02.id, maName: t02.name, name: t02.name, schichtId: null,
      besonderheit: true, besonderheitGrund: "VT10F-G8 · Materialfahrt B02",
      betragVorschlag: 52.0,
    }));

    await expect(alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 48.0, notiz: "Kein Umweg anerkannt",
      bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff", schreibRechte: DROIT_RETIRE,
    })), "aucun euro ne se libère pendant le droit retiré").rejects.toThrow(/Kein Schreibrecht/);
    expect((await ausLeitstand(a.id)).betragFreigegeben, "aucun montant libéré").toBe(null);

    const r = await alsAkteur(AKTEURE.kraftstoff, () => kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 48.0, notiz: "Kein Umweg anerkannt",
      bearbeiter: AKTEURE.kraftstoff.name, rolle: "kraftstoff", schreibRechte: DROIT_RETABLI,
    }));
    expect(r.betragFreigegeben, "le droit rétabli, LA MÊME Anfrage libère le MÊME montant").toBe(48.0);
    expect((await ausLeitstand(a.id)).id).toBe(a.id);
  });
});
