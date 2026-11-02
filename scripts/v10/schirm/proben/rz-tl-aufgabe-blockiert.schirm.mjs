// ============================================================
//  VT2609 · RECETTE rz-tl-aufgabe-blockiert — profil TEAMLEITER, geste du
//  29.09.2026 : « Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung
//  aufheben » (docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json, jour 2026-09-29,
//  profil "teamleiter" — ref: null, aucune Aufgabe nommée par le cahier).
//  Trois actes DISTINCTS, sur trois Aufgaben fabriquées ICI (marquées par
//  g.id) : la recette ne dépend d'aucune tâche posée par un autre jour.
//
//  CE QUI A DÉJÀ ÉTÉ JOUÉ À LA MAIN (rz-frei-teamleiter.schirm.mjs,
//  fonction gesteBlocageOrgaPruefung, 2026-09-29) — cette recette REPREND
//  la même mécanique, vérifiée à l'écran, mais RÉPARE un point que la
//  version manuelle laissait BLOCKED : « Organisation zurücknehmen » exige
//  une Organisation déjà ACCEPTÉE (koordination/logic.js#darfOrganisation
//  Zuruecknehmen, l.1375-1380 : le demandeur `zugewiesenVon`, ou plus haut),
//  et la version manuelle attendait qu'UNE AUTRE Abteilung en propose une —
//  ce qui n'arrive jamais au premier tiers de la campagne. Lu au code
//  (koordination/logic.js l.30-35, KOORD_ROLLEN) : « teamleiter » EST une
//  cible valide de « An Abteilung » (« chefin et teamleiter … restent des
//  cibles valides pour l'assignation »), et le « coin todo » (todo/
//  components/TodoEcke.jsx, « CHAQUE profil Dispo ») porte la même vue
//  MEINE AUFGABEN pour teamleiter. Le teamleiter peut donc s'assigner LUI-
//  MÊME une Aufgabe, en tant que PORTEUR proposer une Organisation, puis,
//  en tant que DEMANDEUR (Überwachung), l'accepter et la reprendre — le
//  cycle complet tient dans une seule session.
//
//  SÉLECTEURS CITÉS (lus dans src/, jamais devinés) :
//   · TeamleiterBereich.jsx l.436-440 — formulaire « Aufgabe zuweisen » :
//     <label>„An Abteilung” <select></select></label> (options = valeurs
//     BRUTES de KOORD_ROLLEN, ex. "teamleiter" — jamais un libellé traduit),
//     l.450 Titel, l.477 bouton "Zuweisen".
//   · TeamleiterBereich.jsx l.567-582 — une Aufgabe est une ligne
//     `.taa-zeile.kf-item`, la PASTILLE de statut est `.w150.dchip .wchip`
//     (jamais le bouton « ⛔ Blockiert », qui porte le même mot).
//   · TeamleiterBereich.jsx l.611-619 — boutons « ⛔ Blockiert » (offen/
//     zugewiesen/in_arbeit), « ✓ Erledigt » (partout sauf erledigt/geprueft).
//   · TeamleiterBereich.jsx l.626-627 — « ✓ Abschließen (geprüft) ».
//   · TeamleiterBereich.jsx l.656-669 — cycle Prüfung aufheben : bouton
//     « ↺ Prüfung » ouvre un `<input aria-label="Begründung">` + un second
//     « ↺ Prüfung » (disabled tant que vide) qui SOUMET — ouvre alors la
//     boîte frage() « Endabnahme dieser Aufgabe aufheben? », OK = « Ja,
//     Prüfung aufheben » (l.524, hors de la carte).
//   · todo/components/TodoEcke.jsx l.516-563 — carte `.kf-item` de « Meine
//     Aufgaben » : `.td-org input[type=date]` (DatumFeld natif) + bouton
//     « 📤 An Auftraggeber:in melden » (l.559-562, visible tant que
//     organisationStatus !== "akzeptiert" et status offen/in_arbeit).
//   · TeamleiterBereich.jsx l.1152-1188 — OrganisationRuecknahme : bouton
//     « ↺ Organisation » ouvre un `<input aria-label="Begründung">` + un
//     bouton « ↺ Zurücknehmen » (disabled tant que vide) qui ouvre la boîte
//     frage() « Übernahme der Organisation zurücknehmen? », OK = « Ja,
//     Übernahme zurücknehmen » (l.1180).
//   · TeamleiterBereich.jsx l.1340-1350 — « ✓ Organisation akzeptieren »
//     (organisationStatus==="vorgeschlagen"), sinon OrganisationRuecknahme
//     (organisationStatus==="akzeptiert").
//   · koordination/logic.js l.1386-1391 — darfPruefungAufheben : le
//     teamleiter peut TOUJOURS lever une Endabnahme, quel que soit le
//     poseur (« der Teamleiter — der Profil, dem dieser Bildschirm gehört »).
//
//  PIÈGES DE LA MAISON (mémoire de la campagne, appliqués ici) :
//   · un statut se lit dans SA PASTILLE (.dchip .wchip), jamais dans le
//     bouton qui porte le même mot ;
//   · comparaison en sous-chaîne, insensible à la casse (CSS met les
//     pastilles en capitales) ;
//   · le clic vise la FEUILLE : on cherche le bouton le plus PETIT qui
//     porte le texte, DANS la carte la plus petite qui porte le marqueur
//     (une Abteilung entière est, elle aussi, un `.kf-item`) ;
//   · une écriture de Koordination met plusieurs secondes (magasin PUIS
//     journal) — on attend le FAIT en boucle, jamais un délai fixe ;
//   · IDEMPOTENCE : chaque Aufgabe est nommée par g.id (« Sonde VT2609
//     <id> — … ») ; un rejeu la retrouve et REPART de son état courant —
//     il ne la recrée jamais. Pour « Aufgabe blockiert » et « Prüfung
//     aufheben », la pastille courante dit directement s'il reste quelque
//     chose à faire. Pour « Organisation zurücknehmen », le cycle propose→
//     accepte→reprend est rejoué chaque fois qu'il est retrouvé au repos
//     (« vorgeschlagen ») : rien à l'écran ne distingue une proposition
//     fraîche d'une proposition déjà reprise une fois (le mot « vorgeschlagen »
//     est le même dans les deux cas) — le rejouer est SANS EFFET DE BORD
//     (aucun doublon, l'état final est le même), donc honnête à défaut
//     d'être strictement « sans rien refaire ». C'est écrit ici plutôt que
//     caché : une recette qui ment en vert coûte plus cher qu'une recette
//     absente.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
// ============================================================
//  AUDIT LOT 7 (08.10.2026) · TROIS FAUTES DE L'INSTRUMENT.
//  (1) « An Abteilung » est une JosanWahl depuis la clause 459 :
//      `selectDansLabel` y cherchait un <select>, rendait faux, et les trois
//      Aufgaben d'essai ne naissaient jamais (BLOCKED « formulaire
//      incomplet »). L'Abteilung se choisit par `waehlen()` sur son LIBELLÉ
//      (DROLE_LABEL, lib/roles.js : « Verwaltung », « Teamleiter »,
//      « Lohnbuchhaltung ») : la valeur brute n'existe plus dans la feuille.
//  (2) Titel et « Zuweisen » se trouvaient par sous-chaîne dans toute la
//      page ; ils se visent dans le formulaire `.taa-form`, étiquette et
//      texte exacts, et le titre se relit.
//  (3) « ⛔ Blockiert » n'écrit plus d'un clic depuis le 29.09 (D2) : il
//      ouvre la boîte de la maison « Aufgabe blockieren? », motif Pflicht
//      (`aufgabeBlockierenFrage`). La recette cliquait et attendait la
//      pastille ; la boîte restait ouverte, rien ne s'écrivait. Le motif est
//      maintenant donné et la boîte validée (`frageValider`).
// ============================================================
import { labelFeld, labelWaehlen, knopfIn } from "./_rz-lot7-gemeinsam.mjs";
import { frageValider } from "./_vt2609-uk-gemeinsam.mjs";
/** lib/roles.js#DROLE_LABEL, mot pour mot, pour les trois Abteilungen visées. */
const ABTEILUNG_LABEL = { verwaltung: "Verwaltung", teamleiter: "Teamleiter", lohn: "Lohnbuchhaltung" };

/** Clique le plus PETIT bouton (hors menu latéral) dont le texte contient `txt`. */
async function klickTxt(page, txt) {
  return page.evaluate((txt) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const cible = n(txt);
    const els = [...document.querySelectorAll("button")]
      .filter((e) => !e.closest(".side-nav") && n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0 && !e.disabled);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[0];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, txt);
}

// (Lot 7 : `feldTxt` et `selectDansLabel`, qui cherchaient un champ par
// sous-chaîne dans toute la page et un <select> que la clause 459 a
// remplacé, cèdent la place à labelFeld et labelWaehlen.)

/** La plus petite carte (.kf-item / .taa-zeile) qui porte `texteCarte`. */
const carteSel = ".kf-item, .taa-zeile";

/** Le texte de la plus petite carte qui porte `texteCarte`, ou null. */
async function carteTexte(page, texteCarte) {
  return page.evaluate(({ sel, texteCarte }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(sel)]
      .filter((c) => n(c.innerText).includes(texteCarte))
      .sort((a, b) => a.innerText.length - b.innerText.length);
    return cartes.length ? n(cartes[0].innerText) : null;
  }, { sel: carteSel, texteCarte });
}

/** La PASTILLE de statut (.w150.dchip .wchip / .kf-item-h .kf-chip) de la
 *  plus petite carte qui porte `texteCarte` — JAMAIS le bouton qui porte le
 *  même mot. Rendu en minuscules (les pastilles sont en capitales par CSS). */
async function pastilleLire(page, texteCarte) {
  return page.evaluate(({ sel, texteCarte }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(sel)]
      .filter((c) => n(c.innerText).includes(texteCarte))
      .sort((a, b) => a.innerText.length - b.innerText.length);
    const c = cartes[0];
    if (!c) return null;
    const p = c.querySelector(".w150.dchip .wchip") || c.querySelector(".kf-item-h .kf-chip");
    return p ? n(p.innerText).toLowerCase() : null;
  }, { sel: carteSel, texteCarte });
}

/** Clique, DANS la plus petite carte qui porte `texteCarte`, le plus petit
 *  bouton dont le texte contient `texteBouton`. */
async function carteKlick(page, texteCarte, texteBouton) {
  return page.evaluate(({ sel, texteCarte, texteBouton }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const cartes = [...document.querySelectorAll(sel)]
      .filter((c) => n(c.innerText).includes(n(texteCarte)))
      .sort((a, b) => a.innerText.length - b.innerText.length);
    for (const c of cartes) {
      const btns = [...c.querySelectorAll("button")]
        .filter((b) => n(b.innerText).includes(n(texteBouton)) && b.getBoundingClientRect().width > 0 && !b.disabled)
        .sort((a, b2) => n(a.innerText).length - n(b2.innerText).length);
      if (btns[0]) { btns[0].scrollIntoView({ block: "center" }); btns[0].click(); return true; }
    }
    return false;
  }, { sel: carteSel, texteCarte, texteBouton });
}

/** Attend qu'un prédicat sur le texte de la carte devienne vrai, jusqu'à `sekunden`. */
async function attendreCarte(page, texteCarte, motifRe, sekondes = 40) {
  for (let i = 0; i < sekondes * 2; i++) {
    const t = await carteTexte(page, texteCarte);
    if (t && motifRe.test(t)) return true;
    await warten(500);
  }
  return false;
}

/** Ouvre « ＋ Aufgabe zuweisen » — referme d'abord un formulaire resté ouvert
 *  (même piège que rz-frei-teamleiter.schirm.mjs : le bouton n'est rendu que
 *  formulaire fermé, TeamleiterBereich.jsx l.325-327/l.795-796). */
async function ouvrirAufgabeZuweisen(page) {
  const formOuvert = () => page.evaluate(() => !!document.querySelector(".taa-form"));
  if (await formOuvert()) {
    await knopfIn(page, ".taa-form", "Abbrechen", { genau: true });
    for (let i = 0; i < 20 && (await formOuvert()); i++) await warten(500);
  }
  for (let i = 0; i < 30; i++) {
    if (await klickTxt(page, "Aufgabe zuweisen")) return true;
    await warten(500);
  }
  return false;
}

/** Crée (si absente) une Aufgabe « zugewiesen » à `role`, titrée `titre`, et
 *  attend qu'elle se relise sur l'écran « Alle Aufgaben » — idempotent :
 *  une carte déjà là n'est jamais recréée. */
async function aufgabeAssurer(page, o, titre, role) {
  const deja = await carteTexte(page, titre);
  if (deja) return { ok: true, deja: true, texte: deja };
  const nav = await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
  if (!nav.ok) return { ok: false, grund: `écran Alle Aufgaben inatteignable : ${nav.grund || nav.aktiv}` };
  await warten(1200);
  const ouvert = await ouvrirAufgabeZuweisen(page);
  if (!ouvert) return { ok: false, grund: "bouton « ＋ Aufgabe zuweisen » introuvable" };
  await warten(500);
  const wahl = await labelWaehlen(page, o, "An Abteilung", ABTEILUNG_LABEL[role] || role, { innerhalb: ".taa-form" });
  const roleChoisi = wahl.ok;
  const titel = roleChoisi ? await labelFeld(page, "Titel", titre, { innerhalb: ".taa-form" }) : { ok: false };
  const titrePose = titel.ok;
  const zuweisen = roleChoisi && titrePose ? (await knopfIn(page, ".taa-form", "Zuweisen", { genau: true })).ok : false;
  if (!roleChoisi || !titrePose) {
    await knopfIn(page, ".taa-form", "Abbrechen", { genau: true });
    return { ok: false, grund: `formulaire « Aufgabe zuweisen » : ${roleChoisi ? "Titel : " + titel.grund : "An Abteilung : " + wahl.grund}` };
  }
  const relu = await attendreCarte(page, titre, /./, 60);
  await schreibungenAbwarten(page, 60);
  if (!(roleChoisi && titrePose && zuweisen && relu))
    return { ok: false, grund: `formulaire « Aufgabe zuweisen » incomplet (rôle=${roleChoisi} titre=${titrePose} zuweisen=${zuweisen} relue=${relu})` };
  return { ok: true, deja: false, texte: await carteTexte(page, titre) };
}

/** ================= Acte 1 — « Aufgabe blockiert » ================= */
async function acteBlockiert(page, o, g) {
  const id = `${g.id}-blockiert`;
  const titre = `Sonde VT2609 ${g.id} — Aufgabe blockiert`;
  const cree = await aufgabeAssurer(page, o, titre, "verwaltung");
  if (!cree.ok) {
    o.mesure(`geste:${id}`, cree);
    o.ok(false, `${id} · Aufgabe blockiert : BLOCKED — ${cree.grund}`);
    return { statut: "BLOCKED", lu: cree, grund: cree.grund };
  }
  let pastille = await pastilleLire(page, titre);
  if (pastille && pastille.includes("blockiert")) {
    o.mesure(`geste:${id}`, { pastille, deja: true });
    o.ok(true, `${id} · Aufgabe blockiert : PASS (déjà « ${pastille} »)`);
    return { statut: "PASS", lu: { pastille, deja: true }, grund: "" };
  }
  const clic = await carteKlick(page, titre, "Blockiert");
  // La boîte « Aufgabe blockieren? » exige son motif (Pflicht) : sans lui,
  // rien ne s'écrit.
  const frage = clic ? await frageValider(page, `Sonde VT2609 ${g.id} : bloquée pour le test, en attente d'une pièce (test automatisé).`) : null;
  // La relecture vise la PASTILLE : le texte de la carte porte toujours le
  // mot « Blockiert » par son bouton, et `attendreCarte(/blockiert/)` était
  // vrai avant tout geste.
  let pass = false;
  for (let i = 0; clic && frage && frage.ok && i < 80 && !pass; i++) {
    pastille = await pastilleLire(page, titre);
    pass = !!pastille && pastille.includes("blockiert");
    if (!pass) await warten(500);
  }
  pastille = await pastilleLire(page, titre);
  o.mesure(`geste:${id}`, { pastille, clic, frage, cree });
  o.ok(pass, `${id} · Aufgabe blockiert : ${pass ? "PASS" : "FAIL"}${pass ? "" : ` : pastille lue « ${pastille} », clic=${clic}, boîte=${frage ? (frage.ok ? "validée" : frage.grund) : "non ouverte"}`}`);
  return { statut: pass ? "PASS" : "FAIL", lu: { pastille, clic }, grund: pass ? "" : `la pastille ne relit pas « blockiert » (lue : « ${pastille} »)` };
}

/** ============== Acte 2 — « Organisation zurücknehmen » ============== */
async function acteOrganisationZuruecknehmen(page, o, g) {
  const id = `${g.id}-organisation`;
  const titre = `Sonde VT2609 ${g.id} — Organisation zurücknehmen`;

  // ① la tâche existe, auto-assignée (teamleiter est une cible valide —
  //    koordination/logic.js l.30-35).
  const cree = await aufgabeAssurer(page, o, titre, "teamleiter");
  if (!cree.ok) {
    o.mesure(`geste:${id}`, cree);
    o.ok(false, `${id} · Organisation zurücknehmen : BLOCKED — ${cree.grund}`);
    return { statut: "BLOCKED", lu: cree, grund: cree.grund };
  }

  // ② en tant que PORTEUR (Meine Aufgaben) : proposer l'Organisation si ce
  //    n'est pas déjà fait — todo/components/TodoEcke.jsx l.554-563.
  const navM = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
  if (!navM.ok) {
    o.mesure(`geste:${id}`, { etape: "meine_aufgaben", grund: navM.grund });
    o.ok(false, `${id} · Organisation zurücknehmen : BLOCKED — écran Meine Aufgaben inatteignable : ${navM.grund || navM.aktiv}`);
    return { statut: "BLOCKED", lu: { navM }, grund: `écran Meine Aufgaben inatteignable : ${navM.grund || navM.aktiv}` };
  }
  await warten(1500);
  let carteM = await carteTexte(page, titre);
  const dejaPropose = !!carteM && /organisation:/i.test(carteM) && !/organisation noch nicht vorgeschlagen/i.test(carteM);
  if (!dejaPropose) {
    const dateCible = new Date(Date.parse(g.tag) + 7 * 86400000).toISOString().slice(0, 10);
    const datePose = await page.evaluate(({ sel, titre, dateCible }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const cartes = [...document.querySelectorAll(sel)]
        .filter((c) => n(c.innerText).includes(titre))
        .sort((a, b) => a.innerText.length - b.innerText.length);
      const c = cartes[0];
      if (!c) return { ok: false, grund: "carte absente" };
      const inp = c.querySelector(".td-org input[type=date]");
      if (!inp) return { ok: false, grund: "champ de date .td-org introuvable — la carte n'offre peut-être plus « Organisation vorschlagen »" };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, dateCible);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }, { sel: carteSel, titre, dateCible });
    const envoi = datePose.ok && await carteKlick(page, titre, "An Auftraggeber");
    const propose = envoi && await attendreCarte(page, titre, /organisation:\s*vorgeschlagen/i, 40);
    await schreibungenAbwarten(page, 60);
    if (!propose) {
      carteM = await carteTexte(page, titre);
      o.mesure(`geste:${id}`, { etape: "proposer", datePose, envoi, carteM });
      o.ok(false, `${id} · Organisation zurücknehmen : BLOCKED — la proposition d'Organisation ne se relit pas (${datePose.ok ? "" : datePose.grund})`);
      return { statut: "BLOCKED", lu: { datePose, envoi, carteM }, grund: `Organisation non proposée : ${datePose.ok ? "clic/relecture" : datePose.grund}` };
    }
  }

  // ③ en tant que DEMANDEUR (Überwachung) : accepter, si ce n'est pas déjà
  //    fait — TeamleiterBereich.jsx l.1336-1350.
  const navU = await naviZu(page, o, "KOORDINATION", "Überwachung");
  if (!navU.ok) {
    o.mesure(`geste:${id}`, { etape: "ueberwachung", grund: navU.grund });
    o.ok(false, `${id} · Organisation zurücknehmen : BLOCKED — écran Überwachung inatteignable : ${navU.grund || navU.aktiv}`);
    return { statut: "BLOCKED", lu: { navU }, grund: `écran Überwachung inatteignable : ${navU.grund || navU.aktiv}` };
  }
  await warten(1500);
  let carteU = await carteTexte(page, titre);
  const dejaAccepte = !!carteU && /organisation:\s*akzeptiert/i.test(carteU);
  if (!dejaAccepte) {
    const acc = await carteKlick(page, titre, "Organisation akzeptieren");
    const accepte = acc && await attendreCarte(page, titre, /organisation:\s*akzeptiert/i, 40);
    await schreibungenAbwarten(page, 60);
    if (!accepte) {
      carteU = await carteTexte(page, titre);
      o.mesure(`geste:${id}`, { etape: "accepter", acc, carteU });
      o.ok(false, `${id} · Organisation zurücknehmen : BLOCKED — l'acceptation ne se relit pas (organisationStatus resté « ${carteU}»)`);
      return { statut: "BLOCKED", lu: { acc, carteU }, grund: "l'acceptation de l'Organisation ne se relit pas" };
    }
  }

  // ④ LE GESTE LUI-MÊME : reprendre l'Organisation acceptée (OrganisationRuecknahme,
  //    TeamleiterBereich.jsx l.1152-1188). Begründung obligatoire, puis frage()
  //    « Übernahme der Organisation zurücknehmen? » — OK = « Ja, Übernahme zurücknehmen ».
  const ouvreRepr = await carteKlick(page, titre, "Organisation");
  await warten(500);
  const motifPose = ouvreRepr && await page.evaluate(({ sel, titre }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(sel)]
      .filter((c) => n(c.innerText).includes(titre))
      .sort((a, b) => a.innerText.length - b.innerText.length);
    const c = cartes[0];
    if (!c) return false;
    const inp = [...c.querySelectorAll("input")].find((i) => (i.getAttribute("aria-label") || i.placeholder || "") === "Begründung");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "Sonde VT2609 — reprise d'Organisation (test automatisé).");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { sel: carteSel, titre });
  await warten(400);
  const clicZuruecknehmen = motifPose && await carteKlick(page, titre, "Zurücknehmen");
  await warten(800);
  const confirme = clicZuruecknehmen && await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const btn = [...document.querySelectorAll("button")].find((b) => n(b.innerText).includes("ja, übernahme zurücknehmen") && b.getBoundingClientRect().width > 0);
    if (!btn) return false;
    btn.click();
    return true;
  });
  const pass = confirme && await attendreCarte(page, titre, /organisation:\s*vorgeschlagen/i, 40);
  const carteApres = await carteTexte(page, titre);
  const lu = { cree, dejaPropose, dejaAccepte, ouvreRepr, motifPose, clicZuruecknehmen, confirme, carteApres };
  o.mesure(`geste:${id}`, lu);
  o.ok(pass, `${id} · Organisation zurücknehmen : ${pass ? "PASS" : "FAIL"}${pass ? "" : ` — ouvreRepr=${ouvreRepr} motif=${motifPose} zurücknehmen=${clicZuruecknehmen} confirme=${confirme}`}`);
  return { statut: pass ? "PASS" : "FAIL", lu, grund: pass ? "" : "la reprise de l'Organisation ne se relit pas (organisationStatus attendu « vorgeschlagen »)" };
}

/** ==================== Acte 3 — « Prüfung aufheben » ==================== */
async function actePruefungAufheben(page, o, g) {
  const id = `${g.id}-pruefung`;
  const titre = `Sonde VT2609 ${g.id} — Prüfung aufheben`;
  const navA = await naviZu(page, o, "KOORDINATION", "Alle Aufgaben");
  if (!navA.ok) {
    o.mesure(`geste:${id}`, { grund: navA.grund });
    o.ok(false, `${id} · Prüfung aufheben : BLOCKED — écran Alle Aufgaben inatteignable : ${navA.grund || navA.aktiv}`);
    return { statut: "BLOCKED", lu: { navA }, grund: `écran Alle Aufgaben inatteignable : ${navA.grund || navA.aktiv}` };
  }
  await warten(1200);
  const cree = await aufgabeAssurer(page, o, titre, "lohn");
  if (!cree.ok) {
    o.mesure(`geste:${id}`, cree);
    o.ok(false, `${id} · Prüfung aufheben : BLOCKED — ${cree.grund}`);
    return { statut: "BLOCKED", lu: cree, grund: cree.grund };
  }

  // Marche vers « erledigt », si nécessaire (bouton absent si déjà erledigt/geprueft).
  const versErledigt = await carteKlick(page, titre, "Erledigt");
  if (versErledigt) { await attendreCarte(page, titre, /erledigt/i, 40); await schreibungenAbwarten(page, 60); }

  // Marche vers « geprüft », si nécessaire (bouton « Abschließen (geprüft) »
  // rendu pour erledigt ET unzureichend, TeamleiterBereich.jsx l.626-627/l.633-634).
  // 12.09.2026 — CE CLIC ETAIT LE SEUL IMPATIENT DE LA RECETTE, et il est tombe
  // dans le creux. MESURE (29.09) : `versErledigt: true`, `versGeprueft: false`,
  // pastille lue « erledigt » — or « ✓ Abschließen (geprüft) » est justement
  // rendu POUR cet etat (TeamleiterBereich.jsx:627). La carte se refait apres
  // le passage a « erledigt » ; un essai unique arrive avant elle. Le bouton
  // suivant de cette meme recette est cherche soixante fois : celui-ci l'est
  // desormais aussi. C'est la meme lecon que klickGeduldig (26.09|material|2).
  let versGeprueft = false;
  for (let i = 0; i < 40 && !versGeprueft; i++) {
    versGeprueft = await carteKlick(page, titre, "Abschließen (geprüft)");
    if (!versGeprueft) await warten(500);
  }
  if (versGeprueft) { await attendreCarte(page, titre, /geprüft/i, 40); await schreibungenAbwarten(page, 60); }
  else {
    // Si le bouton reste absent, le rouge dira ce que la carte OFFRE.
    o.mesure(`geste:${id}:boutons_de_la_carte`, await page.evaluate(({ sel, titre }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = [...document.querySelectorAll(sel)].filter((x) => n(x.innerText).includes(titre))
        .sort((a, b) => a.innerText.length - b.innerText.length)[0];
      return c ? [...c.querySelectorAll("button")].map((b) => n(b.innerText)).slice(0, 12) : null;
    }, { sel: carteSel, titre }));
  }

  // Ouvre le cycle « ↺ Prüfung » (n'existe que pour status==="geprueft",
  // TeamleiterBereich.jsx l.656-669) — patient : le bouton n'apparaît qu'après
  // l'écriture de « geprueft ».
  let ouvert = false;
  for (let i = 0; i < 60 && !ouvert; i++) { ouvert = await carteKlick(page, titre, "Prüfung"); if (!ouvert) await warten(500); }
  if (!ouvert) {
    const pastille = await pastilleLire(page, titre);
    o.mesure(`geste:${id}`, { versErledigt, versGeprueft, ouvert, pastille });
    o.ok(false, `${id} · Prüfung aufheben : BLOCKED — bouton « ↺ Prüfung » introuvable (pastille lue « ${pastille} »)`);
    return { statut: "BLOCKED", lu: { versErledigt, versGeprueft, pastille }, grund: `bouton « ↺ Prüfung » introuvable — pastille « ${pastille} »` };
  }
  await warten(500);
  const motifPose = await page.evaluate(({ sel, titre }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(sel)]
      .filter((c) => n(c.innerText).includes(titre))
      .sort((a, b) => a.innerText.length - b.innerText.length);
    const c = cartes[0];
    if (!c) return false;
    const inp = [...c.querySelectorAll("input")].find((i) => (i.getAttribute("aria-label") || i.placeholder || "") === "Begründung");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, "Sonde VT2609 — motif de la reprise d'Endabnahme (test automatisé).");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { sel: carteSel, titre });
  await warten(400);
  // Le second clic « Prüfung » SOUMET (le bouton est désactivé tant que le
  // motif est vide) et ouvre la boîte frage() « Endabnahme … aufheben? ».
  const soumis = motifPose && await carteKlick(page, titre, "Prüfung");
  await warten(600);
  const confirme = soumis && await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const btn = [...document.querySelectorAll("button")].find((b) => n(b.innerText).includes("ja, prüfung aufheben") && b.getBoundingClientRect().width > 0);
    if (!btn) return false;
    btn.click();
    return true;
  });
  // La preuve : le bouton « ↺ Prüfung » a disparu (status redevenu « erledigt »).
  let pass = false;
  if (confirme) {
    for (let i = 0; i < 40 && !pass; i++) {
      const t = await carteTexte(page, titre);
      pass = !!t && !/↺\s*Prüfung/i.test(t);
      if (!pass) await warten(500);
    }
  }
  const pastilleApres = await pastilleLire(page, titre);
  const lu = { cree, versErledigt, versGeprueft, ouvert, motifPose, soumis, confirme, pastilleApres };
  o.mesure(`geste:${id}`, lu);
  o.ok(pass, `${id} · Prüfung aufheben : ${pass ? "PASS" : "FAIL"}${pass ? "" : ` — motif=${motifPose} soumis=${soumis} confirme=${confirme} pastille=${pastilleApres}`}`);
  return { statut: pass ? "PASS" : "FAIL", lu, grund: pass ? "" : "le bouton « ↺ Prüfung » reste présent — l'Endabnahme ne semble pas levée" };
}

export const probe = {
  nom: "rz-tl-aufgabe-blockiert",
  braucht: "sitzung",
  origine: "VT2609 · geste 29.09.2026, profil teamleiter (Drehbuch, ref: null) — « Aufgabe blockiert ; Organisation zurücknehmen ; Prüfung aufheben » (koordination/*)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session teamleiter connectée${maison.ok ? "" : " — " + maison.grund}`);
    if (!maison.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "session absente : " + maison.grund);
      return;
    }
    for (const g of gestenLesen()) {
      try {
        const blockiert = await acteBlockiert(page, o, g);
        const organisation = await acteOrganisationZuruecknehmen(page, o, g);
        const pruefung = await actePruefungAufheben(page, o, g);
        const lu = { blockiert, organisation, pruefung };
        // BLOCKED l'emporte sur FAIL (un acte hors d'atteinte n'est pas une
        // faute de l'app) ; PASS seulement si les trois actes le sont.
        const statuts = [blockiert.statut, organisation.statut, pruefung.statut];
        const statut = statuts.every((s) => s === "PASS") ? "PASS"
          : statuts.some((s) => s === "FAIL") ? "FAIL" : "BLOCKED";
        const grund = statut === "PASS" ? "" : [
          blockiert.statut !== "PASS" ? `Aufgabe blockiert : ${blockiert.statut} — ${blockiert.grund}` : null,
          organisation.statut !== "PASS" ? `Organisation zurücknehmen : ${organisation.statut} — ${organisation.grund}` : null,
          pruefung.statut !== "PASS" ? `Prüfung aufheben : ${pruefung.statut} — ${pruefung.grund}` : null,
        ].filter(Boolean).join(" ; ");
        gesteErgebnis(o, g, statut, lu, grund);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
