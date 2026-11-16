// Repris par rev-zeitbefund 1111 (sans .rouge, VERT après correction) — constat d'origine : quand le Mitarbeiter déclare son Ist (st « offen »), la porte `istSetzen` sonne AUSSI « Abweichung Ist/Soll » (ZF-04) — même id que la cloche de saveIst (App.jsx l. 20620, qui applique la tolérance) mais un autre texte : Ist = Plan sonne quand même, et un écart fait DEUX émissions dont la seconde modifie l'entrée → 403 côté serveur → toast « state:notifv2 — keine Berechtigung … Papierkorb dieses Geräts » chez le Mitarbeiter — à verdir par la correction dans src/modules/zeitbefund/repository.js (l. 507-520 : `if (wert && wert.st === "offen" && !ma)`)
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Ist-Zeit, téléphone 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc, cloche en `tables` comme en
//  prod et en `kv`) :
//   · Schicht 07:00–15:00, « Zeiten erfassen » sans rien changer → requête
//     `glocke_senden` « Abweichung Ist/Soll · 07:00–15:00 » vers
//     dispo:einsatzleiter — un écart de 0 minute annoncé comme écart.
//   · 06:45–15:30 (hors tolérance) → deux émissions du même id
//     `ist-abweichung:<case>` (la porte, puis saveIst) ; la seconde réécrit
//     l'entrée dans `state:notifv2` → 403 « das Mitarbeiterkonto ändert nur
//     eigene Einträge » → bandeau rouge chez le salarié : « 1 Eingabe vom
//     Server abgelehnt · state:notifv2 — keine Berechtigung. Nicht gespeichert
//     — sie liegt im Papierkorb dieses Geräts. » Son Ist, lui, EST enregistré.
//
//  La règle de S04 (App.jsx, bloc au-dessus de saveIst) : « `st` reste la
//  seule autorité, et c'est lui qui décide si la cloche sonne » — hors
//  tolérance seulement. ZF-04 (06.11) visait les écrivains SANS saveIst
//  (Sakra, Einsatzleitung sans Freigabe) : le banc zf03 le garde vert.
//
//  Données inventées. Même préparation que src/__tests__/bancs/zf03-glocke-ist-nach-abrechnung.test.js.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { emptyBlock } from "../../lib/woche.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";

const TAG = "21.09-27.09.26", MONTAG = "2026-09-21", NAME = "Parcours Zwei Person (erfunden)";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };

function woche() {
  const b = emptyBlock();
  b.titles[0] = "P002-BAUSTELLE";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "P002-KUNDE" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[0] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "", maId: "" };
  b.pers.push(row);
  return { tag: TAG, monday: new Date(2026, 8, 21).toISOString(), blocks: [b] };
}
const SID = () => woche().blocks[0].days[0].sid || "sid-p002";
/** L'appel que fait saveIst → istDurchZeitbefund (App.jsx l. 2032) pour une session Mitarbeiter. */
const maMeldet = (von, bis) => zeitbefundRepository.istSetzen({ sid: SID(), tag: MONTAG, person: { name: NAME }, ort: ORT,
  von, bis, abgleich: "offen", planNetto: 450, akteur: NAME, rolle: "mitarbeiter", kanal: "sakra" });
const el = (n) => n.an === "dispo:einsatzleiter" && n.typ === "ist_abweichung";

let gesendet;
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo();
  await sSet("plan:week:" + TAG, woche());
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return { ok: true }; });
  setVerlaufAkteur({ name: NAME, drole: "mitarbeiter" });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("Parcours 002 · la cloche « Abweichung Ist/Soll » du Mitarbeiter sonne UNE fois, et seulement sur un écart", () => {
  it("préalable : la déclaration du Mitarbeiter passe la porte et s'écrit « offen » avec sa meldung", async () => {
    const r = await maMeldet("07:00", "15:00");
    expect(r && r.ist && r.ist.st).toBe("offen");
    expect(r.ist.meldung && r.ist.meldung.wer).toBe(NAME);
  });

  it("Ist = Plan (07:00–15:00) : la porte ne sonne pas « Abweichung » (saveIst juge la tolérance)", async () => {
    await maMeldet("07:00", "15:00");
    expect(gesendet.filter(el), "aucune cloche d'écart pour un écart nul").toEqual([]);
  });

  it("hors tolérance : la porte ne double pas la cloche de saveIst (même id, autre texte → réécriture refusée au Mitarbeiter)", async () => {
    await maMeldet("06:45", "15:30");
    expect(gesendet.filter(el), "la cloche du Mitarbeiter part de saveIst seul").toEqual([]);
  });
});
