// ============================================================
//  V2 · L6 GEDÄCHTNIS · lesen/register.js (T-D, vague 2) — LECTEUR PUR du registre RÉEL des décisions et de la trace
//  Autopilot. Il ne lit pas la base : l'appelant (scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs, lecture seule) lui passe
//  les valeurs déjà lues. Il en sort des ENREGISTREMENTS ASSAINIS : identifiant, profil, domaine, statuts datés, montants —
//  JAMAIS un nom, un chantier, un texte libre (problem, massnahme, verantwortlich, von, notiz restent dehors).
//  Sources (lues intégralement, jamais importées : statistik/entscheidungen.js tire la paie par chaîne transitive) :
//   · app_state["state:statistik_entscheidungen"] = { entscheidungen: [{ id, baustelle, problem, massnahme, verantwortlich,
//     bereich, kostenAktuell, potenzialKosten, potenzialErloes, frist, vertrauen, status, erreicht, erreichtKosten,
//     erreichtErloes, wirkung: { urteil, quote }, verlauf: [{ status, ts, von, notiz, clientRequestId }], ts }] }
//     (statistik/entscheidungen.js:28, :94-104, :163, :328-334) ;
//   · public.autopilot_planung_spur { id, am, art, grund, profil, anzahl, objekt } (migrations 20261214130000:35-45, :212-213 ;
//     20261214130100:41-43).
//  PROFIL (jamais une personne) : `verantwortlich` est un texte libre (souvent un nom) — on ne l'utilise que s'il EST un
//  profil (« dispo:<rolle> » ou un des rôles connus) ; sinon la règle de routage du module (entscheidungen.js:31 BEREICH_DROLE,
//  :111 défaut « einsatzleiter »). Domaine « lohn » : la paie n'est PAS lue — l'enregistrement est compté « nicht gelesen ».
//  PUR : aucun import.
// ============================================================
export const REGISTER_SCHLUESSEL = "state:statistik_entscheidungen";
export const SPUR_TABELLE = "autopilot_planung_spur";
// statistik/entscheidungen.js:31 — recopié, vérifié par le test sur le texte source
export const BEREICH_PROFIL = Object.freeze({ kraftstoff: "kraftstoff", fuhrpark: "fuhrpark", unterkunft: "verwaltung", lohn: "chefin" });
export const STANDARD_PROFIL = "einsatzleiter";
// les rôles « dispo » que entscheidungen.js connaît (:26, :31-34, :112, :260) : seul un de ces mots, ou « dispo:<mot> », vaut profil
export const PROFILE = Object.freeze(["einsatzleiter", "chefin", "kraftstoff", "fuhrpark", "verwaltung", "statistiker"]);
// statistik/wirtschaft.js:357 — statuts du registre ; les trois clos : :358 ENTSCHEIDUNG_GESCHLOSSEN
export const GESCHLOSSEN = Object.freeze(["Abgelehnt", "Wirkung bestätigt", "Ohne Wirkung"]);
const LOHN = "lohn";

const txt = (v) => (v == null ? "" : String(v)).trim();
const zahl = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const minute = (v) => { const ms = Date.parse(txt(v)); return Number.isFinite(ms) ? Math.floor(ms / 60000) : null; };
const sicheresId = (v) => (/^[A-Za-z0-9_:.-]{1,120}$/.test(txt(v)) ? txt(v) : null);

/** Le profil d'une décision : jamais le texte d'une personne. */
export function profilVon(e = {}) {
  const v = txt(e.verantwortlich).toLowerCase();
  const m = /^dispo:([a-z_]{2,40})$/.exec(v);
  if (m && PROFILE.includes(m[1])) return { profil: m[1], herkunft: "verantwortlich" };
  if (PROFILE.includes(v)) return { profil: v, herkunft: "verantwortlich" };
  const b = txt(e.bereich).toLowerCase() || "sonstiges";
  return { profil: BEREICH_PROFIL[b] || STANDARD_PROFIL, herkunft: BEREICH_PROFIL[b] ? "bereich" : "standard" };
}

/**
 * La valeur brute du registre → { gelesen, entscheidungen: [assainies], lohnNichtGelesen, unlesbar, text }.
 * gelesen false si la valeur n'a pas la forme attendue (rien n'est deviné, aucun faux 0).
 */
export function registerLesen(roh) {
  const wert = typeof roh === "string" ? (() => { try { return JSON.parse(roh); } catch { return undefined; } })() : roh;
  if (!wert || typeof wert !== "object" || !Array.isArray(wert.entscheidungen)) return { gelesen: false, entscheidungen: [], lohnNichtGelesen: 0, unlesbar: 0, text: "Entscheidungsregister nicht gelesen" };
  const out = []; let lohn = 0, unlesbar = 0;
  for (const e of wert.entscheidungen) {
    if (!e || typeof e !== "object" || !sicheresId(e.id)) { unlesbar += 1; continue; }
    const bereich = txt(e.bereich).toLowerCase() || "sonstiges";
    if (bereich === LOHN) { lohn += 1; continue; }   // la paie n'est pas lue : ni statut, ni montant, ni profil
    const { profil, herkunft } = profilVon(e);
    const verlauf = (Array.isArray(e.verlauf) ? e.verlauf : []).filter((v) => v && txt(v.status))
      .map((v) => ({ status: txt(v.status), zeit: minute(v.ts), mitGrund: !!txt(v.notiz) }))
      .sort((a, b) => (a.zeit ?? 0) - (b.zeit ?? 0));
    out.push({
      id: sicheresId(e.id), profil, profilHerkunft: herkunft, bereich, status: txt(e.status) || null,
      seit: minute(e.ts), vertrauen: ["hoch", "mittel", "niedrig"].includes(txt(e.vertrauen)) ? txt(e.vertrauen) : null,
      geld: {   // montants en euro, lus tels quels ; leur affichage suit geldSicht (hors de ce moteur)
        geplant: (zahl(e.potenzialKosten) ?? 0) + (zahl(e.potenzialErloes) ?? 0) || null,
        erreicht: zahl(e.erreicht), erreichtKosten: zahl(e.erreichtKosten), erreichtErloes: zahl(e.erreichtErloes),
      },
      wirkung: e.wirkung && typeof e.wirkung === "object" ? { urteil: txt(e.wirkung.urteil) || null, quote: zahl(e.wirkung.quote) } : null,
      verlauf,
    });
  }
  const teile = [`${out.length} Entscheidungen gelesen`];
  if (lohn) teile.push(`${lohn} aus dem Lohnbereich nicht gelesen`);
  if (unlesbar) teile.push(`${unlesbar} unlesbar`);
  return { gelesen: true, entscheidungen: out, lohnNichtGelesen: lohn, unlesbar, text: teile.join(" · ") };
}

/**
 * Lignes autopilot_planung_spur → { gelesen, eintraege: [{ id, am, art, profil, anzahl, objekt }], text }.
 * `grund` (texte fixe du serveur) n'est pas repris ; `objekt` seulement s'il a la forme d'un identifiant.
 * `anzahl` d'une ligne « planungsfall_erinnert » compte des CLOCHES écrites (destinataires × cas), pas des cas (130000:203-213).
 */
export function spurLesen(zeilen) {
  if (!Array.isArray(zeilen)) return { gelesen: false, eintraege: [], text: "Autopilot-Spur nicht gelesen" };
  const eintraege = zeilen.filter((z) => z && /^[a-z0-9_]{1,60}$/.test(txt(z.art))).map((z) => {
    const p = /^dispo:([a-z_]{2,40})$/.exec(txt(z.profil));
    return { id: zahl(z.id), am: minute(z.am), art: txt(z.art), profil: p ? p[1] : STANDARD_PROFIL, anzahl: zahl(z.anzahl) ?? 1, objekt: sicheresId(z.objekt) };
  }).sort((a, b) => (a.am ?? 0) - (b.am ?? 0));
  return { gelesen: true, eintraege, text: `${eintraege.length} automatische Einträge gelesen` };
}

/**
 * Le registre côté serveur : public.statistik_entscheidungen + statistik_entscheidung_verlauf
 * (migration 20260912220000:449-495 ; reprise de state:statistik_entscheidungen à :1847-1880).
 * Le lecteur (scripts/v2-gedaechtnis) ne sélectionne JAMAIS baustelle_name, problem, massnahme, *_von_name, notiz :
 * `verantwortlich_profil` est calculé en SQL (le texte seulement s'il a la forme d'un profil), la paie n'est que comptée.
 * zeilen : [{ id, bereich, status, verantwortlich_profil, potenzial_kosten, potenzial_erloes, erreicht, wirkung, vertrauen, created_at }]
 * verlauf : [{ entscheidung_id, status, ts, mit_grund }] ; lohnAnzahl : le nombre de décisions « lohn » (non lues).
 */
export function registerAusTabelle(zeilen, verlauf = [], lohnAnzahl = 0) {
  if (!Array.isArray(zeilen)) return registerLesen(null);
  const jeId = new Map();
  for (const v of Array.isArray(verlauf) ? verlauf : []) if (v && v.entscheidung_id) (jeId.get(v.entscheidung_id) || jeId.set(v.entscheidung_id, []).get(v.entscheidung_id)).push({ status: v.status, ts: v.ts, notiz: v.mit_grund ? "ja" : null });
  const r = registerLesen({ entscheidungen: zeilen.filter((z) => z && txt(z.bereich).toLowerCase() !== LOHN).map((z) => ({
    id: z.id, bereich: z.bereich, status: z.status, verantwortlich: z.verantwortlich_profil || "", potenzialKosten: z.potenzial_kosten, potenzialErloes: z.potenzial_erloes,
    erreicht: z.erreicht, wirkung: typeof z.wirkung === "string" ? (() => { try { return JSON.parse(z.wirkung); } catch { return null; } })() : z.wirkung, vertrauen: z.vertrauen, ts: z.created_at, verlauf: jeId.get(z.id) || [],
  })) });
  const lohn = (Number.isInteger(lohnAnzahl) ? lohnAnzahl : 0) + zeilen.filter((z) => z && txt(z.bereich).toLowerCase() === LOHN).length;
  const teile = [`${r.entscheidungen.length} Entscheidungen gelesen`];
  if (lohn) teile.push(`${lohn} aus dem Lohnbereich nicht gelesen`);
  if (r.unlesbar) teile.push(`${r.unlesbar} unlesbar`);
  return { ...r, lohnNichtGelesen: lohn, quelle: "tabelle", text: teile.join(" · ") };
}
