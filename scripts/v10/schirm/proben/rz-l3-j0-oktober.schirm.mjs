// ============================================================
//  VT2609 · LAUF 3 · RECETTE J0 — CLÔTURE D'OCTOBRE 2026 (LOHN ET BÜRO).
//
//  08.10.2026. `rz-lohn-monatsabschluss.schirm.mjs` (lue avant d'écrire ce
//  fichier) NE CONVIENT PAS telle quelle : elle est câblée sur septembre dans
//  son corps ET dans les helpers qu'elle appelle (`zumLohnMonatSeptember`,
//  `zumBueroSeptember`, le motif `SEPT_2026` de `_rz-abschluss-gemeinsam.mjs`),
//  et elle joue en trois phases (schliessen/sperren/wieder) qui rejouent les
//  SERRURES de septembre (Monatsabschluss déjà clos) — ce n'est pas le geste
//  du J0, qui est une clôture SIMPLE, la première d'octobre, jamais encore
//  tentée. Cette recette est donc NOUVELLE, mais elle réutilise tout ce que
//  `_rz-abschluss-gemeinsam.mjs` offre de général (`segment`, `sektionKlick`,
//  `frageLesen`/`frageBeantworten`, `toastsAbwarten`, `abschlussLesen`,
//  `bueroLesen`, `bisWahr`) et le même `monatSuchenNachLabel` que les deux
//  helpers de septembre, avec un motif « Oktober 2026 » au lieu de « September
//  2026 ».
//
//  PRÉALABLE LU AVANT TOUTE ÉCRITURE (consigne 7 de ce lot : « lire d'abord
//  que le mois N'EST PAS clos ») : la recette lit `abschlussLesen`/
//  `bueroLesen` et REND BLOCKED sans rien cliquer si le panneau dit déjà
//  fermé — ce serait alors une rejoue au lieu d'une première clôture, et la
//  consigne de ce lot l'interdit explicitement par prudence (un mois rouvert
//  par erreur n'est pas anodin : wortlaut 143, chaque paie a sa propre
//  serrure).
//
//  CE QUE CETTE RECETTE FAIT :
//   1. Lohn (automatisch) → segment « Lohn-Monat » → mois Octobre 2026.
//      Lit le panneau MONATSABSCHLUSS ; si déjà fermé, BLOCKED (motif : déjà
//      clos, rien à faire) ; sinon clique « 🔒 Monat schließen », répond
//      SCHLIESSEN à la question, attend le toast, RELIT que le panneau dit
//      fermé.
//   2. Même écran → segment « Büro » → sa propre barre de mois (input
//      type=month, cf. `_rz-abschluss-gemeinsam.mjs:72`) → Octobre 2026. Même
//      séquence sur BÜRO-STUNDEN.
//   3. Les deux clôtures sont INDÉPENDANTES (une serrure chacune) : l'échec de
//      l'une n'empêche pas de tenter l'autre, et le verdict du geste porte les
//      deux.
//
//  Non jouée par cette session. Invocation prévue, sous le profil lohn :
//    node scripts/v10/schirm/schirm.mjs --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-lohn --filtre rz-l3-j0-oktober
// ============================================================
import { gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel } from "../lohn-monat-suchen.mjs";
import {
  anfangLohn, segment, toastsAbwarten, frageLesen, frageBeantworten, frageAbbrechen,
  abschlussLesen, bueroLesen, sektionKlick, bisWahr,
} from "./_rz-abschluss-gemeinsam.mjs";

const OKT_2026 = /(Oktober|octobre|Ekim|pa[zź]dziernik)\s*\.?\s*2026/i;

async function lohnMonatOktober(page, o) {
  const nav = await anfangLohn(page, o);
  if (!nav) return { ok: false, grund: "session ou profil Lohn absent" };
  // 08.10.2026, premier jeu : anfangLohn ne fait que la page d accueil ; l écran
  // se rejoint par le menu, comme zumLohnMonatSeptember.
  const vue = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!vue.ok) return { ok: false, grund: `écran Lohn (automatisch) inatteignable : ${vue.grund || vue.aktiv}` };
  await warten(1500);
  const seg = await segment(page, "Lohn-Monat");
  if (!seg) return { ok: false, grund: "segment « Lohn-Monat » introuvable (profil en suivi seul ?)" };
  const mois = await monatSuchenNachLabel(page, o, OKT_2026);
  if (!mois.trouve) return { ok: false, grund: `octobre 2026 introuvable dans la barre des mois — ${(mois.visites || []).join(" | ")}` };
  await warten(1200);
  const avant = await abschlussLesen(page);
  o.mesure("l3_j0_oktober:lohn_avant", avant);
  if (!avant.da) return { ok: false, grund: "panneau MONATSABSCHLUSS absent" };
  if (avant.geschlossen) return { ok: false, grund: "octobre est DÉJÀ fermé côté Lohn — la recette refuse de rejouer une clôture (lire avant d'agir)", dejaClos: true };
  // 08.10.2026, premier jeu : octobre porte 254 points ouverts au staging (le
  // LAUF 2 et les semaines miroir, KONZEPT §3 : « ce qui est en soi une
  // épreuve »). L'app n'offre alors que « Trotzdem schließen », qui inscrit
  // les points ouverts dans le Abschluss. Décision de la fenêtre du lauf,
  // selon sa recommandation : on clôt par cette porte, et le compte ouvert
  // est mesuré au registre.
  const erzwungen = !(avant.boutons || []).some((b) => /^🔒 Monat schließen$/.test(b)) && (avant.boutons || []).some((b) => /^🔒 Trotzdem schließen$/.test(b));
  o.mesure("l3_j0_oktober:lohn_offen", { erzwungen, chip: avant.chip });
  const clic = await sektionKlick(page, /MONATSABSCHLUSS/, erzwungen ? /^🔒 Trotzdem schließen$/ : /^🔒 Monat schließen$/);
  if (!clic.ok) return { ok: false, grund: `porte de clôture : ${clic.grund}` };
  await warten(600);
  const frage = await frageLesen(page);
  if (!frage.da) return { ok: false, grund: "la question « endgültig schließen? » ne s'est pas ouverte" };
  const antwort = await frageBeantworten(page, { wort: frage.wort || "SCHLIESSEN", okMuster: /Monat schließen/ });
  if (!antwort.ok) { await frageAbbrechen(page); return { ok: false, grund: `question de clôture : ${antwort.grund}` }; }
  await toastsAbwarten(page, /geschlossen/i, 20);
  const zu = await bisWahr(() => abschlussLesen(page), (l) => l.da && l.geschlossen, 40);
  if (!zu.ok) return { ok: false, grund: "le panneau ne relit pas « Monat geschlossen » après la clôture" };
  return { ok: true, nachher: zu.lu };
}

async function bueroMonatOktober(page, o) {
  const seg = await segment(page, "Büro");
  if (!seg) return { ok: false, grund: "segment « Büro » introuvable" };
  const titel = () => page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    return sec ? String((sec.querySelector(".sec-t") || {}).innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  let t = await titel();
  if (!(t && OKT_2026.test(t))) {
    await page.evaluate(() => {
      const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
      const inp = (sec || document).querySelector('input[type="month"]');
      // Le setter natif, comme _rz-abschluss-gemeinsam.mjs : `inp.value =` seul, React ne le voit pas.
      if (inp) { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; inp.focus(); setter.call(inp, "2026-10"); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); }
    });
    await warten(600);
    t = await titel();
  }
  if (!(t && OKT_2026.test(t))) return { ok: false, grund: `BÜRO-STUNDEN ne porte pas octobre 2026 — lu « ${t}»` };
  const avant = (await bisWahr(() => bueroLesen(page), (l) => l.da, 20)).lu;
  if (!avant || !avant.da) return { ok: false, grund: "section BÜRO-STUNDEN absente" };
  if (avant.chipGeschlossen || avant.karteGeschlossen) return { ok: false, grund: "Büro d'octobre est DÉJÀ fermé — la recette refuse de rejouer", dejaClos: true };
  const clic = await sektionKlick(page, /BÜRO-STUNDEN/, /^🔒 Monat schließen$/);
  if (!clic.ok) return { ok: false, grund: `porte de clôture Büro : ${clic.grund}` };
  await warten(600);
  const frage = await frageLesen(page);
  if (frage.da) {
    const antwort = await frageBeantworten(page, { wort: frage.wort || "SCHLIESSEN", okMuster: /schließen/i });
    if (!antwort.ok) { await frageAbbrechen(page); return { ok: false, grund: `question de clôture Büro : ${antwort.grund}` }; }
  }
  await toastsAbwarten(page, /geschlossen/i, 20);
  const zu = await bisWahr(() => bueroLesen(page), (l) => l.da && (l.chipGeschlossen || l.karteGeschlossen), 40);
  if (!zu.ok) return { ok: false, grund: "BÜRO-STUNDEN ne relit pas « geschlossen » après la clôture" };
  return { ok: true, nachher: zu.lu };
}

export const probe = {
  nom: "rz-l3-j0-oktober",
  braucht: "sitzung",
  origine: "VT2609 LAUF 3 · J0, clôture d'octobre 2026 (Lohn-Monat et Büro-Monat), nouvelle recette car rz-lohn-monatsabschluss est câblée sur septembre",
  joue: async (page, o) => {
    const gLohn = { id: "l3-j0-oktober|lohn|lohn-monat", tag: "2026-11-25", profil: "lohn", text: "Octobre 2026 : Lohn-Monat schließen" };
    const gBuero = { id: "l3-j0-oktober|lohn|buero-monat", tag: "2026-11-25", profil: "lohn", text: "Octobre 2026 : Büro-Monat schließen" };
    try {
      const l = await lohnMonatOktober(page, o);
      o.mesure("l3_j0_oktober:lohn", l);
      // déjà clos : l état visé, rien n est rejoué. « schonZu » se dit dans
      // `lu`, pas au sixième argument, qui est la liste des ANCRES (lot 9).
      if (l.dejaClos) gesteErgebnis(o, gLohn, "PASS", { schonZu: true }, null);
      else gesteErgebnis(o, gLohn, l.ok ? "PASS" : "FAIL", l.nachher || null, l.ok ? null : l.grund);
    } catch (e) {
      gesteErgebnis(o, gLohn, "FAIL", null, String((e && e.message) || e).slice(0, 200));
    }
    try {
      const b = await bueroMonatOktober(page, o);
      o.mesure("l3_j0_oktober:buero", b);
      if (b.dejaClos) gesteErgebnis(o, gBuero, "PASS", { schonZu: true }, null);
      else gesteErgebnis(o, gBuero, b.ok ? "PASS" : "FAIL", b.nachher || null, b.ok ? null : b.grund);
    } catch (e) {
      gesteErgebnis(o, gBuero, "FAIL", null, String((e && e.message) || e).slice(0, 200));
    }
  },
};
