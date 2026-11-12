// ============================================================
//  LA TRACE UNIVERSELLE — cahier §1 (Bloc 1.2)
//
//  « chaque opération doit apparaître dans un Verlauf clair avec : date
//    complète ; heure ; utilisateur ; ancien et nouveau statut ; motif ;
//    documents associés » — et « aucune entrée ne doit afficher uniquement
//    le nom de la Baustelle : chaque événement doit être précisément daté ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../storage.js";
import { logEreignis, verlaufListe, verlaufArchiv, setVerlaufAkteur,
  EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY } from "../verlauf.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";

const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null); });

describe("logEreignis — la forme canonique du cahier", () => {
  it("chaque entrée porte date+heure, acteur, ancien→nouveau, motif et pièces", async () => {
    const ev = await logEreignis({
      domaene: "material", aktion: "status_geaendert", akteur: "Lagerchef",
      vorher: "unterwegs", nachher: "abgelehnt", grund: "Lieferung unvollständig",
      dateien: ["f-77"], ref: "KW1|0",
    });
    expect(ev.ts, "① précisément daté — jamais un nom seul").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(ev.akteur, "② qui").toBe("Lagerchef");
    expect([ev.vorher, ev.nachher], "③ ancien → nouveau").toEqual(["unterwegs", "abgelehnt"]);
    expect(ev.grund, "④ motif").toBe("Lieferung unvollständig");
    expect(ev.dateien, "⑤ justificatifs").toEqual(["f-77"]);
    const liste = await verlaufListe("material");
    expect(liste).toHaveLength(1);
  });

  it("dix traces SIMULTANÉES : aucune n'écrase l'autre (leçon du scénario 16)", async () => {
    await Promise.all(Array.from({ length: 10 }, (_, i) =>
      logEreignis({ domaene: "test", aktion: `a${i}`, akteur: "X" })));
    expect((await verlaufListe("test")).length, "les dix sont là").toBe(10);
  });

  // Bloc 2 (mission 48, Wortlaut 52) : « utilisateur ; rôle » dans CHAQUE trace.
  it("le RÔLE est enregistré — explicite, ou hérité de l'acteur de session", async () => {
    const ev1 = await logEreignis({ domaene: "test", aktion: "explizit",
      akteur: "Chef", rolle: "einsatzleiter" });
    expect(ev1.rolle, "① rôle passé par l'appelant").toBe("einsatzleiter");

    // L'App déclare l'acteur au login (statistiker aussi — TOUS les modules).
    setVerlaufAkteur({ name: "le propriétaire", rolle: "statistiker" });
    const ev2 = await logEreignis({ domaene: "test", aktion: "aus_session" });
    expect(ev2.akteur, "② utilisateur hérité de la session").toBe("le propriétaire");
    expect(ev2.rolle, "③ rôle hérité de la session").toBe("statistiker");

    // Déconnexion : plus d'acteur — System, sans rôle inventé.
    setVerlaufAkteur(null);
    const ev3 = await logEreignis({ domaene: "test", aktion: "ohne_session" });
    expect(ev3.akteur).toBe("System");
    expect(ev3.rolle).toBe(null);
  });
});

describe("le protocole de suppression SURVIT aux cascades suivantes", () => {
  it("supprimer un chantier homonyme plus tard ne purge pas l'acte précédent", async () => {
    // 1ʳᵉ suppression : « Ziel » part, l'acte entre au Verlauf universel.
    const w1 = [{ tag: "KW1", blocks: [block("Nord"), block("Ziel")] }];
    await baustelleSidecarsLoeschen(baustellenLoeschplan(w1, { weekTag: "KW1", bi: 1, baustelle: "Ziel" }), { wer: "Dispo", grund: "Auftrag storniert" });
    const v1 = await verlaufListe("planung");
    expect(v1, "① l'acte est tracé").toHaveLength(1);
    expect(v1[0].details.geloescht).toContain("Ziel");
    expect(v1[0].grund).toBe("Auftrag storniert");

    // 2ᵉ suppression du MÊME nom (le chantier renaît puis repart) : la
    // cascade filtre l'eventlog — l'acte n° 1 doit rester.
    const w2 = [{ tag: "KW2", blocks: [block("Ziel")] }];
    await baustelleSidecarsLoeschen(baustellenLoeschplan(w2, { weekTag: "KW2", bi: 0, baustelle: "Ziel" }), { wer: "Dispo", grund: "Erneut storniert" });
    const v2 = await verlaufListe("planung");
    expect(v2.length, "② les DEUX actes vivent — l'historique de suppression est éternel").toBe(2);
  });

  it("le journal est borné — MAIS rien n'est jeté : le débordement part aux ARCHIVES", async () => {
    await sSet(EVENTLOG_KEY, Array.from({ length: 500 }, (_, i) => ({ id: "e" + i, ts: "t", domaene: "x", aktion: "a" + i })));
    await logEreignis({ domaene: "x", aktion: "neu", akteur: "X" });
    // 12.10.2026 · n°484 — ON LE DEMANDE AU LECTEUR, PLUS À LA CLEF, et c'est
    // le MÊME déplacement que la clause 480 a fait pour l'archive deux
    // paragraphes plus bas. La fenêtre vive s'écrit désormais par tranches de
    // jour : `state:eventlog` est la tranche du JOUR EN COURS, et c'est tout
    // le correctif (250 Ko qui ne partent plus au serveur à chaque acte).
    // Ce que ce cas garde est la BORNE et la CONSERVATION, pas un nom de clef.
    const fenster = await verlaufListe();
    // n°484 : la fenêtre se vide par paquets de cinquante et ne dépasse jamais
    // sa borne — elle flotte entre 450 et 500. C'est le prix nommé du
    // correctif ; ce que ce cas garde est la borne et la conservation.
    expect(fenster.length, "fenêtre vive : jamais plus de 500").toBeLessThanOrEqual(500);
    expect(fenster.length, "et jamais moins que la borne moins un paquet").toBeGreaterThan(440);
    expect(fenster[0].aktion, "et l'entrée neuve est la plus récente").toBe("neu");
    const log = await sGet(EVENTLOG_KEY, []);
    expect(log[log.length - 1].aktion, "la tranche du jour porte l'acte du jour").toBe("neu");
    // Bloc 2 (mission 48) : « Conserve les historiques » — l'entrée sortie de
    // la fenêtre vit dans les archives, pas dans le néant.
    //
    // 08.10.2026 · clause 480 — ON LE DEMANDE AU LECTEUR, PLUS À LA CLEF.
    // L'archive ne tient plus dans `state:eventlog_archiv` : elle s'écrit par
    // tranches de jour, et cette clef-là est devenue celle des temps anciens,
    // que plus rien ne réécrit. Lire la clef en dur ne prouvait donc plus la
    // conservation, elle prouvait un nom. `verlaufArchiv()` est ce que les
    // quatre écrans du Verlauf appellent vraiment : c'est lui qui doit rendre
    // la doyenne, quelle que soit la forme où elle dort.
    const archiv = await verlaufArchiv();
    // n°484 : un paquet de cinquante est sorti, pas une seule entrée — et la
    // DOYENNE en fait partie, ce qui est ce que ce cas garde.
    expect(archiv.length, "l'entrée la plus ancienne est archivée").toBe(500 + 1 - fenster.length);
    expect(archiv.some((e) => e.aktion === "a0"), "la doyenne (a0) est dedans").toBe(true);
    expect((await verlaufArchiv("x")).length).toBe(archiv.length);
    expect((await sGet(EVENTLOG_ARCHIV_KEY, [])).length,
      "et l'ancienne clef unique n'a pas été réécrite").toBe(0);
  });
});
