// ============================================================
//  LAUF 4 · BEFUND 09 (K4 → M4, BEFUNDE-M4-K4-POSE.jsonl ligne 1, klasse A)
//  « backup.adminProtokolleLoeschen ne sonne chez personne »
//
//  LA CARTE VOISINE SONNE, CELLE-CI RESTE MUETTE. Les deux boutons de la même
//  carte Diagnose (ADMINISTRATOR-WERKZEUGE) effacent la même mémoire
//  opérationnelle : `dashboardsZuruecksetzen` vide les tableaux,
//  `adminProtokolleLoeschen` vide les journaux. Un seul le dit à celle qui
//  répond de l'entreprise — le premier sonne `dispo:chefin` après son vidage
//  (backup.js:1151-1159) ; le second, lu en entier, ne contient pas une seule
//  occurrence de `notificationsRepository`.
//
//  CE QUE ÇA COÛTE : la chefin apprend la disparition du journal en ouvrant un
//  écran d'historique VIDE ET INNOCENT, ou jamais. L'entrée d'audit existe
//  (`state:admin_reset_audit`) mais vit sur l'écran Diagnose, EXCLUSIF au
//  master (roles.js : « diagnose » est absent de `chefin`). Code N1 du
//  catalogue : « le tore décide et ne prévient personne ».
//
//  LA CLOCHE S'ÉCRIT APRÈS LE VIDAGE, pour la raison déjà écrite chez le
//  voisin : `state:notifv2` est dans `STATE_KEYS` — une cloche posée avant
//  serait partie avec le reste.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { logEreignis, archivScheiben, liveScheiben } from "../../lib/verlauf.js";
import { adminProtokolleLoeschen, dashboardsZuruecksetzen } from "../../lib/backup.js";

const CHEFIN = { art: "dispo", drole: "chefin" };
const ANNA = "Anna Muster";

/** Les entrées de journal que le geste va effacer, comptées par les mêmes
 *  portes que l'app : la fenêtre vive (tranches + ancienne clef unique) et
 *  l'archive (tranches + ancienne clef unique). */
async function journalEintraege() {
  const zahl = (v) => (Array.isArray(v) ? v.length : 0);
  const live = await liveScheiben();
  const archiv = await archivScheiben();
  return zahl(await sGet("state:eventlog", []))
    + zahl(await sGet("state:eventlog_archiv", []))
    + live.zeilen.reduce((s, z) => s + zahl(z.wert), 0)
    + archiv.zeilen.reduce((s, z) => s + zahl(z.wert), 0);
}

const glocke = () => notificationsRepository.list(CHEFIN);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("Befund 09 — l'effacement des journaux doit sonner chez la chefin", () => {
  it("après « Protokolle leeren », la chefin a UNE cloche qui le dit", async () => {
    await logEreignis({ domaene: "material", aktion: "bewegung_gebucht", akteur: ANNA });
    await logEreignis({ domaene: "lohn", aktion: "lohnlauf_erstellt", akteur: ANNA });
    expect(await journalEintraege()).toBeGreaterThan(0);

    await adminProtokolleLoeschen({ wer: ANNA, grund: "Jahreswechsel: Ordnung" });

    const meldungen = (await glocke()).filter((n) => n.typ === "protokolle_geloescht");
    expect(meldungen).toHaveLength(1);
  });

  it("la cloche nomme le motif, la personne et le nombre d'entrées effacées", async () => {
    await logEreignis({ domaene: "material", aktion: "bewegung_gebucht", akteur: ANNA });
    await logEreignis({ domaene: "lohn", aktion: "lohnlauf_erstellt", akteur: ANNA });
    await logEreignis({ domaene: "system", aktion: "einstellung_geaendert", akteur: ANNA });
    const vorher = await journalEintraege();

    await adminProtokolleLoeschen({ wer: ANNA, grund: "Jahreswechsel: Ordnung" });

    const m = (await glocke()).find((n) => n.typ === "protokolle_geloescht");
    expect(m).toBeTruthy();
    expect(m.text).toContain("Jahreswechsel: Ordnung");
    expect(m.text).toContain(ANNA);
    expect(m.text).toContain(String(vorher));
    // Le chiffre est celui qui a été effacé, jamais un plafond ni un arrondi.
    expect(vorher).toBeGreaterThan(0);
    // Le journal neuf ne garde qu'une entrée : l'acte d'effacement lui-même,
    // écrit APRÈS le vidage (R26 ⒬, « l'acte fondateur » du Werksreset). Le
    // chiffre de la cloche compte donc ce qui a disparu, pas ce qui reste.
    const reste = await journalEintraege();
    expect(reste).toBe(1);
    expect(vorher).toBeGreaterThan(reste);
  });

  it("la cloche survit au vidage : elle est écrite APRÈS lui", async () => {
    await logEreignis({ domaene: "material", aktion: "bewegung_gebucht", akteur: ANNA });
    await adminProtokolleLoeschen({ wer: ANNA, grund: "Ordnung" });

    // `state:notifv2` est dans STATE_KEYS : une cloche posée avant le vidage
    // serait partie avec le reste. Elle doit être là après.
    const m = (await glocke()).find((n) => n.typ === "protokolle_geloescht");
    expect(m).toBeTruthy();
    expect(m.an).toBe("dispo:chefin");
    expect(m.ziel && m.ziel.view).toBe("verlauf");
  });

  it("l'id de la cloche est dérivé de l'entrée d'audit : une cloche par pièce", async () => {
    const r = await adminProtokolleLoeschen({ wer: ANNA, grund: "Ordnung" });
    const m = (await glocke()).find((n) => n.typ === "protokolle_geloescht");
    expect(m).toBeTruthy();
    expect(m.id).toContain(r.eintrag.id);
  });

  it("le geste REFUSÉ (motif manquant) ne sonne chez personne", async () => {
    await expect(adminProtokolleLoeschen({ wer: ANNA })).rejects.toThrow("Grund ist Pflicht");
    expect((await glocke()).filter((n) => n.typ === "protokolle_geloescht")).toHaveLength(0);
  });

  it("témoin de la symétrie : le bouton voisin, lui, sonnait déjà", async () => {
    await sSet("state:material", { bewegungen: [{ id: "bw-1" }], audit: [] });
    await dashboardsZuruecksetzen({ wer: ANNA, grund: "Ordnung" });
    const m = (await glocke()).filter((n) => n.typ === "dashboards_zurueckgesetzt");
    expect(m).toHaveLength(1);
  });
});
