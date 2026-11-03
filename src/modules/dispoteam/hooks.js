// ============================================================
//  03.11.2026 · DISPO-TEAM — DIE PRÄSENZ ÜBER DEN KANAL, NICHT ÜBER DIE DATENBANK.
//
//  Entscheidung der Koordination (03.11.2026) : die Präsenz wird NICHT
//  geschrieben — kein Schlüssel, keine Zeile, kein Takt. Supabase Realtime
//  Presence : ein flüchtiger Kanal `dispo-praesenz`, Schlüssel = mein Konto
//  (profiles.id), `track({ name, ansicht, seit, kennung })` beim Aufbau,
//  `presenceState()` + sync/join/leave speisen die Avatar-Liste,
//  untrack/removeChannel beim Abbau. Keine Abfrage, kein Polling : der Kanal
//  meldet sich selbst.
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
  const kanalRef = useRef(null);   // { kanal, bereit, sync }

  useEffect(() => {
    if (!kontoId || !email || DEMO || !istTeamModus()) return undefined;
    let zu = false;
    // Wie data/broadcast.js : src/supabase.js erst laden, wenn wirklich ein Kanal aufgeht.
    import("../../supabase.js").then(({ supabase }) => {
      if (zu) return;
      const kanal = supabase.channel(PRAESENZ_KANAL, { config: { presence: { key: kontoId } } });
      const k = { kanal, bereit: false, supabase };
      k.sync = () => praesenzSetzen(praesenzAusKanal(kanal.presenceState(), profileRef.current));
      kanal.on("presence", { event: "sync" }, k.sync)
        .on("presence", { event: "join" }, k.sync)
        .on("presence", { event: "leave" }, k.sync);
      const status = kanalStatusLeser(PRAESENZ_KANAL);
      kanal.subscribe((s, err) => {
        status(s, err);
        if (s !== "SUBSCRIBED" || zu) return;
        k.bereit = true;
        Promise.resolve(kanal.track(nutzlastRef.current)).catch((e) => console.warn("[dispoteam] Präsenz", e));
      });
      kanalRef.current = k;
    }).catch((e) => console.warn("[dispoteam] Präsenz-Kanal", e));   // best-effort : die Präsenz bricht nie einen Bildschirm
    return () => {
      zu = true;
      const k = kanalRef.current;
      kanalRef.current = null;
      praesenzLeeren();
      if (!k) return;
      kanalAbsichtlichSchliessen(PRAESENZ_KANAL);
      Promise.resolve(k.bereit ? k.kanal.untrack() : null).catch(() => {})
        .finally(() => { k.supabase.removeChannel(k.kanal); });
    };
  }, [kontoId, email]);

  // Ein anderer Schirm, ein anderer Name : dieselbe Sitzung meldet sich neu (kein Takt).
  useEffect(() => {
    const k = kanalRef.current;
    if (k && k.bereit) Promise.resolve(k.kanal.track(nutzlastRef.current)).catch(() => {});
  }, [nutzlast.name, nutzlast.ansicht]);

  // Das Register (Kennung → E-Mail) hat sich bewegt : neu zuordnen, ohne Netz.
  useEffect(() => {
    const k = kanalRef.current;
    if (k && k.sync) k.sync();
  }, [dispoProfiles]);
}
