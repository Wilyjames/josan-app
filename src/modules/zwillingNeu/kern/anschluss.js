// ZWILLING NEU — les pièces réelles de faelle.js : le client de l'app, le moteur du direct sans changement, les sonnettes de l'app, la garde par compte.
import { supabase } from "../../../supabase.js"; import { gelesenLeihen } from "../../../lib/nurNeues1224.js";
import { horchen } from "../../planspielFassung/host/horchen.js";
import { readFromKarte } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";
import { rechteLeihgabe } from "../../../lib/rechte.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { leiheNeu } from "../../planspielFassung/host/leihe.js";
import { arbeiterNeu } from "./arbeiter.js";
import { teileLaden } from "./faelle.js";
import { geloestHoeren } from "./geloest.js";
import { konto, werVon } from "./konto.js";
import { HAEUSER, TAKT } from "./umfang.js";
import { zwillingEchtzeit } from "../../zwillingZustand/echtzeit.js";
import { nachDerStadt } from "../../planspielFassung/vorbereiten/vorrang.js";
import { leihgabe, vorherHolen } from "./oeffnungsFenster.js";

/** La garde de Z5 : une lecture et un rangement, par compte et par droits. Fonction absente ou refusée : rien de gardé, et l'écran attend le calcul. */
export const LESEN = "zwilling_neu_berechnet_lesen", ABLEGEN = "zwilling_neu_berechnet_ablegen", ABSTAND_MS = 5 * 60000;
let zuletzt = { wer: null, am: -Infinity };
const ablage = (wer) => ({
  async holen() { const { data, error } = await supabase.rpc(LESEN, {}); return error || !data || !data.inhalt ? null : { ...data.inhalt, gelesen: Date.parse(data.gelesen) }; },
  async ablegen({ FAELLE, DRAN, gelesen }) { if (zuletzt.wer === wer && gelesen - zuletzt.am < ABSTAND_MS) return; zuletzt = { wer, am: gelesen }; await supabase.rpc(ABLEGEN, { p_gelesen: new Date(gelesen).toISOString(), p_inhalt: { FAELLE, DRAN } }); },
});
export { HAEUSER };
/** Le même calcul sur le fil de l'écran : le repli, si le navigateur ne veut pas du Worker. Le moteur ne se charge qu'alors. */
async function hierLauf(profil) {
  const [{ dauerlaufNeu }, { kontextNeu }] = await Promise.all([import("../../planspielFassung/direkt/dauerlauf.js"), import("../../planspielFassung/direkt/kontext.js")]);
  return (o) => dauerlaufNeu({ ...o, ...TAKT, kontext: (alt) => { if (!alt) vorherHolen(window.storage); return Object.assign(kontextNeu({ sb: supabase, profil, alt }), { erst: HAEUSER }); } });
}
export function berechnetPorten(profil) {
  const k = konto(), wer = werVon(profil);
  let A = null, hier = null;
  // d'abord le Worker : il dit quelles tables le concernent, l'écran ne charge pas le moteur. Il ne démarre pas : le moteur ici
  let zu = false;
  const laden = async () => {
    await nachDerStadt(); if (zu) return { teile: [] };   // Z1 24.12 : die offene Stadt deckt diese Liste ganz ; ihre Seite und ihre Lesung gehen vor
    const w = arbeiterNeu({ profil, karte: readFromKarte, akteur: verlaufAkteur, leihe: leiheNeu({ client: queryClient, speicher: () => window.localStorage }), vorrat: leihgabe, rechte: () => (schalterAn("zwilling:rechte_geliehen_1223") ? rechteLeihgabe() : null), gelesen: gelesenLeihen, huelle: window.Capacitor && window.Capacitor.getPlatform ? window.Capacitor.getPlatform() : null,
      sitzung: async () => { const { data } = await supabase.auth.getSession(); return data ? data.session : null; },
      aufSitzung: (f) => { const { data } = supabase.auth.onAuthStateChange((_e, s) => f(s)); return () => data.subscription.unsubscribe(); } });
    A = w; const tabellen = await w.bereit; if (tabellen) return { teile: [{ tabellen }] };
    if (A !== w) return { teile: [] };   // rangé entre-temps
    A = null; const [t, l] = await Promise.all([teileLaden(), hierLauf(profil)]); hier = l; return t;
  };
  return {
    wer, gilt: () => konto() === k, ablage: ablage(wer),
    laden, lauf: (o) => (A ? A.lauf(o) : hier(o)), weg: () => { zu = true; if (A) A.weg(); A = null; }, nebenan: () => (A ? A.nebenan : null),
    // sans « uhr » : elle ferait tout relire chaque minute ; horchen.js redemande de lui-même ce qui ne sonne pas, toutes les 5 minutes
    // A6 26.12 : und ein Knopf hat hier etwas gelöst, die Quelle hat es bestätigt (oder die Person nahm es zurück) : der Fall davon ist alt, er wird gleich neu gerechnet. Ohne das blieb er stehen, bis ein Signal der Base kam
    horcher: (o) => {
      const H = horchen({ ...o, tabellen: o.tabellen.filter((t) => t !== "uhr"), speicher: window.storage, zwilling: (f) => zwillingEchtzeit(f, { an: () => true }) }), ab = geloestHoeren(() => o.wecken(new Set(["*"])));
      return { ...H, stop() { ab(); H.stop(); } };
    },
  };
}
