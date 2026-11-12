// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE PRÄSENZ ÜBER DEN KANAL, NICHT ÜBER DIE DATENBANK.
//
//  Entscheidung der Koordination (03.11.2026) : die Präsenz wird NICHT
//  geschrieben — kein Schlüssel, keine Zeile, kein Takt. Supabase Realtime
//  Presence : ein flüchtiger, PRIVATER Kanal `dispo-praesenz` (wer nur den
//  anon-Schlüssel hat, kommt nicht hinein ; die Policy auf realtime.messages
//  — 20261103140000 — lässt nur Dispo-Konten lesen und senden), Schlüssel =
//  mein Konto (profiles.id), `track({ name, ansicht, seit })` beim Aufbau,
//  `presenceState()` + sync/join/leave speisen die Avatar-Liste,
//  untrack/removeChannel beim Abbau. Keine Abfrage, kein Polling.
//
//  ABGEWIESEN (Migration noch nicht eingespielt, kein Recht) : der Stapel
//  bleibt leer, ohne Meldung am Schirm. Der Kanal wird geschlossen und erst
//  nach 20 s, dann 40 s, 80 s … (höchstens 5 min) neu versucht — nie die
//  1-10-s-Schleife von realtime-js.
//
//  Nur die Dispo-Schale baut den Kanal auf (DispoTeamKopf, App.jsx `Dispo`) —
//  nie eine Mitarbeiter-Sitzung. Demo und lokaler Modus : KEIN Netz, die Demo
//  sät ihre Kolleginnen in den Speicher des Tabs (lib/demo/hostMagazine.demodata.js).
// ============================================================
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DEMO, istTeamModus } from "../../lib/storage.js";
import { kanalStatusLeser, kanalAbsichtlichSchliessen } from "../../lib/kanalstatus.js";
import { praesenzJetzt, praesenzAbonnieren, praesenzSetzen, praesenzLeeren, schreibtJetzt, schreibtAbonnieren, schreibtEmpfangen, schreibtSenderSetzen, schreibtPruefen } from "./praesenzSpeicher.js";
import { AKTIV_GRENZE_MS } from "./modern.js";
import { gruppeLaden, gruppeMelderSetzen } from "./gruppeSpeicher.js";
import { PRAESENZ_KANAL, praesenzAusKanal, praesenzNutzlast, istTestkonto } from "./logic.js"; import { mitBearbeitung, meineBearbeitungJetzt, meineBearbeitungAbonnieren, bearbeitungAusKanal, bearbeitungLeeren } from "./bearbeitung.js";   // 11.11 · Lot E : « bearbeitet gerade » im SELBEN Kanal

/** Die Präsenz lesen (alle Schirme teilen denselben Speicher des Tabs). */
export function useDispoPraesenz() {
  return useSyncExternalStore(praesenzAbonnieren, praesenzJetzt, praesenzJetzt);
}

/** 06.11 · Teil 4.5 : die « schreibt »-Signale des Tabs. */
export function useSchreibt() {
  return useSyncExternalStore(schreibtAbonnieren, schreibtJetzt, schreibtJetzt);
}

/** 06.11 · relecture P4 (M1) : l'onglet est-il visible ? « gelesen » ne s'écrit que s'il l'est.
 *  Au serveur (SSR) : visible. */
const sichtAbo = (f) => { if (typeof document === "undefined") return () => {}; document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); };
const sichtJetzt = () => typeof document === "undefined" || document.visibilityState !== "hidden";
export function useSichtbar() {
  return useSyncExternalStore(sichtAbo, sichtJetzt, () => true);
}

/** 06.11 · Teil 4.2 : « aktiv » (Tab sichtbar, eine Geste vor < 5 min) oder
 *  « abwesend » (seit …). Der Zustand wechselt NUR bei einem Übergang — keine
 *  Uhr, die jede Minute sendet : eine einzige Frist, bei jeder Geste neu gestellt
 *  (höchstens alle 10 s). */
export function useAktivitaet(grenze = AKTIV_GRENZE_MS) {
  const [stand, setStand] = useState({ zustand: "aktiv", abwesendSeit: "" });
  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") return undefined;
    let frist = null, zuletztGestellt = 0;
    const weg = () => setStand((s) => (s.zustand === "abwesend" ? s : { zustand: "abwesend", abwesendSeit: new Date().toISOString() }));
    const stellen = () => { if (frist) clearTimeout(frist); frist = setTimeout(weg, grenze); zuletztGestellt = Date.now(); };
    const geste = () => {
      if (document.visibilityState === "hidden") return;
      setStand((s) => (s.zustand === "aktiv" ? s : { zustand: "aktiv", abwesendSeit: "" }));
      if (Date.now() - zuletztGestellt > 10000 || !frist) stellen();
    };
    const sicht = () => { if (document.visibilityState === "hidden") { if (frist) clearTimeout(frist); frist = null; weg(); } else geste(); };
    const arten = ["pointerdown", "keydown", "wheel", "touchstart"];
    for (const a of arten) window.addEventListener(a, geste, { passive: true });
    document.addEventListener("visibilitychange", sicht);
    stellen();
    return () => {
      if (frist) clearTimeout(frist);
      for (const a of arten) window.removeEventListener(a, geste);
      document.removeEventListener("visibilitychange", sicht);
    };
  }, [grenze]);
  return stand;
}

/** Wartezeit vor dem n-ten neuen Versuch nach einer Abweisung (n ab 0). */
export const neuVersuchMs = (n) => Math.min(20000 * 2 ** Math.max(0, n), 300000);   /** 11.11 (P020-F14) : jeder Kanal, der NOCH auf diesem Namen liegt (Abbau unterwegs), wird entfernt und abgewartet — realtime-js gibt sonst den alten, schon abonnierten Kanal zurück. */ export async function kanalResteEntfernen(supabase, name = PRAESENZ_KANAL) { const reste = typeof supabase.getChannels === "function" ? supabase.getChannels().filter((c) => c && c.topic === "realtime:" + name) : []; for (const c of reste) { try { await supabase.removeChannel(c); } catch { /* schon weg */ } } }

/** Der Kanal : nur in der Dispo-Schale montiert, nur für eine Dispo-Sitzung.
 *  `ich` = { email, name, kontoId } ; `ansicht` = der Schirm, auf dem ich bin. */
export function useDispoPraesenzKanal(ich, { ansicht = "", dispoProfiles = {} } = {}) {
  const kontoId = (ich && ich.kontoId) || "";
  const email = (ich && ich.email) || "";
  const [seit] = useState(() => new Date().toISOString());
  const aktiv = useAktivitaet();
  const meinB = useSyncExternalStore(meineBearbeitungAbonnieren, meineBearbeitungJetzt, () => ""); const nutzlast = mitBearbeitung(praesenzNutzlast(ich, ansicht, seit, aktiv), meinB);   // Lot E : ein Feld mehr, nur solange ich bearbeite
  const nutzlastRef = useRef(nutzlast);
  const profileRef = useRef(dispoProfiles);
  const ichRef = useRef(ich);
  // M3 : les refs suivent le rendu dans un effet (premier effet du hook → avant les autres).
  useEffect(() => { nutzlastRef.current = nutzlast; profileRef.current = dispoProfiles; ichRef.current = ich; });
  const kanalRef = useRef(null);   // { kanal, bereit, sync, supabase }

  useEffect(() => {
    // 06.11 (Regel le propriétaire) : ein Testkonto tritt dem Kanal nicht bei — niemand sieht es, niemand hört sein « schreibt ».
    if (!kontoId || !email || istTestkonto(email) || DEMO || !istTeamModus()) return undefined;
    let zu = false, uhr = null, versuche = 0;
    const schliessen = (k) => {
      if (!k) return;
      kanalAbsichtlichSchliessen(PRAESENZ_KANAL);
      Promise.resolve(k.bereit ? k.kanal.untrack() : null).catch(() => {})
        .finally(() => { try { k.supabase.removeChannel(k.kanal); } catch { /* schon weg */ } });
    };
    const oeffnen = () => {
      uhr = null;
      // Wie data/broadcast.js : src/supabase.js erst laden, wenn wirklich ein Kanal aufgeht.
      import("../../supabase.js").then(async ({ supabase }) => {
        if (zu) return; await kanalResteEntfernen(supabase); if (zu) return;
        const kanal = supabase.channel(PRAESENZ_KANAL, { config: { private: true, presence: { key: kontoId } } });
        const k = { kanal, bereit: false, supabase };
        k.sync = () => { praesenzSetzen(praesenzAusKanal(kanal.presenceState(), profileRef.current, ichRef.current)); bearbeitungAusKanal(kanal.presenceState(), kontoId); };
        kanal.on("presence", { event: "sync" }, k.sync)
          .on("presence", { event: "join" }, k.sync)
          .on("presence", { event: "leave" }, k.sync)
          // 06.11 · Teil 4.5 : « schreibt… » — Broadcast im selben Kanal, kein neuer.
          .on("broadcast", { event: "schreibt" }, (e) => { const p = e && e.payload; if (schreibtPruefen(p, kanal.presenceState(), kontoId)) schreibtEmpfangen(p); })
          // 06.11 · Gruppe « Dispo » : jemand hat geschrieben (oder vermerkt) — neu lesen, im selben Kanal.
          .on("broadcast", { event: "gruppe" }, () => { gruppeLaden(); });
        const status = kanalStatusLeser(PRAESENZ_KANAL);
        kanal.subscribe((s, err) => {
          status(s, err);
          if (zu || kanalRef.current !== k) return;
          if (s === "SUBSCRIBED") {
            versuche = 0;
            k.bereit = true;
            schreibtSenderSetzen((an) => kanal.send({ type: "broadcast", event: "schreibt", payload: { von: kontoId, an } }));
            gruppeMelderSetzen(() => kanal.send({ type: "broadcast", event: "gruppe", payload: {} }));
            Promise.resolve(kanal.track(nutzlastRef.current)).catch((e) => console.warn("[dispoteam] Präsenz", e));
            return;
          }
          if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") {
            // Abgewiesen : leerer Stapel, Kanal zu, eigener langsamer Neuversuch.
            kanalRef.current = null;
            schreibtSenderSetzen(null);
            gruppeMelderSetzen(null);
            praesenzSetzen([]); bearbeitungLeeren();
            schliessen(k);
            uhr = setTimeout(oeffnen, neuVersuchMs(versuche++));
          }
        });
        kanalRef.current = k;
      }).catch((e) => console.warn("[dispoteam] Präsenz-Kanal", e));   // best-effort : die Präsenz bricht nie einen Bildschirm
    };
    oeffnen();
    return () => {
      zu = true;
      if (uhr) clearTimeout(uhr);
      const k = kanalRef.current;
      kanalRef.current = null;
      schreibtSenderSetzen(null);
      gruppeMelderSetzen(null);
      praesenzLeeren(); bearbeitungLeeren();
      schliessen(k);
    };
  }, [kontoId, email]);
  // Ein anderer Schirm, ein anderer Name : dieselbe Sitzung meldet sich neu (kein Takt).
  useEffect(() => {
    const k = kanalRef.current;
    if (k && k.bereit) Promise.resolve(k.kanal.track(nutzlastRef.current)).catch(() => {});
  }, [nutzlast.name, nutzlast.ansicht, nutzlast.zustand, nutzlast.b]);   // 06.11 · Teil 4.2 : nur bei einem Wechsel

  // Das Register (Konto/Name → E-Mail) hat sich bewegt : neu zuordnen, ohne Netz.
  useEffect(() => {
    const k = kanalRef.current;
    if (k && k.sync) k.sync();
  }, [dispoProfiles]);
}
/** 11.11 (rev B8) : höchstens EINE Reaktionsleiste ist per Appui long offen ; ein Tippen in den Faden außerhalb schließt sie (React, kein globaler Hörer — v10 ⑦). */ let leisteZu = () => {}; export const leisteOeffnen = (zu) => { const alt = leisteZu; leisteZu = zu; if (alt !== zu) alt(); }; export const leisteSchliessen = () => { const f = leisteZu; leisteZu = () => {}; f(); }; export const leisteTippen = (e) => { const t = e && e.target; if (!(t && t.closest && t.closest(".dt-reakt-leiste, .dt-emoji-wahl"))) leisteSchliessen(); }; /** rev B5 : die Ids der zurückgenommenen Nachrichten (ein Zitat auf sie zeigt den Text nicht mehr). */ export const zurueckgenommenIds = (eintraege) => new Set((eintraege || []).map((e) => e && e.m).filter((m) => m && m.zurueckgezogen).map((m) => m.id)); /** rev B2 : die lokale Warteschlange je Faden, im Speicher des Tabs — ein gescheiterter Versand bleibt, wenn man den Faden wechselt und zurückkommt. */ const WARTESCHLANGE = new Map(), wsHoerer = new Set(), LEER_WS = Object.freeze([]); const wsAbo = (f) => { wsHoerer.add(f); return () => wsHoerer.delete(f); }; export function useAusstehend(k) { const liste = useSyncExternalStore(wsAbo, () => WARTESCHLANGE.get(k) || LEER_WS, () => LEER_WS); const setzen = useCallback((f) => { const alt = WARTESCHLANGE.get(k) || LEER_WS, neu = typeof f === "function" ? f(alt) : f; if (neu && neu.length) WARTESCHLANGE.set(k, neu); else WARTESCHLANGE.delete(k); for (const h of [...wsHoerer]) h(); }, [k]); return [liste, setzen]; } /** rev (Zeitbanc ①) : das Eingabefeld wächst mit dem Text — die Höhe wird NUR angefasst, wenn sie sich ändert. Vorher « height: auto » und zurück bei JEDER Taste : zwei Layouts des ganzen Fadens je Taste (1000 Nachrichten : ~80 ms). Wächst der Text, genügt scrollHeight ; nur ein kürzerer Text misst über « auto ». */ const feldLaenge = new WeakMap(); export function feldHoehe(ta, max) { if (!ta) return; const alt = feldLaenge.has(ta) ? feldLaenge.get(ta) : -1, neu = String(ta.value || "").length; feldLaenge.set(ta, neu); const h = ta.style.height, setzen = () => { const z = Math.min(ta.scrollHeight, max) + "px"; if (z !== ta.style.height) ta.style.height = z; }; if (ta.scrollHeight > ta.clientHeight) { setzen(); return; } if (neu < alt || alt < 0 || !h || h === "auto") { ta.style.height = "auto"; setzen(); } }  /** Ein Appui long (500 ms) oder ein Rechtsklick. */
export function useLangDruck(f, ms = 500) {
  const uhr = useRef(null);
  const weg = () => { if (uhr.current) clearTimeout(uhr.current); uhr.current = null; };
  return {
    onPointerDown: () => { weg(); uhr.current = setTimeout(() => { uhr.current = null; f(); }, ms); },
    onPointerUp: weg, onPointerLeave: weg, onPointerCancel: weg,
    onContextMenu: (e) => { e.preventDefault(); weg(); f(); },
  };
}


/** 06.11 · relecture P4 (mineur) : l'heure avance par une minuterie à la minute —
 *  statut expiré et Erinnerung échue apparaissent sans attendre un autre événement.
 *  Une seule minuterie pour tous les abonnés ; aucune au serveur. */
let minute = Date.now(), minUhr = null;
const minHoerer = new Set();
function minStellen() {
  minUhr = setTimeout(() => { minute = Date.now(); minHoerer.forEach((f) => f()); minStellen(); }, 60000 - (Date.now() % 60000) + 50);
}
function minAbo(f) {
  minHoerer.add(f);
  if (!minUhr && typeof window !== "undefined") { minute = Date.now(); minStellen(); }
  return () => { minHoerer.delete(f); if (!minHoerer.size && minUhr) { clearTimeout(minUhr); minUhr = null; } };
}
const minJetzt = () => minute;
export function useMinute() {
  return useSyncExternalStore(minAbo, minJetzt, minJetzt);
}
