// ============================================================
//  ZWILLING NEU — LE CALCUL DE LA LISTE, DANS LE WORKER DU PLANSPIEL (Z0, 23.12.2026). motor.worker.js charge ce fichier au lieu de motor.js quand l'hôte dit
//  `nur: 'liste'` : même client en lecture seule, même session prêtée, même moteur (dauerlauf.js), mais seulement les Teile de FAELLE et DRAN (faelle.js#teileLaden).
//  Rien ne part vers l'écran que ces deux valeurs (sans le nom d'un examen médical, privat.js), leur heure, ce qui manque, et de l'état de l'app ce que la première liste montre.
// ============================================================
import { supabase } from "../../../supabase.js"; import { gelesenNehmen } from "../../../lib/nurNeues1224.js";
import { _readFromFuerBank as karteSetzen, schalterAn } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";
import { frischEreignis, stillZeugnisNehmen } from "../../../lib/frische.js";
import { rechteLaden, rechteLeihen } from "../../../lib/rechte.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { medizinProfilSetzen } from "../../verwaltung/medizinUrteil.js";
import { dauerlaufNeu } from "../../planspielFassung/direkt/dauerlauf.js";
import { kontextNeu } from "../../planspielFassung/direkt/kontext.js";
import { VORRAT } from "../../planspielFassung/direkt/arbeiter/klient.js";
import { AUS_SCHALTER } from "../../planspielFassung/direkt/arbeiter/buendel.js";
import { leihen } from "../../planspielFassung/host/leihe.js";
import { istLeitung } from "../../planspiel1215/host/plan1222/profile/istLeitung.js";
import { teileLaden } from "./faelle.js";
import { kontenEinmal, oeffnungsFenster, vorherHolen, VORHER_LEITUNG, VORHER_WORKER } from "./oeffnungsFenster.js";
import { wocheFertig } from "../entscheidung/woche.js";
import { ohneMedizin, schlank } from "../entscheidung/privat.js";
import { HAEUSER, TAKT } from "./umfang.js";

/** Une copie peut partir ? Un Proxy ou une fonction ne traverse pas : alors ce que JSON en garde. */
const klar = (x) => { try { return structuredClone(x); } catch { return JSON.parse(JSON.stringify(x)); } };

/** Ce que tout calcul de l'app demande dans le Worker : clés, personne, prêt, droits, sonnettes. */
export function einrichten({ profil, karte, akteur, geliehen, gelesen = null, vorrat, senden }) {
  const leihe = (l) => leihen(l, { client: queryClient, speicher: localStorage }), schicken = (x) => { try { senden(x); } catch { senden(klar(x)); } };
  // le profil de la session, comme la racine de l'app (useRechteStand) : sans lui, ce que le serveur a retiré du dossier passerait pour « en ordre »
  // K7 : die kleinen Lesungen desselben Augenblicks gehen zusammen hinaus (buendel.js) ; aufgehoben wird hier nichts, das tut nur das Lesefenster unten
  VORRAT.an = () => !schalterAn(AUS_SCHALTER); karteSetzen(karte); setVerlaufAkteur(akteur); medizinProfilSetzen(profil); leihe(geliehen);
  if (gelesenNehmen(gelesen) && VORRAT.dieser) VORRAT.dieser.leihen(gelesen);   // Z1 24.12 : was die Seite kennt, wird nur noch auf Änderung gefragt
  // les mémoires de lecture de l'app entendent les sonnettes que l'écran transmet
  const hoerer = new Set(); if (globalThis.window && window.storage) window.storage.subscribe = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
  // le Worker a son propre client, qui n'écrit jamais dans le magasin : la lecture unique de l'ouverture (S5) s'ouvre ici aussi, 20 s, et oublie à chaque sonnette
  // `vorrat` : ce que la page vient de lire (josan:zwilling_eins_1223 seulement)
  oeffnungsFenster(supabase, { vorrat, schreibtNie: true }); kontenEinmal(supabase);
  const rechte = () => rechteLaden(supabase).catch((e) => console.warn("[zwilling-neu] Worker: Rechte nicht gelesen", e)); let rechteDa = rechteLeihen(geliehen && geliehen.rechte) ? Promise.resolve() : rechte();   // SRV2 : die Tabelle der Seite, wenn sie sie leiht (zwilling:rechte_geliehen_1223)
  return {
    schicken, da: () => rechteDa, rechteLeihen, /** `eben` : le premier passage garde ce que la page vient de prêter ; tous les autres oublient d'abord. */ kontext: (alt, eben = false) => { if (!eben) frischEreignis(null); return kontextNeu({ sb: supabase, profil, alt }); }, karte: karteSetzen, leihe,
    /** Schlüssel, die gleich einzeln gebraucht werden, in einer Anfrage. Fällt sie aus, liest jeder wie bisher. */
    async vorher(keys) { oeffnungsFenster(supabase, { schreibtNie: true }); try { await window.storage.getViele([...keys]); } catch { /* einzeln */ } },
    /** Des tables ont changé : les mémoires de lecture et les droits d'abord. */
    async gehoert(tabellen) {
      for (const n of tabellen) if (n.startsWith("app_state#")) for (const f of [...hoerer]) { try { f({ key: n.slice(10) }); } catch (e) { console.error(e); } }
      if (tabellen.includes("role_permissions")) rechteDa = rechte(); await rechteDa;
    },
  };
}

export async function motorStarten({ profil, karte, akteur, geliehen, gelesen = null, vorrat, senden }) {
  const E = einrichten({ profil, karte, akteur, geliehen, gelesen, vorrat, senden }), { schicken } = E;
  const { teile } = await teileLaden(); let gezeigt = false, neben = null;
  const D = dauerlaufNeu({
    teile, ...TAKT, kontext: (alt) => { if (!alt) vorherHolen(window.storage, istLeitung(profil) ? VORHER_LEITUNG : VORHER_WORKER); return Object.assign(E.kontext(alt, !alt && !!vorrat), { erst: HAEUSER }); },
    stueck: async (x) => { if (gezeigt || !x.werte || !x.werte.AS) return; const stand = x.werte.AS.appStand(), woche = await wocheFertig(stand, x.gelesen); if (!gezeigt) schicken({ art: "stueck", stand: woche ? schlank(stand) : stand, woche, gelesen: x.gelesen }); },
    fertig: (r) => { const w = r.K ? r.K.werte : new Map(), F = ohneMedizin(w.get("FAELLE") || null, profil), d = ohneMedizin(w.get("DRAN") || null, profil); gezeigt = gezeigt || !!(F && d); schicken({ art: "fertig", FAELLE: F, DRAN: d, jetzt: r.K ? r.K.jetzt : null, nichtGelesen: r.nichtGelesen || [] }); },
  });
  senden({ art: "tabellen", t: [...new Set(teile.flatMap((t) => t.tabellen))] });
  return {
    async nachricht(d) {
      if (d.art === "karte") return E.karte(d.karte); if (d.art === "still") return stillZeugnisNehmen(d.zeugnis);   // Z1 25.12 : ce que le canal de la page atteste inchangé n'est pas relu
      if (d.art === "geliehen") return E.leihe(d.geliehen);
      if (d.art === "los") { gezeigt = gezeigt || !!d.schon; if (d.rechte) E.rechteLeihen(d.rechte); if (vorrat && d.vorrat) oeffnungsFenster(supabase, { vorrat: d.vorrat, schreibtNie: true }); await E.da(); return D.start(); }
      if (d.art === "geaendert") { await E.gehoert(d.tabellen); return D.geaendert(d.tabellen); }
      // les calculs que l'écran Entscheidungen demande après la liste : même Worker, même mémoire, mêmes droits
      if (d.gruppe) return (await (neben ||= import("../entscheidung/rechner.js").then((m) => m.gruppenNeu({ E, senden })))).nachricht(d);
      return undefined;
    },
  };
}
