// ============================================================
//  ZWILLING NEU — LE CALCUL DE LA LISTE, DANS LE WORKER DU PLANSPIEL (Z0, 23.12.2026). motor.worker.js charge ce fichier au lieu de motor.js quand l'hôte dit
//  `nur: 'liste'` : même client en lecture seule, même session prêtée, même moteur (dauerlauf.js), mais seulement les Teile de FAELLE et DRAN (faelle.js#teileLaden).
//  Rien ne part vers l'écran que ces deux valeurs, leur heure, ce qui manque, et l'état de l'app, en données seules, tant que rien n'est encore montré.
// ============================================================
import { supabase } from "../../../supabase.js";
import { _readFromFuerBank as karteSetzen } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";
import { frischEreignis } from "../../../lib/frische.js";
import { rechteLaden } from "../../../lib/rechte.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { medizinProfilSetzen } from "../../verwaltung/medizinUrteil.js";
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { leihen } from "../../planspielFassung/host/leihe.js";
import { teileLaden } from "./faelle.js";
import { oeffnungsFenster, vorherHolen, VORHER_WORKER } from "./oeffnungsFenster.js";
import { HAEUSER, TAKT } from "./umfang.js";

/** Une copie peut partir ? Un Proxy ou une fonction ne traverse pas : alors ce que JSON en garde. */
const klar = (x) => { try { return structuredClone(x); } catch { return JSON.parse(JSON.stringify(x)); } };

export async function motorStarten({ profil, karte, akteur, geliehen, vorrat, senden }) {
  const leihe = (l) => leihen(l, { client: queryClient, speicher: localStorage }), schicken = (x) => { try { senden(x); } catch { senden(klar(x)); } };
  // le profil de la session, comme la racine de l'app (useRechteStand) : sans lui, ce que le serveur a retiré du dossier passerait pour « en ordre »
  karteSetzen(karte); setVerlaufAkteur(akteur); medizinProfilSetzen(profil); leihe(geliehen);
  // les mémoires de lecture de l'app entendent les sonnettes que l'écran transmet
  const hoerer = new Set(); if (globalThis.window && window.storage) window.storage.subscribe = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
  // le Worker a son propre client, qui n'écrit jamais dans le magasin : la lecture unique de l'ouverture (S5) s'ouvre ici aussi, 20 s, et oublie à chaque sonnette
  // `vorrat` : ce que la page vient de lire (josan:zwilling_eins_1223 seulement)
  oeffnungsFenster(supabase, { vorrat, schreibtNie: true });
  const rechte = () => rechteLaden(supabase).catch((e) => console.warn("[zwilling-neu] Worker: Rechte nicht gelesen", e)); let rechteDa = rechte();
  const { teile } = await teileLaden(); let gezeigt = false;
  const D = dauerlaufNeu({
    teile, ...TAKT, kontext: (alt) => { if (alt || !vorrat) frischEreignis(null); if (!alt) vorherHolen(window.storage, VORHER_WORKER); return Object.assign(kontextNeu({ sb: supabase, profil, alt }), { erst: HAEUSER }); },
    stueck: (x) => { if (!gezeigt && x.werte && x.werte.AS) schicken({ art: "stueck", stand: x.werte.AS.appStand(), gelesen: x.gelesen }); },
    fertig: (r) => { const w = r.K ? r.K.werte : new Map(), F = w.get("FAELLE") || null, d = w.get("DRAN") || null; gezeigt = gezeigt || !!(F && d); schicken({ art: "fertig", FAELLE: F, DRAN: d, jetzt: r.K ? r.K.jetzt : null, nichtGelesen: r.nichtGelesen || [] }); },
  });
  senden({ art: "tabellen", t: [...new Set(teile.flatMap((t) => t.tabellen))] });
  return {
    async nachricht(d) {
      if (d.art === "karte") return karteSetzen(d.karte);
      if (d.art === "geliehen") return leihe(d.geliehen);
      if (d.art === "los") { gezeigt = gezeigt || !!d.schon; if (vorrat && d.vorrat) oeffnungsFenster(supabase, { vorrat: d.vorrat, schreibtNie: true }); await rechteDa; return D.start(); }
      if (d.art === "geaendert") {
        for (const n of d.tabellen) if (n.startsWith("app_state#")) for (const f of [...hoerer]) { try { f({ key: n.slice(10) }); } catch (e) { console.error(e); } }
        if (d.tabellen.includes("role_permissions")) rechteDa = rechte(); await rechteDa; return D.geaendert(d.tabellen);
      }
      return undefined;
    },
  };
}
