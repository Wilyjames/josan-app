// ============================================================
//  Message du plan de la semaine envoyé au Mitarbeiter (WhatsApp / Mitteilung).
//
//  Wortlaut 24.07 : « meme l export whassap pour donner le schicht au
//  mitarbeiter tu n as pas tester .. toutes les fonctions de l application
//  doivent etre tester dans un workflow reel ».
//
//  Ce texte était construit à l'intérieur d'App.jsx, donc **impossible à
//  vérifier** : c'est pourtant le document que le salarié lit sur son
//  téléphone pour savoir où et quand il travaille. Une ligne fausse ici, et
//  quelqu'un se présente au mauvais endroit — sans qu'aucune alerte ne le dise.
//  La fonction est déplacée ici À L'IDENTIQUE (même sortie, caractère pour
//  caractère) pour pouvoir être testée.
// ============================================================
import { DAYS, dayDate, revDate, isoWeek } from "./dates.js";
import { fmtH, gleicherName, namensSchluessel } from "./format.js";
import { maByName } from "./lohn.js";
// DÉFAUT n°270 : la question « cette Schicht a-t-elle encore lieu ? » a UN
// seul juge dans cette application — `niemandVorOrt` — et neuf modules le
// consultent déjà (schichtTor, Anträge, Dateien, Fahrgemeinschaft, Kraftstoff,
// Material via `keinMaterialAusgang`, Projekte, Unterkunft). Le message envoyé
// au Mitarbeiter, lui, ne le consultait pas.
import { sakraOf, niemandVorOrt } from "./woche.js";
// 12.10.2026 — les mots du Zusatz (contacts, Einweisung) sont ceux de l'écran
// du Kasten, importés et jamais recopiés : deux copies divergeraient.
import { KONTAKT_LABEL, EINWEISUNG_LABEL } from "../modules/einsatzsteuerung/zusatz.js";
// n°64 : un Treffpunkt peut être une adresse OU un lien de carte. Le message
// ne doit porter le lien qu'UNE fois, sur sa propre ligne, et jamais encodé
// dans une autre URL.
import { treffpunktTeile, treffpunktRoute } from "./treffpunkt.js";
import { tt, ttFor } from "../i18n.js";

// ============================================================
//  DÉFAUT n°270 — LE MESSAGE ENVOYAIT QUELQU'UN SUR UN CHANTIER ANNULÉ.
//
//  Mesuré en production le 19.08 (KW 34, Do 20.08, P-TEST17-STORNO), la MÊME
//  journée dans deux états, à deux clics l'un de l'autre :
//      Wochenplan .......... « AUSFALL · BEZAHLT » sur la case
//      message WhatsApp .... « 🏗 P-TEST17-STORNO — 100 SI · 🕒 07:00-15:00
//                              · 🧰 Material: P-N270-Warnkegel ×3 (LKW 7) »
//  Caractère pour caractère le texte d'une journée normale. C'est le document
//  que le salarié lit sur son téléphone pour savoir où il travaille.
//
//  L'écran filtrait pourtant bien sur le statut — mais avec la MAUVAISE règle,
//  celle contre laquelle `niemandVorOrt` prévient noir sur blanc :
//  `statusWirkung(...).zaehlt` rend TRUE pour « Ausfallschicht bezahlt ». Un
//  Storniert disparaissait donc (mesuré : 2 destinataires → 1, 15:00 h →
//  7:30 h), un Ausfall payé passait entier.
//
//  LE JOUR N'EST PAS SUPPRIMÉ, IL EST NOMMÉ : un Ausfall bezahlt est PAYÉ.
//  L'effacer ferait mentir le message par rapport au bulletin de paie. C'est
//  déjà le choix du plan PDF (`printEinsatzplan` imprime `D.status`) et de la
//  carte in-app du Mitarbeiter (puce `wchip` portant `wirk.label`) : on le
//  reprend ici plutôt que d'en inventer un troisième.
// ============================================================
/** Cette Schicht a-t-elle lieu ? Un seul juge : `niemandVorOrt` (n°270). */
export const findetStatt = (e) => !!e && !niemandVorOrt(e.status);

// ============================================================
//  06.10.2026 — LE MESSAGE PARLE LA LANGUE DE CELUI QUI LE LIT.
//
//  `tt` rend la langue de l'ÉCRAN, donc celle de la Disposition. Le document
//  part pourtant sur le téléphone du Mitarbeiter, dont la fiche porte une
//  langue (`sd.mitarbeiter[].sprache`) que la relance in-app du board lit
//  déjà (`ttFor(m.sprache || "de", …)`). Les deux lecteurs ne sont pas le
//  même homme. Quand la langue du destinataire est connue, c'est elle qui
//  commande ; sinon rien ne change, on garde `tt`.
// ============================================================
const macheT = (sprache) => (sprache ? (s) => ttFor(sprache, s) : tt);
/** 12.10.2026 — Wilfrid : « c'est Bitte kurz bestätigen.. Vielen Dank ». La
 *  dernière demande du plan, une seule phrase pour le texte, la relance,
 *  l'image et son texte d'accompagnement. */
export const PLAN_BITTE = "Bitte kurz bestätigen. Vielen Dank.";
/** La langue de la fiche du destinataire, « » si elle n'est pas renseignée. */
export const spracheVon = (sd, name) => (maByName(sd, name) || {}).sprache || "";
/** « 05.10. » — la date d'un jour de la semaine, telle que le message l'écrit. */
export function tagDatum(monday, d) {
  const dd = dayDate(monday, d);
  return dd ? `${String(dd.getDate()).padStart(2, "0")}.${String(dd.getMonth() + 1).padStart(2, "0")}.` : "";
}

// ============================================================
//  12.10.2026 — LE PLAN EST UN MODÈLE, ET LE TEXTE N'EN EST QU'UNE LECTURE.
//
//  Wilfrid : « retravailler le Inhalt du WhatsApp de telle sorte que ce soit
//  le screenshot du Baustellenkasten avec toutes les infos qui sont dans le
//  texte actuel ; qu'ils reçoivent plutôt une image avec tout, là ils ont
//  rapidement l'info ». L'image et le texte disent la MÊME chose : deux
//  fabricants, ce seraient deux documents qui divergent (la règle que la
//  relance a déjà apprise, ci-dessous). `planModell` rassemble donc ce que le
//  salarié doit savoir, jour par jour ; `planNachricht` le lit en texte, à
//  la virgule près comme avant, et `planBild.js` le dessine.
// ============================================================
const telVon = (sd, n) => { const tm = maByName(sd, n); return (tm && tm.tel) || ""; };

/** Ce que le plan de la semaine d'UN Mitarbeiter dit, jour par jour.
 *  Les mêmes règles que le texte : n°320 (les noms se comparent), n°270 (un
 *  jour annulé est nommé, sans consigne), n°64 (Treffpunkt texte et lien
 *  séparés). Les libellés restent à l'appelant (texte ou image).
 *  `opts.statusVon(e)` : l'état de la réponse lu du tri-état (le juge du board
 *  des Bestätigungen) ; sans lui, `antwort` vaut null et l'image ne prétend
 *  rien — mesuré le 12.10 : lu de la seule porte, un jour « offen » sortait
 *  « bestätigt » quand la porte n'était pas encore posée. */
export function planModell(name, week, eins, wi, hinweise, sd, opts = {}) {
  const m = revDate(week.monday);
  const kw = m ? isoWeek(m) : "?";
  // n°320 : le document que le salarié reçoit sur son téléphone. Une espace
  // surnuméraire dans les Stammdaten et le message partait VIDE.
  const mine = eins.filter((e) => gleicherName(e.name, name));
  // n°270 : l'aperçu comptait les journées annulées comme des Einsätze et
  // additionnait leurs heures. Les deux nombres annoncent un travail à faire.
  const echte = mine.filter(findetStatt);
  const ausfaelle = mine.filter((e) => !findetStatt(e));
  const tage = [];
  for (let d = 0; d < 7; d++) {
    const dayE = mine.filter((e) => e.tag === d);
    if (!dayE.length) continue;
    const datum = tagDatum(week.monday, d);
    const einsaetze = dayE.map((e, i) => {
      const blk = week.blocks[e.block] || {};
      const basis = { tag: d, datum, nr: dayE.length > 1 ? i + 1 : null, baustelle: e.baustelle };
      // n°270 : personne ne va sur le chantier — donc AUCUNE consigne. Pas
      // d'horaire, pas de Treffpunkt, pas de route, pas d'équipe à coordonner,
      // pas de matériel à emporter. Le jour est nommé, avec son statut, et il
      // s'arrête là.
      if (!findetStatt(e))
        return { ...basis, ausfall: (e.wirk && e.wirk.label) || e.status || "Ausfall" };
      const sak = sakraOf(week, e.block, e.tag, sd, eins);
      // 12.10.2026 — Wilfrid : « notifie également la fonction de chaque
      // Mitarbeiter qui accompagnera celui qui travaille à son chantier ». La
      // fonction est celle de SA cellule ce jour-là, la première vue par nom.
      // DEFAUT S077-3 — LE MEME HOMME DEUX FOIS DANS L'EQUIPE, ET LUI-MEME
      // PARMI SES PROPRES CHAUFFEURS.
      //
      // `teamFunktion` et `drivers` se tenaient sur le nom BRUT de la cellule.
      // « Hans Müller » et « hans müller » — une espace en trop, une casse
      // differente, et c'est la saisie courante de deux ecrans differents —
      // etaient deux personnes : l'homme apparaissait DEUX fois dans
      // « 👥 Team », et l'exclusion `!gleicherName(x.name, name)` ne tombait
      // que sur la graphie exacte, donc le destinataire pouvait se lire
      // lui-meme dans son equipe. C'est la loi n°321 de cette maison : la clef
      // d'un nom se fabrique a UN seul endroit, `namensSchluessel`.
      //
      // `drivers` n'etait de plus JAMAIS filtre du destinataire : quand il
      // conduit, la branche `du: true` prend la main et le cachait — mais sous
      // une variante de graphie, `x.auto` le remettait dans « avec … ». Il
      // lisait « 🚗 Fahrgemeinschaft: mit <lui-meme> ».
      //
      // Le nom AFFICHE reste celui de la cellule : la clef sert a reconnaitre,
      // pas a reecrire. La premiere graphie vue garde la main, comme avant.
      const teamFunktion = new Map();
      for (const x of eins)
        if (x.block === e.block && x.tag === d && !gleicherName(x.name, name)
          && !teamFunktion.has(namensSchluessel(x.name)))
          teamFunktion.set(namensSchluessel(x.name), { name: x.name, funktion: x.funktion || "" });
      const team = [...teamFunktion.values()];
      const fahrer = new Map();
      for (const x of eins)
        if (x.block === e.block && x.tag === d && x.auto && !gleicherName(x.name, name)
          && !fahrer.has(namensSchluessel(x.name)))
          fahrer.set(namensSchluessel(x.name), x.name);
      const drivers = [...fahrer.values()];
      // « toutes les infos autour de la Schicht » : le Zusatz du jour (contacts,
      // Einweisung, Betra, SiPla, consignes), tel que le Kasten le garde.
      const z = ((blk.days || [])[d] || {}).z || {};
      return {
        ...basis, ausfall: null,
        funktion: e.funktion, zweitfunktion: e.zweitfunktion || "", uhrzeit: e.uhrzeit || "",
        kunde: e.kunde || "", anr: e.anr || "",
        addr: blk.addr || "",
        // n°64 : le texte du Treffpunkt d'un côté, le lien de l'autre — et une
        // seule fois. Avant : l'URL complète en clair PUIS la même URL encodée
        // dans un `maps/dir/…`, soit deux lignes illisibles dont une morte.
        treffpunkt: treffpunktTeile(e.tp).text || "",
        route: treffpunktRoute(e.tp, blk.addr) || "",
        ap: e.ap || "",
        sakra: sak ? { du: gleicherName(sak.name, name), name: sak.name, tel: sak.tel || "", funktion: sak.funktion } : null,
        team: team.map((p) => ({ name: p.name, tel: telVon(sd, p.name), funktion: p.funktion })),
        fahrzeug: e.auto ? { du: true, mit: [] }
          : drivers.length ? { du: false, mit: drivers.map((n) => ({ name: n, tel: telVon(sd, n) })) } : null,
        material: (blk.mat || []).filter((mm) => +mm.tag === d)
          .map((mm) => ({ name: mm.name, menge: mm.menge || "", standort: mm.standort || "" })),
        kritisch: !!e.kritisch,
        hinweis: (hinweise && hinweise[`${wi}_${e.block}`]) || "",
        artDerArbeit: z.artDerArbeit || "", betra: z.betra || "", sipla: z.sipla || "",
        unterlagen: z.unterlagen || "",
        kontakte: (z.kontakte || []).map((k) => ({ art: KONTAKT_LABEL[k.art] || "Kontakt",
          name: k.name || k.roh || "", tel: k.tel || "", ort: k.ort || "", zeit: k.zeit || "" })),
        einweisung: z.einweisung && (z.einweisung.pflicht || z.einweisung.status || z.einweisung.zeit)
          ? { pflicht: !!z.einweisung.pflicht, status: EINWEISUNG_LABEL[z.einweisung.status] || "",
            zeit: z.einweisung.zeit || "" } : null,
        zusatzHinweise: (z.hinweise || []).map((h) => ({ text: h.text || h.roh || "", kritisch: !!h.kritisch }))
          .filter((h) => h.text),
        bemerkungen: (z.bemerkungen || []).map((b) => b.text || b.roh || "").filter(Boolean),
        // 06.10.2026 — LE JOUR DIT S'IL ATTEND ENCORE UNE RÉPONSE.
        // Le pied du message demande une confirmation pour la semaine ENTIÈRE,
        // depuis toujours. Mais le Wortlaut du 24.07 veut que le Mitarbeiter
        // accepte « de facon individeul », et le tri-état le permet déjà : trois
        // jours confirmés, deux en attente, c'est l'état normal du jeudi. Le
        // document ne nommait pas lesquels — il redemandait tout, ou rien.
        // `unbestaetigt` est posé par la porte (`weekEinsaetze`), une seule fois,
        // pour toute la maison : on le LIT, on ne le recalcule pas.
        unbestaetigt: !!e.unbestaetigt,
        antwort: opts.statusVon ? (opts.statusVon(e) || "offen") : null,
      };
    });
    tage.push({ tag: d, datum, einsaetze });
  }
  return { name, kw: String(kw).padStart(2, "0"), woche: week.tag,
    anzahl: echte.length, stunden: fmtH(echte.reduce((s, e) => s + e.net, 0)),
    ausfaelle: ausfaelle.length, tage };
}

const mitTel = (p) => (p.tel ? `${p.name} (+${p.tel})` : p.name);
/** Un coéquipier : son nom, SA fonction, son numéro. */
export const teamText = (p) => {
  const mehr = [p.funktion, p.tel ? `+${p.tel}` : ""].filter(Boolean).join(" · ");
  return mehr ? `${p.name} (${mehr})` : p.name;
};
/** Un contact du Zusatz : sorte, nom, numéro, lieu, heure. */
export const kontaktText = (k) => [k.name, k.tel, k.ort, k.zeit].filter(Boolean).join(" · ");
/** L'Einweisung du jour : due ou non, son état, son heure. */
export const einweisungText = (w) => [w.pflicht ? "Pflicht" : "", w.status, w.zeit].filter(Boolean).join(" · ");
const materialText = (mm) => `${mm.name}${mm.menge ? ` ×${mm.menge}` : ""}${mm.standort ? ` (${mm.standort})` : ""}`;

/** Message complet du plan hebdomadaire d'UN Mitarbeiter.
 *  `eins` = weekEinsaetze(week) ; `wi` = index de la semaine (clé des Hinweise).
 *  `opts` : `sprache` (langue du destinataire), `kopf` et `fuss` (l'en-tête et
 *  la dernière ligne — la RELANCE réemploie le même corps avec les siens ;
 *  deux fabricants de ce texte, c'est deux documents qui divergent). */
export function planNachricht(name, week, eins, wi, hinweise, sd, opts = {}) {
  const T = macheT(opts.sprache);
  const P = planModell(name, week, eins, wi, hinweise, sd);
  let msg = opts.kopf != null ? opts.kopf
    : `*JOSAN-BAHNBETRIEB · Einsatzplan KW ${P.kw}*\n_${week.tag}_\n*Mitarbeiter:* ${name}\n\n`;
  msg += `*Deine Woche im Überblick:* ${P.anzahl} Einsätze · ${P.stunden} h netto`;
  msg += P.ausfaelle ? ` · ${P.ausfaelle}× ${T("Ausfall")}\n\n` : "\n\n";
  for (const t of P.tage) {
    for (const e of t.einsaetze) {
      const kopf = `*${T(DAYS[t.tag])}, ${t.datum}*${e.nr ? ` (Einsatz ${e.nr})` : ""}`;
      if (e.ausfall) {
        msg += [kopf,
          `🚫 ${T("Fällt aus")} — ${T(e.ausfall)}`,
          `🏗 ${e.baustelle}`,
          `ℹ️ ${T("Bitte nicht anreisen.")}`].join("\n") + "\n\n";
        continue;
      }
      const L = [kopf,
        `🏗 ${e.baustelle} — ${e.funktion}`,
        `🕒 Arbeitszeit: ${e.uhrzeit || "bitte prüfen"}`];
      if (e.kunde || e.anr) L.push(`🧾 ${e.kunde}${e.kunde && e.anr ? " · " : ""}${e.anr ? `A-Nr. ${e.anr}` : ""}`);
      if (e.artDerArbeit) L.push(`🛠 Art der Arbeit: ${e.artDerArbeit}`);
      if (e.addr) L.push(`🗺 Adresse: ${e.addr}`);
      if (e.treffpunkt) L.push(`📍 Treffpunkt: ${e.treffpunkt}`);
      if (e.route) L.push(`➡️ Route: ${e.route}`);
      if (e.ap) L.push(`👤 Ansprechpartner: ${e.ap}`);
      for (const k of e.kontakte) L.push(`📞 ${k.art}: ${kontaktText(k)}`);
      if (e.sakra) {
        L.push(e.sakra.du
          ? `⭐ Du bist Sakra dieser Schicht (${e.sakra.funktion})`
          : `⭐ Sakra: ${e.sakra.name}${e.sakra.tel ? ` (+${e.sakra.tel})` : ""}`);
      }
      if (e.team.length) L.push(`👥 Team: ${e.team.map(teamText).join(", ")}`);
      if (e.fahrzeug && e.fahrzeug.du) L.push("🚗 Fahrzeug: Du fährst (Auto) — bitte Fahrgemeinschaft koordinieren");
      else if (e.fahrzeug) L.push(`🚗 Fahrgemeinschaft: mit ${e.fahrzeug.mit.map(mitTel).join(", ")}`);
      if (e.material.length) L.push(`🧰 Material: ${e.material.map(materialText).join(" · ")}`);
      if (e.einweisung) L.push(`🎓 Einweisung: ${einweisungText(e.einweisung)}`);
      if (e.betra) L.push(`📑 Betra: ${e.betra}`);
      if (e.sipla) L.push(`📐 SiPla: ${e.sipla}`);
      if (e.unterlagen) L.push(`📎 Unterlagen: ${e.unterlagen}`);
      if (e.kritisch) L.push("⚠️ KRITISCHER EINSATZ — besondere Vorsicht!");
      if (e.hinweis) L.push(`⚑ Hinweis: ${e.hinweis}`);
      for (const h of e.zusatzHinweise) L.push(`${h.kritisch ? "⚠️" : "⚑"} ${h.text}`);
      for (const b of e.bemerkungen) L.push(`📝 ${b}`);
      if (e.unbestaetigt) L.push(`❗ ${T("Noch nicht bestätigt")}`);
      msg += L.join("\n") + "\n\n";
    }
  }
  msg += opts.fuss != null ? opts.fuss
    : `${T(PLAN_BITTE)}\n\nJosan-Bahnbetrieb · Disposition`;
  return msg;
}

/** 12.10.2026 — la légende de l'image, quand le téléphone la partage : le
 *  titre et la demande, rien d'autre. Wilfrid : « un texte lunaire qui n'a
 *  rien à voir » — les routes en longues URL noyaient l'image ; l'image porte
 *  tout le plan, la légende ne fait que la nommer. */
export function planBildBegleittext(name, week, eins, wi, hinweise, sd, opts = {}) {
  const T = macheT(opts.sprache);
  const P = planModell(name, week, eins, wi, hinweise, sd);
  // « le titre c'est plutôt Josan-Cockpit » (Wilfrid, 12.10) : celui de l'image
  return `*Josan-Cockpit · Einsatzplan KW ${P.kw}*\n${name}\n\n${T(PLAN_BITTE)}`;
}

// ============================================================
//  06.10.2026 — LA RELANCE EST LE MÊME DOCUMENT, PAS UN RÉSUMÉ.
//
//  Mesuré à l'écran (KW 41, board « Wer hat nicht bestätigt ») : la relance
//  partait avec « • Mo 07:00-15:00 · Bf Offenbach Main » — le jour, l'heure,
//  le chantier, et RIEN d'autre. Pas de Treffpunkt, pas de route, pas
//  d'Ansprechpartner, pas de Sakra, pas d'équipe, pas de matériel, pas de
//  Hinweis. L'homme qu'on relance est précisément celui qui n'a pas encore
//  lu son plan : lui réécrire une ligne par jour, c'est lui demander de
//  confirmer un travail qu'on vient de lui cacher.
//
//  La relance réemploie donc le CORPS du plan — le même fabricant, à la
//  virgule près — et n'en change que l'en-tête (ce qu'on attend, et depuis
//  quel cran d'escalade) et la dernière ligne.
// ============================================================
/** Relance d'UN Mitarbeiter : l'en-tête du rappel + son plan COMPLET.
 *  `wartend` = les Einsätze encore sans réponse (offen/pendeln/geändert). */
export function planErinnerung({ name, week, eins, wi, hinweise, sd, wartend = [], stufe = 1, sprache = "" }) {
  const T = macheT(sprache);
  const m = revDate(week.monday);
  const kw = m ? isoWeek(m) : "?";
  const liste = [...wartend].sort((a, b) => a.tag - b.tag)
    .map((e) => `• ${T(DAYS[e.tag])}, ${tagDatum(week.monday, e.tag)} · ${e.uhrzeit || "?"} · ${e.baustelle || ""}`)
    .join("\n");
  let kopf = `⏰ *${T("Erinnerung")} · JOSAN-BAHNBETRIEB · Einsatzplan KW ${String(kw).padStart(2, "0")}*\n`
    + `_${week.tag}_\n*Mitarbeiter:* ${name}\n\n`;
  if (liste) kopf += `*${T("Wochenplan bestätigen")}* (${wartend.length} ${T("offen")}):\n${liste}\n\n`;
  // Le troisième cran n'est pas un quatrième rappel : c'est le moment où
  // l'Einsatzleitung cherche un remplaçant. Le dire ici évite que l'homme
  // l'apprenne en voyant sa Schicht partir à quelqu'un d'autre.
  if (stufe >= 3) kopf += `❗ ${T("Eskalation Teamleitung")}\n\n`;
  return planNachricht(name, week, eins, wi, hinweise, sd, { sprache, kopf,
    // La phrase du pied est CELLE DU PLAN, pas une tournure neuve : elle vit
    // déjà dans les cinq langues, et le même geste s'y demande partout du
    // même mot (sans quoi la relance serait allemande pour cinq sixièmes
    // de la maison).
    fuss: `${T(PLAN_BITTE)}\n\nJosan-Bahnbetrieb · Disposition` });
}

/** Les Mitarbeiter à qui un message doit partir : ceux qui ont un Einsatz.
 *  Quelqu'un sans Schicht ne doit recevoir aucun plan.
 *
 *  06.10.2026 — n°321 / n°345, TROISIÈME SITE. Le `Set` indexait le nom BRUT,
 *  là où le corps du message rapproche les noms (`gleicherName`) et où le
 *  board des non confirmés les indexe par `namensSchluessel`. « Hans Müller »
 *  et « hans müller » sont le MÊME homme depuis le Wortlaut 169 : ici ils
 *  faisaient deux destinataires, donc deux messages IDENTIQUES (chacun étant
 *  bâti avec `gleicherName`) envoyés au même téléphone, et deux lignes dans le
 *  TXT. On normalise ce qui sert à retrouver, jamais ce qui se montre : le nom
 *  rendu reste celui de la première cellule vue. */
export function planEmpfaenger(eins) {
  const gesehen = new Map();
  for (const e of eins || []) {
    if (!e || !e.name) continue;
    const k = namensSchluessel(e.name);
    if (!gesehen.has(k)) gesehen.set(k, e.name);
  }
  return [...gesehen.values()].sort((a, b) => a.localeCompare(b, "de"));
}

/** Le bloc TXT « tous les textes » : un message par destinataire, séparés.
 *  Même séparateur que l'écran, pour que le fichier reste lisible tel quel. */
export const PLAN_TRENNER = "\n\n=========================\n\n";
export function planNachrichtenAlle(week, eins, wi, hinweise, sd) {
  return planEmpfaenger(eins)
    // Ce bloc est fait pour être COLLÉ dans WhatsApp, un message par homme :
    // chacun est donc écrit dans la langue de SA fiche, comme s'il partait
    // seul. Sans la fiche, rien ne change — `spracheVon` rend « ».
    .map((n) => planNachricht(n, week, eins, wi, hinweise, sd, { sprache: spracheVon(sd, n) }))
    .join(PLAN_TRENNER);
}
