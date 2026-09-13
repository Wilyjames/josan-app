// ============================================================
//  VT2609 · REPARATION rz-fg-b02-aufloesen — profil fahrgemeinschaft.
//
//  13.09.2026. CETTE SONDE ECRIT, et elle n'ecrit que deux fois.
//
//  LE FAIT. L'equipage VT2609-B02 Mannheim du 07.10 s'est forme le 11.09 a
//  DEUX (M09 conducteur, M10) parce que M06 n'etait pas au plan ce jour-la :
//  l'app refusait sa Schicht pour un document expire le 30.09. Le monde a ete
//  repare le 12.09, M06 est au plan, et le selecteur offre bien
//  « VT2609-B02 Mannheim (3 👷) » — mais l'equipage, lui, est reste a deux.
//
//  POURQUOI DISSOUDRE PLUTOT QU'AJOUTER. Aucune porte n'ajoute un homme a un
//  equipage existant : « ✏ ändern » ne touche que le Treffpunkt et l'heure,
//  « 🔁 Fahrer wechseln » remplace le conducteur, et « + Mitfahrer » ecrit
//  dans l'AUTRE registre (repository.js l.1236 : « Le module tient deux
//  registres »). Ce qui EXISTE, et que le tour de portes du matin avait
//  manque, c'est la porte qui LIBERE : « ⏹ beenden » dit dans son propre
//  title « Fahrer und Mitfahrer werden wieder frei ». Et rien n'exclut le
//  chantier de l'analyse — `baustellenMitBedarf` (logic.js l.475-505) ne
//  recoit ni covoiturages ni trajets. Une fois la carte hors du statut
//  « Bestätigt », `unterwegsFahrten` (FahrgemeinschaftBereich.jsx l.123-131)
//  ne retient plus ses trois hommes, et l'analyse les repropose.
//
//  L'ORDRE DES DEUX GESTES N'EST PAS LIBRE, et c'est la raison de ce fichier :
//   ① « ✏ ändern » n'est offert QUE tant que le statut vaut « Bestätigt »
//      (FgVorschlaege.jsx l.481). Il passe donc EN PREMIER.
//      Il sert a NEUTRALISER le Treffpunkt : la carte dissoute RESTE en liste
//      (aucune porte ne supprime un covoiturage), et `rz-fg-team` retrouve une
//      carte par `name + treffpunkt`. Si on laissait « Sammelplatz VT2609
//      Mannheim » dessus, la recette relirait la carte MORTE, la croirait
//      decidee, et son helper `wiederAktivieren` la remettrait en service — a
//      deux hommes. La reparation se serait defaite toute seule.
//   ② « ⏹ beenden » ensuite : il libere les trois hommes.
//
//  CE QU'ELLE NE FAIT PAS. Elle ne lance ni l'analyse ni la confirmation :
//  c'est le travail de `rz-fg-team`, qui doit les jouer pour en juger. Une
//  sonde qui pose elle-meme le fait qu'une recette doit mesurer fabrique un
//  faux vert.
//
//  SA GARDE. Si la carte de Mannheim porte deja trois tetes, elle N'ECRIT
//  RIEN et le dit : le monde a ete repare entre-temps.
//
//  PIEGE HONORE : les trois boutons ouvrent une QUESTION (deux pour
//  « ✏ ändern » : Treffpunkt puis Abfahrtszeit ; une pour « ⏹ beenden » :
//  motif obligatoire). Un geste arrete sur une boite de dialogue ne rend ni
//  erreur ni compte. On remplit, et on juge sur l'EFFET relu.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { tagSetzen, segmentZu, kartenDerSektion, frageBoxAusfuellen, toasts } from "./_rz-fg-gemeinsam.mjs";

const TAG = process.env.JOSAN_FG_TAG || "2026-10-07";
const CHANTIER = "VT2609-B02 Mannheim";
const TREFFPUNKT_ALT = "Sammelplatz VT2609 Mannheim";
// Ne doit JAMAIS contenir TREFFPUNKT_ALT : c'est tout l'objet du geste ①.
const TREFFPUNKT_NEU = "AUFGELOEST 13.09.2026 — Besatzung war unvollstaendig, neu gebildet";
const MOTIV = "Besatzung unvollstaendig: M06 Andrei Popescu war am 07.10. noch nicht im Plan "
  + "(Dokument bis 30.09. abgelaufen, am 12.09. erneuert und kontrolliert). "
  + "Die Fahrgemeinschaft wird aufgeloest, damit die Analyse sie mit allen drei Mann neu bildet.";

const koepfe = (k) => Number((((k.chips || []).map((c) => c.text).find((t) => /👥/.test(t))) || "").match(/(\d+)/)?.[1] || 0);
const statut = (k) => (k.chips || []).map((c) => c.text).join(" | ");

/** La carte decidee de ce chantier, telle que l'ecran la porte. */
async function karte(page) {
  const cartes = await kartenDerSektion(page, "✓");
  return (cartes || []).find((k) => k.name.includes(CHANTIER)) || null;
}

/** Clique LA FEUILLE — le <button> lui-meme, jamais son emballage — et rend
 *  ce qui a ete clique avec son rectangle, pour qu'un clic hors ecran ne
 *  puisse pas passer pour un geste. */
const knopfKlicken = (page, picto) => page.evaluate(({ picto, chantier }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
  if (!sec) return { ok: false, grund: "la section des decidees est absente de l'ecran" };
  const c = [...sec.querySelectorAll(".uk-karte")]
    .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(chantier));
  if (!c) return { ok: false, grund: `aucune carte « ${chantier} » dans la section decidee` };
  const boutons = [...c.querySelectorAll(".uk-akt button")];
  const b = boutons.find((x) => n(x.innerText).startsWith(picto));
  if (!b) return { ok: false, grund: `la carte n'offre pas « ${picto} »`, boutons: boutons.map((x) => n(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `« ${picto} » est inactif sur cette carte` };
  b.scrollIntoView({ block: "center" });
  const r = b.getBoundingClientRect();
  const dedans = r.width > 0 && r.height > 0 && r.top >= 0 && r.left >= 0
    && r.bottom <= (window.innerHeight || 0) && r.right <= (window.innerWidth || 0);
  b.click();
  return { ok: true, text: n(b.innerText), dedans,
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
}, { picto, chantier: CHANTIER });

/** Attend qu'une boite de question soit REELLEMENT ouverte, et la decrit. */
async function boxWartet(page, sekunden = 12) {
  for (let i = 0; i < sekunden * 2; i++) {
    const la = await page.evaluate(() => {
      const b = document.querySelector(".frage-box");
      if (!b) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ok = b.querySelector(".m-actions .btn-prim");
      return { texte: n(b.innerText).slice(0, 160), feld: !!b.querySelector(".frage-voll"),
        okLabel: ok ? n(ok.innerText) : null, okAus: ok ? !!ok.disabled : null };
    });
    if (la) return la;
    await warten(500);
  }
  return null;
}

export const probe = {
  nom: "rz-fg-b02-aufloesen",
  braucht: "sitzung",
  origine: "VT2609 · reparation du 07.10 — dissoudre l'equipage incomplet B02 pour que l'analyse le reforme",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const m = await aufDerMaison(page, o);
    o.ok(m.ok, `session connectee${m.ok ? "" : " — " + m.grund}`);
    if (!m.ok) return;

    let nav = null;
    for (let essai = 0; essai < 3; essai++) {
      nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      if (nav.ok) break;
      await warten(5000);
    }
    o.ok(nav.ok, `ecran Fahrgemeinschaft atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) return;
    await warten(1200);
    await segmentZu(page, "🎯");
    const tagOk = await tagSetzen(page, TAG);
    o.ok(tagOk, `jour ${TAG} pose dans le selecteur de date`);
    await segmentZu(page, "🎯");
    await warten(1200);

    // ---- l'etat AVANT, et la garde ----
    const avant = await karte(page);
    o.ok(!!avant, `la carte « ${CHANTIER} » est a l'ecran le ${TAG}`);
    if (!avant) return;
    o.mesure("avant_statut", statut(avant));
    o.mesure("avant_fakten", avant.fakten || []);
    o.mesure("avant_knoepfe", (avant.knoepfe || []).map((b) => b.text + (b.aus ? " (INACTIF)" : "")));

    const n0 = koepfe(avant);
    if (n0 >= 3) {
      o.mesure("garde", `la carte porte deja ${n0} tetes — rien a dissoudre, aucune ecriture`);
      o.ok(true, `GARDE : l'equipage est deja complet (${n0} 👥), la sonde n'ecrit rien`);
      return;
    }
    o.ok(n0 === 2, `l'equipage est bien incomplet avant le geste (${n0} 👥 pour 3 attendues)`);
    if (!/BESTÄTIGT/i.test(statut(avant))) {
      o.ok(false, `statut inattendu avant le geste : « ${statut(avant)} » — « ✏ ändern » n'est offert qu'en « Bestätigt »`);
      return;
    }

    // ---- geste ① : neutraliser le Treffpunkt, tant que la carte est Bestätigt ----
    const k1 = await knopfKlicken(page, "✏");
    o.mesure("geste1_klick", k1);
    o.ok(k1.ok, `« ✏ ändern » clique${k1.ok ? "" : " — " + k1.grund}`);
    if (!k1.ok) return;
    // ============================================================
    //  13.09.2026 — CETTE ASSERTION ETAIT MAL POSEE, ET ELLE A ROUGI SUR UN
    //  GESTE PARFAITEMENT ABOUTI (rect y=1059, hors d'une fenetre de ~1000 :
    //  `scrollIntoView` n'avait pas fini de defiler quand le rectangle a ete
    //  pris). La lecon « un clic hors ecran reste vert » vise le clic de
    //  SOURIS, qui tombe sur des coordonnees et peut manquer sa cible. Ici il
    //  n'y a pas de souris : `b.click()` est adresse a l'element lui-meme et
    //  part quoi qu'il arrive. Exiger qu'il soit visible, c'etait mesurer une
    //  condition qui n'a aucun pouvoir sur le resultat — et la boite qui s'est
    //  ouverte juste apres le prouve. Le rectangle reste MESURE, parce qu'il
    //  sert a diagnostiquer un jour ou le clic ne partirait pas ; il ne juge
    //  plus.
    // ============================================================
    o.mesure("geste1_rect_sichtbar", k1.dedans);

    const box1 = await boxWartet(page);
    o.mesure("geste1_box1", box1);
    o.ok(!!box1 && box1.feld, `la boite « Neuer Treffpunkt? » est ouverte avec son champ${box1 ? "" : " — aucune boite"}`);
    if (!box1 || !box1.feld) return;
    const r1 = await frageBoxAusfuellen(page, TREFFPUNKT_NEU);
    o.mesure("geste1_treffpunkt_rempli", r1);
    o.ok(r1.valide === true, "le nouveau Treffpunkt est saisi et la boite validee");

    const box2 = await boxWartet(page);
    o.mesure("geste1_box2", box2);
    o.ok(!!box2 && box2.feld, `la seconde boite « Neue Abfahrtszeit? » est ouverte${box2 ? "" : " — aucune boite"}`);
    if (!box2 || !box2.feld) return;
    // On garde l'heure telle quelle : ce geste ne touche qu'au Treffpunkt.
    const heureAlt = ((avant.chips || []).map((c) => c.text).find((t) => /🕓/.test(t)) || "").replace(/[^\d:]/g, "") || "07:41";
    const r2 = await frageBoxAusfuellen(page, heureAlt);
    o.mesure("geste1_abfahrt_rempli", { heure: heureAlt, ...r2 });
    o.ok(r2.valide === true, `l'heure de depart est reconduite telle quelle (${heureAlt})`);
    o.mesure("geste1_toasts", await toasts(page));

    // L'EFFET du geste ① : le Treffpunkt a-t-il vraiment change ?
    let apres1 = null;
    for (let i = 0; i < 30; i++) {
      await warten(500);
      apres1 = await karte(page);
      if (apres1 && !apres1.texte.includes(TREFFPUNKT_ALT)) break;
    }
    o.mesure("apres1_fakten", apres1 ? apres1.fakten : null);
    const neutralise = !!apres1 && !apres1.texte.includes(TREFFPUNKT_ALT);
    o.ok(neutralise, `le Treffpunkt « ${TREFFPUNKT_ALT} » ne figure plus sur la carte`
      + (neutralise ? "" : " — la recette rz-fg-team retrouverait la carte morte et la reactiverait"));
    if (!neutralise) return;

    // ---- geste ② : dissoudre l'equipage ----
    const k2 = await knopfKlicken(page, "⏹");
    o.mesure("geste2_klick", k2);
    o.ok(k2.ok, `« ⏹ beenden » clique${k2.ok ? "" : " — " + k2.grund}`);
    if (!k2.ok) return;

    const box3 = await boxWartet(page);
    o.mesure("geste2_box", box3);
    o.ok(!!box3 && box3.feld, `la boite de motif obligatoire est ouverte${box3 ? "" : " — aucune boite"}`);
    if (!box3 || !box3.feld) return;
    const r3 = await frageBoxAusfuellen(page, MOTIV);
    o.mesure("geste2_motif_rempli", r3);
    o.ok(r3.valide === true, "le motif obligatoire est saisi et la boite validee");
    o.mesure("geste2_toasts", await toasts(page));

    // L'EFFET du geste ② : le statut, relu a l'ecran.
    let apres2 = null;
    for (let i = 0; i < 30; i++) {
      await warten(500);
      apres2 = await karte(page);
      if (apres2 && /BEENDET/i.test(statut(apres2))) break;
    }
    o.mesure("apres2_statut", apres2 ? statut(apres2) : null);
    o.mesure("apres2_fakten", apres2 ? apres2.fakten : null);
    o.ok(!!apres2 && /BEENDET/i.test(statut(apres2)),
      `la carte porte « BEENDET » — les trois hommes sont libres${apres2 ? " (lu : " + statut(apres2) + ")" : ""}`);
  },
};
