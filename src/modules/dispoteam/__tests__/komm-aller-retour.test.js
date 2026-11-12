// ============================================================
//  08.11.2026 · KOMM-DESIGN — PORTE « ALLER-RETOUR » (demande de A, carte des branchements, point C).
//  Team (Dispo) est l'autre bout des conversations de l'app Mitarbeiter : les deux côtés lisent et
//  écrivent les MÊMES données. Ce banc le prouve sans réseau : un serveur en mémoire (le mock des
//  tables), et de chaque côté les VRAIES fonctions de vue (kommAnsicht.chatZeilen côté Team ;
//  alleKanal, fuerDichGruppiert, gesendetAnsicht, faden … côté MA). Aucune table, aucun canal parallèle.
//  Cas :
//   ① Alle Mitarbeiter : Dispo écrit → MA lit ; MA écrit → Team montre l'aperçu et la pastille ; lu → 0.
//   ② Dispo-Team (dispomsgs) : un message est le même fil des deux côtés ; pastille du destinataire, puis lu.
//   ③ Ganzes Team (gruppe:dispo) : le message de l'un est non lu chez l'autre ; le vermerk le retire.
//   ④ Gruppen (team_gruppen) : écrire, relire, « bestätigen » → la Bestätigung change de côté.
//   ⑤ Anforderung → Für dich (MA) → erledigt → Team (Anforderungen) passe à « Erledigt ».
//   ⑥ Einreichen → Posteingang (Dispo traite le statut) → Gesendet (MA) change d'étape.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { chatZeilen, FIX } from "../komm/kommAnsicht.js";
import { alleKanalZustand, alleSendenSchritt } from "../../chat/alleKanal.js";
import { faden, ungelesenJeAbsender } from "../logic.js";
import { gruppeNormalisieren, gruppeUngelesen } from "../gruppe.js";
import { _gruppenDemo, _demoZuruecksetzen, bestaetigungZustand } from "../../chat/gruppen.js";
import { fuerDichGruppiert } from "../../anforderungen/index.js";
import { anforderungenAnsicht } from "../../anforderungen/dispoAnsicht.js";
import { gesendetAnsicht } from "../../chat/gesendetAnsicht.js";

const JETZT = Date.parse("2026-11-08T10:00:00Z");
const DISPO = { email: "eva@josan.de", kontoId: "k-eva", name: "Eva" };
const MA = { id: "ma-7", name: "Paul Ma" };

/** Le fil « Alle Mitarbeiter » côté serveur (team_alle_*) : une liste, un « gelesen » par lecteur. */
function alleServer() {
  const zeilen = [];
  const gelesen = new Map();
  const fuer = (wer) => ({
    async alleLesen() {
      return { zaehler: { dispo: 1, baustelle: 1 }, nachrichten: zeilen.map((z) => ({ ...z, mein: z.von === wer, gelesen: z.von === wer || (gelesen.get(wer) || new Set()).has(z.id) })) };
    },
    async alleSenden(id, text) { if (!zeilen.some((z) => z.id === id)) zeilen.push({ id, text, von: wer, wer: wer === "dispo" ? "Eva" : "Paul", seite: wer === "dispo" ? "dispo" : "ma", ts: new Date(JETZT).toISOString() }); return { ok: true }; },
    async alleGelesen(ids) { const s = gelesen.get(wer) || new Set(); ids.forEach((i) => s.add(i)); gelesen.set(wer, s); },
  });
  return { dispo: fuer("dispo"), ma: fuer("ma") };
}
const alleInfo = (antwort) => { const z = alleKanalZustand(antwort); return { ...z, ungelesen: z.nachrichten.filter((n) => !n.gelesen && !n.mein).length }; };
const zeile = (zs, id) => zs.find((z) => z.id === id);

describe("KOMM · aller-retour Team (Dispo) ↔ app Mitarbeiter, sur les mêmes données", () => {
  it("① Alle Mitarbeiter : Dispo → MA, MA → Team (aperçu + pastille), lu → plus de pastille", async () => {
    const s = alleServer();
    const r1 = await alleSendenSchritt({ server: s.dispo, zustand: alleKanalZustand(await s.dispo.alleLesen()), text: "Ab Montag neuer Plan", id: "a1" });
    expect(r1.gesendet).toBe(true);
    const beiMa = alleKanalZustand(await s.ma.alleLesen());
    expect(beiMa.nachrichten.map((n) => [n.text, n.mein, n.gelesen])).toEqual([["Ab Montag neuer Plan", false, false]]);
    await alleSendenSchritt({ server: s.ma, zustand: beiMa, text: "Verstanden", id: "a2" });
    let team = chatZeilen({ alle: alleInfo(await s.dispo.alleLesen()), ich: DISPO, jetzt: JETZT });
    expect(zeile(team, FIX.alle)).toMatchObject({ pv: "Verstanden", wer: "Paul: ", u: 1 });
    await s.dispo.alleGelesen(["a2"]);
    team = chatZeilen({ alle: alleInfo(await s.dispo.alleLesen()), ich: DISPO, jetzt: JETZT });
    expect(zeile(team, FIX.alle).u).toBe(0);
  });

  it("② Dispo-Team (dispomsgs) : le même fil des deux côtés, pastille chez le destinataire puis lu", () => {
    const anna = { email: "anna@josan.de", kontoId: "k-anna", name: "Anna" };
    const m = { id: "d1", from: DISPO.email, fromId: DISPO.kontoId, to: [anna.email], text: "Kannst du KW46 prüfen?", ts: new Date(JETZT).toISOString(), readBy: [] };
    const msgs = [m];
    expect(faden(msgs, DISPO, { email: anna.email, id: anna.kontoId }, JETZT).map((x) => x.id)).toEqual(["d1"]);
    expect(faden(msgs, anna, { email: DISPO.email, id: DISPO.kontoId }, JETZT).map((x) => x.id)).toEqual(["d1"]);
    expect(Object.values(ungelesenJeAbsender(msgs, anna, JETZT)).reduce((a, b) => a + b, 0)).toBe(1);
    const gelesen = [{ ...m, readBy: [anna.email] }];
    expect(Object.values(ungelesenJeAbsender(gelesen, anna, JETZT)).reduce((a, b) => a + b, 0)).toBe(0);
  });

  it("③ Ganzes Team : non lu chez l'autre membre, le vermerk « gelesen » le retire ; Team montre l'aperçu", () => {
    const profile = { [DISPO.email]: { name: "Eva", drole: "einsatzleiter" }, "tom@josan.de": { name: "Tom", drole: "material" } };
    const roh = (vermerke) => ({ mitglieder: [{ id: DISPO.kontoId, email: DISPO.email, name: "Eva" }, { id: "k-tom", email: "tom@josan.de", name: "Tom" }],
      nachrichten: [{ id: "g1", von: DISPO.kontoId, inhalt: { text: "Begehung 14 Uhr" }, ts: new Date(JETZT).toISOString() }], vermerke });
    const tom = { email: "tom@josan.de", id: "k-tom" };
    const g0 = gruppeNormalisieren(roh([]), profile);
    expect(gruppeUngelesen(g0.nachrichten, tom)).toBe(1);
    expect(gruppeUngelesen(g0.nachrichten, { email: DISPO.email, id: DISPO.kontoId })).toBe(0);
    const g1 = gruppeNormalisieren(roh([{ n: "g1", p: "k-tom", z: "x", g: "y" }]), profile);
    expect(gruppeUngelesen(g1.nachrichten, tom)).toBe(0);
    const team = chatZeilen({ gruppe: { ...g1, bereit: true }, gruppeU: 0, ich: { email: "tom@josan.de", kontoId: "k-tom" }, jetzt: JETZT });
    expect(zeile(team, FIX.team).pv).toContain("Begehung 14 Uhr");
  });

  describe("④ Gruppen (team_gruppen)", () => {
    beforeEach(() => _demoZuruecksetzen());
    it("écrire → relire → la ligne de Team ; « bestätigen » fait passer la Bestätigung de « offen » à « erledigt »", async () => {
      const meine = await _gruppenDemo.meine();
      const g = meine.gruppen.find((x) => x.id === "demo-g1");   // l'Unterweisung (avec Bestätigung)
      await _gruppenDemo.senden(g.id, "n-x", "Neue Regel Halle 3", false);
      const zs = chatZeilen({ teamGruppen: (await _gruppenDemo.meine()).gruppen, ich: DISPO, jetzt: JETZT });
      expect(zeile(zs, "g:" + g.id).pv).toBe("Neue Regel Halle 3");
      const gelesen = await _gruppenDemo.lesen(g.id);
      expect(gelesen.nachrichten.some((n) => n.id === "n-x" && n.mein)).toBe(true);
      const offen = gelesen.nachrichten.find((n) => n.bestaetigung && !n.mein && !n.bestaetigt);
      if (offen) {
        expect(bestaetigungZustand(offen).art).toBe("offen");
        await _gruppenDemo.bestaetigen(offen.id);
        const danach = (await _gruppenDemo.lesen(g.id)).nachrichten.find((n) => n.id === offen.id);
        expect(bestaetigungZustand(danach).art).toBe("erledigt");
      } else {
        const autor = gelesen.nachrichten.find((n) => n.bestaetigung && n.mein);
        expect(bestaetigungZustand(autor).art).toBe("autor");
      }
    });
  });

  it("⑤ Anforderung : Dispo stellt → « Für dich » chez le MA → erledigt → Team la montre « Erledigt »", () => {
    // Le mock de team_anforderung_* : une Anforderung, un destinataire.
    const a = { id: "anf-1", typ: "ln", meine: true, von_name: "Eva", gesamt: 1, erledigt: 0, ueberfaellig: 0, faelligkeit: { gruppe: "heute_morgen", etikett: "morgen" },
      empfaenger: [{ profil: MA.id, name: MA.name, status: "offen" }], details: { text: "LN KW45" } };
    const fuerDich = { offen: [{ id: a.id, typ: a.typ, faelligkeit: a.faelligkeit }] };
    expect(fuerDichGruppiert(fuerDich).find((g) => g.gruppe === "heute_morgen").punkte.map((p) => p.id)).toEqual(["anf-1"]);
    expect(anforderungenAnsicht({ anforderungen: [a] }).offen.map((z) => [z.id, z.status])).toEqual([["anf-1", "offen"]]);
    // team_anforderung_antworten (MA) : le serveur passe l'empfänger à erledigt.
    const nachher = { ...a, erledigt: 1, empfaenger: [{ profil: MA.id, name: MA.name, status: "erledigt" }] };
    expect(fuerDichGruppiert({ offen: [] }).every((g) => g.punkte.length === 0)).toBe(true);
    const v = anforderungenAnsicht({ anforderungen: [nachher] });
    expect(v.offen).toEqual([]);
    expect(v.erledigt.map((z) => [z.id, z.status, z.etikett])).toEqual([["anf-1", "erledigt", "Erledigt"]]);
  });

  it("⑥ Einreichen → Posteingang : quand la Dispo traite l'envoi, le MA voit l'étape changer dans « Gesendet »", () => {
    const eingang = { id: "e1", typ: "urlaub", status: "eingereicht", von: "2026-11-20", bis: "2026-11-22", erstellt: "2026-11-08T08:00:00Z", maId: MA.id };
    const eigen = (x) => x.maId === MA.id;
    expect(gesendetAnsicht([eingang], eigen)[0].st).toBe(0);
    expect(gesendetAnsicht([{ ...eingang, status: "pruefung" }], eigen)[0].st).toBe(1);
    const fertig = gesendetAnsicht([{ ...eingang, status: "genehmigt" }], eigen)[0];
    expect(fertig.st).toBe(2);
    expect(fertig.schritte[0]).toBe("Gesendet");   // 1re étape « Gesendet » : décision de le propriétaire 08.11 (MA-DESIGN-B1 127482178d)
  });
});
