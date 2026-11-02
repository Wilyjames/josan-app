// ============================================================
//  VT2609 · KRAFTSTOFF — l'Anfrage du Mitarbeiter (famille ks-anfrage,
//  Drehbuch profil mNN). Le Drehbuch range le geste sous l'Einsatzleitung
//  mais, à l'écran, l'Anfrage est le stepper 5 étapes du MITARBEITER
//  (src/modules/kraftstoff/components/KraftstoffAnfrage.jsx : Schicht,
//  Start, Umwege, Fahrzeug, Senden) — le joueur (spielen.mjs, table
//  FAMILIEN) confie donc ce geste au profil mNN, jamais à einsatzleiter.
//
//  PRÉALABLE (Bloc 17, KraftstoffAnfrage.jsx#bestaetigungFehlt) : « une
//  Tank-Anfrage ne peut être créée que pour une Schicht CONFIRMÉE » — un
//  geste de la famille ma-tag (rz-ma-schicht), étranger à cette recette.
//  Si la Schicht manque ou n'est pas confirmée, le geste est BLOCKED avec
//  un motif qui le nomme, jamais une confirmation faite à sa place.
//
//  CHAQUE MITARBEITER A SA PROPRE LANGUE (datensatz.json mitarbeiter[].sprache :
//  m03 fr, m09 tr, m11 en, m13 pl, m01/m14 de, …) et `tt()` traduit TOUT
//  libellé d'écran — « Anträge », « Weiter », « eingereicht » ne sont lisibles
//  QUE sous un compte germanophone. Cette recette ne cherche donc AUCUN
//  libellé traduit : elle vise les tuiles par POSITION/classe/emoji (le
//  tabbar, garanti par App.jsx l.13155 : Plan·Stunden·Chat·Material·
//  Anträge·Profil, dans cet ordre, quelle que soit la langue), et lit les
//  statuts par leur COULEUR de puce (kf-chip orange = eingereicht,
//  statusInfo() dans logic.js), jamais par leur mot.
//
//  11.09.2026 — LA GARDE PARTAGÉE DE schirm.mjs NE VOIT JAMAIS UN COMPTE
//  mNN COMME CONNECTÉ. `schirmDeutung` (scripts/v10/gemeinsam.mjs) ne
//  reconnaît « angemeldet » qu'à `nav.side-nav` (la coquille des comptes
//  de rôle) ; le Mitarbeiter rend `nav.tabbar` (App.jsx l.13154-13159), que
//  la garde ne lit nulle part. Mesuré : `vt2609-uhr` sous profil-vt2609-m03
//  reste « unentschieden » 150 s puis rend SANS MESURE, alors que l'écran
//  affiche correctement le tabbar MA (BEFUNDE.jsonl). Cette recette porte
//  donc son PROPRE constat de session (`verbunden`) au lieu d'`anfang()` /
//  `aufDerMaison` (_vt2609-gemeinsam.mjs / _a9-navi.mjs) ; en mise au point,
//  scripts/v10/kampagne/rz-direkt.mjs contourne cette garde le temps
//  qu'elle soit réparée.
// ============================================================
import { gestenLesen, gesteErgebnis, texte, maName, baustelleName, warten, DATENSATZ } from "./_vt2609-kampagne.mjs";

/** logic.js#adresseGenau (n°76) exige un NUMÉRO de rue — « Im Hauptbahnhof,
 *  60329 Frankfurt » (startpunkt du sol, adresse de la Baustelle) n'en porte
 *  pas et est refusée avant même Nominatim (mesuré : « L'adresse de départ
 *  doit être exacte »). On reprend le PLZ + Ort réels du sol et on y ajoute
 *  une rue réelle et numérotée — Bahnhofstraße existe dans la quasi-totalité
 *  des villes allemandes desservies par un train — plutôt que d'inventer une
 *  adresse hors du monde. */
const avecNumero = (adresseBrute) => {
  const m = String(adresseBrute || "").match(/(\d{5})\s+(.+)$/);
  return m ? `Bahnhofstraße 1, ${m[1]} ${m[2]}` : adresseBrute;
};
const adresseMa = (maId) => { const m = (DATENSATZ.mitarbeiter || []).find((x) => x.id === maId); return avecNumero((m && m.startpunkt) || ""); };
const adresseBaustelle = (key) => { const b = (DATENSATZ.baustellen || []).find((x) => x.key === key); return avecNumero((b && b.adresse) || ""); };

/** Pose une valeur dans le Nᵉ champ .inp de .kfs-body — jamais son label
 *  traduit (Start et Ziel partagent la même classe, seul l'ORDRE les distingue,
 *  KraftstoffAnfrage.jsx étape ②). */
const remplirChampNieme = (page, index, valeur) => page.evaluate(({ i, v }) => {
  const el = document.querySelectorAll(".kfs-body input.inp")[i];
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  el.focus(); setter.call(el, String(v));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  return true;
}, { i: index, v: valeur });

/** Le geste tabbar (Mitarbeiter) OU side-nav (rôle) — jamais l'un sans l'autre
 *  (voir l'en-tête : la garde du cadre ne connaît que side-nav). */
async function verbunden(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  for (let i = 0; i < 50; i++) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      bar: !!document.querySelector(".side-nav") || !!document.querySelector("nav.tabbar"),
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion — session non vivante" };
    if (etat.bar) return { ok: true };
    await warten(500);
  }
  return { ok: false, grund: "ni .side-nav ni nav.tabbar après 25 s" };
}

const errbox = (page) => page.evaluate(() => {
  const e = document.querySelector(".errbox");
  return e ? (e.innerText || "").trim() : null;
});

/** Le Ne-ième bouton d'un conteneur du tabbar/segment — jamais son libellé
 *  traduit. Rend true si trouvé et cliqué. */
const cliquerNieme = (page, selecteurConteneur, index) => page.evaluate(({ sel, i }) => {
  const conteneur = document.querySelector(sel);
  if (!conteneur) return false;
  const boutons = [...conteneur.querySelectorAll(":scope > button")];
  const b = boutons[i];
  if (!b) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, { sel: selecteurConteneur, i: index });

// 08.10.2026, audit du LAUF 3 (lot 6). Les cartes de « Meine Anfragen »
// (MeineAnfragen.jsx l.376 à 393) : titre « 🛠 <Baustelle> » dans
// `.kf-item-t`, et la date de la Schicht par `dateLabel` (« 25.09.26 » ou
// « 25/09/26 », année sur DEUX chiffres) dans `.kf-item-g`. On compte celles
// du chantier AVANT l'envoi pour exiger une carte DE PLUS après : une carte
// d'un lauf précédent ne vaut plus preuve. Celle qui porte déjà le jour du
// geste dit que le geste est fait (rejeu) et que rien ne doit se réécrire.
const anfragenDuChantier = (page, cible, tagLabels) => page.evaluate(({ cible, tagLabels }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => {
    const t = n((c.querySelector(".kf-item-t") || {}).innerText);
    return t.includes("🛠") && t.includes(cible);
  });
  const duJour = cartes.filter((c) => tagLabels.some((l) => n((c.querySelector(".kf-item-g") || {}).innerText).includes(l)));
  return { anzahl: cartes.length, anzahlDuJour: duJour.length, duJour: duJour.length ? n(duJour[duJour.length - 1].innerText).slice(0, 220) : null };
}, { cible, tagLabels });

// Deux Anfragen du monde partagent (homme, chantier, jour) : m12 B04 le 04.12
// (nr 15 et 16) et m07 B06 le 03.12 (nr 22 et 23). Le rang de ce nr parmi
// elles dit combien de cartes du jour doivent exister quand CE geste est fait.
const rangDuJour = (nr, maId, baustelle, tag) => {
  const meme = (DATENSATZ.kosten || []).filter((k) => k.quelle === "kraftstoff" && k.maId === maId && k.baustelle === baustelle && k.datum === tag)
    .map((k) => Number(k.nr)).sort((a, b) => a - b);
  const i = meme.indexOf(Number(nr));
  return i >= 0 ? i + 1 : 1;
};

async function wartenAufSelector(page, sel, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const da = await page.evaluate((s) => !!document.querySelector(s), sel);
    if (da) return true;
    if (Date.now() > fin) return false;
    await warten(400);
  }
}

export const probe = {
  nom: "rz-ma-kraftstoff-anfrage",
  braucht: "sitzung",
  origine: "VT2609 · famille ks-anfrage (Drehbuch, profil mNN) — KraftstoffAnfrage.jsx, stepper 5 étapes",
  joue: async (page, o) => {
    const v = await verbunden(page, o);
    o.ok(v.ok, `session Mitarbeiter connectée à l'écran${v.ok ? "" : " — " + v.grund}`);
    // 12.09.2026 — SORTIE MUETTE : le geste `2026-09-28|einsatzleiter|14` est
    // resté SANS VERDICT parce que la recette sortait ici sans rien inscrire.
    // Le motif est pourtant lu juste au-dessus.
    if (!v.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        `session Mitarbeiter non atteinte : ${v.grund || "la porte d'entrée n'a pas rendu la main"}`);
      return;
    }

    for (const g of gestenLesen()) {
      const { nr, maId, baustelle, betrag, fall } = g.params || {};
      const bName = baustelleName(baustelle);
      try {
        // ---- Le brouillon (localStorage v2:kraftstoff:entwurf:<maId>) survit
        // à un essai précédent interrompu et ferait démarrer le stepper à une
        // étape déjà avancée (ersteOffeneStufe) — jamais à l'étape ① Schicht
        // que cette recette attend. On l'efface AVANT de monter l'écran : un
        // vrai premier passage n'en porte aucun non plus.
        await page.evaluate((id) => { try { localStorage.removeItem("v2:kraftstoff:entwurf:" + id); } catch (e) { /* indisponible */ } }, maId);

        // ---- Retour au point de départ : tabbar → 5ᵉ tuile (Anträge, App.jsx
        // l.13155 : Plan, Stunden, Chat, Material, Anträge, Profil — position
        // fixe, quelle que soit la langue).
        // 08.10.2026, audit du LAUF 3 (lot 6) : depuis le 30.09 l'onglet
        // « Heute » est entré EN TÊTE de la barre (App.jsx, `nav.tabbar`,
        // heute, plan, stunden, chat, material, antr, profil). Le 5ᵉ bouton
        // (rang 4) est « Material » : la recette ouvrait Mein Material et ne
        // trouvait jamais la tuile ⛽. On vise l'ancre de l'onglet, le rang 5
        // ne reste qu'en repli.
        const surAntraege = await page.evaluate(() => {
          const b = document.querySelector('nav.tabbar button[data-anker="ma-tab-antr"]') || document.querySelectorAll("nav.tabbar > button")[5];
          if (!b) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        });
        if (!surAntraege) { gesteErgebnis(o, g, "BLOCKED", null, "nav.tabbar absent ou sans onglet « ma-tab-antr » : l'écran Mitarbeiter n'est pas celui attendu"); continue; }
        await warten(900);

        // ---- La tuile Kraftstoff (⛽, App.jsx l.14396) — jamais son libellé.
        // 11.09.2026 — LAUF 2, jours 8 et 9 (M01, nr 19) : « aucune tuile » deux jours de
        // suite, sans rien d'autre mesuré. La tuile n'est rendue que sur la vue de base
        // de l'écran Anträge (App.jsx : `bereich` nul) et l'écran met parfois plus de
        // 900 ms à se dessiner : on l'attend jusqu'à 10 s, et à défaut on MESURE ce que
        // l'écran montre (texte, sous-écran ouvert) au lieu d'un BLOCKED muet.
        // 08.10.2026, audit lot 6 : l'écran Anträge garde son sous-écran
        // (`bereich`) d'un geste à l'autre ; au second geste du lot on était
        // encore dans le Bereich Kraftstoff, sans tuile ⛽. On en sort d'abord
        // par son lien de retour (KraftstoffBereich.jsx, `.kf-head .linkbtn`).
        await page.evaluate(() => { const r = document.querySelector(".kf-bereich .kf-head .linkbtn"); if (r) r.click(); });
        await warten(500);
        let kfClique = false;
        for (let i = 0; i < 20 && !kfClique; i++) {
          kfClique = await page.evaluate(() => {
            const b = [...document.querySelectorAll(".kf-entry")].find((x) => (x.innerText || "").trim().startsWith("⛽"));
            if (!b) return false;
            b.scrollIntoView({ block: "center" }); b.click(); return true;
          });
          if (!kfClique) await warten(500);
        }
        if (!kfClique) {
          const schirm = await page.evaluate(() => ({ text: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300), modal: !!document.querySelector(".k2-modal, .modal, [role=dialog]"), kfEntries: document.querySelectorAll(".kf-entry").length }));
          o.mesure(`geste:${g.id}:schirm_ohne_kachel`, schirm);
          gesteErgebnis(o, g, "BLOCKED", schirm, `aucune tuile « ⛽ » (Kraftstoff) sur l'écran Anträge du Mitarbeiter en 10 s — l'écran montre : « ${schirm.text.slice(0, 120)} »`);
          continue;
        }
        await warten(900);

        // ---- 08.10.2026, audit lot 6 : la garde avant d'écrire. Le volet
        // « Meine Anfragen » est celui qui s'ouvre ; on lui laisse le temps de
        // se peupler (une carte, ou la phrase vide `.empty-ic`), on compte les
        // cartes du chantier, et une carte qui porte déjà le jour du geste
        // arrête la recette sans rien écrire.
        for (let i = 0; i < 20; i++) {
          const pret = await page.evaluate(() => !!document.querySelector(".kf-bereich .kf-item, .kf-bereich .empty-ic"));
          if (pret) break;
          await warten(500);
        }
        const tagLabelsKarte = (() => { const [y, m, d] = String(g.tag || "").split("-"); return d ? [`${d}.${m}.${y.slice(2)}`, `${d}/${m}/${y.slice(2)}`] : []; })();
        const avantEnvoi = await anfragenDuChantier(page, bName, tagLabelsKarte);
        const rang = rangDuJour(nr, maId, baustelle, g.tag);
        o.mesure(`geste:${g.id}:avant_envoi`, { ...avantEnvoi, rang });
        if (avantEnvoi.anzahlDuJour >= rang) {
          gesteErgebnis(o, g, "PASS", { schonDa: true, carte: avantEnvoi.duJour, wo: "Anfrage du jour déjà relue dans Meine Anfragen avant ce lauf" });
          continue;
        }

        // ---- Le sous-onglet « Neue Anfrage » : son ancre
        // (KraftstoffBereich.jsx, `data-anker="kraftstoff.neue-anfrage"`),
        // le SECOND bouton du segment en repli.
        const neueAnfrage = await page.evaluate(() => {
          const b = document.querySelector('[data-anker="kraftstoff.neue-anfrage"]');
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        }) || await cliquerNieme(page, ".kf-bereich .seg2.wide", 1);
        if (!neueAnfrage) { gesteErgebnis(o, g, "BLOCKED", null, "le sous-onglet « Neue Anfrage » (2ᵉ bouton du segment) est introuvable"); continue; }
        await warten(900);
        // 11.09.2026 (LAUF 2) — LA LISTE DES SCHICHTEN ARRIVE APRÈS LE SOUS-ONGLET.
        // Neuf cents millisecondes suffisaient le matin, plus l'après-midi : chaque
        // acte de l'app réécrit `state:eventlog` (250 Ko) et son archive, et le plan
        // que l'étape ① relit se recharge derrière. Mesuré sur M09 le 24.09 : la
        // recette lisait « cartes: [] » — zéro Schicht, pas seulement celle du
        // chantier — et rendait BLOCKED « elle n'existe pas encore à l'écran » alors
        // que la Schicht était posée ET confirmée. On attend le FAIT (au moins une
        // carte .kfs-schicht) jusqu'à 45 s, jamais un délai deviné (REZEPTE §7.14).
        const listeLa = await wartenAufSelector(page, ".kfs-schicht", 45);
        o.mesure(`geste:${g.id}:etape1_liste`, { kfs_schicht_da: listeLa });

        // ---- ① Schicht : la carte doit exister ET être confirmée (Bloc 17).
        // Une Schicht non confirmée porte toujours le chip ⛔ (kf-chip rot),
        // quelle que soit la langue du compte.
        // 11.09.2026 — LA SCHICHT DU JOUR D'ABORD. L'écran offre les Schichten des trois
        // dernières semaines et toutes les prochaines ; prendre « la première du chantier »
        // rattachait l'Anfrage du 02.10 à la Schicht du 24.09. On vise la carte qui porte
        // le chantier ET la date du geste (dd.mm.yy ou dd/mm/yy selon la langue de
        // l'homme), et seulement à défaut la première du chantier.
        const tagLabels = (() => { const [y, m, d] = String(g.tag || "").split("-"); return d ? [`${d}.${m}.${y.slice(2)}`, `${d}/${m}/${y.slice(2)}`] : []; })();
        // 13.09.2026 — `tag` etait PASSE (l. plus bas, `{ cible, tagLabels, tag: g.tag }`)
        // mais pas DESTRUCTURE ici : le correctif de la veille, qui date le choix de
        // la Schicht, tombait donc sur « tag is not defined » des sa premiere ligne
        // utile et n'a jamais pu s'executer une seule fois. Le geste rendait FAIL sans
        // que personne relise la cause, et la regle datee restait lettre morte pendant
        // qu'on croyait le rattachement repare.
        const schichtEtat = await page.evaluate(({ cible, tagLabels, tag }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const cartes = [...document.querySelectorAll(".kfs-schicht")];
          // ============================================================
          //  13.09.2026 — LE REPLI PRENAIT « LA PREMIERE CARTE DU CHANTIER »,
          //  C'EST A DIRE UNE DATE AU HASARD.
          //
          //  Quand le jour du geste ne porte pas de Schicht, cette recette
          //  rattachait l'Anfrage a la premiere carte du chantier dans l'ordre
          //  du DOM. Pour l'Anfrage nr 12 (M11, B03 Karlsruhe, 05.10) elle a
          //  ainsi vise une Schicht du 24.09. L'Anfrage est bien partie — le
          //  pas est PASS — mais elle porte une date que plus personne ne
          //  cherche : la liberation du meme jour ne la trouve pas, le depot du
          //  Tankbeleg du 06.10 non plus, et le controle du 07.10 non plus.
          //  Un pas vert a ouvert une chaine de trois rouges sur trois jours.
          //
          //  La regle est desormais datee : la Schicht du jour si elle existe,
          //  sinon la PLUS RECENTE de ce chantier a la date du geste ou avant.
          //  Et l'on rend l'INDICE de la carte retenue, pour que le clic vise
          //  exactement celle qu'on vient de lire — les deux etapes choisissaient
          //  jusqu'ici chacune la leur.
          // ============================================================
          const isoDe = (t) => {
            const m = String(t).match(/(\d{2})[./](\d{2})[./](\d{2}(?:\d{2})?)/);
            if (!m) return null;
            return (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + m[2] + "-" + m[1];
          };
          const duChantier = cartes.map((c, i) => ({ c, i, t: n(c.innerText) })).filter((x) => x.t.includes(cible));
          if (!duChantier.length) return { trouve: false, cartes: cartes.map((c) => n(c.innerText).slice(0, 80)) };
          const duJour = duChantier.find((x) => tagLabels.some((t) => x.t.includes(t)));
          const passees = duChantier.map((x) => ({ ...x, d: isoDe(x.t) })).filter((x) => x.d && x.d <= tag)
            .sort((a, b) => String(b.d).localeCompare(String(a.d)));
          const choix = duJour || passees[0] || null;
          if (!choix) {
            return { trouve: false, ohneDatum: true,
              cartes: duChantier.map((x) => x.t.slice(0, 80)) };
          }
          return { trouve: true, duJour: !!duJour, idx: choix.i,
            wie: duJour ? "la Schicht du jour du geste" : "la plus recente de ce chantier au jour du geste ou avant",
            datum_gewaehlt: isoDe(choix.t), tag_des_gestes: tag,
            bestaetigt: !choix.t.includes("⛔"), texte: choix.t.slice(0, 120) };
        }, { cible: bName, tagLabels, tag: g.tag });
        o.mesure(`geste:${g.id}:schicht_etat`, schichtEtat);
        if (!schichtEtat.trouve) {
          gesteErgebnis(o, g, "BLOCKED", { cartes: schichtEtat.cartes }, `aucune Schicht « ${bName} » dans l'étape ① — elle n'existe pas encore à l'écran (famille schicht, rz-el-schicht)`);
          continue;
        }
        if (!schichtEtat.bestaetigt) {
          gesteErgebnis(o, g, "BLOCKED", schichtEtat, `la Schicht « ${bName} » existe mais n'est PAS confirmée (Bloc 17, chip ⛔) — geste de la famille ma-tag (rz-ma-schicht), préalable à celui-ci`);
          continue;
        }
        // On clique EXACTEMENT la carte qu'on vient de lire, par son indice :
        // relancer la recherche ici laissait les deux etapes diverger.
        const choisie = await page.evaluate((idx) => {
          const c = [...document.querySelectorAll(".kfs-schicht")][idx];
          if (!c) return false;
          c.scrollIntoView({ block: "center" }); c.click(); return true;
        }, schichtEtat.idx);
        if (!choisie) { gesteErgebnis(o, g, "FAIL", schichtEtat, "la carte Schicht trouvée n'a pas pu être cliquée"); continue; }
        await warten(500);
        const e1 = await errbox(page);
        if (e1) { gesteErgebnis(o, g, "FAIL", { e1 }, `étape ① refusée par l'écran : ${e1}`); continue; }
        await page.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (b) b.click(); });
        await warten(800);

        // ---- ② Start / Ziel. Le préremplissage (profil / Schicht) rend parfois
        // l'adresse BRUTE du sol (« Im Hauptbahnhof, 60329 Frankfurt »), sans le
        // NUMÉRO de rue que l'écran exige (logic.js#adresseGenau, n°76) — mesuré :
        // « L'adresse de départ doit être exacte ». On pose donc, dans les deux
        // champs, une adresse réelle allemande et NUMÉROTÉE du même PLZ/Ort
        // (`avecNumero`), toujours — la valider deux fois ne coûte rien.
        const champs2 = await page.evaluate(() => [...document.querySelectorAll(".kfs-body input.inp")].map((el) => el.value || ""));
        const startCible = adresseMa(maId), zielCible = adresseBaustelle(baustelle);
        await remplirChampNieme(page, 0, startCible);
        await remplirChampNieme(page, 1, zielCible);
        await warten(400);
        o.mesure(`geste:${g.id}:adresses`, { avant: champs2, start_pose: startCible, ziel_pose: zielCible });
        const e2 = await errbox(page);
        if (e2) { gesteErgebnis(o, g, "FAIL", { e2 }, `étape ② Start/Ziel refusée par l'écran : ${e2}`); continue; }
        await page.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (b) b.click(); });
        await warten(800);

        // ---- ③ Umwege : aucun — on continue.
        const e3 = await errbox(page);
        if (e3) { gesteErgebnis(o, g, "FAIL", { e3 }, `étape ③ Umwege refusée par l'écran : ${e3}`); continue; }
        await page.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (b) b.click(); });
        await warten(800);

        // ---- ④ Fahrzeug : celui zugeordnet au Mitarbeiter est proposé d'office (⭐).
        const fahrzeugEtat = await page.evaluate(() => {
          const sperre = document.querySelector(".okrow.warte");
          const choisi = document.querySelector(".kfs-schicht.on");
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          return { sperre: sperre ? n(sperre.innerText).slice(0, 160) : null, choisi: choisi ? n(choisi.innerText).slice(0, 120) : null };
        });
        o.mesure(`geste:${g.id}:fahrzeug_etat`, fahrzeugEtat);
        if (fahrzeugEtat.sperre) { gesteErgebnis(o, g, "BLOCKED", fahrzeugEtat, `véhicule bloqué à l'étape ④ (TÜV) : ${fahrzeugEtat.sperre}`); continue; }
        // 11.09.2026 (campagne) — SEPT HOMMES SUR QUINZE N'ONT PAS DE VÉHICULE.
        //  Le monde n'en attribue que huit ; l'étape ④ ne présélectionne alors
        //  rien, et la recette concluait « aucun véhicule » alors que l'écran en
        //  offrait plusieurs. Dans la maison, un homme sans véhicule attitré
        //  prend une voiture libre : on choisit donc la première ligne offerte
        //  qui ne porte pas de blocage. L'étoile « Dir zugeordnet » reste
        //  préférée quand elle existe, elle est déjà cochée d'office.
        if (!fahrzeugEtat.choisi) {
          const repli = await page.evaluate(() => {
            const lignes = [...document.querySelectorAll(".kfs-schicht")]
              .filter((l) => l.getBoundingClientRect().height > 0 && !/⛔/.test(l.innerText || ""));
            if (!lignes.length) return null;
            lignes[0].scrollIntoView({ block: "center" });
            lignes[0].click();
            return String(lignes[0].innerText || "").replace(/\s+/g, " ").trim().slice(0, 120);
          });
          await warten(700);
          o.mesure(`geste:${g.id}:fahrzeug_repli`, repli);
          fahrzeugEtat.choisi = await page.evaluate(() => {
            const c = document.querySelector(".kfs-schicht.on");
            return c ? String(c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120) : null;
          });
        }
        if (!fahrzeugEtat.choisi) { gesteErgebnis(o, g, "FAIL", fahrzeugEtat, "aucun véhicule sélectionné à l'étape ④ — le Fuhrpark n'a proposé aucune ligne « zugeordnet »"); continue; }
        const e4 = await errbox(page);
        if (e4) { gesteErgebnis(o, g, "FAIL", { e4 }, `étape ④ refusée par l'écran : ${e4}`); continue; }
        await page.evaluate(() => { const b = document.querySelector(".kfs-weiter"); if (b) b.click(); });
        await warten(800);

        // ---- ⑤ Récapitulatif : la Baustelle doit s'y relire, puis envoi
        // (le SEUL .btn-prim de .kfs-body à cette étape — « Weiter » a disparu,
        // les autres boutons de la page sont .btn-ghost).
        const recap = await texte(page);
        o.mesure(`geste:${g.id}:recap`, recap.slice(0, 600));
        if (!recap.includes(bName)) { gesteErgebnis(o, g, "FAIL", { recap: recap.slice(0, 300) }, `le récapitulatif ⑤ ne relit pas « ${bName} »`); continue; }
        const envoye = await page.evaluate(() => {
          const b = document.querySelector(".kfs-body .btn-prim");
          if (!b || b.disabled) return false;
          b.scrollIntoView({ block: "center" }); b.click(); return true;
        });
        if (!envoye) { gesteErgebnis(o, g, "FAIL", null, "le bouton d'envoi (.kfs-body .btn-prim) est introuvable ou désactivé à l'étape ⑤"); continue; }
        await wartenAufSelector(page, ".kf-saldo", 15);
        await warten(1200);
        // 11.09.2026 (LAUF 2) — L'ENVOI EST ÉCRIT AVANT D'ÊTRE AFFICHÉ. L'acte
        // journalise dans `state:eventlog` (250 Ko) puis rejoue l'archive ; « Meine
        // Anfragen » ne se repeuple qu'après. Mesuré sur M09 le 24.09 : la carte
        // manquait à 1,2 s et la recette rendait FAIL « ne relit aucune carte »
        // alors que l'Anfrage était bien partie. On attend le FAIT (une carte du
        // chantier), jusqu'à 60 s (REZEPTE §7.14) — jamais un délai deviné.
        // 08.10.2026, audit lot 6 : « une carte du chantier » existait déjà
        // avant l'envoi dès le deuxième jour du lauf ; le fait attendu est une
        // carte DE PLUS que le compte relevé avant d'écrire.
        let apresEnvoi = null;
        const carteLa = await (async () => {
          const fin = Date.now() + 60000;
          for (;;) {
            apresEnvoi = await anfragenDuChantier(page, bName, tagLabelsKarte);
            const da = apresEnvoi.anzahl > avantEnvoi.anzahl;
            if (da || Date.now() > fin) return da;
            await warten(1000);
          }
        })();
        o.mesure(`geste:${g.id}:meine_anfragen_da`, { carte_du_chantier: carteLa, avant: avantEnvoi.anzahl, apres: apresEnvoi && apresEnvoi.anzahl });
        if (!carteLa) { gesteErgebnis(o, g, "FAIL", { avant: avantEnvoi, apres: apresEnvoi }, `« Meine Anfragen » ne relit aucune carte « ${bName} » de plus après l'envoi (${avantEnvoi.anzahl} avant, ${apresEnvoi ? apresEnvoi.anzahl : "?"} après)`); continue; }

        // ---- PASS : « Meine Anfragen » relit l'Anfrage envoyée (doctrine « un
        // banc n'est pas un navigateur ») — le statut se lit par COULEUR de
        // puce (kf-chip orange = eingereicht, logic.js#statusInfo), pas par mot.
        const releve = await page.evaluate((cible) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const cartes = [...document.querySelectorAll(".kf-item")].filter((c) => n(c.innerText).includes(cible));
          if (!cartes.length) return { trouve: false };
          const carte = cartes.find((c) => c.querySelector(".kf-chip.orange")) || cartes[0];
          const vorschlagM = carte.innerText.match(/([-\d.,\s]+)\s*€/g);
          return {
            trouve: true, texte: n(carte.innerText).slice(0, 220),
            eingereicht: !!carte.querySelector(".kf-chip.orange"),
            montants_vus: vorschlagM || [],
          };
        }, bName);
        o.mesure(`geste:${g.id}:meine_anfragen`, releve);
        if (!releve.trouve) { gesteErgebnis(o, g, "FAIL", releve, `« Meine Anfragen » ne relit aucune carte « ${bName} » après l'envoi`); continue; }

        // L'écran ne porte pas de numéro : la correspondance avec le monde (nr,
        // betrag) se fait par (Mitarbeiter, Baustelle, jour) — jamais un ID recopié.
        gesteErgebnis(o, g, "PASS", {
          identifiant_ecran: `Mitarbeiter=${maName(maId)} · Baustelle=${bName} · jour=${g.tag} — pas de nr à l'écran, la correspondance se fait par ce triplet`,
          statut_eingereicht: releve.eingereicht,
          montants_vus: releve.montants_vus,
          betrag_monde: betrag, nr_monde: nr, fall,
          carte: releve.texte,
        });
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
