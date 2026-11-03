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
import { useEffect, useRef, useSyncExternalStore } from "react";
import { DEMO, istTeamModus } from "../../lib/storage.js";
import { kanalStatusLeser, kanalAbsichtlichSchliessen } from "../../lib/kanalstatus.js";
import { praesenzJetzt, praesenzAbonnieren, praesenzSetzen, praesenzLeeren } from "./praesenzSpeicher.js";
import { PRAESENZ_KANAL, praesenzAusKanal, praesenzNutzlast } from "./logic.js";

/** Die Präsenz lesen (alle Schirme teilen denselben Speicher des Tabs). */
export function useDispoPraesenz() {
  return useSyncExternalStore(praesenzAbonnieren, praesenzJetzt, praesenzJetzt);
}

/** Wartezeit vor dem n-ten neuen Versuch nach einer Abweisung (n ab 0). */
export const neuVersuchMs = (n) => Math.min(20000 * 2 ** Math.max(0, n), 300000);

/** Der Kanal : nur in der Dispo-Schale montiert, nur für eine Dispo-Sitzung.
 *  `ich` = { email, name, kontoId } ; `ansicht` = der Schirm, auf dem ich bin. */
export function useDispoPraesenzKanal(ich, { ansicht = "", dispoProfiles = {} } = {}) {
  const kontoId = (ich && ich.kontoId) || "";
  const email = (ich && ich.email) || "";
  const seit = useRef(new Date().toISOString());
  const nutzlast = praesenzNutzlast(ich, ansicht, seit.current);
  const nutzlastRef = useRef(nutzlast);
  nutzlastRef.current = nutzlast;
  const profileRef = useRef(dispoProfiles);
  profileRef.current = dispoProfiles;
  const ichRef = useRef(ich);
  ichRef.current = ich;
  const kanalRef = useRef(null);   // { kanal, bereit, sync, supabase }

  useEffect(() => {
    if (!kontoId || !email || DEMO || !istTeamModus()) return undefined;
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
      import("../../supabase.js").then(({ supabase }) => {
        if (zu) return;
        const kanal = supabase.channel(PRAESENZ_KANAL, { config: { private: true, presence: { key: kontoId } } });
        const k = { kanal, bereit: false, supabase };
        k.sync = () => praesenzSetzen(praesenzAusKanal(kanal.presenceState(), profileRef.current, ichRef.current));
        kanal.on("presence", { event: "sync" }, k.sync)
          .on("presence", { event: "join" }, k.sync)
          .on("presence", { event: "leave" }, k.sync);
        const status = kanalStatusLeser(PRAESENZ_KANAL);
        kanal.subscribe((s, err) => {
          status(s, err);
          if (zu || kanalRef.current !== k) return;
          if (s === "SUBSCRIBED") {
            versuche = 0;
            k.bereit = true;
            Promise.resolve(kanal.track(nutzlastRef.current)).catch((e) => console.warn("[dispoteam] Präsenz", e));
            return;
          }
          if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") {
            // Abgewiesen : leerer Stapel, Kanal zu, eigener langsamer Neuversuch.
            kanalRef.current = null;
            praesenzSetzen([]);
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
      praesenzLeeren();
      schliessen(k);
    };
  }, [kontoId, email]);
  // Ein anderer Schirm, ein anderer Name : dieselbe Sitzung meldet sich neu (kein Takt).
  useEffect(() => {
    const k = kanalRef.current;
    if (k && k.bereit) Promise.resolve(k.kanal.track(nutzlastRef.current)).catch(() => {});
  }, [nutzlast.name, nutzlast.ansicht]);

  // Das Register (Konto/Name → E-Mail) hat sich bewegt : neu zuordnen, ohne Netz.
  useEffect(() => {
    const k = kanalRef.current;
    if (k && k.sync) k.sync();
  }, [dispoProfiles]);
}
