// ============================================================
//  Z1 · F5b tour 2 (13.12.2026) — VERLAUF · « RÜCKGÄNGIG MACHEN » LÀ OÙ L'ACTE A UN INVERSE SÛR (concept ch. 6 :
//  « nachspielen, belegen, rückgängig machen »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune lecture,
//  aucune écriture : elle dit, pour chaque entrée du Verlauf, s'il existe une PORTE INVERSE déjà dans l'app, et
//  laquelle. Aucun inverse n'est inventé : un acte sans porte reste « kein Rückweg in der App ».
//
//  Les portes reconnues (et seulement elles) :
//   · une LÖSCHUNG dont l'objet est ENCORE au Papierkorb (lu : `papierkorbLesen`, non restauré) → la porte serveur
//     `papierkorb_wiederherstellen` (droit vérifié là-bas, miroir `darfPapierkorbWiederherstellen`, ligne au Verlauf
//     `papierkorb_wiederhergestellt`, « l'objet entier » par ganz.js) — la même que l'écran Papierkorb ;
//   · une ENTSCHEIDUNG fermée (entscheidung_geschlossen) encore au registre de la Koordination → sa porte de retour
//     `entscheidungZuruecknehmen` (motif obligatoire, ligne entscheidung_wieder_geoeffnet) ;
//   · une Vertagung / Ablehnung (entscheidung_vertagt / _abgelehnt) encore vivante → `entscheidungAufschubZuruecknehmen`.
//  Une décision prise DANS un Dossier (state:dossiers porte le même faktId) ne se reprend PAS ici : son retour est
//  celui du Dossier (dossierRepository.wiederOeffnen, qui tient aussi l'état du Dossier) — dit, pas fait.
//  Source illisible (Papierkorb non lu, registre non lu) → « nicht geprüft », jamais un bouton deviné.
// ============================================================
const LOESCHUNG = /(geloescht|gelöscht|entfernt|loeschen|löschen)/i;
const ENTSCHEIDUNG_ZU = "entscheidung_geschlossen";
const AUFSCHUB = new Set(["entscheidung_vertagt", "entscheidung_abgelehnt"]);
export const MIT_FENSTER_MS = 2 * 60 * 1000;   // la fenêtre de ganz.js : la ligne déposée par la même écriture

const txt = (v) => (v == null ? "" : String(v)).trim();
const zeit = (iso) => { const t = Date.parse(iso || ""); return Number.isFinite(t) ? t : null; };
const kurzTs = (ts) => { const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(txt(ts)); return m ? `${m[3]}.${m[2]}. ${m[4]}:${m[5]}` : ""; };
const kurzTag = (ts) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt(ts)); return m ? `${m[3]}.${m[2]}.` : ""; };
const kuerzen = (s, n = 70) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const pkDomaene = (d) => (d === "plan" ? "plan" : d === "ln" ? "ln" : (d === "antraege" || d === "sonstige_antraege") ? "antraege" : "verwaltung");   // = PAPIERKORB_VERLAUF_DOMAENE

/** Les identifiants qu'une entrée nomme (ref chaîne ou objet, et les ids de details). */
export function eintragIds(e) {
  const out = new Set();
  const add = (v) => { const s = txt(v); if (s) out.add(s); };
  if (!e) return out;
  if (e.ref && typeof e.ref === "object") Object.values(e.ref).forEach((v) => (typeof v === "string" || typeof v === "number") && add(v)); else add(e.ref);
  const d = e.details && typeof e.details === "object" ? e.details : {};
  for (const k of ["id", "eintrag_id", "eintragId", "dokId", "docId", "projektId", "sid"]) add(d[k]);
  return out;
}

/** Les entrées du Verlauf qui POURRAIENT avoir un inverse (Löschung, décision fermée ou repoussée). */
export function rueckwegKandidaten(eintraege = []) {
  return (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && e.ts && !e.korrigiert
    && (LOESCHUNG.test(txt(e.aktion)) || e.aktion === ENTSCHEIDUNG_ZU || AUFSCHUB.has(e.aktion)));
}

/** La ligne du Papierkorb qui porte l'objet de cette Löschung : même id, sinon (une seule) même domaine ±2 min. */
export function papierkorbTreffer(e, papierkorb = []) {
  const l = Array.isArray(papierkorb) ? papierkorb.filter(Boolean) : [];
  const ids = eintragIds(e);
  const gleich = l.filter((z) => z.eintrag_id && ids.has(txt(z.eintrag_id)));
  if (gleich.length) return gleich.find((z) => !z.wiederhergestellt_am) || gleich[0];
  const t = zeit(e.ts);
  if (t == null) return null;
  const nah = l.filter((z) => { const w = zeit(z.entfernt_am); return w != null && Math.abs(w - t) <= MIT_FENSTER_MS && pkDomaene(z.domaene) === txt(e.domaene); });
  return nah.length === 1 ? nah[0] : null;
}

/**
 * @param eintraege   ce que l'écran Verlauf a déjà lu (`quelle`)
 * @param papierkorb  lignes de `papierkorbLesen`, ou null (non lu / pas le droit de lire)
 * @param register    { entscheidungen, entscheidungAufschuebe } de la Koordination, ou null (non lu)
 * @param dossiers    liste de state:dossiers, ou null (non lue)
 * @param darf        { papierkorb: bool (darfPapierkorbWiederherstellen), entscheidung: bool (vue « entscheidungen ») }
 * → { zeilen:[{ key, tag, klein, wer, was, grund, ton, tuer }], zahlen, offen, titel, sub }
 *   tuer : { art:"papierkorb", id, was } | { art:"entscheidung", id } | { art:"aufschub", lfd, id } | null
 */
export function rueckwegBefund({ eintraege = [], papierkorb = null, register = null, dossiers = null, darf = {} } = {}) {
  const kand = rueckwegKandidaten(eintraege);
  const inDossier = new Set((Array.isArray(dossiers) ? dossiers : []).filter((d) => d && d.faktId).map((d) => txt(d.faktId)));
  const zeilen = [];
  for (const e of kand) {
    const objekt = kuerzen(txt(e.ref && typeof e.ref === "object" ? Object.values(e.ref).filter((v) => typeof v === "string").join(" · ") : e.ref) || txt(e.aktion));
    const basis = { key: `r|${e.id || e.ts}`, tag: kurzTag(e.ts), wer: objekt, was: kurzTs(e.ts) };
    if (e.aktion === ENTSCHEIDUNG_ZU || AUFSCHUB.has(e.aktion)) {
      const id = txt(e.ref);
      const auf = AUFSCHUB.has(e.aktion);
      const klein = auf ? (e.aktion === "entscheidung_vertagt" ? "Vertagung" : "Ablehnung") : "Entscheidung";
      if (!register || !id) { zeilen.push({ ...basis, klein, grund: "Rückweg nicht geprüft: das Entscheidungs-Register ist nicht gelesen", ton: "info", tuer: null }); continue; }
      if (inDossier.has(id) || dossiers === null) {
        zeilen.push({ ...basis, klein, grund: dossiers === null ? "Rückweg nicht geprüft: die Dossiers sind nicht gelesen" : "Im Dossier entschieden — zurücknehmen nur über das Dossier (Lage)", ton: "info", tuer: null });
        continue;
      }
      if (auf) {
        const lebend = (Array.isArray(register.entscheidungAufschuebe) ? register.entscheidungAufschuebe : []).filter((x) => x && txt(x.id) === id && x.zurueckgezogen !== true && x.art === (e.aktion === "entscheidung_vertagt" ? "vertagt" : "abgelehnt"));
        const z = lebend[lebend.length - 1];
        if (!z) { zeilen.push({ ...basis, klein, grund: "Bereits zurückgenommen — nichts mehr zu tun", ton: "ok", tuer: null }); continue; }
        zeilen.push({ ...basis, klein, grund: darf.entscheidung ? `${klein} zurücknehmen: der Fall wird wieder offen` : `${klein} zurücknehmbar — nur mit Zugang zu den Entscheidungen`, ton: "orange", tuer: darf.entscheidung ? { art: "aufschub", lfd: txt(z.lfd), id } : null });
        continue;
      }
      const noch = (Array.isArray(register.entscheidungen) ? register.entscheidungen : []).some((x) => x && txt(x.id) === id);
      if (!noch) { zeilen.push({ ...basis, klein, grund: "Bereits wieder geöffnet — nichts mehr zu tun", ton: "ok", tuer: null }); continue; }
      zeilen.push({ ...basis, klein, grund: darf.entscheidung ? "Entscheidung zurücknehmen: der Fall wird wieder offen" : "Zurücknehmbar — nur mit Zugang zu den Entscheidungen", ton: "orange", tuer: darf.entscheidung ? { art: "entscheidung", id } : null });
      continue;
    }
    // Löschung
    if (papierkorb === null) { zeilen.push({ ...basis, klein: "Löschung", grund: "Rückweg nicht geprüft: der Papierkorb ist für dieses Profil nicht lesbar", ton: "info", tuer: null }); continue; }
    const pk = papierkorbTreffer(e, papierkorb);
    if (!pk) { zeilen.push({ ...basis, klein: "Löschung", grund: "Kein Rückweg in der App: das Objekt liegt nicht (mehr) im Papierkorb", ton: "info", tuer: null }); continue; }
    if (pk.wiederhergestellt_am) { zeilen.push({ ...basis, klein: "Löschung", grund: `Bereits wiederhergestellt am ${kurzTs(pk.wiederhergestellt_am)}`, ton: "ok", tuer: null }); continue; }
    const was = txt(pk.bezeichnung || pk.titel || pk.name || pk.betreff || pk.eintrag_id) || objekt;
    zeilen.push({ ...basis, wer: kuerzen(was), klein: "Löschung", grund: darf.papierkorb ? "Liegt im Papierkorb — wiederherstellbar" : "Liegt im Papierkorb — wiederherstellen dürfen Administration und Geschäftsführung", ton: "orange", tuer: darf.papierkorb ? { art: "papierkorb", id: pk.id, was } : null });
  }
  const rang = (z) => (z.tuer ? 0 : z.ton === "orange" ? 1 : z.ton === "ok" ? 2 : 3);
  zeilen.sort((a, b) => rang(a) - rang(b));
  const offen = zeilen.filter((z) => z.tuer).length;
  const moeglich = zeilen.filter((z) => z.ton === "orange").length;
  const ohne = zeilen.filter((z) => z.ton === "info").length;
  return {
    titel: offen ? `${offen} ${offen === 1 ? "Schritt lässt" : "Schritte lassen"} sich hier zurücknehmen` : moeglich ? `${moeglich} zurücknehmbar — nicht mit diesem Profil` : "Nichts zurückzunehmen",
    sub: "Nur über die Tür, die das Objekt selbst hat (Papierkorb, Rücknahme der Entscheidung) — mit Rückfrage, Recht und Eintrag im Verlauf. Ohne Tür kein Knopf.",
    zahlen: [
      { n: offen, text: "Rückweg frei", ton: offen ? "orange" : "ok" },
      { n: zeilen.filter((z) => z.ton === "ok").length, text: "schon zurück", ton: "ok" },
      { n: ohne, text: "ohne Rückweg", ton: ohne ? "info" : "ok" },
    ],
    zeilen,
    offen,
  };
}
