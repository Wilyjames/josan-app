// ============================================================
//  Z1 / F5b · Fähigkeit 9 « Handeln » (13.12.2026) — LA PREMIÈRE ACTION DE BANDE RELIÉE : « Unterschrift anfordern ».
//  Règle de bande : ln_unterschrift_fehlt (« Unterschrift oder Seite fehlt »), écran LN.
//  Ligne du catalogue de l'action, telle qu'elle est : ebf8ef5cfe « Unterschrift anfordern (Anfrage senden / Text
//  kopieren) » (aktion, eig=false), rattachée par zwilling_anker art='band' (migration 20261213740400).
//
//  ÉCRITURE : LA fonction du bouton « An die Empfänger senden » du LnPostfach — unterschriftAnfordern
//  (src/modules/ln/unterschriftAnfordern.js), avec LES MÊMES entrées que ce clic : le dossier, son document, les données
//  du plan, le texte préparé (anfrageVon). Ces entrées viennent de l'écran, par le relais ./bandKontext.js : LnPostfach
//  ouvert, droit « Korrektur anfordern », document présent — sinon rien ne part, l'action reste un clic.
//  Les destinataires : la règle du module (dokumentEmpfaenger sur einsaetzeDesDokuments, le défaut de unterschriftAnfordern).
//  Elle n'écrit QUE des Glocken (ids déterministes ln-unterschrift:<wurzel>:v<version>:<an>) : aucune donnée du module,
//  aucun plan, aucune personne déplacée.
//
//  GARDE : si une de ces Glocken existe déjà (envoyée à la main ou avant), rien ne part — sinon « Rückgängig » retirerait
//  aussi celle d'un humain. Envoi interrompu : ce qui est parti est retiré, puis l'échec remonte (rien ne reste à moitié).
//  INVERSE SÛR : notificationsRepository.zurueckziehenAlle sur les seuls ids posés par cette action. Limite dite : un push
//  déjà affiché sur un téléphone ne se rappelle pas ; la Glocke disparaît de l'app.
//  Imports du module chargés à l'appel seulement (bandHandeln.js reste pur à l'import).
// ============================================================
import { bandKontextHolen } from "./bandKontext.js"; import { messungJetzt } from "../../zwillingZustand/zustand.js";

export const LN_UNTERSCHRIFT_REGEL = "ln_unterschrift_fehlt";
export const LN_UNTERSCHRIFT_KATALOG = "ebf8ef5cfe";
export const LN_UNTERSCHRIFT_GLOCKE_TYP = "ln_unterschrift_angefordert";

async function ladeModule() {
  const [u, t, s, n] = await Promise.all([
    import("../../ln/unterschriftAnfordern.js"),
    import("../../../lib/dokument/teilen.js"),
    import("../../../lib/sakra-mappe.js"),
    import("../../notifications/repository.js"),
  ]);
  return { unterschriftAnfordern: u.unterschriftAnfordern, unterschriftGlocken: u.unterschriftGlocken,
    dokumentEmpfaenger: t.dokumentEmpfaenger, einsaetzeDesDokuments: s.einsaetzeDesDokuments, repo: n.notificationsRepository };
}

export const LN_UNTERSCHRIFT = Object.freeze({
  views: Object.freeze(["ln"]),
  katalog_id: LN_UNTERSCHRIFT_KATALOG,
  quelle: "src/modules/ln/unterschriftAnfordern.js",
  text: "Fehlende Unterschrift bei den Empfängern angefordert",
  /** Dit à l'écran, à côté de « Rückgängig » (accord Z1) : la limite de l'inverse. */
  grenze: "Rückgängig entfernt die Glocke in der App; eine Push-Nachricht, die schon angezeigt wurde, lässt sich nicht zurückholen.",
  /** Les entrées du clic, par l'écran ouvert ; null : l'action reste un clic. */
  bereit: (fakt, view) => bandKontextHolen(view, LN_UNTERSCHRIFT_REGEL, fakt),
  async schreiben(fakt, ctx = {}) {
    const e = bandKontextHolen(ctx.view, LN_UNTERSCHRIFT_REGEL, fakt);
    if (!e || !e.dossier || !e.dokument || !String(e.text || "").trim()) throw new Error("ohne_kontext");
    const m = ctx.module || await ladeModule();
    const empfaenger = m.dokumentEmpfaenger(m.einsaetzeDesDokuments(e.data, e.dokument) || [], e.data && e.data.stammdaten) || [];
    const ids = m.unterschriftGlocken({ empfaenger, dossier: e.dossier, text: e.text, dokument: e.dokument }).map((g) => String(g.id));
    if (!ids.length) throw new Error("kein_empfaenger");
    const da = await m.repo.meldungenVomTyp([LN_UNTERSCHRIFT_GLOCKE_TYP]);
    if (!Array.isArray(da)) throw new Error("nicht_geprueft");
    if (da.some((x) => x && ids.includes(String(x.id)))) throw new Error("schon_gesendet");
    const gesendet = [];
    let r;
    try {
      r = await m.unterschriftAnfordern({ dossier: e.dossier, dokument: e.dokument, data: e.data, text: e.text },
        { sende: async (g) => { const x = await m.repo.sende(g); gesendet.push(String(g.id)); return x; }, empfaengerVon: () => empfaenger });
    } catch (err) {
      if (gesendet.length) { try { await m.repo.zurueckziehenAlle(gesendet); } catch { /* l'échec remonte quand même */ } }
      throw err;
    }
    if (!r || r.refus) throw new Error("refus");
    ctx.ids = gesendet;
    ctx.repo = m.repo;
    return r;
  },
  async umkehren(fakt, ctx = {}) {
    if (!Array.isArray(ctx.ids) || !ctx.ids.length) throw new Error("nichts_gesendet");
    const repo = ctx.repo || (await ladeModule()).repo;
    await repo.zurueckziehenAlle(ctx.ids);
  },
});

// ============================================================
//  Z1 / F5b · Fähigkeit 9 (13.12.2026, accord Z1 ②) — LA SECONDE ACTION RELIÉE : « LN anfordern », PREMIÈRE DEMANDE SEULE.
//  Règle de bande : ln_fehlt (« LN fehlt »), écran LN. Ligne du catalogue de l'action, telle qu'elle est : ba5bb34441
//  « LN anfordern / Erneut erinnern » (aktion, eig=false), rattachée art='band' (migration 20261213740500).
//
//  ÉCRITURE : LA fonction du bouton « 📨 LN anfordern » de la box (BoxKarte.jsx:127) — mgmt.lnAnfordern(box), avec LA box
//  que l'écran Zeitraum montre (relais ./bandKontext.js, inscrit par useLnManagement, src/modules/ln/hooks.js — LnManagementView, figé à l'octet par d'autres bancs, n'est pas touché) : destinataires par la règle du
//  module (verantwortlicheDerBox), garde anti double-envoi du module (einmalJeSchluessel), porte lnAnfrageRepository.anfordern.
//  La box du fait : même Baustelle, le jour du fait dans la box, une seule box — sinon rien, l'action reste un clic.
//
//  GARDES : (1) PREMIÈRE DEMANDE SEULEMENT — une demande déjà ouverte sur la box → rien ne part (la relance, « Mahnung »,
//  ne s'annule pas : son compteur ne redescend pas). (2) Si la porte rend malgré tout une relance (course), l'action est
//  faite mais « Rückgängig » le dit impossible (aucun faux retour).
//  INVERSE SÛR : lnAnfrageRepository.erledigen({ key, grund }) — @rueckweg déclaré de la porte : la demande passe
//  « erledigt » (rien n'est effacé, la ligne ln_angefordert reste au Verlauf) et ses Glocken tombent.
// ============================================================
export const LN_FEHLT_REGEL = "ln_fehlt";
export const LN_FEHLT_KATALOG = "ba5bb34441";
export const LN_FEHLT_GRUND = "Vom Zwilling angefordert — mit Rückgängig zurückgenommen";

/** Ce navigateur a mesuré les Schichten une par une, et celle-ci n'est plus sans LN. Pas mesuré, ou seulement un total : false (comme avant). */
export function hierSchonDa(fakt, messung = messungJetzt()) {
  if (!fakt || !fakt.sid || !messung || !(messung.gemessen || []).includes(LN_FEHLT_REGEL)) return false;
  const hier = (messung.fakten || []).filter((f) => f && f.regel === LN_FEHLT_REGEL);
  return !hier.some((f) => /:gesamt$/.test(String(f.id)) || (f.daten && f.daten.sid === fakt.sid));
}
export const LN_FEHLT = Object.freeze({
  views: Object.freeze(["ln"]),
  katalog_id: LN_FEHLT_KATALOG,
  quelle: "src/modules/ln/anfrageRepository.js",
  text: "Leistungsnachweis bei den Zuständigen angefordert",
  grenze: "Rückgängig schließt die Anforderung und entfernt die Glocke in der App; eine Push-Nachricht, die schon angezeigt wurde, lässt sich nicht zurückholen.",
  // 24.12 : la file garde un moment le « LN fehlt » d'un autre compte ; ce navigateur a lu les LN lui-même et ne le voit plus → rien ne part
  bereit: (fakt, view) => (hierSchonDa(fakt) ? null : bandKontextHolen(view, LN_FEHLT_REGEL, fakt)),
  async schreiben(fakt, ctx = {}) {
    const e = bandKontextHolen(ctx.view, LN_FEHLT_REGEL, fakt);
    if (!e || !e.box || !e.box.key || typeof e.anfordern !== "function") throw new Error("ohne_kontext");
    if (typeof e.offen === "function" && e.offen()) throw new Error("schon_offen");   // la relance n'est jamais rejouée seule
    const r = await e.anfordern();
    if (!r || !r.id) throw new Error("refus");
    ctx.key = e.box.key;
    ctx.erste = !(r.mahnungen > 0);
    return r;
  },
  async umkehren(fakt, ctx = {}) {
    if (!ctx.key) throw new Error("nichts_gesendet");
    if (!ctx.erste) throw new Error("mahnung_nicht_umkehrbar");
    const repo = ctx.lnAnfrage || (await import("../../ln/anfrageRepository.js")).lnAnfrageRepository;
    const r = await repo.erledigen({ key: ctx.key, grund: LN_FEHLT_GRUND });
    if (!r || !r.geaendert) throw new Error("nicht_offen");
  },
});
