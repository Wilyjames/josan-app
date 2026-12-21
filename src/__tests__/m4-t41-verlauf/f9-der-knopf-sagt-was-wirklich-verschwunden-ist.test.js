// ============================================================
//  M4 · TRAIN 41 · F9 — LES DEUX BOUTONS DE LA MÊME CARTE DISENT ENFIN LE VRAI
//  CHIFFRE, ET L'EFFACEMENT DES JOURNAUX SONNE CHEZ LA CHEFIN.
//
//  LE FAIT, MESURÉ (PLAN-2 F9 ; Befund 09, K4 → M4, classe A « silence ») —
//  System-Health porte deux boutons qui effacent la même mémoire :
//    · « Tabellen zurücksetzen » (`dashboardsZuruecksetzen`) écrivait au
//      Verlauf « N Bereiche mit Daten » où N était le nombre de magasins
//      TRAVERSÉS. Ce nombre ne change jamais : il valait la même chose au
//      premier appui, qui vide une maison pleine, et au second, qui ne trouve
//      plus rien. La phrase dit « mit Daten » et comptait des passages.
//    · « Protokolle löschen » (`adminProtokolleLoeschen`) ne sonnait CHEZ
//      PERSONNE, alors que sa voisine de carte sonne (backup.js, la cloche
//      « Dashboards zurückgesetzt »). La chefin apprenait la disparition du
//      journal en ouvrant un écran vide et innocent, ou jamais : l'audit vit
//      sur DiagnoseView, écran exclusif du master.
//
//  CE BANC. Trois mesures, aucune moquerie du magasin ni du journal — le vrai
//  `storage.js` en MEM/DEMO, le vrai `logEreignis`, les vraies portes :
//   ① le chiffre du Verlauf suit les DONNÉES, pas les passages : le nombre de
//     passages est identique à chaque appui, et le chiffre « mit Daten » tombe
//     au second appui puis remonte d'EXACTEMENT deux quand deux magasins
//     reportent des données. L'entrée d'audit porte les deux chiffres.
//   ② la cloche « Protokolle gelöscht » part chez `dispo:chefin` avec le
//     nombre d'entrées DISPARUES — fenêtre vive, ancienne archive ET tranches
//     de jour des deux familles, qui sont la majorité du journal depuis la
//     clause 480.
//   ③ une cloche qui tombe ne défait pas un effacement déjà fait, et elle a
//     bien été TENTÉE (sans quoi ce banc serait vert sur un monde muet).
//
//  CE QUE CE BANC NE JUGE PAS : les droits (`nurMaster`) et le motif
//  obligatoire — ils ont leurs bancs ; la photo de sauvegarde ; le rejeu par
//  `clientRequestId`. Rien de tout cela ne bouge ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe, EVENTLOG_TAG_PRAEFIX, EVENTLOG_ARCHIV_TAG_PRAEFIX } from "../../lib/verlauf.js";
import { dashboardsZuruecksetzen, dashboardResetAudit, adminProtokolleLoeschen } from "../../lib/backup.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const glocken = [];
let echteSende = null;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
  glocken.length = 0;
  if (!echteSende) echteSende = notificationsRepository.sende;
  // La VRAIE cloche derrière, pour que `state:notifv2` vive comme dans l'app ;
  // la liste n'est qu'un témoin posé devant.
  notificationsRepository.sende = async (n) => { glocken.push(n); return echteSende.call(notificationsRepository, n); };
});
afterEach(() => { if (echteSende) notificationsRepository.sende = echteSende; });

const eintrag = (n) => ({ id: "e" + n, ts: "2026-11-14T08:0" + (n % 10) + ":00.000Z", domaene: "system", aktion: "probe", akteur: "Probe" });
const zahlAus = (txt) => Number((String(txt || "").match(/^(\d+)/) || [])[1]);

/** Un appui sur « Tabellen zurücksetzen », et ce qu'il laisse derrière lui. */
async function griff(grund) {
  await dashboardsZuruecksetzen({ rolle: "master", wer: "Proprietaire", grund });
  const zeile = (await verlaufListe("system")).find((e) => e.aktion === "dashboards_zurueckgesetzt");
  const audit = (await dashboardResetAudit()).at(-1);
  return { zeile, audit, mitDaten: zahlAus(zeile && zeile.vorher), bereiche: zeile && zeile.details.bereiche };
}

describe("F9 · le chiffre dit les données, et l'effacement des journaux sonne", () => {
  it("① « N Bereiche mit Daten » suit les DONNÉES, pas les passages", async () => {
    const g1 = await griff("Erster Griff");
    expect(g1.zeile, "le geste laisse sa ligne au Verlauf").toBeTruthy();
    expect(g1.zeile.nachher).toBe("zurückgesetzt");

    const g2 = await griff("Zweiter Griff");
    expect(g2.bereiche, "le nombre de PASSAGES ne bouge pas d'un appui à l'autre").toBe(g1.bereiche);
    expect(g2.mitDaten, "le second appui ne trouve presque plus rien : le chiffre doit TOMBER").toBeLessThan(g1.mitDaten);

    // deux magasins reportent des données, et rien d'autre ne change entre les deux appuis
    await sSet("state:anschlaege", [{ id: "a1", titel: "Probe" }]);
    await sSet("state:hinweise", [{ id: "h1", text: "Probe" }]);
    const g3 = await griff("Dritter Griff");
    expect(g3.bereiche, "toujours le même nombre de passages").toBe(g1.bereiche);
    expect(g3.mitDaten, "deux magasins de plus portaient des données : EXACTEMENT deux de plus").toBe(g2.mitDaten + 2);

    // l'entrée d'audit porte les DEUX chiffres, et ils concordent avec la ligne
    expect(g3.audit.aktion).toBe("dashboards_zurueckgesetzt");
    expect(g3.audit.bereiche).toBe(g3.bereiche);
    expect(g3.audit.mitDaten).toBe(g3.mitDaten);
    expect(g3.zeile.details.mitDaten).toBe(g3.mitDaten);
    // et la cloche de la carte dit le chiffre mesuré, pas le nombre de passages
    const gl = glocken.filter((n) => n.typ === "dashboards_zurueckgesetzt").at(-1);
    expect(gl.text).toContain(`· ${g3.mitDaten} Bereiche`);
  });

  it("② la cloche « Protokolle gelöscht » part chez la chefin avec le nombre d'entrées DISPARUES", async () => {
    await sSet("state:eventlog", [eintrag(1), eintrag(2), eintrag(3)]);
    await sSet("state:eventlog_archiv", [eintrag(4), eintrag(5)]);
    await sSet(EVENTLOG_TAG_PRAEFIX + "2026-11-14", [eintrag(6), eintrag(7), eintrag(8), eintrag(9)]);
    await sSet(EVENTLOG_ARCHIV_TAG_PRAEFIX + "2026-11-01", [eintrag(10), eintrag(11), eintrag(12), eintrag(13), eintrag(14)]);

    const r = await adminProtokolleLoeschen({ rolle: "master", wer: "Proprietaire", grund: "Datenschutz-Auskunft" });
    expect(r.geloescht).toBe(true);

    const gl = glocken.filter((n) => n.typ === "protokolle_geloescht");
    expect(gl, "une cloche, et une seule").toHaveLength(1);
    expect(gl[0].an).toBe("dispo:chefin");
    expect(gl[0].titel).toBe("Protokolle gelöscht");
    expect(gl[0].prioritaet).toBe("hoch");
    expect(gl[0].ziel).toEqual({ view: "verlauf" });
    expect(gl[0].id, "une cloche par pièce : l'id dérive de l'entrée d'audit").toBe("protokolle:" + r.eintrag.id);
    // 3 + 2 + 4 + 5 : la fenêtre vive, l'ancienne archive et les DEUX familles de tranches
    expect(gl[0].text).toBe(`${r.eintrag.wer} — Datenschutz-Auskunft · 14 Einträge`);

    // et tout est bien parti : le chiffre dit ce qui a DISPARU
    expect(await sGet("state:eventlog_archiv", null)).toEqual([]);
    expect(await sGet(EVENTLOG_TAG_PRAEFIX + "2026-11-14", null)).toEqual([]);
    expect(await sGet(EVENTLOG_ARCHIV_TAG_PRAEFIX + "2026-11-01", null)).toEqual([]);
  });

  it("③ une cloche qui tombe ne défait pas un effacement déjà fait — et elle a bien été tentée", async () => {
    await sSet("state:eventlog", [eintrag(1), eintrag(2)]);
    let versuche = 0;
    notificationsRepository.sende = async () => { versuche++; throw new Error("Speicher voll"); };

    const r = await adminProtokolleLoeschen({ rolle: "master", wer: "Proprietaire", grund: "Datenschutz-Auskunft" });
    expect(versuche, "la cloche n'a même pas été tentée : l'effacement est resté muet").toBe(1);
    expect(r.geloescht, "une cloche cassée a défait un effacement déjà fait").toBe(true);
    expect(await sGet("state:eventlog_archiv", null)).toEqual([]);
    const audit = (await dashboardResetAudit()).at(-1);
    expect(audit.aktion, "la pièce d'audit reste la preuve, cloche ou pas").toBe("protokolle_geloescht");
  });
});
