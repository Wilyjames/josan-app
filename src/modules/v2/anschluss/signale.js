// ============================================================
//  V2 · ANSCHLUSS · signale.js (plan 1217, V2-RACCORD LOT 5) — CONCEPT 12.3 : LES VERDICTS V2 DEVIENNENT DES SIGNAUX.
//  Chaîne, entièrement sur les moteurs V2 en prod (aucun recalcul ici) :
//   verdicts réels (echt.js) → événements (propagation/ereignisse.js : une Schicht qui ne peut pas être tenue =
//   « nicht_verfuegbar », Schicht ohne Besetzung, sans motif) → un dossier par incident (propagation/dossier.js) →
//   signaux (propagation/benachrichtigung.js `signaleBilden` : destinataire = un PROFIL, lieu = Mein Zwilling,
//   escalade seulement à l'échéance) → lignes de « Meine Signale » (forme de signale1216/anbindung.js).
//  Règles 12.3 tenues par les moteurs : qui agit et avant quand, regroupement des informatifs, quatre états, réponse qui
//  annule les rappels, voie prioritaire à part. Ici on ajoute : canal TOUJOURS « still » (visible dans l'app, ni son
//  ni Push : aucun envoi nouveau), aucun nom, aucun motif, jamais la paie. « zu bestätigen » ne fait pas de signal :
//  c'est une information, déjà dans l'écran (12.3 règle 2).
//  PUR : aucune horloge (`jetzt` en minutes est passé par l'appelant).
// ============================================================
import { lauf, segmentText } from "./echt.js";
import { ereignisseAusVerdikten, ereignisDef } from "../propagation/ereignisse.js";
import { dossiersBilden } from "../propagation/dossier.js";
import { signaleBilden } from "../propagation/benachrichtigung.js";
import { ZUSTAND_WORT } from "./marken.js";   // R4
import { auditTerrainAn, ereignisseAusFakten } from "../propagation/audit1218.js"; import { andereVerdikte } from "../propagation/audit1219.js";   // AUDIT 18.12 (A3) : clé AUS = rien ajouté
import { berlinMinuten } from "../kern/zeit.js"; import { audit12An, ereignisseRejeu, signaleNachAudit12, abschlussStand, abschlussLnAn, lnDossier, lnAbschluss, dossierAkteAn, akteZeilen, abschlussNachweisAn, nachweisDossier, nachweisAbschluss } from "../propagation/audit12.js"; import { zyklusAn, markenAusSpuren } from "../propagation/zyklus.js"; import { readFromKarte } from "../../../lib/schalterKarte.js"; import { ersteSchichtAn, aufnahmeDossier, ersteSchichtBedingungen } from "../personal/ersteSchicht.js"; import { baustelleAbschlussAn, baustellenendeDossier, baustelleAbschluss } from "../gedaechtnis/baustelleAbschluss.js"; const karteLesen = () => { try { return readFromKarte(); } catch { return {}; } };   // BESOIN I120 (01) : clés concept:v2_audit_12_1219, concept:v2_signal_zyklus_1219 AUS = rien ne change

const txt = (v) => (v == null ? "" : String(v)).trim();
export { dossierAkteAn, akteZeilen };   // 12.2 l. 908 (concept:v2_dossier_akte_1220) : pour le dossier (SignalMarken.jsx) ; seul ce fichier importe audit12.js

/** Les événements des verdicts : personal « nicht_moeglich » → « nicht_verfuegbar » (Schicht) ; les autres domaines par R-C. */
export function ereignisseAusEchten(verdikte = []) {
  const out = [];
  for (const v of Array.isArray(verdikte) ? verdikte : []) {
    if (!v || v.zustand !== "nicht_moeglich" || !v.segment) continue;
    if (v.domaene && v.domaene !== "personal") continue;
    out.push({ typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: `schicht|${v.engagementId}`, engagementIds: [v.engagementId],
      segmente: (v.fehlend || []).map((f) => f.segment).filter(Boolean), frist: v.segment.von, kanal: "v2" });
  }
  return [...out, ...ereignisseAusVerdikten((verdikte || []).filter((v) => v && v.domaene && v.domaene !== "personal"))];
}

/**
 * Les signaux de la semaine réelle.
 * @param stand  l'état déposé (appStand) ou un état de même forme
 * @param o      { jetzt (minutes), heute, marken, antworten, erinnerungen }
 * → { signale, dossiers, baustelle: { [engagementId]: { baustelle, zeit } } }
 */
export function v2Signale(stand, { jetzt, heute = "", marken = {}, antworten = {}, erinnerungen = {}, fakten = null, getan = null, spuren = null, karte = undefined, lnAnnahmen = null, nachweisStaende = null } = {}) {   // lnAnnahmen (clé concept:v2_abschluss_ln_1220) : pièces LN lues par l'appelant ; aucun appelant aujourd'hui → « nicht gelesen »
  if (!Number.isInteger(jetzt)) throw new TypeError("v2Signale: jetzt (Minuten) fehlt");
  const { a, r, woche, g, buero, welt } = lauf(stand, { heute });   // LOT 6 : le MÊME calcul que les écrans (mémorisé)
  const verdikte = [...r.verdikte.filter((v) => !woche || woche.has(v.engagementId)).map((v) => ({ ...v, domaene: "personal" })), ...andereVerdikte({ g, buero, woche })];   // LOT 4f : la semaine, sans les bords
  const ereignisse = [...ereignisseAusEchten(verdikte), ...(fakten && auditTerrainAn() ? ereignisseAusFakten(fakten, { fristMin: (iso) => berlinMinuten(iso, "00:00") }) : [])];   // AUDIT 18.12 (A3) : + les faits « ereignis » du serveur, clé AN et fakten fournis
  const segmenteJeEngagement = Object.fromEntries(a.eingabe.bedarfe.map((b) => [b.engagementId, [{ ...b.segment }]]));
  const k = karte === undefined ? karteLesen() : karte; const a12 = audit12An(k); const { dossiers } = dossiersBilden({ ereignisse: a12 ? ereignisseRejeu(ereignisse) : ereignisse, zuteilungen: a.eingabe.zuteilungen, segmenteJeEngagement, ...(getan ? { getan } : {}) });   // L1 : getan (moteur A2 : clé audit AUS → ignoré) ; BESOIN I120 (01) : la carte déjà lue (aucune lecture serveur de plus)
  const bilden = (m) => (a12 ? signaleNachAudit12(dossiers, { jetzt, marken: m, antworten, erinnerungen }, k) : signaleBilden(dossiers, { jetzt, marken: m, antworten, erinnerungen })); let signale = bilden(marken); let abgeleitet = null; if (Array.isArray(spuren) && zyklusAn(k)) { const z = markenAusSpuren(marken, dossiers, spuren, { karte: k, signale }); abgeleitet = z.abgeleitet; if (abgeleitet.length) signale = bilden(z.marken); }   // 12.3 r. 3 : la trace d'exécution complète le cycle (porteur = signal, Projekte sans marque déduite si fix:v2_zyklus_traeger_1219)
  const baustelle = Object.fromEntries(a.eingabe.bedarfe.map((b) => [b.engagementId, { baustelle: txt(b.baustelle) || "—", zeit: segmentText(b.segment) }]));
  const es = ersteSchichtAn(k) ? Object.fromEntries(dossiers.filter(aufnahmeDossier).map((d) => [d.id, ersteSchichtBedingungen(d, { lauf: { a, r } })])) : null; const ba = baustelleAbschlussAn(k) ? Object.fromEntries(dossiers.filter(baustellenendeDossier).map((d) => [d.id, baustelleAbschluss(d, { lauf: { a, welt }, unterkuenfte: stand && Array.isArray(stand.unterkuenfte) ? stand.unterkuenfte : null, jetzt })])) : null; const res = !a12 && abgeleitet === null ? { signale, dossiers, baustelle } : { signale, dossiers, baustelle, ...(a12 ? { abschluss: dossiers.map((d) => abschlussStand(d, marken, { karte: k, lnAnnahmen, nachweisStaende, ersteSchicht: es, baustelleAbschluss: ba })) } : {}), ...(abgeleitet ? { abgeleitet } : {}) };   // clés AUS : l'objet d'hier, à l'identique
  if (abschlussLnAn(k)) res.lnAbschluss = Object.fromEntries(dossiers.filter(lnDossier).map((d) => [d.id, lnAbschluss(d, { lnAnnahmen })])); if (abschlussNachweisAn(k)) res.nachweisAbschluss = Object.fromEntries(dossiers.filter(nachweisDossier).map((d) => [d.id, nachweisAbschluss(d, { nachweisStaende })])); if (es) res.ersteSchicht = es; if (ba) res.baustelleAbschluss = ba;   // 12.1 l. 895 (concept:v2_erste_schicht_bedingungen_1220) : AUS = aucun champ   // 12.1 l. 897 (concept:v2_abschluss_ln_1220) : AUS = aucun champ   // 12.1 l. 894 (concept:v2_abschluss_nachweis_1220) : AUS = aucun champ ; aucun appelant ne lit la Vorschau aujourd'hui → « nicht gelesen »
  return res;
}

const fristText = (min) => (Number.isInteger(min) ? segmentText({ von: min, bis: min + 1 }).replace(/–.*$/, " Uhr") : "ohne Frist");

/**
 * Les lignes de « Meine Signale » d'UN profil (forme de signale1216 : { typ, signalName, funktion, kanal, ablauf }).
 * Un profil ne voit que les signaux qui lui sont adressés ; l'escalade n'apparaît qu'au profil d'escalade, à l'échéance.
 */
export function meineV2Signale({ signale = [], dossiers = [], baustelle = {}, lnAbschluss: lnZu = null, nachweisAbschluss: nwZu = null, ersteSchicht: esZu = null, baustelleAbschluss: baZu = null } = {}, profil, { zustaende = false, glocke = null, l1 = false, buendeln = false } = {}) {   // buendeln (clé concept:v2_signale_buendeln_1220, 12.3 r. 2) : AUS = les lignes d'hier, à l'octet
  const zuordnung = glockeZuordnen(glocke);   // R4 : null (Glocke non lue) → aucun rattachement affirmé
  const p = txt(profil);
  if (!p) return [];
  const dJe = new Map(dossiers.map((d) => [d.id, d]));
  const out = [];
  const info = new Map();   // buendeln : ligne informative → son signal (vide clé AUS)
  for (const s of signale) {
    const d = dJe.get(s.dossierId);
    const wo = d ? d.engagements.map((id) => baustelle[id]).filter(Boolean) : [];
    const ort = wo.length ? ` · ${wo.map((x) => `${x.baustelle} · ${x.zeit}`).join("; ")}` : "";
    const ln = lnZu ? lnZu[s.dossierId] || null : null; const nw = nwZu ? nwZu[s.dossierId] || null : null; const es = esZu ? esZu[s.dossierId] || null : null; const ba = baZu ? baZu[s.dossierId] || null : null;   // 12.1 l. 897 : présent seulement clé concept:v2_abschluss_ln_1220 AN (v2Signale)   // 12.1 l. 894 : présent seulement clé concept:v2_abschluss_nachweis_1220 AN (v2Signale)
    if (s.an.profil === p && (s.zustand !== "ergebnis_geprueft" || (ln && !ln.zu) || (nw && !nw.zu) || (es && !es.zu) || (ba && !ba.zu))) {   // titre échu : « Ergebnis geprüft » ne clôt pas sans preuve lue   // LN refusé : « Ergebnis geprüft » ne clôt pas sans pièce acceptée lue
      const z = { typ: `v2:${s.id}`, signalName: `${l1 ? l1Titel(d) : "Schicht ohne Besetzung"}${ort}`, kanal: "still", ablauf: null, v2: true,
        funktion: `ohne Ton · ${s.handeln === "du" ? "du handelst" : `handelt: ${s.handeln}`} · bis ${fristText(s.bis)}${s.anzahl > 1 ? ` · ${s.anzahl} Meldungen` : ""}${l1 ? l1Zusatz(d) : ""}` };   // L1 (clé concept:v2_terrain_l1_1218) : titre du catalogue, critère de fin, déjà fait
      // R4 (clé concept:v2_signal_zustaende_1218) : l'état (4 marques, 12.3 r. 3), le dossier et le lien vers lui (12.3 r. 1)
      if (zustaende) {
        const v1 = d ? d.engagements.flatMap((id) => (zuordnung.jeEngagement[id] || [])) : [];
        z.funktion += ` · ${ZUSTAND_WORT[s.zustand] || s.zustand} · Dossier im Wochenplan V2${v1.length ? " · dieselbe Meldung wie in der Glocke" : ""}${s.hinweis ? ` · ${s.hinweis}` : ""}`;
        if (v1.length) z.glocke = v1;
        z.dossierId = s.dossierId;
        z.zustand = s.zustand;
        z.ziel = { view: "plan", anker: "v2.wochenplan.band", engagements: d ? [...d.engagements] : [] };
      }
      if (ln) z.funktion += ` · ${ln.zu ? "" : "nicht abgeschlossen: "}${ln.text}`; if (nw) z.funktion += ` · ${nw.zu ? "" : "nicht abgeschlossen: "}${nw.text}`; if (es) z.funktion += ` · ${es.zu ? "" : "nicht abgeschlossen: "}${es.text}`; if (ba) z.funktion += ` · ${ba.zu ? "" : "nicht abgeschlossen: "}${ba.text}`;
      out.push(z);
      if (buendeln && !s.wichtig && s.kanal !== "vorrang" && !s.eskalation) info.set(z, { s, d });
    }
    if (s.eskalation && s.eskalation.an.profil === p) {
      out.push({ typ: `v2:${s.id}:eskalation`, signalName: `Frist erreicht, Ergebnis nicht geprüft${s.eskalation.ohneInhalt ? "" : ort}`, kanal: "still", ablauf: null, v2: true,
        funktion: `ohne Ton · Eskalation an dich · seit ${fristText(s.eskalation.ab)}` });
    }
  }
  return buendeln ? zeilenBuendeln(out, info, p, zustaende) : out;
}

/**
 * 12.3 r. 2 (clé concept:v2_signale_buendeln_1220) — les lignes INFORMATIVES d'un même profil (ni important, ni voie prioritaire,
 * ni escalade ; `buendeln` de benachrichtigung.js en donne la règle) deviennent UNE ligne, à la place de la première.
 * Une seule ligne informative : rien à regrouper. Les importantes, prioritaires et escalades restent chacune à part.
 * Aucune donnée neuve : le nombre, le titre de chaque ligne et la plus proche échéance viennent des signaux déjà là ; pas de lieu
 * ni de nom dans la ligne groupée (le dossier se rouvre depuis « Wochenplan V2 », droit plan, via ziel).
 */
function zeilenBuendeln(out, info, profil, zustaende) {
  const zeilen = out.filter((z) => info.has(z));
  if (zeilen.length < 2) return out;
  const jeTitel = new Map();
  let frist = null;
  const engagements = [];
  for (const z of zeilen) {
    const { s, d } = info.get(z);
    const titel = z.signalName.split(" · ")[0];
    jeTitel.set(titel, (jeTitel.get(titel) || 0) + 1);
    if (Number.isInteger(s.bis) && (frist === null || s.bis < frist)) frist = s.bis;
    for (const e of d ? d.engagements : []) if (!engagements.includes(e)) engagements.push(e);
  }
  const n = zeilen.length;
  const g = { typ: `v2:gebuendelt:${profil}`, signalName: `${n} Hinweise gebündelt`, kanal: "still", ablauf: null, v2: true, gebuendelt: true, anzahl: n,
    funktion: `ohne Ton · ${n} Hinweise zusammengefasst: ${[...jeTitel].map(([t, c]) => `${c}× ${t}`).join(", ")} · frühestens bis ${fristText(frist)}` };
  if (zustaende) g.ziel = { view: "plan", anker: "v2.wochenplan.band", engagements };
  const erste = zeilen[0];
  return out.flatMap((z) => (z === erste ? [g] : info.has(z) ? [] : [z]));
}

/** L1 — le titre du catalogue §12.1 (santé : toujours « Schicht ohne Besetzung », jamais le motif). */
function l1Titel(d) {
  if (!d || d.gesundheit) return "Schicht ohne Besetzung";
  const t = [...new Set((d.ursachen || []).map((u) => (ereignisDef(u.typ) || {}).titel).filter(Boolean))];
  return t.length ? t.join(" · ") : "Schicht ohne Besetzung";
}
/** L1 — « Erledigt, wenn … » (A1) et « Schon getan: … » (A2) ; non lu : « Schon getan: nicht gelesen ». Absent (clé audit AUS) : rien. */
function l1Zusatz(d) {
  if (!d) return "";
  const teile = [];
  if (Array.isArray(d.abschluss) && d.abschluss.length) teile.push(`Erledigt, wenn: ${d.abschluss.join("; ")}`);
  if (d.getan && typeof d.getan === "object") teile.push(d.getan.gelesen ? (d.getan.aktionen.length ? `Schon getan: ${d.getan.aktionen.join(", ")}` : "Schon getan: noch nichts") : "Schon getan: nicht gelesen");
  return teile.length ? ` · ${teile.join(" · ")}` : "";
}

// ------------------------------------------------------------
//  R4 · 12.2 — RATTACHER une cloche V1 au signal V2 de la même Schicht, seulement si les IDENTIFIANTS concordent
//  (jamais par texte). Cloche d'absence (bestaetigung/absenz.js) : « abwesenheit-konflikt[-ma]:<Woche>:b<Block>:t<Tag>:p<n> »
//  ↔ Schicht V2 « <Woche>|<Block>|<Tag> ». Une cloche du même type SANS identifiant (avant la clé) n'est pas rattachée :
//  elle est comptée « ohne Schicht-Kennung ». Aucun motif lu : seuls l'id et le type.
// ------------------------------------------------------------
const GLOCKE_ID = /^abwesenheit-konflikt(?:-ma)?:(.+):b(\d+):t(\d+):p\d+$/;
export const ZUORDENBARE_TYPEN = Object.freeze(["abwesenheit_konflikt"]);
/** → { jeEngagement: { [engagementId]: [ids] }, ohneKennung: n, gelesen } ; liste non lue (null) : gelesen false, rien. */
export function glockeZuordnen(glocke) {
  if (!Array.isArray(glocke)) return { jeEngagement: {}, ohneKennung: 0, gelesen: false };
  const jeEngagement = {};
  let ohneKennung = 0;
  for (const n of glocke) {
    if (!n || !ZUORDENBARE_TYPEN.includes(n.typ)) continue;
    const m = GLOCKE_ID.exec(txt(n.id));
    if (!m) { ohneKennung += 1; continue; }
    const e = `${m[1]}|${m[2]}|${m[3]}`;
    (jeEngagement[e] || (jeEngagement[e] = [])).push(txt(n.id));
  }
  return { jeEngagement, ohneKennung, gelesen: true };
}
