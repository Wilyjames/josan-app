// ============================================================
//  K-R40 · teamZeitraum.js (compte 3, 19.12.2026) — LES DATES QUI CONVIENNENT À L'ÉQUIPE ENTIÈRE (concept 7.7, R40-R41).
//  Une équipe indivisible n'existe qu'un jour où TOUS ses membres sont libres ; « deux jours-personnes dispersés » ne font
//  aucune équipe (R40 : 0 Std. prêtes sur 16). Pour plusieurs jours indissociables, il faut `tageNoetig` jours CONSÉCUTIFS
//  tous communs (le séjour entier, continuité d'équipe). Le premier manque de chaque jour est nommé.
//  Sources (lues par l'appelant, jamais ici) :
//   · absences : le juge de la maison `abwesenheitAm({ antraege }, ma, iso)` INJECTÉ (même contrat que
//     personal/lesen/personenLesen.js) ; SEUL son oui/non compte → « Abwesend », jamais un motif. Non lu → « nicht gelesen »
//     pour chaque personne-jour, et aucun jour n'est déclaré commun (jamais un faux « frei ») ;
//   · `eingeplant` : { [personId]: [iso] } les jours déjà tenus au plan (null = non lu, alors non contrôlé et dit).
//  PUR : aucune horloge, aucun réseau, aucune paie ; les entrées ne sont jamais modifiées (R41 : le plan ne change pas).
//  Jours civils ISO (kern/zeit.js plusTage, en UTC) : minuit et changement d'heure sans effet sur la liste des jours.
// ============================================================
import { plusTage, istIsoTag } from "../kern/zeit.js";
import { nennen, sichtbareTeam } from "./namen.js";

export const MAX_TAGE = 400;
export const ZEITRAUM_TEXT = Object.freeze({
  ABWESEND: "Abwesend",
  EINGEPLANT: "schon eingeplant",
  NICHT_GELESEN: "nicht gelesen",
  AUSSERHALB: "außerhalb des Projektzeitraums",
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const datumDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : "—"; };
export const tagDe = (iso) => (istIsoTag(iso) ? `${WT[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${datumDe(iso)}` : "—");

/** Les jours de `von` à `bis` INCLUS (au plus MAX_TAGE). */
export function tageVonBis(von, bis) {
  if (!istIsoTag(von) || !istIsoTag(bis) || bis < von) return [];
  const out = [];
  for (let d = von; d <= bis && out.length < MAX_TAGE; d = plusTage(d, 1)) out.push(d);
  return out;
}

/**
 * @param e.team          [{ id, name }]   les membres (ids du plan = maId)
 * @param e.von, e.bis    la période cherchée (ISO, incluses)
 * @param e.tageNoetig    jours consécutifs indissociables (défaut 1)
 * @param e.stundenJeTag  Std. par personne et par jour (défaut 8)
 * @param e.projektTage   [iso] | null   jours admis par le projet (R41 : « limiter le projet au mardi »)
 * @param e.antraege, e.abwesenheitAm    source des absences (voir en-tête)
 * @param e.eingeplant    { [id]: [iso] } | null
 * @param e.weitere, e.quellenDazu, e.ungelesen, e.texteDazu   D2/D4 (ansicht/teamEcran1219/regeln1222.js) ; absents = le calcul d'avant
 * @param e.akteur        { drole | droles, maId }  — règle des noms (namen.js)
 */
export function teamZeitraum(e = {}) {
  const akteur = e.akteur || null;
  const team = sichtbareTeam(e.team, akteur);
  const tage = tageVonBis(txt(e.von), txt(e.bis));
  const noetig = Math.max(1, Math.trunc(Number(e.tageNoetig)) || 1);
  const stdTag = Number.isFinite(Number(e.stundenJeTag)) && Number(e.stundenJeTag) > 0 ? Number(e.stundenJeTag) : 8;
  const projekt = Array.isArray(e.projektTage) ? new Set(e.projektTage.map(txt)) : null;
  const abwGelesen = Array.isArray(e.antraege) && typeof e.abwesenheitAm === "function";
  const planGelesen = e.eingeplant != null && typeof e.eingeplant === "object";
  const quellen = { Abwesenheiten: abwGelesen ? "gelesen" : "nicht gelesen", Wochenplan: planGelesen ? "gelesen" : "nicht gelesen", ...(e.quellenDazu || {}) };
  const alles = abwGelesen && !e.ungelesen;   // une source obligatoire non lue : aucun jour confirmé, jamais un faux 0

  const zeilen = tage.map((iso) => {
    const konflikte = [];
    let frei = 0;
    for (const p of team) {
      const id = txt(p.id);
      let was = null;
      if (!abwGelesen) was = ZEITRAUM_TEXT.NICHT_GELESEN;
      else {
        let abw = false;
        try { abw = !!e.abwesenheitAm({ antraege: e.antraege }, { id, maId: id, name: txt(p.name) }, iso); } catch { abw = null; }
        if (abw === null) was = ZEITRAUM_TEXT.NICHT_GELESEN;
        else if (abw) was = ZEITRAUM_TEXT.ABWESEND;   // l'objet du juge n'est pas lu : jamais un motif
        else if (planGelesen && Array.isArray(e.eingeplant[id]) && e.eingeplant[id].map(txt).includes(iso)) was = ZEITRAUM_TEXT.EINGEPLANT;
        else if (typeof e.weitere === "function") was = e.weitere(id, iso);
      }
      if (was) konflikte.push({ wer: nennen(p, akteur), was });
      else frei += 1;
    }
    const imProjekt = !projekt || projekt.has(iso);
    const alleFrei = team.length > 0 && frei === team.length;
    return { iso, tag: tagDe(iso), frei: alles ? frei : null, imProjekt, alleFrei, gemeinsam: alleFrei && imProjekt, konflikte,
      ersterMangel: !imProjekt ? ZEITRAUM_TEXT.AUSSERHALB : konflikte.length ? `${konflikte[0].wer}: ${konflikte[0].was}` : "" };
  });

  // fenêtres : `noetig` jours consécutifs, tous communs
  const fenster = [];
  for (let i = 0; i + noetig <= zeilen.length; i += 1) {
    const stueck = zeilen.slice(i, i + noetig);
    if (stueck.every((z) => z.gemeinsam)) fenster.push({ von: stueck[0].iso, bis: stueck[noetig - 1].iso,
      text: noetig === 1 ? tagDe(stueck[0].iso) : `${tagDe(stueck[0].iso)} – ${tagDe(stueck[noetig - 1].iso)}` });
  }
  const personentage = alles ? zeilen.reduce((s, z) => s + z.frei, 0) : null;   // non lu : null, jamais 0
  const stundenGefragt = R1(team.length * noetig * stdTag);
  const zustand = !team.length || !tage.length ? "keine_eingabe" : !alles ? "nicht gelesen" : fenster.length ? "moeglich" : "keine_loesung";
  const texte = [];
  const zeitraum = `${datumDe(txt(e.von))}–${datumDe(txt(e.bis))}`;
  if (zustand === "keine_eingabe") texte.push("Kein Team oder kein Zeitraum angegeben.");
  else if (zustand === "nicht gelesen") texte.push(`${abwGelesen ? e.ungelesen : "Abwesenheiten"} nicht gelesen — kein gemeinsamer Termin bestätigt (${zeitraum}).`);
  else if (zustand === "moeglich") texte.push(`Gemeinsame Termine für das ganze Team (${team.length} ${team.length === 1 ? "Person" : "Personen"}): ${fenster.map((f) => f.text).join(" · ")}`);
  else texte.push(`Kein gemeinsamer Termin für das ganze Team (${team.length} ${team.length === 1 ? "Person" : "Personen"}) im Zeitraum ${zeitraum}.`);
  if (zustand !== "keine_eingabe") {
    if (alles) {
      texte.push(`${personentage} Personentage frei — getrennte Angabe, keine Teamaussage.`);
      texte.push(`${zustand === "moeglich" ? stundenGefragt : 0} von ${stundenGefragt} Std. bereit.`);
    } else {
      texte.push("Personentage frei: nicht gelesen.");
      texte.push(`Std. bereit: nicht gelesen (${stundenGefragt} Std. angefragt).`);
    }
    if (!planGelesen) texte.push(`Wochenplan nicht gelesen — schon eingeplante Tage nicht geprüft.`);
    if (Array.isArray(e.texteDazu)) texte.push(...e.texteDazu);
    for (const z of zeilen) if (!z.gemeinsam && z.ersterMangel) texte.push(`${z.tag}: ${z.ersterMangel}`);
  }
  return Object.freeze({ zustand, quellen, personen: team.length, tage: zeilen, fenster, personentage, stundenGefragt,
    stundenBereit: !alles ? null : zustand === "moeglich" ? stundenGefragt : 0, texte });
}
