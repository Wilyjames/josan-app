// Wortlaut n°192 : dans Mitteilungen, les chats ARCHIVÉS vont tout en bas —
// `archivierteNachUnten` les repousse après les vivants, quel que soit le tri.
// Wortlaut n°203 : le salarié écrit à un service, le service lui répond, et
// les anciennes conversations s'archivent. Seuls les services qui ont un lien
// direct avec les salariés s'écrivent avec eux (CHAT_ABTEILUNGEN).
// ============================================================
//  Module chat — logique PURE (PLAN-V2 §2.8, §7-P6 ; Wortlaut §4).
//
//  CORRECTION MAJEURE 18.07 : le chat du Mitarbeiter se regroupe PAR SCHICHT
//  (les personnes planifiées sur le MÊME Schicht que lui — l'équipe de ce
//  Schicht précis), et NON PLUS par Kalenderwoche (« ce qui ne fait pas sens »,
//  docs/ANFORDERUNGEN-WORTLAUT.md l.141). Chaque Schicht porte :
//    • un chat de GROUPE avec l'équipe planifiée sur CE Schicht ;
//    • la possibilité d'écrire en PRIVÉ à une personne planifiée avec lui.
//
//  L'identité d'un Schicht suit celle du reste de l'app (woche.js) : un
//  (Woche, block, Wochentag). L'équipe = tous les Einsätze de ce (block, tag)
//  — exactement le miroir des `zuweisungen` d'un `schichten` côté base (le
//  trigger schicht_team_sync garantit la même appartenance en mode tables).
//
//  Ces fonctions sont testables sans React ni base.
// ============================================================
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";   // MA-TELEFON 25.12 : la semaine dépliée une fois (weekEinsaetzeCache.js) ; à l'ouverture l'app du Mitarbeiter la dépliait quinze fois
import { dayDate, isoDay, DAYS_S, montagVonWeekTag } from "../../lib/dates.js";
import { slug, clean, gleicherName } from "../../lib/format.js"; /** D1 (rev-chat 11.11) : le jour où une Schicht FINIT — le lendemain si « 22:00-06:00 » passe minuit. */ export const schichtEndeTag = (datum, uhrzeit) => { const m = /(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/.exec(String(uhrzeit || "")); if (!datum || !m || +m[3] * 60 + +m[4] > +m[1] * 60 + +m[2]) return datum; const d = new Date(datum); d.setDate(d.getDate() + 1); return d; };
import { spracheFeld } from "./sprache/vertrag.js";   // B.ma2 t-3
import { maByName } from "../../lib/lohn.js";
// 04.09.2026 — ronde ABC : le droit d'écrire sur un fil de chantier depuis la
// Disposition (S61) vient de la MATRICE, jamais d'une liste recopiée ici.
// 05.09.2026 — S61 : `dpAvatarId` est la clé d'identité D'UN ACCÈS Dispo
// (roles.js l.69), déjà utilisée par la photo et le Showroom. On ne s'en
// invente pas une seconde ici.
import { SCHREIB_BEREICHE, darfSchreiben, schreibRollen, dpAvatarId, dispoName, personName } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)

// ------------------------------------------------------------
//  Identités de conversation (stables, sûres pour clé KV / topic broadcast)
// ------------------------------------------------------------
/** Id logique du chat de GROUPE d'un Schicht (Woche.tag, block, Wochentag). */
export const schichtKonvId = (weekTag, block, tag) =>
  `s_${slug(weekTag)}_b${block}_t${tag}`;

/** Id logique d'une conversation PRIVÉE entre deux membres d'un Schicht.
 *  Symétrique (les deux participants calculent le même id). */
export function direktKonvId(schichtId, nameA, nameB) {
  const paar = [slug(nameA), slug(nameB)].sort().join("__");
  return `d_${schichtId}_${paar}`;
}

// ------------------------------------------------------------
//  Équipe d'un Schicht
// ------------------------------------------------------------
/** Membres (dédupliqués) planifiés sur ce Schicht (block, tag) d'une semaine.
 *  Retour : [{ name, funktion, auto }] trié par nom. */
export function schichtTeam(week, block, tag) {
  const seen = new Map();
  for (const e of weekEinsaetze(week)) {
    if (e.block !== block || e.tag !== tag) continue;
    if (!e.name) continue;
    if (!seen.has(e.name)) seen.set(e.name, { name: e.name, funktion: e.funktion || "", auto: !!e.auto });
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// ------------------------------------------------------------
//  Schichten d'un Mitarbeiter (remplace le regroupement par Kalenderwoche)
// ------------------------------------------------------------
/** Tous les Schichten sur lesquels `name` est planifié, à travers les semaines.
 *  Un objet par (Woche, block, Wochentag) — c'est l'unité de chat.
 *  `heute` (Date, minuit) : sert à dériver le cycle de vie sans base (un Schicht
 *  dont la date est passée est ARCHIVÉ = lecture seule ; en mode tables la
 *  vérité vient de konversationen.status via le trigger de clôture).
 *  Retour trié : à venir d'abord (le plus proche en tête), passés ensuite. */
export function maSchichten(data, name, heute = todayMitternacht()) {
  if (!data || !Array.isArray(data.weeks) || !name) return [];
  const out = [];
  data.weeks.forEach((week, wi) => {
    const E = weekEinsaetze(week);
    // n°320 : quels fils de Schicht ce salarié voit — cellule (déjà `clean`)
    // contre nom canonique (brut).
    const meins = E.filter((e) => gleicherName(e.name, name));
    const gesehen = new Set();
    for (const e of meins) {
      const cle = `${e.block}|${e.tag}`;
      if (gesehen.has(cle)) continue;
      gesehen.add(cle);
      const team = schichtTeam(week, e.block, e.tag);
      const datum = dayDate(week.monday, e.tag);
      const archiviert = datum ? schichtEndeTag(datum, e.uhrzeit).getTime() < heute.getTime() : false;   // D1 : une nuit 22–06 reste ouverte jusqu'au lendemain
      out.push({
        id: schichtKonvId(week.tag, e.block, e.tag),
        weekTag: week.tag,
        wi,
        block: e.block,
        tag: e.tag,
        monday: week.monday,
        datum,
        datumISO: datum ? isoDay(datum) : "",
        wochentag: DAYS_S[e.tag] || "",
        baustelle: e.baustelle || "—",
        uhrzeit: e.uhrzeit || "",
        funktion: e.funktion || "",
        status: e.status || "",
        team,
        teamOhneMich: team.filter((m) => !gleicherName(m.name, name)),
        archiviert,
      });
    }
  });
  // À venir (asc) puis passés (desc) — le prochain Schicht en tête.
  return out.sort((a, b) => {
    const ta = a.datum ? a.datum.getTime() : 0, tb = b.datum ? b.datum.getTime() : 0;
    const jetzt = heute.getTime();
    const aFut = ta >= jetzt, bFut = tb >= jetzt;
    if (aFut !== bFut) return aFut ? -1 : 1;
    return aFut ? ta - tb : tb - ta;
  });
}

// ------------------------------------------------------------
//  Regroupement par BAUSTELLE (Wortlaut 19.07 : « un fil par Baustelle »)
// ------------------------------------------------------------
/** Id logique du chat de GROUPE d'une Baustelle (toutes les journées du block
 *  d'une semaine partagent UN seul fil). */
export const baustelleKonvId = (weekTag, block) => `b_${slug(weekTag)}_b${block}`;

// ============================================================
//  12.10.2026 · n°485 (constat VT2609 n°27) — UN FIL PAR (SEMAINE, BAUSTELLE),
//  ET NON PAR KASTEN.
//
//  CE QUI SE LISAIT À L'ÉCRAN : un chantier de la même semaine apparaissait
//  plusieurs fois côte à côte dans Mitteilungen dès que ses Kästen portaient
//  des heures différentes (VT2609-B01 trois fois le 25.09 : 18:12 / 17:52 /
//  13:00), et deux coéquipiers du même chantier, du même jour, ne se voyaient
//  pas dans la liste d'équipe du fil — ils écrivaient dans deux conversations
//  parallèles. Une minute d'écart d'heure de fin suffisait.
//
//  LE KASTEN RESTE LA BONNE UNITÉ POUR TOUT LE RESTE — la paie le compte, le
//  plan le pose. Ce qui change ici est l'identité d'UNE CONVERSATION, et rien
//  d'autre ; `baustelleKonvId` ne change pas d'un caractère.
//
//  LA FORME DU CORRECTIF, et pourquoi elle n'est pas une migration. Les
//  Kästen d'un même chantier d'une même semaine se rangent par leur NOM, et
//  le fil que les listes offrent est celui du PLUS PETIT index — un choix
//  stable, qui ne bouge pas quand un Kasten s'ajoute après lui. Les messages
//  déjà écrits sous les autres index ne sont ni déplacés ni réécrits : ils
//  sont LUS avec les autres, et la lecture est SYMÉTRIQUE (quel que soit le
//  fil du groupe qu'on ouvre, on voit la conversation entière). C'est ce qui
//  rend le correctif sûr sans toucher une base : une cloche déjà posée, qui
//  vise un ancien fil, ouvre la même conversation ; et un homme qui répond
//  depuis ce fil-là écrit dans un endroit que le fil canonique lit aussi.
//  Côté `tables`, les deux index résolvaient DÉJÀ la même ligne de
//  `konversationen` (`konvUuid` cherche par TITRE, « <Baustelle> · <tag> » —
//  repository.js) : rien à fusionner là, et la lecture dédoublonne par id.
//
//  UN KASTEN SANS NOM NE FUSIONNE AVEC PERSONNE. Deux Kästen anonymes ne sont
//  pas « le même chantier » : sans nom, chacun garde son fil, comme avant.
// ============================================================
/** Le nom sous lequel deux Kästen sont LE MÊME chantier — `""` quand il n'y
 *  en a pas (pas de fusion possible sans nom). */
export const baustelleFadenName = (baustelle) => {
  const s = clean(baustelle);
  return !s || s === "—" ? "" : slug(s);
};

/** Pour une semaine : quel Kasten porte le fil de chaque Kasten (`kanon`), et
 *  quels Kästen partagent ce fil (`gruppe`, index triés, le canonique inclus).
 *  Un Kasten sans nom n'a d'entrée ni dans l'une ni dans l'autre. */
export function baustelleFadenGruppen(week) {
  const nameVonBlock = new Map();
  for (const e of weekEinsaetze(week)) {
    if (!e || !e.name) continue;
    const n = baustelleFadenName(e.baustelle);
    if (!n) continue;
    if (!nameVonBlock.has(e.block)) nameVonBlock.set(e.block, n);
  }
  const nachName = new Map();
  for (const [b, n] of nameVonBlock) {
    if (!nachName.has(n)) nachName.set(n, []);
    nachName.get(n).push(b);
  }
  const kanon = new Map(); const gruppe = new Map();
  for (const blocks of nachName.values()) {
    const sortiert = blocks.slice().sort((a, b) => a - b);
    for (const b of sortiert) { kanon.set(b, sortiert[0]); gruppe.set(b, sortiert); }
  }
  return { kanon, gruppe };
}

/** Les AUTRES fils du même chantier que `konvId`, dans cette semaine — les
 *  endroits où dorment des messages de la même conversation. Vide quand
 *  `konvId` n'est pas un fil de chantier de cette semaine, ou qu'il est seul. */
export function baustelleFragmentIds(week, konvId) {
  const m = /^b_(.+)_b(\d+)$/.exec(String(konvId || ""));
  if (!m || !week || !week.tag || slug(week.tag) !== m[1]) return [];
  const bi = Number(m[2]);
  const { gruppe } = baustelleFadenGruppen(week);
  return (gruppe.get(bi) || []).filter((b) => b !== bi).map((b) => baustelleKonvId(week.tag, b));
}

/** Les heures d'un fil : celles de ses Kästen, distinctes, dans l'ordre de
 *  lecture. Un fil qui réunit deux Kästen aux heures différentes le DIT —
 *  afficher une seule des deux serait une petite contre-vérité à l'écran. */
const uhrzeitLabel = (uhrzeiten) => [...new Set((uhrzeiten || []).filter(Boolean))]
  .sort((a, b) => String(a).localeCompare(String(b))).join(" / ");

// ------------------------------------------------------------
//  06.09.2026 · S61 (confirmation KONF2) — LA CLOCHE DU CHANTIER MENAIT À
//  L'ÉCRAN, PAS AU FIL, DÈS QUE LE CHANTIER N'ÉTAIT PAS DE LA SEMAINE
//  AFFICHÉE.
//
//  `chatNachrichtNotifs` porte `ziel:{view:"msgs", konvId}` — sans semaine.
//  `DispoChatFaeden` ne liste QUE les fils de la semaine montrée (son
//  sous-titre le dit : « Ein Faden pro Baustelle dieser Woche ») et son
//  propre commentaire enregistre la conséquence : « Un fil VISÉ qui n'est
//  pas dans la semaine affichée ne s'invente pas » — la consigne est
//  consommée, l'homme reste devant une liste où son chantier n'est pas.
//  C'est le deep-link À MOITIÉ que le S-077 avait déjà payé côté Kasten,
//  et c'est le mur qu'a rencontré le mesureur de la voie 5 : son Kasten
//  `P-KETTE-S61-KONF2` était semé le LUNDI DE LA SEMAINE SUIVANTE.
//
//  L'id porte pourtant la semaine (`b_<slug(weekTag)>_b<block>`) : elle se
//  relit. La règle vit ICI, à côté de la fabrique de l'id — la déduire
//  ailleurs dupliquerait le format, et les deux copies divergeraient au
//  premier changement de forme.
// ------------------------------------------------------------
/** L'index, dans `weeks`, de la semaine à laquelle appartient un fil de
 *  chantier — `−1` si l'id n'est pas un fil de chantier ou si sa semaine
 *  n'est pas chargée. */
export function wocheZuKonvId(weeks, konvId) {
  const s = String(konvId || "");
  const m = /^b_(.+)_b\d+$/.exec(s);
  if (!m) return -1;
  return (Array.isArray(weeks) ? weeks : []).findIndex((w) => w && slug(w.tag) === m[1]);
}

/** Équipe (dédupliquée) de TOUTE la Baustelle (union sur les 7 jours du block). */
export function baustelleTeam(week, block) {
  const seen = new Map();
  for (const e of weekEinsaetze(week)) {
    if (e.block !== block || !e.name) continue;
    if (!seen.has(e.name)) seen.set(e.name, { name: e.name, funktion: e.funktion || "", auto: !!e.auto });
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function zeitraumLabelVon(von, bis) {
  const j = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
  if (!von) return "";
  if (!bis || von.getTime() === bis.getTime()) return j(von);
  return `${j(von)} – ${j(bis)}`;
}

/** Les BAUSTELLEN sur lesquelles `name` est planifié — UN fil par Baustelle
 *  (block × semaine), regroupant toutes ses journées. Équipe = union des jours,
 *  Zeitraum von→bis, archivée si TOUTES ses journées sont passées. */
export function maBaustellen(data, name, heute = todayMitternacht()) {
  const schichten = maSchichten(data, name, heute);
  // n°485 : un fil par (semaine, chantier) — le Kasten canonique de la semaine
  // porte le fil, les autres Kästen du même nom le rejoignent.
  const kanonVon = new Map();
  for (const w of (data && data.weeks) || []) {
    if (w && w.tag) kanonVon.set(w.tag, baustelleFadenGruppen(w));
  }
  const kanonBlock = (weekTag, block) => {
    const g = kanonVon.get(weekTag);
    return g && g.kanon.has(block) ? g.kanon.get(block) : block;
  };
  const grp = new Map();
  for (const s of schichten) {
    const kb = kanonBlock(s.weekTag, s.block);
    const key = `${s.weekTag}|${kb}`;
    let g = grp.get(key);
    if (!g) {
      g = { id: baustelleKonvId(s.weekTag, kb), weekTag: s.weekTag, wi: s.wi, block: kb,
        monday: s.monday, baustelle: s.baustelle, uhrzeiten: [], blocks: new Set(),
        // n°485 : les JOURS sont un ensemble depuis que le fil réunit plusieurs
        // Kästen — le même jour peut venir de deux d'entre eux, et
        // `anzahlTage` compterait deux fois la même journée de chantier.
        teamMap: new Map(), tage: new Set(), daten: [], archiviert: true };
      grp.set(key, g);
    }
    for (const m of s.team) if (!g.teamMap.has(m.name)) g.teamMap.set(m.name, m);
    g.tage.add(s.tag);
    g.blocks.add(s.block);
    if (s.uhrzeit) g.uhrzeiten.push(s.uhrzeit);
    if (s.datum) g.daten.push(s.datum);
    if (!s.archiviert) g.archiviert = false;
    // n°485 : l'ÉQUIPE DU FIL est l'union des Kästen qu'il réunit, pas celle
    // du seul Kasten de cet homme — c'est le cœur du constat n°27 (« deux
    // coéquipiers du même jour et du même chantier ne se voient pas »).
    const gr = kanonVon.get(s.weekTag);
    for (const b of (gr && gr.gruppe.get(s.block)) || []) {
      if (b === s.block) continue;
      for (const m of baustelleTeam(((data && data.weeks) || [])[s.wi], b)) {
        if (!g.teamMap.has(m.name)) g.teamMap.set(m.name, m);
      }
    }
  }
  const out = [];
  for (const g of grp.values()) {
    const team = [...g.teamMap.values()].sort((a, b) => a.name.localeCompare(b.name));
    const daten = g.daten.slice().sort((a, b) => a - b);
    const von = daten[0] || null, bis = daten[daten.length - 1] || null;
    const blocks = [...g.blocks].sort((a, b) => a - b);
    out.push({
      id: g.id, weekTag: g.weekTag, wi: g.wi, block: g.block, monday: g.monday,
      baustelle: g.baustelle, uhrzeit: uhrzeitLabel(g.uhrzeiten),
      blocks, fragmente: blocks.filter((b) => b !== g.block).map((b) => baustelleKonvId(g.weekTag, b)),
      von, bis, vonISO: von ? isoDay(von) : "", bisISO: bis ? isoDay(bis) : "",
      anzahlTage: g.tage.size, zeitraumLabel: zeitraumLabelVon(von, bis),
      team, teamOhneMich: team.filter((m) => !gleicherName(m.name, name)), archiviert: g.archiviert,
    });
  }
  const jetzt = heute.getTime();
  return archivierteNachUnten(out.sort((a, b) => {
    const ta = a.von ? a.von.getTime() : 0, tb = b.von ? b.von.getTime() : 0;
    const aFut = (a.bis ? a.bis.getTime() : ta) >= jetzt, bFut = (b.bis ? b.bis.getTime() : tb) >= jetzt;
    if (aFut !== bFut) return aFut ? -1 : 1;
    return aFut ? ta - tb : tb - ta;
  }));
}

// ------------------------------------------------------------
//  04.09.2026 — ronde ABC · LES FILS D'UNE SEMAINE, VUS DE LA DISPOSITION.
//
//  (liste A ① / S61 : « einsatzleiter, material et teamleiter ne peuvent pas
//  écrire sur le fil d'un chantier depuis leur profil ».)
//
//  LA CLÉ EST LA MÊME QUE CELLE DU MITARBEITER, et ce n'est pas un détail :
//  `maBaustellen` ouvre `baustelleKonvId(weekTag, block)` (l.112) et l'écran
//  Dispo doit tomber sur CE fil-là, pas sur un second fil parallèle où la
//  Disposition parlerait toute seule. Un fil par (semaine, block) — la même
//  unité que « un chat par Baustelle » (Wortlaut 19.07).
//
//  DIFFÉRENCE AVEC `maBaustellen` : celle-ci part d'UN salarié et ne rend que
//  SES chantiers ; ici on part de la SEMAINE et on rend TOUS ses chantiers,
//  avec l'équipe entière (personne n'est « moi »).
// ------------------------------------------------------------
// ============================================================
//  11.09.2026, 23 h 15 — ORDRE DE PROPRIETAIRE : « dans Mitteilungen, les chats qui
//  sont archiviert doivent être ganz unten : la plateforme de chat d'abord,
//  ensuite tous les chats archiviert ». Les deux listes (les fils de la
//  Disposition, les chantiers du Mitarbeiter) passent par ici en dernier :
//  les fils vivants gardent leur ordre, les archivés suivent, dans le leur.
// ============================================================
export function archivierteNachUnten(liste) {
  const l = Array.isArray(liste) ? liste : [];
  return [...l.filter((x) => x && !x.archiviert), ...l.filter((x) => x && x.archiviert)];
}

export function wochenFaeden(week, heute = todayMitternacht()) {
  if (!week || !week.tag) return [];
  // n°485 : un fil par (semaine, chantier). Le Kasten canonique porte le fil ;
  // ses homonymes y entrent avec leur équipe, leurs jours et leurs heures.
  const { kanon, gruppe } = baustelleFadenGruppen(week);
  const grp = new Map();
  for (const e of weekEinsaetze(week)) {
    if (!e || !e.name) continue;
    const kb = kanon.has(e.block) ? kanon.get(e.block) : e.block;
    let g = grp.get(kb);
    if (!g) {
      g = { block: kb, baustelle: e.baustelle || "—", uhrzeiten: [], blocks: new Set(),
        teamMap: new Map(), tage: new Set(), daten: [] };
      grp.set(kb, g);
    }
    if (!g.teamMap.has(e.name)) g.teamMap.set(e.name, { name: e.name, funktion: e.funktion || "" });
    if (!g.tage.has(e.tag)) {
      g.tage.add(e.tag);
      const d = dayDate(week.monday, e.tag);
      if (d) g.daten.push(d);
    }
    g.blocks.add(e.block);
    if (e.uhrzeit) g.uhrzeiten.push(e.uhrzeit); { const de = schichtEndeTag(dayDate(week.monday, e.tag), e.uhrzeit); if (de && (!g.ende || de > g.ende)) g.ende = de; }   // D1
    if ((!g.baustelle || g.baustelle === "—") && e.baustelle) g.baustelle = e.baustelle;
  }
  const out = [];
  for (const g of grp.values()) {
    const daten = g.daten.slice().sort((a, b) => a - b);
    const von = daten[0] || null, bis = daten[daten.length - 1] || null;
    const tage = [...g.tage].sort((a, b) => a - b);
    const blocks = [...g.blocks].sort((a, b) => a - b);
    out.push({
      id: baustelleKonvId(week.tag, g.block),
      weekTag: week.tag, block: g.block, monday: week.monday,
      baustelle: g.baustelle, uhrzeit: uhrzeitLabel(g.uhrzeiten),
      blocks,
      fragmente: (gruppe.get(g.block) || []).filter((b) => b !== g.block)
        .map((b) => baustelleKonvId(week.tag, b)),
      von, bis, vonISO: von ? isoDay(von) : "", bisISO: bis ? isoDay(bis) : "",
      tage, wochentage: tage.map((t) => DAYS_S[t] || "").filter(Boolean),
      anzahlTage: tage.length, zeitraumLabel: zeitraumLabelVon(von, bis),
      team: [...g.teamMap.values()].sort((a, b) => a.name.localeCompare(b.name)),
      // Même règle que `maBaustellen` l.149 : archivé quand TOUTES ses
      // journées sont passées — donc lecture seule, des deux côtés du fil.
      archiviert: bis ? (g.ende || bis).getTime() < heute.getTime() : false,   // D1 : la fin réelle du dernier jour (nuit → lendemain)
    });
  }
  return archivierteNachUnten(out.sort((a, b) => a.block - b.block));
}

// ------------------------------------------------------------
//  QUI ÉCRIT DEPUIS LA DISPOSITION — ET D'OÙ VIENT CE DROIT.
//
//  Proprietaire a nommé trois profils : einsatzleiter, material, teamleiter. Aucun
//  domaine `chat` n'existe dans SCHREIB_BEREICHE, et en inventer un ICI serait
//  la faute que la maison paie depuis le n°319 : une seconde autorité sur la
//  même question, invisible au tableau des droits.
//
//  LA MESURE, PAS L'ARBITRAGE : écrire au fil d'un chantier, c'est parler à
//  l'équipe de CE chantier. Ce droit-là existe déjà, deux fois, dans la
//  matrice — `plan` (master, chefin, teamleiter, einsatzleiter : ceux qui
//  posent la Schicht) et `material` (les mêmes + material : ceux qui servent
//  le chantier). Leur union est EXACTEMENT les trois profils nommés, plus la
//  Geschäftsführung qui les porte tous les deux. Personne ne gagne ni ne perd
//  un droit ce jour ; et le jour où la maison POSE un domaine `chat` dans la
//  matrice, il fait autorité seul — la ligne ci-dessous s'efface d'elle-même.
// ------------------------------------------------------------
export const DISPO_CHAT_BEREICHE = ["plan", "material"];

export function darfDispoChatSchreiben(drole, schreibRechte) {
  if (!drole) return false;
  if (SCHREIB_BEREICHE.chat) return darfSchreiben("chat", drole, schreibRechte);
  return DISPO_CHAT_BEREICHE.some((b) => darfSchreiben(b, drole, schreibRechte));
}

// ------------------------------------------------------------
//  05.09.2026 — S61 · LE BUREAU ÉCRIVAIT SANS NOM ET SANS YEUX.
//
//  CE QUI ÉTAIT MESURÉ. L'écran Dispo du fil de chantier était monté avec
//  `me={null}` (App.jsx). Trois conséquences, toutes lisibles à l'écran :
//   ① LA SIGNATURE. `DispoFaden` envoie `vonName: michName || drole` : sans
//     `me`, `michName` est vide et c'est le SLUG DU RÔLE qui part. La bulle de
//     Nina s'affichait « einsatzleiter », alors que l'écran promet, en bas,
//     « dein Name steht an der Nachricht » — et la CLOCHE du chantier disait
//     « einsatzleiter: Treffpunkt 05:30 » (`chatNachrichtNotifs` : `autor =
//     vonName` dès qu'il n'est pas « — »). Un homme sait alors qu'une chaise
//     lui a parlé, pas qui. LE VERLAUF, LUI, TENAIT DÉJÀ : `akteurPerson`
//     (n°159) reconnaît les mots de rôle et rend la main à l'acteur de
//     session — ce banc voisin est vert, on ne le rejoue pas.
//   ② LE BADGE. `chatBilanz(store, null)` compte TOUT comme non lu (l.344 :
//     `if (!michId || !gel.includes(michId)) ungelesen++`) — la pastille
//     rouge « N neu » restait sur chaque fil pour toujours, y compris sur les
//     messages que le bureau venait lui-même d'écrire.
//   ③ SES PROPRES BULLES. `mine = !!michId && …` était toujours faux : le fil
//     rendait les messages du bureau comme ceux d'un étranger.
//
//  LE NOM N'EST JAMAIS UN LIBELLÉ DE RÔLE (Wortlaut 19.07, roles.js l.72-75 :
//  « JAMAIS le libellé de rôle »). `dispoName` retomberait dessus quand le
//  profil est vide ; ici on retombait sur l'E-MAIL — 06.11.2026 (Inhaber :
//  « qu'on ne voie plus les e-mails ») : sur le nom tiré de l'e-mail
//  (nameAusEmail, « anna.meier » → « Anna Meier »), sinon « Kollege ».
//  L'ID, lui, est celui de l'accès (`dpAvatarId`) : il ne peut pas entrer en
//  collision avec un id de Mitarbeiter (préfixe `d:`), et il n'atteint jamais
//  `empfaengerMaIds` — il ne sert qu'à SE reconnaître (bulle, quittance de
//  lecture, badge).
// ------------------------------------------------------------
/** Identité `{ id, name }` de l'accès Dispo connecté, pour le fil de chantier.
 *  `null` sans e-mail : on ne devine pas une identité pour signer un message. */
export function dispoIch(email, dispoProfiles) {
  const e = clean(email);
  if (!e) return null;
  // 06.11 (relecture P2C, B1) : LA fonction des noms — jamais l'e-mail, jamais une adresse de fonction (« Gemeinsames Konto »).
  return { id: dpAvatarId(e), name: personName(e, dispoProfiles) };
}

/** 06.11.2026 (relecture M2) : le nom d'un message ancien. Depuis S61 (05.09),
 *  un accès Dispo sans nom signait de son E-MAIL (`vonName`). Il se lit
 *  désormais par le registre, l'e-mail pour clé, puis par la chaîne
 *  d'affichage — jamais l'adresse. Un nom sans @ reste tel quel. */
export function vonNameAnzeige(vonName, dispoProfiles = null) {
  const roh = typeof vonName === "string" ? vonName.trim() : "";
  if (!roh.includes("@")) return roh;
  return dispoName(roh, dispoProfiles || {});
}

/** Le canal de cloche d'un profil Dispo. `chatNachrichtNotifs` adresse l'avis
 *  à ce même mot (notifications/ereignisse.js) et `raeumeFadenGlocken` le
 *  solde par lui. Une seule autorité pour les deux bouts, sinon la cloche
 *  resterait ouverte sur un fil déjà lu. */
export function dispoKanal(drole) {
  const r = clean(drole);
  return r ? "dispo:" + r : null;
}

// ------------------------------------------------------------
//  04.09.2026 (20 h 05) — PROPRIETAIRE : « LES PROFILS NE REÇOIVENT PAS DE
//  NOTIFICATIONS CENTRALES QUAND ILS REÇOIVENT LES MESSAGES. »
//
//  LE FAIT MESURÉ. `dispoSenden` prévient l'équipe planifiée (typ
//  `chat_dispo`) ; `senden` — le message que le chantier écrit AU BUREAU — ne
//  prévenait PERSONNE. Un homme posait « la Zufahrt est fermée, on fait
//  quoi ? » sur le fil, et aucune cloche ne sonnait chez l'einsatzleiter, le
//  material ou la Teamleitung : la réponse dépendait de qui, par hasard,
//  rouvrait l'écran des Mitteilungen. C'est la famille du DÉCLENCHEUR
//  MANQUANT, prise du seul côté qui n'avait jamais été branché.
//
//  QUI EST PRÉVENU — LA MESURE, PAS UN ARBITRAGE. Exactement ceux qui ont le
//  droit d'ÉCRIRE sur ce fil (`darfDispoChatSchreiben`, donc la matrice), plus
//  la TEAMLEITUNG que l'ordre du 04.09 nomme. Prévenir quelqu'un qui ne peut
//  pas répondre, ce serait lui demander de lire sans lui donner la porte ; et
//  le jour où la Geschäftsführung ferme le droit à un profil, sa cloche se
//  tait le même jour, sans toucher au code.
// ------------------------------------------------------------
/** Les profils Dispo qu'un message de fil de chantier doit atteindre.
 *  `ohne` (un drole) est retiré : l'émetteur ne se prévient jamais lui-même. */
export function dispoChatRollen(schreibRechte, ohne = null) {
  const raus = clean(ohne);
  const set = new Set();
  const bereiche = SCHREIB_BEREICHE.chat ? ["chat"] : DISPO_CHAT_BEREICHE;
  for (const b of bereiche) for (const r of schreibRollen(b, schreibRechte)) if (r) set.add(r);
  // L'ordre du 04.09 nomme la Teamleitung à part : elle escalade, donc elle
  // entend le chantier même si une surcharge lui retirait l'écriture.
  set.add("teamleiter");
  return [...set].filter((r) => r !== raus).sort();
}

/** VRAI quand ce fil est celui d'un CHANTIER (groupe) et non un fil PRIVÉ.
 *  Un mot entre deux collègues (`d_…`) ne concerne pas le bureau : le faire
 *  sonner chez la Disposition transformerait une messagerie privée en écoute. */
export function istBaustellenFaden(konvId) {
  const s = String(konvId || "");
  // `a_` : le fil d'un homme avec une Abteilung (12.09.2026). Ce n'est pas un
  // fil de chantier : il ne sonne pas chez les profils du plan, il sonne chez
  // l'Abteilung à qui il est adressé.
  return !!s && !s.startsWith("d_") && !s.startsWith("a_");
}

// ------------------------------------------------------------
//  12.09.2026 — LE MITARBEITER ÉCRIT À TOUTES LES ABTEILUNGEN.
//
//  ORDRE DE PROPRIETAIRE : « le chat des Mitarbeiter doit pouvoir être modernisé et
//  écrire à toutes les Abteilungen, et il doit avoir un écran de réception au
//  niveau de la Disposition. »
//
//  CE QUI EXISTAIT : un homme ne pouvait écrire QUE sur le fil de son chantier
//  (et en privé à un collègue du même chantier). Sa question de paie, son
//  problème de logement, son reçu de carburant : il fallait qu'il les pose
//  devant toute l'équipe du chantier, et ils sonnaient chez les profils du
//  plan — pas chez celui qui peut répondre.
//
//  CE QUI EST POSÉ : un fil par homme et par Abteilung, `a_<abteilung>_<nom>`.
//  Il sonne chez les profils de CETTE Abteilung, et la réponse sonne chez lui.
//  La Geschäftsführung et l'Administrator lisent tout : ils portent déjà tous
//  les droits, et un homme qui écrit « à la direction » doit être lu.
// ------------------------------------------------------------
//  QUI FIGURE DANS CETTE LISTE, ET QUI N'Y FIGURE PAS (correction de Proprietaire,
//  12.09.2026) : « attention, ce n'est pas tous les profils que les
//  Mitarbeiter doivent pouvoir écrire ; statistique, Teamleiter,
//  Projektmanager n'ont par exemple pas de lien direct avec les Mitarbeiter. »
//  Sont donc ABSENTS, et doivent le rester : `statistiker`, `teamleiter`,
//  `projektmanager`, `koordination`. On n'ouvre une adresse que là où quelqu'un
//  répond à un homme sur SA situation : son plan, sa paie, son carburant, son
//  matériel, son véhicule, son dossier, ses Leistungsnachweise, son logement,
//  son covoiturage — et la direction.
export const CHAT_ABTEILUNGEN = [
  { id: "einsatzleitung", label: "Einsatzleitung", ikone: "🏗", rollen: ["einsatzleiter"] },
  { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶", rollen: ["lohn"] },
  { id: "kraftstoff", label: "Kraftstoff", ikone: "⛽", rollen: ["kraftstoff"] },
  { id: "material", label: "Materialwirtschaft", ikone: "📦", rollen: ["material"] },
  { id: "fuhrpark", label: "Fuhrpark", ikone: "🚐", rollen: ["fuhrpark"] },
  { id: "verwaltung", label: "Verwaltung", ikone: "🗂", rollen: ["verwaltung"] },
  { id: "ln", label: "LN-Management", ikone: "📑", rollen: ["lnb"] },
  { id: "unterkunft", label: "Unterkunft", ikone: "🏠", rollen: ["unterkunft"] },
  { id: "fahrgemeinschaft", label: "Fahrgemeinschaft", ikone: "🚗", rollen: ["fahrgemeinschaft"] },
  { id: "chefin", label: "Geschäftsführung", ikone: "👔", rollen: ["chefin"] },
];

/** Les profils qui LISENT tout courrier adressé à une Abteilung : ils portent
 *  déjà tous les droits. Lire n'est pas être prévenu — la cloche, elle, ne va
 *  qu'à l'Abteilung concernée, sinon la direction sonnerait à chaque mot. */
export const CHAT_ALLES_LESER = ["master", "chefin"];

export const chatAbteilungVon = (id) => CHAT_ABTEILUNGEN.find((a) => a.id === clean(id)) || null;

// ------------------------------------------------------------
//  BUGS-947 S099-5 — DEUX NOMS, UN SEUL FIL : CE QUI EST REPARE ICI ET CE QUI
//  NE PEUT PAS L'ETRE SANS MIGRATION.
//
//  L'id d'un fil d'Abteilung est `a_<abteilung>_<slug(nom)>`, et `slug`
//  (lib/format.js) ramene tout a [a-z0-9-] : il perd les accents, la casse et
//  la ponctuation. Deux entrees DIFFERENTES du registre peuvent donc rendre le
//  meme id, et les deux hommes partagent alors une boite — le courrier de paie
//  de l'un se lit chez l'autre. Mesure : « Jose Muller » / « José Müller »,
//  « Jorg Weiss » / « Jorg-Weiss », « Anna Lopez » / « Anna Lopéz » et
//  « M01 Jonas Weber » avec une espace de trop collent tous deux a deux.
//  (L'exemple du rapport d'audit, « Jörg Weiß » contre « Jorg Weiss », ne
//  collait PAS : le ss de Weiß devient un tiret, puis tombe. Le defaut est
//  reel, mais plus facile a declencher qu'annonce : une faute de frappe
//  d'accent suffit.)
//
//  CE QUI EST REPARE : le slug VIDE. Un nom sans aucune lettre ni chiffre
//  (« *** », « — », « ### ») rend `a_<abteilung>_` — UNE boite pour TOUS ces
//  hommes a la fois, la pire forme de la collision, et celle qu'aucune
//  conversation legitime ne peut occuper. La porte refuse desormais de
//  fabriquer cet id, et ses deux producteurs sautent le candidat.
//
//  CE QUI N'EST PAS REPARE ICI, ET POURQUOI. Le remede que l'audit propose
//  — batir l'id sur l'id stable du Mitarbeiter — change l'id de TOUS les fils
//  existants : chaque conversation dort sous `CHAT_KONV_KEY(<ancien id>)`, en
//  production, et aucune ne se retrouverait sous le nouveau. C'est une
//  MIGRATION de donnees, pas une correction de ligne, et elle sort du mandat
//  d'un lot. Le banc du lot le montre au lieu de l'affirmer. Ce qu'il faudra
//  router : lire les DEUX formes d'id (l'ancienne tant qu'elle porte des
//  messages, la neuve sinon) dans les deux seuls producteurs
//  (`abteilungPosteingang` et `meineAbteilungsFaeden`), plus la graine de
//  demonstration `src/lib/demo/altSchirme.demodata.js`, qui est hors du
//  perimetre de ce lot.
// ------------------------------------------------------------
/** Le fil d'un homme avec une Abteilung. Stable : les deux bouts le calculent.
 *  Rend `null` quand le nom ne laisse AUCUN slug : un id sans personne
 *  designerait la meme boite pour tout le monde. */
export const abteilungKonvId = (abteilungId, wer) => {
  const p = slug(wer);
  if (!p) return null;
  return `a_${slug(abteilungId)}_${p}`;
};

/** Les slugs de personne que PLUSIEURS entrees du registre se partagent — donc
 *  les boites qui melangent deux courriers. Rend une Map `slug → [noms triés]`,
 *  pour que l'ecran puisse NOMMER les deux hommes concernes au lieu de dire
 *  qu'il y a « un probleme ». Lecture pure.
 *
 *  BUGS-947 S099-5 — c'est la moitie reparable du defaut : l'id ne peut pas
 *  changer sans une migration des fils existants (en-tete ci-dessus), mais une
 *  collision peut etre DITE. Les deux producteurs de fils d'Abteilung la
 *  portent desormais dans leur resultat (`namensKonflikt`) : le Posteingang la
 *  subissait en silence (son dedoublonnage `gesehen` faisait simplement
 *  disparaitre le second homme de la liste), et l'homme lui-meme n'avait aucun
 *  moyen de savoir que sa boite etait partagee. Un champ de plus ne casse
 *  aucun ecran : qui ne le lit pas se comporte comme hier. */
export function abteilungNamensKonflikte(namen = []) {
  const proSlug = new Map();
  for (const n of namen) {
    const nom = clean(n && (n.name || n));
    const p = slug(nom);
    if (!nom || !p) continue;
    if (!proSlug.has(p)) proSlug.set(p, new Set());
    proSlug.get(p).add(nom);
  }
  return new Map([...proSlug.entries()]
    .filter(([, s]) => s.size > 1)
    .map(([p, s]) => [p, [...s].sort()]));
}

export const istAbteilungFaden = (konvId) => String(konvId || "").startsWith("a_");

/** Rend `{ abteilungId, abteilung }` d'un fil — ou null si ce n'en est pas un.
 *  Le NOM ne se relit pas d'un id : un slug perd les accents et la casse, et
 *  deux hommes peuvent en partager un. Le nom voyage donc à part (index). */
export function abteilungAusKonvId(konvId) {
  const s = String(konvId || "");
  if (!s.startsWith("a_")) return null;
  const rest = s.slice(2);
  for (const a of CHAT_ABTEILUNGEN) {
    const praefix = `${slug(a.id)}_`;
    if (rest.startsWith(praefix)) return { abteilungId: a.id, abteilung: a, werSlug: rest.slice(praefix.length) };
  }
  return null;
}

/** Les Abteilungen dont CE profil reçoit le courrier. */
export function chatAbteilungenFuer(drole) {
  const r = clean(drole);
  if (!r) return [];
  if (rechtOderStandard("sonder.chat_alle_abteilungen", r, CHAT_ALLES_LESER)) return [...CHAT_ABTEILUNGEN];   // W4 · 27.10.2026 : `sonder.chat_alle_abteilungen`
  return CHAT_ABTEILUNGEN.filter((a) => a.rollen.includes(r));
}

/** SIM5 (24.10.2026) — LE SECOND AXE DE LA BOÎTE : PAR MITARBEITER.
 *
 *  ORDRE DE PROPRIETAIRE : « le Postfach général doit devenir des sous-Postfächer
 *  PAR PROFIL et PAR MITARBEITER ». L'axe par profil était posé des deux
 *  côtés — la cloche a ses sous-Postfächer (`notifications/postfach.js`) et
 *  cette boîte-ci est bornée au profil du lecteur depuis le n°440
 *  (`chatAbteilungenFuer`), avec son filtre par Abteilung depuis le train 13.
 *  L'axe par HOMME manquait : celui qui a écrit à trois Abteilungen faisait
 *  trois lignes qu'aucune vue ne rassemblait.
 *
 *  C'EST UNE LECTURE, ET RIEN D'AUTRE. Chaque fil porte déjà son expéditeur
 *  (`wer`, `maId` — `abteilungPosteingang`), donc ce groupement n'invente
 *  aucune donnée, n'ouvre aucune boîte que le droit du profil fermait, et ne
 *  touche pas la liste qu'il reçoit : il la rend groupée. Aucune table, aucune
 *  migration.
 *
 *  L'IDENTITÉ D'UN HOMME est son `maId` quand le fil le porte, son nom sinon
 *  — le courrier d'un homme qui a quitté la maison n'a plus d'id (n°442) et
 *  reste dans la boîte. Les deux ne se mélangent pas : deux ids distincts font
 *  deux hommes même sous un nom identique, parce que le registre les distingue
 *  (S099-5) et qu'une vue n'a pas à les fondre une seconde fois.
 *
 *  LE COMPTE DES NON-LUS N'ADDITIONNE QUE L'OUVERT : une affaire archivée
 *  n'attend pas de réponse (train 13), mais elle reste rangée sous son nom —
 *  elle se relit, elle n'est pas perdue. L'ordre est celui du dernier mot
 *  reçu, le plus récent d'abord : c'est ce qui dit à qui répondre, là où
 *  l'alphabet ne dit rien. */
export function posteingangNachMitarbeiter(faeden) {
  const liste = Array.isArray(faeden) ? faeden.filter(Boolean) : [];
  const nach = new Map();
  for (const f of liste) {
    const wer = clean(f.wer);
    // Un fil sans id ET sans nom ne désigne personne : il ne fonde pas un
    // groupe commun à tous les anonymes (même esprit que le slug vide, S099-5).
    const id = clean(f.maId) || wer;
    if (!id) continue;
    let g = nach.get(id);
    if (!g) { g = { id, wer, ungelesen: 0, letzteTs: null, faeden: [] }; nach.set(id, g); }
    g.faeden.push(f);
    if (!f.archiviert) g.ungelesen += Number(f.ungelesen) || 0;
    const ts = String(f.letzteTs || "");
    if (ts && ts > String(g.letzteTs || "")) g.letzteTs = f.letzteTs;
    // Le nom se lit sur le fil le plus récent qui en porte un : le registre
    // peut avoir changé d'orthographe, le dernier mot dit le nom d'aujourd'hui.
    if (!g.wer && wer) g.wer = wer;
  }
  return [...nach.values()].sort((a, b) => String(b.letzteTs || "").localeCompare(String(a.letzteTs || "")));
}

/** CE profil peut-il écrire sur le fil de CETTE Abteilung ? « Vice versa »
 *  (Proprietaire, 12.09.2026) : celui qui reçoit le courrier d'un homme peut lui
 *  répondre et lui écrire le premier — et personne d'autre. La matrice des
 *  droits ne tranche pas cela : elle dit qui documente et qui planifie, pas
 *  qui a un lien direct avec les hommes. */
export function darfAbteilungChat(drole, abteilungId) {
  return chatAbteilungenFuer(drole).some((a) => a.id === clean(abteilungId));
}

/** TRAIN 2 (17.10.2026) — le même droit, rendu comme un JUGE : la réparation
 *  d'index du Posteingang est une ÉCRITURE, et une porte qui écrit demande un
 *  droit. Le refus porte son motif, comme tout `*Fehler` de la maison. */
export const CHAT_FREMDE_ABTEILUNG =
  "Kein Zugriff — diese Abteilung gehört nicht zu deinem Profil";
export function abteilungChatRolleFehler(drole, abteilungId) {
  return darfAbteilungChat(drole, abteilungId) ? "" : CHAT_FREMDE_ABTEILUNG;
}

/** Les rôles à qui sonne un message posé sur ce fil — moins l'émetteur. */
export function abteilungEmpfaenger(konvId, vonRolle = null) {
  const t = abteilungAusKonvId(konvId);
  if (!t) return [];
  const von = clean(vonRolle);
  // La cloche va à CEUX QUI RÉPONDENT, pas à ceux qui peuvent lire : un
  // message adressé au Kraftstoff ne sonne pas chez la Geschäftsführung.
  return [...new Set(t.abteilung.rollen)].filter((r) => r && r !== von);
}

// ------------------------------------------------------------
//  Messages
// ------------------------------------------------------------
/** Fabrique un message de chat normalisé (groupe ou privé). `dateiId` référence
 *  une pièce jointe (photo d'accès, LN, défaut matériel) stockée via saveFile. */
export function baueChatNachricht({ id, text, vonName, vonId, vonRolle, ts, dateiName, dateiId, gepinnt, sendeSchluessel, umfrageId, sprache, terminId } = {}) {
  // Q31 (« Un envoi rejoué après coupure fabrique un second message »,
  // 02.09.2026, agents) : l'id était fabriqué par le message LUI-MÊME
  // (Date.now + Math.random), donc l'appelant ne pouvait proposer aucune clé
  // d'envoi stable et un rejeu posait un DEUXIÈME message. Proprietaire a tranché :
  // bug franc. L'appelant peut désormais nommer son envoi ; l'id en découle,
  // si bien que le rejeu retombe sur le MÊME id au lieu d'en inventer un autre.
  const schluessel = clean(sendeSchluessel) || null;
  return {
    id: id || (schluessel
      ? "c-" + slug(schluessel)
      : "c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8)),
    sendeSchluessel: schluessel,
    text: clean(text),
    vonName: vonName || "—",
    vonId: vonId || null,
    vonRolle: vonRolle || null,
    ts: ts || new Date().toISOString(),
    dateiName: dateiName || null,
    dateiId: dateiId || null,
    gepinnt: !!gepinnt,
    gelesenVon: [],
    // 07.11.2026 · B.ma2 t-2 : l'Umfrage (ma_chat_umfragen) que la bulle porte ; seulement si elle existe.
    ...(clean(umfrageId) ? { umfrageId: clean(umfrageId) } : {}),
    // 07.11.2026 · B.ma2 t-3 : la Sprachnachricht (ma_chat_sprachnachrichten) — id, durée, forme d'onde ; jamais le son.
    ...(spracheFeld(sprache) ? { sprache: spracheFeld(sprache) } : {}),
    // 07.11.2026 · B.ma2 t-4 : le Termin (ma_chat_termine) que la bulle porte.
    ...(clean(terminId) ? { terminId: clean(terminId) } : {}),
  };
}

/** Messages triés du plus ancien au plus récent (affichage type chat). */
export function sortNachrichten(store) {
  const arr = (store && Array.isArray(store.messages) ? store.messages : []).slice();
  arr.sort((a, b) => String(a.ts || "").localeCompare(String(b.ts || "")));
  return arr;
}

/** Bilan non-lus pour `michId` : un message qu'il a écrit n'est jamais non-lu ;
 *  un message qu'il a déjà lu (gelesenVon) non plus. */
export function chatBilanz(store, michId = null) {
  const msgs = sortNachrichten(store);
  let ungelesen = 0;
  for (const m of msgs) {
    if (michId && m.vonId === michId) continue;
    const gel = m.gelesenVon || [];
    if (!michId || !gel.includes(michId)) ungelesen++;
  }
  return { gesamt: msgs.length, ungelesen };
}

// ------------------------------------------------------------
//  Droit d'écrire — Q30 : « la lecture seule n'existe qu'à l'écran »
// ------------------------------------------------------------
/** Q30 (« La lecture seule (vue empruntée R6, fil archivé) n'existe qu'à
 *  l'écran », 02.09.2026, agents) : la garde de `senden` de MaChatSchichten.jsx
 *  — `if (nurLesen || (!t && !anhang) || archiviert || busy) return;` — était le
 *  SEUL endroit de la maison où ces deux règles vivaient. Proprietaire a tranché :
 *  bug franc. La règle descend ici, en PUR, et le repository l'applique : A1
 *  exige « écran ET réseau ».
 *  Rend { ok, grund } ; `grund` est le motif ('nurLesen' | 'archiviert'). */
export function darfSenden(lage, { nurLesen = false } = {}) {
  if (nurLesen || (lage && lage.nurLesen)) return { ok: false, grund: "nurLesen" };
  if (lage && lage.archiviert) return { ok: false, grund: "archiviert" };
  return { ok: true, grund: null };
}

/** Q30 — l'âge d'un fil se relit dans son propre id, sans base ni `data` :
 *    `s_<slugTag>_b<bi>_t<d>`  (un jour), `b_<slugTag>_b<bi>` (une Baustelle),
 *    `d_<basis>_<paire>`       (le privé suit son fil porteur).
 *  `slug()` a remplacé les points du weekTag par des tirets : on les rend pour
 *  retrouver le lundi (montagVonWeekTag).
 *  Rend true/false, ou NULL quand l'id ne porte pas de semaine datable (fil de
 *  banc, id serveur) — on ne ferme que ce qu'on SAIT fermé. */
export function konvArchiviert(konvId, heute = todayMitternacht(), { nachtGnade = false } = {}) {
  const s = String(konvId || "");
  const d = s.match(/^d_([bs]_.+?_b\d+(?:_t\d+)?)_.+$/);
  const basis = d ? d[1] : s;
  const sm = basis.match(/^s_(.+)_b\d+_t(\d+)$/);
  const bm = basis.match(/^b_(.+)_b\d+$/);
  const slugTag = sm ? sm[1] : bm ? bm[1] : null;
  if (!slugTag) return null;
  const montag = montagVonWeekTag(
    slugTag.replace(/^(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{2})$/, "$1.$2-$3.$4.$5"));
  if (!montag) return null;
  // Une Baustelle n'est archivée que quand TOUTES ses journées sont passées
  // (même règle que maBaustellen l.149) : on prend son dernier jour.
  const letzter = dayDate(montag, sm ? Number(sm[2]) : 6); if (letzter && nachtGnade) letzter.setDate(letzter.getDate() + 1);   // D1 : l'id ne dit pas l'heure — la porte d'écriture laisse le lendemain à une nuit
  return letzter ? letzter.getTime() < heute.getTime() : null;
}

/** A5 (« En mode tables, le message vide part quand même », 02.09.2026,
 *  agents) : la garde du vide n'existait que dans `kv.senden`. Une seule
 *  autorité, pure, pour les DEUX backends. */
export function nachrichtLeer(msg) {
  const t = String((msg && msg.text) || "").trim();
  return !t && !(msg && (msg.dateiName || msg.dateiId));
}

// ------------------------------------------------------------
//  03.09.2026 — R16, vague de rejeu · les DEUX graves restés ouverts autour
//  de MaChatSchichten.jsx l.144
//  (`if (nurLesen || (!t && !anhang) || archiviert || busy) return;`).
// ------------------------------------------------------------
/** ① LA CLÉ D'ENVOI ÉTAIT UNE GARDE MORTE.
 *
 *  Q31 (02.09.2026, tranchée par Proprietaire : bug franc) a donné au chat une
 *  mémoire du rejeu : `sendeSchluessel` → `schonGesendet` (repository.js
 *  l.49-53, l.70, l.243). Mais AUCUN appelant de la maison n'en fabriquait :
 *  `grep sendeSchluessel src/` ne trouvait que le module lui-même. L'unique
 *  écran d'envoi, `MaChatSchichten.jsx`, appelait `konv.senden({ text,
 *  dateiId, dateiName })` sans clé — la garde ne pouvait donc JAMAIS se
 *  déclencher sur le chemin réel, exactement la forme du défaut D6 (« la
 *  garde annonce vide du repository est morte »). Le scénario A7 du dossier
 *  restait donc entier : l'insert passe côté serveur, la réponse se perd dans
 *  le tunnel, l'homme rappuie — le fil porte deux fois le même message.
 *
 *  Aucune fenêtre de temps n'est inventée ici (le dossier la laissait en
 *  arbitrage) : la clé nomme UNE RÉDACTION, pas un texte. L'écran la fabrique
 *  au premier appui et la GARDE tant que le brouillon n'est pas parti ; un
 *  second « ok » réellement retapé est une rédaction neuve, donc une clé
 *  neuve. Le rejeu retombe sur le même message, la répétition volontaire
 *  reste possible.
 *
 *  `crypto.randomUUID` quand il existe (navigateur, Node ≥ 19), repli sinon. */
export function neuerSendeSchluessel(konvId, vonId) {
  const zufall = (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : Date.now() + "-" + Math.random().toString(36).slice(2, 10);
  return ["s", slug(String(konvId || "ohne-faden")), slug(String(vonId || "ohne-mich")), zufall].join("_");
}

/** ② LE VERDICT DU REPOSITORY N'ÉTAIT LU PAR PERSONNE.
 *
 *  Depuis Q30, `chatRepository.senden` peut RENDRE un refus au lieu d'écrire :
 *  `{ verboten: 'nurLesen' | 'archiviert' }` (repository.js l.332), et les
 *  deux backends rendent `{ leer: true }` sur un message vide. L'écran
 *  ignorait ce retour et faisait `setTxt(""); setAnhang(null);` dans tous les
 *  cas : un envoi REFUSÉ effaçait le texte et la pièce jointe de l'homme sans
 *  un mot — la règle « écran ET réseau » (A1) rendue au prix d'une perte
 *  silencieuse (A5, A7). Rien ne le refusait visiblement, rien ne le signalait.
 *
 *  Cette fonction lit le retour des deux backends et de la façade, en pur :
 *  seul un envoi RÉELLEMENT posé vide le brouillon. `{ doppelt: true }` (le
 *  rejeu reconnu par ① ) compte comme posé : le message EST dans le fil.
 *  Rend { gesendet, grund } ; `grund` est le motif ('nurLesen' | 'archiviert'
 *  | 'leer' | 'ohneAntwort'), jamais une phrase. */
export function sendeGelungen(r) {
  if (!r || typeof r !== "object") return { gesendet: false, grund: "ohneAntwort" };
  if (r.verboten) return { gesendet: false, grund: String(r.verboten) };
  if (r.leer) return { gesendet: false, grund: "leer" };
  if (r.msg || r.ok || r.doppelt) return { gesendet: true, grund: null };
  return { gesendet: false, grund: "ohneAntwort" };
}

/** ============================================================
 *  CE QU'IL RESTE DU BROUILLON APRÈS UN ENVOI RÉELLEMENT POSÉ.
 *
 *  13.09.2026 — SUITE DE R16 ②, ET LE MÊME MAL PAR L'AUTRE BORD. R16 ② a
 *  fermé la perte sur un envoi REFUSÉ. Restait la perte sur un envoi RÉUSSI :
 *  `setTxt("")` s'exécute à la RÉSOLUTION de l'envoi, et efface la valeur
 *  d'ALORS. Le champ n'est pas désactivé pendant le vol, et c'est voulu — un
 *  homme sur un chantier ne doit pas attendre que sa photo monte pour taper la
 *  phrase suivante. Mais tout ce qu'il tapait pendant ce vol partait sans un
 *  mot. Seul le chemin avec pièce jointe est assez long pour que cela se voie
 *  (`prepFile` puis `saveFile` AVANT `senden`), et c'est exactement là que ce
 *  fut mesuré, le 13.09, sur le fil privé de M01.
 *
 *  La règle, en pur : on ne vide QUE ce que l'on a réellement envoyé. Si le
 *  brouillon a changé entre-temps, il reste, et devient le message suivant.
 *  La comparaison se fait sur le texte AJUSTÉ des deux côtés, parce que c'est
 *  la forme ajustée qui a été envoyée : un espace de fin tapé pendant le vol
 *  n'est pas une phrase neuve à sauver.
 *  ============================================================ */
export function brouillonNachSenden(gesendet, jetzt) {
  const j = String(jetzt == null ? "" : jetzt);
  return j.trim() === String(gesendet == null ? "" : gesendet).trim() ? "" : j;
}

// ------------------------------------------------------------
//  Résolution d'un partenaire de conversation privée
// ------------------------------------------------------------
/** Depuis la fiche équipe d'un Schicht : infos du collègue à écrire en privé. */
export function partnerAus(data, partnerName) {
  const m = maByName(data && data.stammdaten, partnerName);
  return {
    name: partnerName,
    id: (m && m.id) || slug(partnerName),
    tel: (m && m.tel) || "",
    mail: (m && m.email) || "",
    sprache: (m && m.sprache) || "de",
  };
}

// ------------------------------------------------------------
//  Divers
// ------------------------------------------------------------
export function todayMitternacht() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// ------------------------------------------------------------
//  04.09.2026 — R6 · LA PROMESSE DES 30 MINUTES ÉTAIT FAUSSE SUR LE FIL DE
//  CHANTIER.
//
//  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.262 et l.439 ;
//  audit SZENARIEN l.1308) : l'app AFFICHE, sous les deux fils de chat,
//  « Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen. »
//  (App.jsx l.6466 et l.11220 — la phrase est traduite dans les cinq langues
//  depuis toujours). Sur le fil de Schicht, elle était FAUSSE de bout en
//  bout : `MaChatSchichten.jsx` rend les bulles sans ✎ ni 🗑 (l.256-282), et
//  le repository ne portait AUCUN `.update()` / `.delete()` sur les messages,
//  ni en kv ni en tables. Verdict de l'audit : IRRÉVERSIBLE.
//
//  PROPRIETAIRE A TRANCHÉ (recommandation de la ronde 6) : on TIENT la promesse,
//  on ne retire pas la phrase. Un homme qui écrit « Treffpunkt 05:30 » au
//  lieu de « 06:30 » doit pouvoir se corriger — sinon l'équipe entière suit
//  une consigne fausse, et la seule issue est un second message que personne
//  ne lira au-dessus du premier.
//
//  LA FENÊTRE EST UNE MESURE, PAS UN ARBITRAGE : trente minutes, exactement
//  ce que la phrase promet, pas une de plus.
//
//  QUATRE VERROUS, dans l'ordre où ils se posent :
//   ① le message existe ; ② il est À MOI (`vonId`) — on ne corrige pas la
//   parole d'autrui ; ③ la fenêtre n'est pas passée ; ④ le fil n'est ni
//   archivé ni en vue empruntée — les deux motifs que `darfSenden` porte
//   déjà, parce qu'un fil qu'on ne peut plus alimenter ne se réécrit pas non
//   plus (Q30 : « la lecture seule n'existe qu'à l'écran » ne doit pas
//   revenir par cette porte-ci).
// ------------------------------------------------------------
export const BEARBEITEN_FENSTER_MIN = 30;

/** Minutes écoulées depuis l'envoi, ou null si la date est illisible. */
export function nachrichtAlterMin(msg, jetzt = Date.now()) {
  const t = Date.parse(String((msg && msg.ts) || ""));
  if (!Number.isFinite(t)) return null;
  return (jetzt - t) / 60000;
}

/** Rend { ok, grund } ; `grund` est un MOTIF ('nichtGefunden' | 'nichtMeins' |
 *  'fensterAbgelaufen' | 'archiviert' | 'nurLesen' | 'zurueckgezogen'),
 *  jamais une phrase : l'écran choisit le mot, la porte lève le motif. */
export function darfBearbeiten(msg, { michId = null, jetzt = Date.now(),
  archiviert = false, nurLesen = false } = {}) {
  if (!msg) return { ok: false, grund: "nichtGefunden" };
  if (nurLesen) return { ok: false, grund: "nurLesen" };
  if (archiviert) return { ok: false, grund: "archiviert" };
  if (msg.zurueckgezogen) return { ok: false, grund: "zurueckgezogen" };
  // ② Le message est-il le mien ? Sans `michId` connu, la réponse est NON :
  //   on ne devine pas une identité pour ouvrir un droit d'écriture (A13 —
  //   le repli par le nom avait déjà rendu « miens » tous les messages).
  if (!michId || msg.vonId !== michId) return { ok: false, grund: "nichtMeins" };
  const alter = nachrichtAlterMin(msg, jetzt);
  // Une date illisible ne prouve PAS que la fenêtre est ouverte : on refuse
  // ce qu'on ne sait pas dater (même prudence que `konvArchiviert`).
  if (alter == null || alter > BEARBEITEN_FENSTER_MIN)
    return { ok: false, grund: "fensterAbgelaufen" };
  return { ok: true, grund: null };
}

/** BA09-F2 (Wortlaut 203, tranché par M1 le 11.11.2026) — « statistique, teamleiter, projektmanager n'ont par exemple
 *  pas de lien direct avec les mitarbeiter » : ces profils ne lisent pas le fil Disposition d'un Mitarbeiter
 *  (`state:msgs`). Cela RÉDUIT ce qu'un profil voit : derrière l'interrupteur `read_from["komm:tl_ohne_dispo_faden"]`
 *  (AUS par défaut, docs/schalter/komm-tl-ohne-dispo-faden.md, lu dans chat/schalter.js). `an` = valeur de l'interrupteur, passée par l'écran. */
export const OHNE_MA_DIREKT = Object.freeze(["teamleiter", "statistiker", "projektmanager"]);
export function maFadenSichtbar(drole, an = false) {
  return !(an && OHNE_MA_DIREKT.includes(clean(drole)));
}
