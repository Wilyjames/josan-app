// ============================================================
//  LAUF 3 · 08.10.2026 — LIRE UN GESTE PAR SON ANCRE, CHEZ SON PROFIL.
//
//  POURQUOI CE MODULE EXISTE. Le Drehbuch version 3 porte 1 153 gestes, dont
//  441 qu'aucun motif de `FAMILIEN` ne reconnait : les 130 maillons des
//  quatorze chaines du concept §6, et les gestes des trente-deux ecrans nes
//  depuis le 11.09. Le recours par profil, lui, est une recette ECRITE POUR
//  SEPTEMBRE : `rz-frei-fahrgemeinschaft` cherche le geste
//  « 2026-09-25|fahrgemeinschaft|0 », qui n'existe plus dans la fenetre du
//  26.11 au 09.12. Un geste conduit a une recette qui ne le reconnait pas
//  ressort « la recette n'a pas rendu de verdict » : c'est la forme exacte de
//  la lecon du 13.09 (une recette qui existe et que le joueur ne trouve pas se
//  lit comme absente), mais a l'envers — le joueur la trouve et elle ne trouve
//  pas le geste.
//
//  CE QUE CE MODULE MESURE, ET CE QU'IL NE MESURE PAS. Le Drehbuch v3 porte,
//  pour 685 de ses gestes, une liste `anker` : les ancres que l'APPLICATION
//  ecrit vraiment, confirmees par trois sources independantes (registre de
//  couverture, `tueren[].anker` du registre P5, litteraux du code de l'app ;
//  voir DREHBUCH-ANKER-VORSCHLAEGE.json pour les 138 qui ne sont QUE des
//  propositions). Ce module ouvre l'ecran que le geste nomme, SOUS LE COMPTE
//  DU PROFIL QUI POSE LE GESTE, et relit ces ancres.
//
//  Il prouve donc : cet ecran se rend chez ce profil, et il porte les ancres
//  que le geste attend, avec le texte qu'elles portent. Il ne prouve PAS
//  l'acte metier (poser une Schicht, signer un LN) — cela reste le travail des
//  familles nommees de `spielen.mjs`, qui relisent ce qu'elles viennent
//  d'ecrire. Un PASS d'ici est un PASS de LECTURE, et son `lu` le dit.
//  Les onze controles de porte se prouvent ailleurs, au banc, sur les 633
//  portes du Gate Sweep (concept §10 point 2) : ce module ne les touche pas.
//
//  UN PASS SANS LECTURE N'EST PAS UN PASS. S'il ne reste aucune ancre
//  CONFIRMEE a lire, le verdict est BLOCKED et nomme la proposition
//  (`ankerVorschlag`) qui attend d'etre resolue. On ne lit jamais une
//  proposition comme une ancre : c'est la regle que l'agent du Drehbuch a
//  posee en separant les deux champs.
// ============================================================
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..", "..");
const P5 = JSON.parse(readFileSync(join(REPO, "src", "diagnose", "schirme-nach-abbildung.json"), "utf8"));

export const kurz = (e) => String((e && e.message) || e).slice(0, 220);

/** L'ecran du registre P5, par son identifiant. Jamais recopie ici : le
 *  registre est son seul ecrivain. */
export function schirmVon(id) {
  return (P5.schirme || []).find((x) => x.id === id) || null;
}

/** ------------------------------------------------------------------
 *  LA PORTE D'UN ECRAN, TELLE QUE SON PRODUCTEUR L'ECRIT.
 *
 *  `tueren[].weg` du registre P5 s'ecrit « GROUPE > Entree > volet … » pour
 *  les ecrans que le menu atteint, et en prose pour les autres (« Akte > un
 *  document », « N'importe quel ecran, fenetre reduite sous 430 px »). Seule
 *  la premiere forme se joue par `naviZu`. Un chemin de la seconde forme n'est
 *  pas une absence : il se NOMME dans le motif du BLOCKED, pour que le pupitre
 *  sache quel geste demande une recette de sa main.
 *
 *  Le groupe du menu s'ecrit en capitales dans le registre comme a l'ecran ;
 *  c'est ce qui distingue les deux formes, et non une liste de groupes
 *  recopiee ici — le menu du master a deja change de noms une fois (lecon du
 *  10.09, naviZu porte son propre repli).
 *  ------------------------------------------------------------------ */
export function wegeVon(schirm) {
  const out = [];
  for (const t of (schirm && schirm.tueren) || []) {
    for (const stueck of String(t.weg || "").split("||")) {
      const teile = stueck.split(">").map((x) => x.trim()).filter(Boolean);
      if (teile.length < 2) continue;
      const gruppe = teile[0];
      // Un groupe du menu est ecrit en capitales (« PLANUNG », « VERWALTUNG »,
      // « GESCHÄFTSFÜHRUNG ») ; « Akte », « Vue Mitarbeiter », « N'importe quel
      // ecran » ne le sont pas et ne se cliquent pas dans la barre.
      if (gruppe !== gruppe.toLocaleUpperCase("de-DE")) continue;
      const eintrag = teile[1].replace(/^[«"']\s*|\s*[»"']$/g, "").trim();
      if (!eintrag) continue;
      out.push({ gruppe, eintrag, weg: stueck.trim(), anker: t.anker || [] });
    }
  }
  return out;
}

/** Les ancres CONFIRMEES d'un geste (jamais les propositions). */
export const ankerVon = (p) => [...new Set([].concat((p && p.anker) || []).filter(Boolean).map(String))];
/** Les ecrans du registre P5 que le `deckt` du geste nomme. */
export const schirmeVon = (p) =>
  [...new Set(((p && p.deckt) || []).filter((x) => String(x).startsWith("schirm-p5:")).map((x) => String(x).slice(10)))];

/** ------------------------------------------------------------------
 *  LA LECTURE : presence, nombre, et texte borne de chaque ancre.
 *  Le texte est tronque a 200 caracteres par ancre : le registre BEWEIS
 *  porte le `lu` entier, et une page de Wochenplan en rendrait des
 *  dizaines de milliers.
 *  ------------------------------------------------------------------ */
export const ankerLesen = (page, ankern) => page.evaluate((as) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const out = {};
  for (const a of as) {
    const els = [...document.querySelectorAll(`[data-anker="${a}"]`)];
    const sichtbar = els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    out[a] = els.length
      ? { da: true, anzahl: els.length, sichtbar: sichtbar.length, text: n((sichtbar[0] || els[0]).innerText || (sichtbar[0] || els[0]).textContent).slice(0, 200) }
      : { da: false };
  }
  return out;
}, ankern);

/** La session du profil, et l'horloge au jour du geste. */
export async function sitzung(page, o, tag, stunde = "09:00") {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const m = await aufDerMaison(page, o);
  o.ok(m.ok, `session connectee${m.ok ? "" : " — " + m.grund}`);
  if (m.ok && tag) await uhrSetzen(page, berlin(tag, stunde));
  return m;
}

/** ------------------------------------------------------------------
 *  UN GESTE, UN VERDICT.
 *
 *  L'ordre des essais suit ce que le geste DIT, jamais ce qui serait
 *  commode : on lit d'abord ses ancres LA OU ELLES SONT DEJA (l'ecran
 *  courant peut les porter — la bande « Josan denkt mit » est sur tous), puis
 *  on ouvre chaque porte que le registre nomme pour les ecrans du `deckt`,
 *  jusqu'a ce que TOUTES les ancres attendues soient relues.
 *
 *  Le motif d'un refus nomme ce qui manque : l'ancre, ou le chemin qui ne se
 *  clique pas. Un refus exige son motif ([[refus-motif-obligatoire]]).
 *  ------------------------------------------------------------------ */
export async function gesteSpielen(page, o, g, { stunde = "09:00" } = {}) {
  const p = g.params || {};
  const ankern = ankerVon(p);
  const schirme = schirmeVon(p);
  const vorschlag = [].concat(p.ankerVorschlag || []).filter(Boolean);

  if (!ankern.length) {
    gesteErgebnis(o, g, "BLOCKED", { ankerVorschlag: vorschlag, schirme },
      vorschlag.length
        ? `aucune ancre CONFIRMEE : ce geste ne porte que ${vorschlag.length} proposition(s) (${vorschlag.slice(0, 4).join(", ")}) — a resoudre a l'ecran avant qu'une recette puisse les chercher (DREHBUCH-ANKER-VORSCHLAEGE.json)`
        : "ce geste ne nomme ni ancre ni proposition d'ancre : il demande une recette de la main du pupitre");
    return;
  }

  const offen = new Set(ankern);
  const lu = {};
  const wege = [];

  const relire = async (ou) => {
    const r = await ankerLesen(page, [...offen]);
    for (const [a, v] of Object.entries(r)) {
      if (v.da) { lu[a] = { ...v, gelesen_auf: ou }; offen.delete(a); }
    }
  };

  // ① Ici meme : certaines ancres vivent sur tous les ecrans (bande Josan,
  //    fil d'Ariane, barre du haut) et n'exigent aucune navigation.
  await relire("ecran d'arrivee");

  // ② Les portes que le registre P5 nomme pour les ecrans du `deckt`.
  for (const id of schirme) {
    if (!offen.size) break;
    const s = schirmVon(id);
    if (!s) { wege.push({ schirm: id, ok: false, grund: "ecran absent du registre P5" }); continue; }
    const kandidaten = wegeVon(s);
    if (!kandidaten.length) {
      wege.push({ schirm: id, ok: false, grund: `aucune porte cliquable au menu : ${(s.tueren || []).map((t) => t.weg).join(" || ") || "aucune porte inscrite"}` });
      continue;
    }
    for (const w of kandidaten) {
      if (!offen.size) break;
      let nav;
      try { nav = await naviZu(page, o, w.gruppe, w.eintrag); }
      catch (e) { nav = { ok: false, grund: kurz(e) }; }
      wege.push({ schirm: id, weg: w.weg, ok: !!nav.ok, ...(nav.ok ? {} : { grund: nav.grund || nav.aktiv || "refus sans motif" }) });
      if (!nav.ok) continue;
      await warten(1200);
      await relire(w.weg);
    }
  }

  const resultat = { anker_attendues: ankern, anker_lues: lu, wege, schirme, ...(vorschlag.length ? { ankerVorschlag_non_lues: vorschlag } : {}) };
  if (!offen.size) { gesteErgebnis(o, g, "PASS", resultat, "", ankern); return; }
  const ouvertes = [...offen];
  const echecs = wege.filter((w) => !w.ok);
  gesteErgebnis(o, g, "BLOCKED", resultat,
    `${ouvertes.length} ancre(s) sur ${ankern.length} non relue(s) : ${ouvertes.slice(0, 6).join(", ")}`
    + (echecs.length ? ` — porte(s) non ouverte(s) : ${echecs.map((w) => `${w.weg || w.schirm} (${w.grund})`).slice(0, 3).join(" ; ")}` : " — les portes se sont ouvertes, l'ecran ne porte pas ces ancres"),
    Object.keys(lu));
}

/** ------------------------------------------------------------------
 *  LE CORPS D'UNE RECETTE DE RECOURS PAR ANCRE.
 *  Les trois recours nouveaux (mitarbeiter, qm, statistiker) et le recours
 *  general `rz-l3-anker` ne diffèrent que par leur NOM et par le compte sous
 *  lequel le joueur les lance : le corps est le meme, et il n'est ecrit
 *  qu'une fois ([[une-file-par-cle-tous-les-ecrivains]]).
 *  ------------------------------------------------------------------ */
export function recoursParAnker({ nom, origine, stunde = "09:00" }) {
  return {
    nom, braucht: "sitzung", origine,
    joue: async (page, o) => {
      const gesten = gestenLesen();
      if (!gesten.length) return;
      const m = await sitzung(page, o, gesten[0].tag, stunde);
      if (!m.ok) { for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", { session: m.grund }, `session absente : ${m.grund}`); return; }
      // AUDIT DU 09.10.2026 (lot 9, reporté du lot 2). L'horloge était
      // réglée au jour du SEUL premier geste, puis les gestes des autres
      // jours se lisaient sous cette heure : un geste du 03.12 relu sous
      // l'horloge du 26.11 voit le monde du 26.11. Une heure par JOUR :
      // l'horloge suit le `tag` de chaque geste dès qu'il change, et le
      // réglage est mesuré.
      let uhrTag = gesten[0].tag || null;
      for (const g of gesten) {
        try {
          if (g.tag && g.tag !== uhrTag) {
            const gesetzt = await uhrSetzen(page, berlin(g.tag, stunde));
            o.mesure(`uhr_${g.tag}`, { geste: g.id, uhr: berlin(g.tag, stunde), gesetzt: gesetzt === null ? null : true });
            uhrTag = g.tag;
          }
          await gesteSpielen(page, o, g, { stunde });
        }
        catch (e) { gesteErgebnis(o, g, "FAIL", null, kurz(e)); }
      }
    },
  };
}
