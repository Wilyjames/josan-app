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
import { bandKontextHolen } from "./bandKontext.js";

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
