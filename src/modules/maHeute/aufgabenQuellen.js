// ============================================================
//  08.11.2026 · LAUF 4 · MA-2 — les SOURCES de la liste à faire de Heute,
//  en un seul calcul partagé par la liste (HeuteAufgabenQuellen) et par
//  « Heute frei » (HeuteFreiQuellen : le compte des Fristen du jour), plus
//  la lecture des cartes Für dich. Hooks seuls (pas de composant).
// ============================================================
import { offenMerken } from "./offenMerken1224.js";
import { praesenzUngelesen } from "./praesenzUngelesen.js"; import { berlinWand } from "../../lib/zeitBerlinMa1218.js";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../i18n.js";
import { fgOffen, verfuegbarkeitOffen } from "./logic.js"; import { ohneAbgefahrene, fgFrist } from "./fgAbgefahren.js"; import { fahrtenOhneAbwesenheit } from "./ohneAbwesenheit.js";   // AUDIT2-1113 FG du jour partie
import { useKraftstoff } from "../kraftstoff/hooks.js";
import { tankUebersicht, anfrageTitel } from "../kraftstoff/tankHeld.js";
import { fahrgemeinschaftenRepository } from "../fahrgemeinschaft/repository.js";
import { isoDay, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { useAnschlaege } from "../anschlaege/hooks.js";
import { anforderungenRepository, fuerDichGruppiert } from "../anforderungen/anforderungen.js";
import { fuerDichAnsicht } from "../anforderungen/fuerDichAnsicht.js";
import { psaFuer } from "../../lib/psa.js";
import { belegFehltSeitTagen } from "../kraftstoff/logic.js";
import { gruppenServer } from "../chat/gruppen.js"; import { lesbarAn } from "../../lib/lesbarErledigt1215.js";
import { lnRepository } from "../ln/repository.js"; import { zeigen } from "../zwillingNeu/kern/zeigen.js";
import { zeitenAufgaben, zeitenNachSchichtAn } from "./zeitenNachSchicht1223.js"; import { usePaletteSaatBereit } from "../ma-design/paletteSaat.js"; import { einStandAn } from "../zwillingMa/beiDir1222.js"; import { useEinStand } from "../zwillingMa/EinStand1222.jsx";

/** Le contact d'Einweisung du Zusatz → le mot de la ligne (« Einweisung SAS »). */
const EINWEISUNG_ART = { einweisung_sas: "SAS", einweisung_flapo: "FLAPO" };

/** Le Profil grandit après l'ouverture : la section demandée reste sous les yeux jusqu'au calme, ou jusqu'au premier toucher. */
const insProfil = (onProfil, anker) => { onProfil(anker); zeigen([], { stelle: anker }); };

/** « Di., 10.11. » : le jour court de la palette (jamais l'ISO). */
export function tagKurz(iso) {
  const roh = String(iso || ""); const d = new Date(`${(roh.length > 10 && berlinTag(roh)) || roh.slice(0, 10)}T12:00:00`);   // H2 : un instant se lit au jour de Berlin, pas d'UTC
  if (Number.isNaN(d.getTime())) return String(iso || "");
  return `${d.toLocaleDateString("de-DE", { weekday: "short" }).replace(/\.?$/, ".")}, ${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }).replace(/\.?$/, ".")}`;
}

/** L'Unterweisung ouverte de Team (heute-*.png « Unterweisung lesen und bestätigen » / « Arbeiten im Gleisbereich ·
 *  im Team » / « bis Di., 10.11. ») : un groupe `unterweisung` de team_gruppen_meine (gruppenServer.meine, le store de
 *  Team B1-r4, lu sans rien écrire) qui attend encore ma confirmation (offen > 0). Le thème : `thema`, sinon le dernier
 *  message sans son préfixe « Unterweisung: », sinon le nom du groupe ; la Frist : `frist` (ISO), sinon « offen ».
 *  Aucun groupe ouvert → null (la ligne retombe sur l'Aushang du Schwarzes Brett). */
export function teamUnterweisung(antwort) {
  const gs = antwort && Array.isArray(antwort.gruppen) ? antwort.gruppen : [];
  const offen = gs.filter((g) => g && g.typ === "unterweisung" && Number(g.offen) > 0)
    .sort((a, b) => String(a.frist || "9999").localeCompare(String(b.frist || "9999")));
  const g = offen[0];
  if (!g) return null;
  const letzte = g.letzte && g.letzte.text ? String(g.letzte.text).replace(/^\s*Unterweisung:\s*/i, "") : "";
  const thema = String(g.thema || letzte || g.name || "").trim();
  return { id: "team-unterweisung", gruppeId: g.id, g: 1, ic: "lernen", ton: "info", verb: "Unterweisung lesen und bestätigen",
    zahl: offen.length > 1 ? offen.length : null,
    sub: [thema || null, tt("im Team")].filter(Boolean).join(" · "),
    due: g.frist ? `${tt("bis")} ${tagKurz(g.frist)}` : "offen" };
}

/** Les lignes de la liste à faire, lues des sources de la maquette ; chaque `on…` est une porte de l'hôte.
 *  Un seul calcul, partagé par la liste (HeuteAufgabenQuellen) et par « Heute frei » (le compte des Fristen du jour). */
/** DÉCIDÉ A 08:54Z, borné A 09:09Z (prod aussi) : dans HEUTE & MORGEN et SPÄTER, à urgence égale, le plus ancien d'abord. « À urgence égale » :
 *  les lignes qui portent une date `seit` (envoi ou création : le LN montré, le Tankbeleg envoyé) — des retards datés.
 *  Elles s'échangent entre LEURS places, du plus ancien au plus récent ; les autres lignes ne bougent pas. */
export function aeltesteZuerst(liste = []) {
  const L = [...liste];
  // A 09:09Z : en g 1 et g 2 seulement ; DRINGEND garde l'ordre par type (LN puis Tankbeleg).
  for (const g of new Set(L.map((z) => z && (z.g ?? 1)).filter((g) => g !== 0))) {
    const pos = L.map((z, i) => (z && (z.g ?? 1) === g && z.seit ? i : -1)).filter((i) => i >= 0);
    const sortiert = pos.map((i) => L[i]).sort((a, b) => String(a.seit).localeCompare(String(b.seit)));
    pos.forEach((i, k) => { L[i] = sortiert[k]; });
  }
  return L;
}

/** Lu, ou lu tout à l'heure et la relecture est tombée (25.12, vu au banc : sans réseau, revenir sur « Heute » laissait un squelette sans fin à la place de la liste et de ses boutons). */
export const nochDa = (q) => !!q && (q.status === "success" || q.isSuccess === true || q.data !== undefined);
export function useHeuteAufgaben({ basis = [], basisErledigt = 0, basisGelesen = false, me, name, verf, psaq = {}, anwesen = {}, heute = [],
  mappe = null, istSakra = false, jetzt, onTab, onSchicht, onProfil, onAushaenge, sd = null, zusatzFuer = null, nurLesen = false, onTeamGruppe = null, ist = null, abwesend = null }) {
  const zeit = jetzt || new Date();
  const kf = useKraftstoff(me);
  const leser = useMemo(() => ({ istDispo: false, istSakra: !!istSakra, id: (me && me.id) || null, name: (me && me.name) || name || "" }), [me, istSakra, name]);
  const aushaengeOffen = useAnschlaege(leser).ungelesen || 0;
  const zumBrett = onAushaenge || (() => { try { const el = document.querySelector('[data-anker="mitarbeiter-schwarzes-brett"]'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* rien */ } });
  // team_gruppen_meine lit auth.uid() : en vue empruntée (viewAs), AUCUN appel (comme Für dich).
  const gruppenQ = useQuery({ queryKey: ["team-gruppen-meine", "heute"], queryFn: () => gruppenServer.meine().catch(() => qc.getQueryData(["team-gruppen-meine", "heute"]) ?? null), enabled: !nurLesen });   // 25.12 : une relecture tombée n'efface pas ce qui a été lu
  const fgQ = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  // « Lu » = toutes les sources datées sont là : Mappe + LN (basisGelesen, la règle de tunLeer chez l'hôte),
  // Fahrgemeinschaft et Kraftstoff réussis. L'état du Kraftstoff se lit au cache (même clé que useKraftstoff).
  const qc = useQueryClient();
  // n°39 (interaktion.invalidation-clefs) : la Unterweisung se confirme dans Team (TeamGruppen, son propre état), pas ici.
  // Au retour sur Heute, la ligne doit déjà être partie — pas après staleTime (30 s) ni le balayage des 15 s : Heute
  // invalide SA clé à chaque montage. Jamais en vue empruntée (rien n'y est lu).
  useEffect(() => { if (!nurLesen) qc.invalidateQueries({ queryKey: ["team-gruppen-meine"] }, { cancelRefetch: false }); }, [qc, nurLesen]);
  const kfStatus = qc.getQueryState(["kraftstoff", "uebersicht", (me && me.id) || "?"]);
  // C 11:06Z : la Unterweisung de Team (team_gruppen_meine) compte aussi — sauf en vue empruntée, où elle n'est jamais lue.
  // A 12:28Z (css 9nzm, S1) : le Leistungsnachweis aussi. L'hôte (useMaLnOffen) rend une liste — vide — avant que
  // state:ln soit lu, donc basisGelesen passait vrai ~600 ms trop tôt (« 3 offen · 0/3 » puis « 4 offen · 0/4 »).
  // La même lecture, la même clé, le même cache que l'hôte (useMaLnOffen / useSakraLn) : aucun appel de plus.
  const lnQ = useQuery({ queryKey: ["ln", "state"], queryFn: () => lnRepository.list() });
  // A 13:44Z (DEV palette seulement) : les documents du monde palette se sèment après le montage ; toujours vrai ailleurs.
  const saatBereit = usePaletteSaatBereit();
  const gelesen = (!lesbarAn() || nurLesen || gruppenQ.data != null) && !!basisGelesen && saatBereit && nochDa(lnQ) && nochDa(fgQ) && nochDa(kfStatus) && (nurLesen || nochDa(gruppenQ));
  const { liste, erledigt } = useMemo(() => {
    // L'ordre de la palette (heute-*.png), le même dans chaque groupe : les documents, la Schicht (PSA, Einweisung,
    // Präsenz), les LN manquants, puis Unterweisung, Fahrgemeinschaft, Tankbeleg, et les Schichten à confirmer.
    const vorne = basis.filter((z) => z && z.id === "unterschreiben");
    const hinten = basis.filter((z) => z && z.id !== "unterschreiben");
    const L = [...vorne]; let done = basisErledigt;
    const vorBeginn = (s) => { if (s.vortag) return false; const m = /^(\d{1,2}):(\d{2})/.exec(s.von || ""); const w = berlinWand(zeit); return m ? w.getHours() * 60 + w.getMinutes() < +m[1] * 60 + +m[2] : true; };
    const zs = zeitenNachSchichtAn() ? zeitenAufgaben({ heute, ist, zeit, onSchicht, tt }) : null; done += zs ? zs.erledigt : 0;
    const schicht = zs ? [...zs.zeilen] : [], einweisungen = [];
    for (const ms of (mappe && Array.isArray(mappe.schichten) ? mappe.schichten : [])) {
      const e = ms && ms.einweisung && ms.einweisung.einweisung;
      // Une Einweisung obligatoire soldée (Nachweis erhalten) est le geste du jour déjà fait (« ✓ 1 heute erledigt »).
      if (e && e.pflicht && !e.offen) { done++; continue; }
      if (!(e && e.offen && e.pflicht)) continue;
      // « Einweisung SAS · 06:45 » / « am Stellwerk · MA-3 · Pflicht für diese Schicht » / « geplant » : l'Einweisung du
      // Zusatz (zeit) et son contact (art einweisung_sas / _flapo, name, ort) ; un champ absent se tait.
      const roh = (typeof zusatzFuer === "function" && ms.einsatz ? zusatzFuer(ms.einsatz) : null) || {};
      const ew = (roh && roh.einweisung) || {};
      const wer = (Array.isArray(roh.kontakte) ? roh.kontakte : []).find((k) => k && /^einweisung_/.test(k.art || "")) || {};
      const um = ew.zeit || wer.zeit || "";
      einweisungen.push({ id: "einweisung-" + ((ms.einsatz && ms.einsatz.id) || ""), g: 0, ic: "lernen", ton: "info",
        verb: [tt("Einweisung"), EINWEISUNG_ART[wer.art] || ""].filter(Boolean).join(" ") + (um ? ` · ${um}` : ""),
        sub: [wer.ort ? `${tt("am")} ${wer.ort}` : null, wer.name || null, tt("Pflicht für diese Schicht")].filter(Boolean).join(" · "),
        due: e.status === "geplant" ? "geplant" : (e.label || "Pflicht"),
        tuer: () => { try { const el = document.querySelector('[data-anker="sakra-mappe-einweisung-stand"],[data-anker="sakra-mappe"]'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ } } });
    }
    for (const s of heute) {
      // A 15:43Z (DÉCIDÉ, remplace L3 36b808c3a5) : c'est l'image qui fait foi (heute-nach.png). Une PSA ou une Präsenz
      // jamais confirmée reste DUE après la fin de la Schicht — sinon l'app cache une obligation non remplie. Ce qui
      // disparaît, c'est ce qui a été FAIT (psaq / anwesen), à toute heure.
      if (psaq && psaq[s.id]) done++;
      else {
        // « 8 Punkte · 150 SA » : les pièces de PSA que la fonction demande (psaFuer, comme le volet PSA de la Schicht).
        const punkte = psaFuer(sd, s.funktion, s.zweitfunktion).length;
        schicht.push({ id: "psa-" + s.id, g: vorBeginn(s) ? 0 : 1, ic: "psa", ton: "gelb", verb: "PSA & Kleidung bestätigen",
          sub: [punkte ? `${punkte} ${tt("Punkte")}` : s.baustelle, s.funktion, tt("sonst fehlt dein Nachweis für diese Schicht")].filter(Boolean).join(" · "), due: vorBeginn(s) ? (s.von ? `vor ${s.von}` : "vor Beginn") : "offen", tuer: onSchicht ? () => onSchicht({ ...s, abschnitt: "psa" }) : null });   // V-19 (ba-01) : la section PSA, pas le haut de la feuille
      }
      if (s.binSakra && s.team.length) {
        const gemeldet = s.team.filter((t) => anwesen && anwesen[t.id]).length;
        if (gemeldet < s.team.length) schicht.push({ id: "praesenz-" + s.id, g: 0, ic: "team", ton: "gelb", verb: "Präsenz deines Teams melden",
          sub: `${tt("Zeiterfassung — mein Team")} · ${praesenzUngelesen(anwesen) ? tt("nicht geladen") : `${gemeldet} ${tt("von")} ${s.team.length}`}`, due: "Schichtbeginn", tuer: onSchicht ? () => onSchicht(s) : null });
        else done++;
      }
    }
    // L'Einweisung se fait avant le début : elle vient après la PSA et avant la Präsenz (heute-vor.png).
    const iPraesenz = schicht.findIndex((z) => z.id.startsWith("praesenz-"));
    schicht.splice(iPraesenz < 0 ? schicht.length : iPraesenz, 0, ...einweisungen);
    L.push(...schicht);
    const tu = nurLesen ? null : teamUnterweisung(gruppenQ.data);
    if (tu) L.push({ ...tu, tuer: onTeamGruppe ? () => onTeamGruppe(tu.gruppeId) : (onTab ? () => onTab("chat") : null) });
    else if (aushaengeOffen > 0) L.push({ id: "unterweisung", g: 1, ic: "brett", ton: "info", verb: "Unterweisung lesen und bestätigen", zahl: aushaengeOffen > 1 ? aushaengeOffen : null,
      sub: tt("Schwarzes Brett"), due: "offen", tuer: zumBrett });
    const fg = fahrtenOhneAbwesenheit(ohneAbgefahrene(fgOffen(fgQ.data, { maId: (me && me.id) || "", name, heuteIso: isoDay(zeit) }), zeit), abwesend, name);   // AUDIT2-1113 : sous l'interrupteur heute:fg_abgefahren_weg, la voiture du jour partie n'est plus « Ich komme? »
    // « Di., 10.11. · MA-14 fährt · Abfahrt 06:15 » : le jour court, qui conduit, le départ (fixé, sinon recommandé —
    // comme FgVorschlaege qui préremplit abfahrtZeit par abfahrtEmpfohlen ; FIX-HEUTE A 18:02Z).
    if (fg.length) L.push({ id: "fg", bezug: { fgId: fg[0].id, datum: fg[0].datum, baustelle: fg[0].baustelle }, g: 1, ic: "auto", ton: "gelb", verb: "Fahrgemeinschaft: Ich komme?", zahl: fg.length > 1 ? fg.length : null,
      sub: [tagKurz(fg[0].datum), fg[0].fahrer && fg[0].fahrer.name ? (((me && me.id) && fg[0].fahrer.maId === me.id) || fg[0].fahrer.name === name ? tt("Du fährst") : `${fg[0].fahrer.name} ${tt("fährt")}`) : null, (fg[0].abfahrtZeit || fg[0].abfahrtEmpfohlen) ? `${tt("Abfahrt")} ${fg[0].abfahrtZeit || fg[0].abfahrtEmpfohlen}` : null].filter(Boolean).join(" · "),
      ...(String(fg[0].datum || "").slice(0, 10) > berlinTagPlus(isoDay(zeit), 1) ? { due: `${tt("bis")} ${tagKurz(berlinTagPlus(String(fg[0].datum).slice(0, 10), -1))}`, heute: false } : { due: fgFrist(fg[0], zeit), heute: true }), tuer: onProfil ? () => insProfil(onProfil, "mitarbeiter-fahrgemeinschaft") : null });
    L.push(...hinten.filter((z) => (z.g ?? 1) === 0));
    const tank = tankUebersicht({ anfragen: kf.anfragen, jetzt: zeit });
    if (tank.fehlt.length) {
      const f0 = tank.fehlt[0]; const a0 = f0.anfrage || {}; const t0 = a0.transaktion || {};
      const tage = belegFehltSeitTagen(a0, zeit);
      const betrag = Number.isFinite(Number(t0.betrag)) && t0.betrag !== null && t0.betrag !== "" ? `${Number(t0.betrag).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` : null;
      // « Tankbeleg seit einer Woche offen » / « KA-118 · 68,40 € gesendet am Mo., 02.11. · +1 weiterer » / « seit 7 Tagen ».
      // Le numéro KA n'est montré que s'il existe (champ serveur à venir) : rien d'inventé.
      L.push({ id: "tankbeleg", g: f0.stufe.dringend ? 0 : 1, ic: "beleg", ton: "rot",
        verb: tage != null && tage >= 7 ? "Tankbeleg seit einer Woche offen" : "Tankbeleg fehlt",
        sub: [a0.nummer || null, [betrag, t0.gesendetAm ? `${tt("gesendet am")} ${tagKurz(t0.gesendetAm)}` : null].filter(Boolean).join(" ") || null,
          tank.fehlt.length > 1 ? `+${tank.fehlt.length - 1} ${tt(tank.fehlt.length === 2 ? "weiterer" : "weitere")}` : null].filter(Boolean).join(" · ") || [anfrageTitel(a0), tt(f0.stufe.titel)].join(" · "),
        due: tage != null ? `${tt("seit")} ${tage} ${tt(tage === 1 ? "Tag" : "Tagen")}` : (f0.stufe.dringend ? "überfällig" : "offen"),
        seit: t0.gesendetAm || a0.createdAt || null, tuer: onTab ? () => onTab("tank") : null });
    }
    L.push(...hinten.filter((z) => (z.g ?? 1) !== 0));
    // DÉCIDÉ A 08:54Z (prod aussi) : un jour sans Schicht, c'est le jour pour la pflegen → HEUTE & MORGEN ; sinon SPÄTER.
    if (verfuegbarkeitOffen(verf, me && me.id, zeit)) L.push({ id: "verfuegbarkeit", g: Array.isArray(heute) && heute.length ? 2 : 1, ic: "inbox", ton: "info", verb: "Verfügbarkeit pflegen",
      sub: tt("Nächste 3 Wochen · im Profil"), due: "kein Termin", tuer: onProfil ? () => insProfil(onProfil, "ma-verfuegbarkeit") : null });
    return { liste: aeltesteZuerst(L), erledigt: done };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basis, basisErledigt, kf.anfragen, fgQ.data, gruppenQ.data, nurLesen, verf, psaq, anwesen, heute, mappe, aushaengeOffen, name, me, sd, zusatzFuer, ist, abwesend]);
  // PLAN 22.12 (AU-4.2c, planspiel:plan_konzept_1222) : « bei dir » se compte UNE fois, pour Heute et pour « Mein digitaler Zwilling ». AUS : ein = null.
  const ein = useEinStand({ an: einStandAn() && !nurLesen, aufgaben: liste, gelesen, person: (me && me.id) || "", zeit, tueren: { chat: onTab ? () => onTab("chat") : null, profil: onProfil ? (anker) => insProfil(onProfil, anker) : null, schicht: onSchicht || null } });
  if (!nurLesen) offenMerken((me && me.id) || "", ein ? ein.zeilen : liste, ein ? gelesen && ein.bereit : gelesen);   // S1 24.12 : Josan lit cette liste-ci, pas une deuxième
  if (ein) return { liste: ein.zeilen.map((z) => ({ ...z, id: `${z.id}-ein` })), erledigt, gelesen: gelesen && ein.bereit };   // « -ein » : la carte du même sujet reste à côté, la ligne aussi, sinon les deux nombres divergent
  return { liste, erledigt, gelesen };
}

/** Lit les cartes Für dich, ou rien. `aktiv` faux (vue empruntée : nurLesen = viewAs) → AUCUN appel :
 *  team_fuer_dich_lesen lit auth.uid(), soit le compte connecté et non le MA regardé. Rend le nettoyage. */
export function fuerDichLaden({ repo = anforderungenRepository, aktiv = true, setzen }) {
  if (!aktiv) { setzen(null); return () => {}; }
  let tot = false;
  Promise.resolve().then(() => repo.fuerDich())
    .then((l) => {
      if (tot) return;
      // La carte de fuerDichAnsicht, plus la Frist du serveur (faelligkeit.frist) : « heute » se juge au jour, pas à l'étiquette.
      const frist = new Map(fuerDichGruppiert(l).flatMap((g) => g.punkte).map((p) => [p.id, (p.faelligkeit && p.faelligkeit.frist) || null]));
      setzen(fuerDichAnsicht(l).gruppen.flatMap((g) => g.karten).map((k) => ({ ...k, frist: frist.get(k.id) || null })));
    })
    .catch(() => { if (!tot) setzen(null); });
  return () => { tot = true; };
}

/** Les cartes Für dich (ou null si illisible, ou en vue empruntée). */
export function useFuerDichKarten(repo = anforderungenRepository, aktiv = true) {
  const [karten, setKarten] = useState(null);
  useEffect(() => fuerDichLaden({ repo, aktiv, setzen: setKarten }), [repo, aktiv]);
  return karten;
}
