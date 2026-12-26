// ============================================================
//  A61 (C, 19.12.2026) — LA ZUFUHR DE LA V2, HORS V2. Ce que anschluss/QuellenBand.jsx chargeait lui-même par import() à la
//  demande (règles des métiers, réponse V1 « Machbarkeit », storage, catalogue du Regler, urteil médical) est chargé ICI,
//  hors de src/modules/v2 : ces modules atteignent la paie par leur graphe (wochePruefen → machbarkeit → verwaltung/logic →
//  lohn/*, fahrgemeinschaft/logic → woche.js), et un écran V2 qui les importe, même en différé, l'atteint aussi (keine-paie).
//  Déposé dans kern/appTor.js par src/supabase.js (« v2Zufuhr », ligne A61 complétée) ; QuellenBand le lit par la porte.
//  Même chargement, mêmes dépôts, mêmes noms qu'avant (werkzeugTor.js, zusatz.js) : l'app rend ce qu'elle rendait.
//  Vers la V2, ce fichier dépose les RÉSULTATS de l'app (le catalogue lu, l'urteil médical) et les outils des métiers par les
//  portes existantes ; la V2 n'importe jamais ce fichier.
// ============================================================
import { v2WerkzeugeSetzen } from "../modules/v2/anschluss/werkzeugTor.js";
import { medizinRichterSetzen } from "../modules/v2/anschluss/juges/dokumente.js";
import { v2ZusatzMelden } from "../modules/v2/anschluss/zusatz.js";

/** Le corps d'hier de `zusatzAnstossen`, après le test de la clé (fait par QuellenBand). → Promise. */
export function v2ZusatzLaden({ an, sofort = false } = {}) {
  // LOT 4f : les règles des métiers (véhicule, places, stock, plan matériel, recherche de logement) et la réponse V1
  // (Machbarkeit) — chargées ici, à la demande, déposées dans werkzeugTor.js ; un échec laisse l'outil absent (« nicht gelesen »).
  const werkzeuge = Promise.all([import("../modules/fuhrpark/logic.js"), import("../modules/fahrgemeinschaft/logic.js"), import("../modules/material/logic.js"),
    import("../modules/unterkunft/entscheidung.js"), import("../modules/einsatzsteuerung/wochePruefen.js")])
    .then(([fp, fg, mat, uk, wp]) => v2WerkzeugeSetzen({ fahrzeugNutzungssperre: fp.fahrzeugNutzungssperre, fuehrerscheinStatus: fp.fuehrerscheinStatus,
      sitzplaetze: fg.sitzplaetze, artikelStand: mat.artikelStand, materialVerlauf: mat.materialVerlauf, suchLinks: uk.suchLinks, suchFiche: uk.suchFiche,
      wochePruefen: wp.wochePruefen }))
    .catch(() => null);
  return Promise.all([import("./storage.js"), import("../modules/zwillingRegler/stand.js"), import("../modules/verwaltung/medizinUrteil.js"), werkzeuge])
    .then(([st, ks, mz]) => (medizinRichterSetzen((...a) => (mz.medizinVerdeckt() && mz.medizinServerUrteil() ? mz.maPlanbarVerdeckt(...a) : null)), v2ZusatzMelden(st.sGet, { an, sofort, katalog: () => { const k = ks.verteilungStand(); return k ? [...k.zeilen].map(([id, profile]) => ({ id, profile })) : null; },
      dossierSichtbar: () => !mz.medizinVerdeckt() || mz.medizinServerUrteil() })))   // LOT 4c : pièces médicales masquées → dossier non passé, sauf si le oui / non du serveur est là (medizinVorfragen : seul le moteur du Planspiel le demande)
    .catch(() => null);
}

// ============================================================
//  fix:v2_wochenplan_selbst_1221 (21.12.2026, ordre du Chef : la règle keine-paie n'existe plus) — LE WOCHENPLAN LU POUR LA V2,
//  SANS OUVRIR LA WOCHENPLANUNG. Même chemin que le démarrage de l'app (legacy/App.jsx) : l'index du plan
//  (planungRepository.listWeeks), la fenêtre autour d'aujourd'hui (ladeplan.wochenFenster : la semaine passée, la courante,
//  la suivante), les semaines par planung.wochenLesen en LECTURE PURE (`basis: false` : la base d'écriture de l'app n'est
//  jamais touchée), la semaine du jour (woche.weekIndexForDate) ; Stammdaten, Verfügbarkeit, Anträge, Qualifikationen par la
//  porte storage de l'app (sGet). Rien n'est écrit, rien n'est notifié. Les droits sont ceux du serveur pour la session.
//  → { weeks, week, sd, verf, antraege, qualis } ; échec (réseau, droits, index illisible) → null (« nicht gelesen », jamais 0).
//  Appelé seulement par anschluss/wocheSelbst1221.js (clé AN), par la porte appTor « v2Zufuhr ».
// ============================================================
export const WOCHE_VOR_TAGE = 7;
export const WOCHE_NACH_TAGE = 14;
export function v2WocheLaden() {
  return Promise.all([import("../data/repositories/planung.js"), import("./ladeplan.js"), import("./woche.js"), import("./dates.js"), import("./storage.js")])
    .then(async ([pl, lp, wo, da, st]) => {
      const idx = await pl.planungRepository.listWeeks();
      if (!Array.isArray(idx)) return null;   // index illisible ou refusé : rien
      const heute = da.today0();
      const tags = [];
      const vu = new Set();
      for (const t of idx) {   // même règle que wochenFenster (un tag = une semaine), sans toucher à l'état « ladeOffen » de l'app
        if (!t || vu.has(t)) continue;
        vu.add(t);
        const e = lp.tagEnde(t);
        if (e && e.getTime() >= heute.getTime() - WOCHE_VOR_TAGE * 86400000 && e.getTime() <= heute.getTime() + WOCHE_NACH_TAGE * 86400000) tags.push(t);
      }
      const gelesen = tags.length ? await pl.wochenLesen(tags, { basis: false, werfen: true }) : [];
      const weeks = gelesen.filter(Boolean).sort((a, b) => String(a.monday).localeCompare(String(b.monday)));
      const i = wo.weekIndexForDate({ weeks }, heute), da1226 = import("./verfuegbarkeit/laden1226.js").then((m) => m.werDaLaden(weeks.map((w) => w.monday))).catch(() => false);   // « Wer ist da? », lu à chaque calcul (clé plan:verfuegbarkeit_woche_1226)
      const lies = (k) => st.sGet(k, null).catch(() => null);
      const [sd, verf, antraege, qualis] = await Promise.all([lies("app:stammdaten"), lies("state:verf"), lies("state:antraege"), lies("state:qualis"), da1226]);
      return { weeks, week: i >= 0 ? weeks[i] : null, sd: sd && typeof sd === "object" ? sd : null, verf: verf && typeof verf === "object" ? verf : null,
        antraege: Array.isArray(antraege) ? antraege : null, qualis: Array.isArray(qualis) ? qualis : null };
    })
    .catch(() => null);
}

/** fix:v2_wochenplan_selbst_1221 (étape 2) — LE VERTRETUNGSPLAN, même chemin que l'écran « Vertretungsplan » de l'app :
 *  seulement si l'app l'a allumé (tagesberichtVertretungAn), `vertretungRepository.planLesen` (rpc tagesbericht_vertretungsplan,
 *  lecture seule, leitung seule) sur la période de l'écran (lundi de la semaine du jour + 11 jours, comme planZeitraum),
 *  projeté par `planProjizieren`. Refus (droits), échec, clé de l'app éteinte → null (« nicht gelesen »). Rien n'est écrit. */
export function v2VertretungLaden() {
  return Promise.all([import("../modules/tagesbericht/schalter.js"), import("../modules/tagesbericht/repository.js"), import("../modules/tagesbericht/vertretungQuelle.js"), import("./dates.js")])
    .then(async ([sch, rep, vq, da]) => {
      if (sch.tagesberichtVertretungAn() !== true) return null;
      const heute = da.berlinTag(new Date());
      if (!heute) return null;
      const wt = (new Date(heute + "T12:00:00Z").getUTCDay() + 6) % 7;
      const von = da.berlinTagPlus(heute, -wt);
      const roh = await rep.vertretungRepository.planLesen({ von, bis: da.berlinTagPlus(von, 11) });
      if (!roh || typeof roh !== "object" || roh.fehler) return null;
      return vq.planProjizieren(roh, { heute }) || null;
    })
    .catch(() => null);
}

/** fix:v2_wochenplan_selbst_1221 (étape 3) — LA PORTE DE CONFIRMATION, pour que « Bestätigung » soit mesurée sans ouvrir la page
 *  de confirmation. Le résultat « porte chargée » (appTor `bestaetigungsTorGeladen`, lu par v2/ansicht/quote/quoteEcht.js) n'était
 *  posé que par `bestaetigungRepository.list` (page de confirmation) ; l'app charge pourtant la porte au démarrage
 *  (legacy/App.jsx setBestaetigungsTor). Porte déjà chargée (woche.bestaetigungsTorLesen) → true ; sinon, le chemin de l'app :
 *  `bestaetigungRepository.list(tag)` (lecture de conf/conf2, pose la porte et le résultat ; rien n'est écrit). → true si la
 *  porte est chargée — la V2 (anschluss/wocheSelbst1221.js) pose alors le résultat dans sa porte ; échec → false (Bestätigung
 *  reste « nicht gelesen », jamais 100 %). Aucun import de la V2 ici (banc zeit : hôtes nommés). */
export function v2BestaetigungLaden(weekTag) {
  return import("./woche.js")
    .then(async (wo) => {
      const { antwortenUngelesen } = await import("./antwortenUngelesen.js");   // die Karte steht, aber leer, weil ihre Lesung fiel : nicht « 0 bestätigt »
      if (wo.bestaetigungsTorLesen() != null) return !antwortenUngelesen();
      if (!weekTag) return false;
      const { bestaetigungRepository } = await import("../modules/bestaetigung/repository.js");
      await bestaetigungRepository.list(weekTag);
      return wo.bestaetigungsTorLesen() != null && !antwortenUngelesen();
    })
    .catch(() => false);
}

/** Übung C2 (23.12.2026) — WER HAT ZUGESAGT, je Schicht : ce que la porte de confirmation de l'app répond déjà
 *  (woche.js `bestaetigungsStand`, rien n'est recalculé), rendu en RÉSULTAT PUR pour la V2 : sans lui, la Lage disait
 *  « Verfügbarkeit nicht erklärt » d'une personne qui venait de confirmer cette Schicht. Une Schicht sans promesse due
 *  n'y est pas. Porte pas chargée ou erreur → null (« nicht gelesen », jamais « niemand »). Aucune écriture.
 *  @returns Promise<null | { ["<weekTag>|<block>|<tag>"]: { von, bis, ja: [{ maId, name }] } }> */
export function v2BestaetigteLaden({ weeks = null } = {}) {
  if (!Array.isArray(weeks)) return Promise.resolve(null);
  return Promise.all([import("./woche.js"), import("./format.js")])
    .then(([wo, fo]) => {
      if (wo.bestaetigungsTorLesen() == null) return null;
      const out = {};
      for (const w of weeks) {
        if (!w || !w.tag || !Array.isArray(w.blocks)) continue;
        for (const e of wo.weekEinsaetze(w)) {
          const stand = e && e.name ? wo.bestaetigungsStand({ ...e, monday: w.monday, weekTag: w.tag }) : null;
          if (stand == null) continue;
          const [von, bis] = fo.splitUhrzeit(e.uhrzeit);
          const x = (out[`${w.tag}|${e.block}|${e.tag}`] ||= { von: von || "", bis: bis || "", ja: [] });
          if (stand === true) x.ja.push({ maId: e.maId || "", name: e.name });
        }
      }
      return out;
    })
    .catch(() => null);
}

/** C2-NICHT-GELESEN P6 (22.12.2026, compte 2) — fix:v2_zeit_liste_versand_1221 (clé lue par la V2, pas ici) : L'ÉTAT D'ENVOI DU PLAN
 *  (« Plan senden »), lu par le chemin de l'app et rendu en RÉSULTAT PUR (aucun import de la V2 ici, aucune écriture) :
 *  `state:wa` (heures d'envoi) + `state:wa_ohne` (cases qu'un envoi n'a pas touchées), jugés par einsatzsteuerung/planSenden.js :
 *  une case est « offen » si elle n'a pas d'envoi à son compte (waZelleGesendet) OU porte la marque de la grille
 *  (nichtGesendeteSchichten : « neu », « geaendert » après l'envoi, « ohneAkte » sans destinataire).
 *  Une des deux lectures n'a pas atteint le serveur (miroir, repli, refus) → null : « nicht gelesen », jamais un état deviné.
 *  @param o { weeks (les semaines du relais), sd (Stammdaten du relais) ; lesen, frisch : injectables (bancs) }
 *  @returns Promise<null | { [weekTag]: { gesendet: bool, offen: ["<block>_<tag>", …] } }> */
export function v2PlanVersandLaden({ weeks = null, sd = null, lesen = null, frisch = null, mitZeit = false } = {}) {
  if (!Array.isArray(weeks) || !weeks.length || !sd || typeof sd !== "object") return Promise.resolve(null);
  return Promise.all([import("../modules/einsatzsteuerung/planSenden.js"), import("./storage.js")])
    .then(async ([ps, st]) => {
      const holen = async (key) => { const v = await (lesen || st.sGet)(key, {}); return (frisch || st.frischGelesen)(key) && v && typeof v === "object" && !Array.isArray(v) ? v : null; };
      const roh = await holen("state:wa"), ohne = await holen("state:wa_ohne");
      if (!roh || !ohne) return null;
      const ws = ps.waSicht(roh, ohne);
      const out = {};
      for (const w of weeks) {
        if (!w || !w.tag) continue;
        const praefix = `${w.tag}_`;
        const offen = new Set();
        const alle = ps.planSendenEinsaetze(w), eins = ps.personenKanon(alle, sd).eins;
        alle.forEach((e, i) => { if (e && e.name && !ps.waZelleGesendet(ws, w, eins[i], sd, eins)) offen.add(`${e.block}_${e.tag}`); });
        for (const k of ps.nichtGesendeteSchichten({ week: w, waState: ws, stammdaten: sd }).keys()) offen.add(String(k).slice(praefix.length).split("_").slice(0, 2).join("_"));
        //  24.12. (ville, « nicht gelesen ») : l'heure du DERNIER envoi de la semaine, celle que l'envoi garde déjà par cellule ; seulement pour l'appelant qui la demande (mitZeit), absente si aucune heure lisible.
        const zuletzt = Object.keys(ws).filter((k) => k.startsWith(praefix) && typeof ws[k] === "string" && Number.isFinite(Date.parse(ws[k]))).map((k) => ws[k]).sort((x, y) => Date.parse(x) - Date.parse(y)).pop();
        out[w.tag] = { gesendet: Object.keys(ws).some((k) => k.startsWith(praefix) && ws[k]), offen: [...offen].sort(), ...(mitZeit && zuletzt ? { zuletzt } : {}) };
      }
      return out;
    })
    .catch(() => null);
}

/** C2-NICHT-GELESEN P7 (22.12.2026, compte 2) — fix:v2_lage_horizont_1221 (clé lue par la V2, pas ici) : LES SEMAINES DU PLAN jusqu'à
 *  90 jours, par le même chemin que v2WocheLaden (index du plan, puis planung.wochenLesen en LECTURE PURE, `basis: false`). Rien n'est
 *  écrit ni déposé : résultat pur. Une semaine de l'index que le serveur n'a pas rendue est NOMMÉE (`ungelesen`, son lundi) : les
 *  horizons qu'elle touche restent « nicht gelesen ». Index illisible ou erreur → null.
 *  @returns Promise<null | { weeks: [], ungelesen: ["AAAA-MM-JJ"] }> */
export function v2HorizontLaden({ tage = 91, heute = null, plan = null } = {}) {
  return Promise.all([plan || import("../data/repositories/planung.js"), import("./ladeplan.js"), import("./dates.js")])
    .then(async ([pl, lp, da]) => {
      const idx = await pl.planungRepository.listWeeks();
      if (!Array.isArray(idx)) return null;
      const h = heute || da.today0();
      const von = new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime();
      const bis = new Date(h.getFullYear(), h.getMonth(), h.getDate() + tage + 6).getTime();   // la semaine finit ≤ 6 jours après son dernier jour utile
      const tags = [...new Set(idx)].filter((t) => { const e = t && lp.tagEnde(t); return e && e.getTime() >= von && e.getTime() <= bis; });
      const roh = tags.length ? await pl.wochenLesen(tags, { basis: false, werfen: true }) : [];
      const montag = (t) => { const e = lp.tagEnde(t); const d = new Date(e.getFullYear(), e.getMonth(), e.getDate() - 6); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
      await import("./verfuegbarkeit/laden1226.js").then((m) => m.werDaLaden(roh.filter(Boolean).map((w) => w.monday))).catch(() => false);   // plan:verfuegbarkeit_woche_1226
      return { weeks: roh.filter(Boolean), ungelesen: tags.filter((t, i) => !roh[i]).map(montag) };
    })
    .catch(() => null);
}

/** C2-NICHT-GELESEN P8b (22.12.2026, compte 2) — fix:v2_tafel_verlust_quelle_1221 (clé lue par la V2, pas ici) : LE CONSTAT DE LA
 *  DURCHFÜHRUNG (`state:durchfuehrung`, saisi et daté par le bureau), par Schicht d'un jour, en RÉSULTAT PUR et sans nom ni motif.
 *  Une Schicht d'équipe n'est « endgueltig_nicht_erbracht » que si le constat « nicht durchgeführt » est posé pour CHAQUE personne
 *  affectée (une personne malade remplacée ou un collègue présent : la prestation a eu lieu) ; un seul « durchgeführt » → « erbracht » ;
 *  constats partiels → « offen » ; aucun → aucune entrée. Lecture non fraîche ou refusée → null (« nicht gelesen »). Rien n'est écrit.
 *  @returns Promise<null | { "<weekTag>|<block>|<tag>": [{ am: minutes, zustand }] }> */
export function v2DurchfuehrungLaden({ weeks = null, lesen = null, frisch = null } = {}) {
  if (!Array.isArray(weeks) || !weeks.length) return Promise.resolve(null);
  return Promise.all([import("../modules/durchfuehrung/logic.js"), import("./storage.js"), import("./schichtKern.js")])
    .then(async ([df, st, { effektiveZelle }]) => {
      const roh = await (lesen || st.sGet)(df.DURCH_KEY, {});
      if (!(frisch || st.frischGelesen)(df.DURCH_KEY) || !roh || typeof roh !== "object" || Array.isArray(roh)) return null;
      const out = {};
      for (const w of weeks) {
        (w && w.tag && Array.isArray(w.blocks) ? w.blocks : []).forEach((b, bi) => {
          for (let d = 0; d < 7; d += 1) {
            const st1 = [];
            (Array.isArray(b && b.pers) ? b.pers : []).forEach((p, pi) => {
              const name = effektiveZelle(p && p.perDay && p.perDay[d]).name;   // Wortlaut 376/436 : la personne effective (abgerechnet d'abord), celle que la Durchführung écrit
              if (!name) return;
              const e = roh[df.dwKey(w.tag, name)];
              st1.push((e && e.schichten && e.schichten[`b${bi}:t${d}:p${pi}`]) || null);
            });
            const da = st1.filter((x) => x && x.st && x.st !== "offen");
            const am = Math.floor(Math.max(...da.map((x) => (typeof x.ts === "number" ? x.ts : Date.parse(x.ts || "")))) / 60000);
            if (!da.length || !Number.isFinite(am)) continue;
            const zustand = da.some((x) => x.st === "durchgefuehrt") ? "erbracht" : da.length === st1.length && da.every((x) => x.st === "nicht_durchgefuehrt") ? "endgueltig_nicht_erbracht" : "offen";
            out[`${w.tag}|${bi}|${d}`] = [{ am, zustand }];
          }
        });
      }
      return out;
    })
    .catch(() => null);
}

/** C2-NICHT-GELESEN P9 (22.12.2026, compte 2) — fix:v2_tafel_nachweis_1221 (clé lue par la V2, pas ici) : LE LEISTUNGSNACHWEIS DE CHAQUE
 *  SCHICHT dont l'échéance tombe dans [von, bis] (la semaine de la Lage). Échéance = jour de la Schicht + Frist ; la Frist se règle là
 *  où se règlent les autres (Einstellen › Fristen : sorte « relance », élément « ln_nachweis », Tage), Standard 7 (COORD2, 22.12 08:47Z).
 *  Une Schicht porte un LN si une fonction Sakra/BÜP y est affectée (ln/logic.js `traegtLn`). Accepté : sa pièce, une pièce voisine dont
 *  la période la couvre, ou la période acceptée par la Disposition (« box ») ; la date la plus ancienne fait foi. Accepté sans date
 *  connue (Haken im Plan) → `ohneDatum`, jamais « en retard ». Lecture pure ; une seule source non lue → null (« nicht gelesen »).
 *  @returns Promise<null | { weeks, ln: { "<weekTag>|<block>|<tag>": { am: minutes|null, ohneDatum } }, frist: { tage, gesetzt, gelesen } }> */
export function v2LnNachweisLaden({ von = "", bis = "", lesen = null, frisch = null, plan = null, fristen = null } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(von) || !/^\d{4}-\d{2}-\d{2}$/.test(bis)) return Promise.resolve(null);
  return Promise.all([plan || import("../data/repositories/planung.js"), import("./ladeplan.js"), import("./dates.js"), import("./storage.js"), import("../modules/ln/logic.js"), import("../modules/zwillingRegler/leitstand/fristenWirken.js"), import("./schichtKern.js")])
    .then(async ([pl, lp, da, st, ln, fw, { effektiveZelle }]) => {
      let f = fristen || (fw.fristenStand() ? fw.fristenStand() : null);
      if (!f) { try { const { supabase } = await import("../supabase.js"); const { vorabRpc, REGEL } = await import("./refusVorab1218.js"); const r = await vorabRpc("zwilling_fristen_wirksam", REGEL.BUERO, () => supabase.rpc("zwilling_fristen_wirksam", {})); f = !r.error && r.data && Array.isArray(r.data.fristen) ? r.data.fristen : null; } catch { f = null; } }
      const g = f ? fw.fristGefunden("relance", "ln_nachweis", {}, f) : null;
      const ok = !!g && g.einheit === "tage" && Number(g.wert) > 0;
      const frist = { tage: ok ? Number(g.wert) : fw.LN_NACHWEIS_TAGE, gesetzt: ok, gelesen: !!f };
      const LN = await (lesen || st.sGet)("state:ln", {});
      if (!(frisch || st.frischGelesen)("state:ln") || !LN || typeof LN !== "object" || Array.isArray(LN)) return null;
      const idx = await pl.planungRepository.listWeeks();
      if (!Array.isArray(idx)) return null;
      const a = da.berlinTagPlus(von, -Math.ceil(frist.tage) - 1), z = bis;
      const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const tags = [...new Set(idx)].filter((t) => { const e = t && lp.tagEnde(t); if (!e) return false; const so = iso(e); return so >= a && da.berlinTagPlus(so, -6) <= z; });
      const weeks = tags.length ? await pl.wochenLesen(tags, { basis: false, werfen: true }) : [];
      if (weeks.some((w) => !w)) return null;                            // une semaine de l'index non rendue : le compte serait faux
      const ms = (x) => { const t = Date.parse(x || ""); return Number.isFinite(t) ? Math.floor(t / 60000) : null; };
      const am = (rec) => (ln.lnRecAkzeptiert(rec) && ln.lnRecMitInhalt(rec) ? ms(rec.pruefTs || (rec.st !== "geprueft" ? rec.ts : "")) ?? -1 : null);   // −1 : accepté, date inconnue
      const out = {};
      for (const w of weeks) (Array.isArray(w.blocks) ? w.blocks : []).forEach((b, bi) => {
        const box = LN[`${w.tag}|${bi}|box`];
        for (let d = 0; d < 7; d += 1) {
          if (!(b.pers || []).some((p) => { const c = p && p.perDay && p.perDay[d]; return !!effektiveZelle(c).name && ln.traegtLn(c.funktion); })) continue;
          const tag = da.berlinTagPlus(iso(lp.tagEnde(w.tag)), d - 6);
          const daten = [am(LN[`${w.tag}|${bi}|${d}`])];
          for (const [k, r] of Object.entries(LN)) if (k.startsWith(`${w.tag}|${bi}|`) && /\|[0-6]$/.test(k) && r && r.zeitraum && String(r.zeitraum.von) <= tag && tag <= String(r.zeitraum.bis)) daten.push(am(r));
          if (box && box.bestaetigt && (!Array.isArray(box.tage) || box.tage.includes(d))) daten.push(ms(box.ts) ?? -1);
          const haken = /^x$/i.test(String((b.days && b.days[d] && b.days[d].ln) || "").trim());
          const mit = daten.filter((x) => x != null && x >= 0);
          out[`${w.tag}|${bi}|${d}`] = { am: mit.length ? Math.min(...mit) : null, ohneDatum: !mit.length && (haken || daten.includes(-1)) };
        }
      });
      return { weeks, ln: out, frist };
    })
    .catch(() => null);
}

/** concept:v2_nachtabfahrt_echt_1222 (concept 15.2) — les trajets et leur Verlauf pour la leçon des départs de nuit : lecture pure, sans nom. */
export const v2NachtfahrtenLaden = () => import("./v2Nachtfahrten1222.js").then((m) => m.nachtfahrtenLaden()).catch(() => null);

/** concept:v2_nicht_zugeordnet_1222 (concept 5.4) — les heures prévues sans projet sûr : règles de l'app, lecture pure. */
export const v2NichtZugeordnetLaden = (p) => import("./v2NichtZugeordnet1222.js").then((m) => m.nichtZugeordnetLaden(p)).catch(() => null);

/** concept:v2_verlagert_echt_1222 (concept 1.3) — les Schichten des semaines déjà chargées, pour comparer deux mois. */
export const v2VerlagertLaden = (p) => import("./v2Verlagert1222.js").then((m) => m.verlagertLaden(p)).catch(() => null);
