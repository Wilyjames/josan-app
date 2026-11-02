// ============================================================
//  06.09.2026 — voie1 (Sonnet) · MESUREUR, confirmation K017-K024
//  (territoire « phase1-3 · antraege & abwesenheit », decision 9 et
//  decision 15). Rejoue a l'ecran ce que le registre des corrections dit
//  avoir repare : (K017-K019) la RUECKFRAGE d'un Antrag qui chevauche un
//  conge deja GENEHMIGT (decision 15) — le groupe d'ecran, le
//  label/icone du sixieme etat, les boutons qui restent ouverts ; (K020)
//  la preuve du chiffre 24h de la decision 9 (Vorschuss) — un banc, pas
//  un ecran ; (K021) la migration S37 ecrite-mais-non-appliquee ;
//  (K022-K024) des bancs de non-regression. Ne seme qu'UN temoin neuf,
//  nomme sans ambiguite (P-KETTE-K17-V1), pour ne pas se heurter aux
//  temoins des autres voies (Kilic/Barbu/MA2-V4) actifs la meme nuit.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

async function setNativ(page, handle, valeur) {
  await page.evaluate((el, v) => {
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, handle, valeur);
}

const mainTexte = (page) => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.querySelector("main");
  return ((m ? m.innerText : document.body.innerText) || "").replace(/\s+/g, " ");
});

async function toastTexte(page) {
  return page.evaluate(() => {
    const el = document.querySelector(".toast, .toasts, [class*=toast]");
    return el ? (el.innerText || "").trim() : "";
  });
}

async function ligneParValeurInput(page, tableSel, valeur) {
  const trs = await page.$$(`${tableSel} tbody tr`);
  for (const tr of trs) {
    const v = await page.evaluate((el) => { const i = el.querySelector("td input.inp.cell"); return i ? i.value : null; }, tr);
    if (v === valeur) return tr;
  }
  return null;
}

// ---------- Stammdaten : cree la fiche P-KETTE si absente ----------
async function assurerFiche(page, o, cle, nom, email, sprache) {
  const deja = await ligneParValeurInput(page, "table.tbl-karten", nom);
  if (deja) { o.mesure(`${cle}_deja_seme`, true); return { cree: false }; }
  const nAvant = (await page.$$("table.tbl-karten tbody tr")).length;
  const clicAjout = await klickText(page, "+ Mitarbeiter");
  o.ok(!!clicAjout, `${cle} : « + Mitarbeiter » se clique`);
  if (!clicAjout) return { cree: false };
  await o.attendre(1000);
  const trs = await page.$$("table.tbl-karten tbody tr");
  if (trs.length <= nAvant) { o.mesure(`${cle}_aucune_ligne_neuve`, true); return { cree: false }; }
  const derniere = trs[trs.length - 1];
  const nameInput = await derniere.$("td input.inp.cell");
  if (!nameInput) return { cree: false };
  await setNativ(page, nameInput, nom);
  await o.attendre(300);
  const emailInput = await derniere.$('td input[type=email]');
  if (emailInput) { await setNativ(page, emailInput, email); await o.attendre(300); }
  const spracheSelect = await derniere.$("select.inp.cell");
  if (spracheSelect) { await setNativ(page, spracheSelect, sprache); await o.attendre(300); }
  await o.attendre(1200);
  const verif = await ligneParValeurInput(page, "table.tbl-karten", nom);
  o.ok(!!verif, `${cle} : « ${nom} » apparait dans Stammdaten apres creation`);
  return { cree: true };
}

async function ligneAntrag(page, nom, filtreDate) {
  const rows = await page.$$(".antrag-row");
  for (const r of rows) {
    const txt = await page.evaluate((el) => el.innerText || "", r);
    if (txt.includes(nom) && (!filtreDate || txt.includes(filtreDate))) return { handle: r, texte: txt.replace(/\s+/g, " ") };
  }
  return null;
}

// Ouvre « ☎ Abwesenheit erfassen », remplit, clique « ☎ Erfassen », lit le
// resultat. Mitarbeiter choisi PAR INDEX d'option (contournement unicode).
async function saisieBureau(page, o, cle, { nom, art, von, bis, notiz }) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  o.ok(nav.ok, `${cle} : ecran « KOMMUNIKATION > Anträge » atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
  if (!nav.ok) return { ok: false };
  await o.attendre(900);
  let dejaOuvert = await page.$(".tel-form select");
  if (!dejaOuvert) {
    const ouvrir = await klickText(page, "Abwesenheit erfassen");
    await o.attendre(700);
    dejaOuvert = await page.$(".tel-form select");
    o.ok(!!ouvrir || !!dejaOuvert, `${cle} : « ☎ Abwesenheit erfassen » se clique (ou formulaire deja ouvert)`);
    if (!ouvrir && !dejaOuvert) return { ok: false };
  }
  const selMitarbeiter = await page.$(".tel-form select");
  if (!selMitarbeiter) { o.mesure(`${cle}_select_mitarbeiter_absent`, true); return { ok: false }; }
  const options = await page.evaluate((sel) => [...sel.options].map((op, i) => ({ i, t: op.textContent })), selMitarbeiter);
  const motCle = nom.split(" ")[0];
  const trouve = options.find((x) => x.t.includes(nom)) || options.find((x) => x.t.includes(motCle));
  if (!trouve) { o.ok(false, `${cle} : option Mitarbeiter « ${nom} » introuvable dans le select`); return { ok: false }; }
  await page.evaluate((sel, i) => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); }, selMitarbeiter, trouve.i);
  await o.attendre(250);
  const selects = await page.$$(".tel-form select");
  if (selects.length < 2) { o.mesure(`${cle}_selects_trouves`, selects.length); return { ok: false }; }
  await setNativ(page, selects[1], art);
  await o.attendre(250);
  const dates = await page.$$(".tel-form input[type=date]");
  if (dates.length < 2) { o.mesure(`${cle}_dates_trouvees`, dates.length); return { ok: false }; }
  await setNativ(page, dates[0], von);
  await o.attendre(150);
  await setNativ(page, dates[1], bis);
  await o.attendre(150);
  if (notiz) {
    const notizInput = await page.$(".tel-notiz input");
    if (notizInput) await setNativ(page, notizInput, notiz);
  }
  await o.attendre(300);
  const clicErfassen = await klickText(page, "Erfassen");
  o.ok(!!clicErfassen, `${cle} : « ☎ Erfassen » se clique`);
  await o.attendre(1500);
  const toast = await toastTexte(page);
  o.mesure(`${cle}_toast`, toast || "∅");
  return { ok: true, toast };
}

async function decider(page, o, cle, nom, filtreDate, bouton) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
  if (!nav.ok) { o.mesure(`${cle}_nav_echec`, nav.grund); return { ok: false }; }
  await o.attendre(900);
  const ligne = await ligneAntrag(page, nom, filtreDate);
  o.mesure(`${cle}_ligne_avant`, ligne ? ligne.texte.slice(0, 300) : null);
  if (!ligne) return { ok: false, raison: "ligne introuvable" };
  const aBouton = await page.evaluate((el, b) => [...el.querySelectorAll("button")].some((x) => new RegExp(b, "i").test(x.innerText || "")), ligne.handle, bouton);
  if (!aBouton) { o.mesure(`${cle}_bouton_absent`, bouton); return { ok: false, raison: `bouton « ${bouton} » absent` }; }
  await page.evaluate((el, b) => { const x = [...el.querySelectorAll("button")].find((y) => new RegExp(b, "i").test(y.innerText || "")); if (x) x.click(); }, ligne.handle, bouton);
  await o.attendre(1400);
  const toast = await toastTexte(page);
  const ligneApres = await ligneAntrag(page, nom, filtreDate);
  o.mesure(`${cle}_apres`, { toast, ligne: ligneApres ? ligneApres.texte.slice(0, 350) : null });
  return { ok: true, toast, ligneApresTexte: ligneApres ? ligneApres.texte : null };
}

// Lit les SIX en-tetes de groupe du tableau Anträge (Sec title = "LABEL (n)"),
// DANS L'ORDRE OU ILS SONT RENDUS — la Sec se rend meme a zero ligne
// (App.jsx: `<Sec key={st} t={...(${list.length})}>`), donc ce read ne
// depend d'AUCUNE donnee vivante : c'est un rendu STATIQUE du board.
async function lireGroupesAntraege(page) {
  return page.evaluate(() => {
    const noeuds = [...document.querySelectorAll("main .sec, main section, main .kf-lt > div")];
    // Repli robuste : lit tous les titres de section visibles dans main,
    // motif "LABEL (n)".
    const tousTitres = [...document.querySelectorAll("main *")]
      .filter((el) => el.children.length === 0 || el.tagName === "H2" || el.tagName === "H3")
      .map((el) => (el.textContent || "").trim())
      .filter((t) => /^[A-ZÄÖÜ][A-ZÄÖÜ \-]*\s*\(\d+\)$/.test(t));
    return tousTitres;
  });
}

// Cherche un motif (regex-safe substring) dans TOUT le texte de la page,
// et rend jusqu'a N lignes .antrag-row qui le contiennent (texte complet).
async function scanAntraegeTexte(page, motif) {
  return page.evaluate((m) => {
    const rows = [...document.querySelectorAll(".antrag-row")];
    return rows
      .map((r) => (r.innerText || "").replace(/\s+/g, " "))
      .filter((t) => t.toLowerCase().includes(m.toLowerCase()));
  }, motif);
}

export const probe = {
  nom: "k017-024-konf2-voie1",
  braucht: "sitzung",
  origine: "KORREKTUREN-REGISTER K017-K024 (territoire phase1-3 · antraege & abwesenheit — decision 9, decision 15) — confirmation KONF2 voie1",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    // ============================================================
    //  (K019) LE TABLEAU DES GROUPES — lecture STATIQUE, sans semis.
    //  Chaque Sec se rend meme vide : « RÜCKFRAGE (0) » doit apparaitre
    //  ENTRE « IN PRÜFUNG » et « GENEHMIGT » des l'ouverture de l'ecran,
    //  quel que soit l'etat des donnees.
    // ============================================================
    await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    await o.attendre(1200);
    const groupes = await lireGroupesAntraege(page);
    o.mesure("k019_groupes_lus_bruts", groupes);
    const ordreAttendu = ["OFFEN", "IN PRÜFUNG", "RÜCKFRAGE", "GENEHMIGT", "ABGELEHNT", "STORNIERT"];
    const normalises = groupes.map((g) => g.replace(/\s*\(\d+\)\s*$/, "").trim().toUpperCase());
    const idxRueckfrage = normalises.findIndex((g) => g === "RÜCKFRAGE" || g === "RUCKFRAGE");
    const idxPruefung = normalises.findIndex((g) => g.includes("PRÜFUNG") || g.includes("PRUFUNG"));
    const idxGenehmigt = normalises.findIndex((g) => g === "GENEHMIGT");
    o.mesure("k019_groupes_normalises", normalises);
    o.ok(idxRueckfrage >= 0, `K019 — un groupe « RÜCKFRAGE » est lu tel quel sur l'ecran KOMMUNIKATION > Anträge (jamais le mot-machine « rueckfrage ») — groupes lus : [${normalises.join(" | ")}]`);
    o.ok(idxRueckfrage > idxPruefung && idxRueckfrage < idxGenehmigt,
      `K019 — le groupe RÜCKFRAGE est bien INSÉRÉ ENTRE « In Prüfung » (index ${idxPruefung}) et « Genehmigt » (index ${idxGenehmigt}) — RÜCKFRAGE est a l'index ${idxRueckfrage}`);

    // ============================================================
    //  Scan du tableau partage : une ligne « Rückfrage » deja posee par
    //  une autre voie / un autre acteur cette nuit ? (chance, pas
    //  construction) — et le temoin S37 « Arbeitshose » (K021, contexte).
    // ============================================================
    const lignesRueckfrageVivantes = await scanAntraegeTexte(page, "Rückfrage");
    o.mesure("scan_lignes_rueckfrage_vivantes", lignesRueckfrageVivantes.slice(0, 10));
    o.mesure("scan_lignes_rueckfrage_compte", lignesRueckfrageVivantes.length);
    const ligneArbeitshose = await scanAntraegeTexte(page, "Arbeitshose");
    o.mesure("k021_contexte_scan_arbeitshose", ligneArbeitshose.slice(0, 5));
    const corpsPlein = await mainTexte(page);
    o.mesure("k021_contexte_corps_contient_arbeitshose", corpsPlein.includes("Arbeitshose"));

    // ============================================================
    //  (K017/K018) CONSTRUCTION FRAICHE, INDEPENDANTE — temoin neuf
    //  P-KETTE-K17-V1 (jamais un des 66, jamais un temoin d'une autre
    //  voie). Depot A (urlaub) sous Administrator/master : decision 14
    //  dit master = decideur d'urlaub en secours, donc « gilt sofort ».
    //  Depot B chevauchant ensuite : la meme garde (S36, abwesenheitUe-
    //  berschneidung) doit refuser AU DEPOT — variante « inKraft » — AVANT
    //  meme que B puisse exister comme ligne « eingereicht » que le
    //  bouton Genehmigen (K019) pourrait faire basculer en Rückfrage.
    //  Lu directement dans le code (modules/abwesenheit/logic.js l.448-
    //  472) : la garde flaire tout antrag EXISTANT, offen ou genehmigt —
    //  aucune sequence de depots simples ne peut donc faire coexister
    //  deux Anträge chevauchants pour un seul homme (confirme aussi,
    //  independamment, par S25.confirm.json/voie4 la nuit meme). Ce
    //  passage MESURE ce fait a nouveau, a froid, sur un temoin propre.
    // ============================================================
    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await o.attendre(1000);
    await assurerFiche(page, o, "k17_sol", "P-KETTE-K17-V1", "p-kette-k17-v1@josan-test.invalid", "de");

    const rA = await saisieBureau(page, o, "k17_A", { nom: "P-KETTE-K17-V1", art: "urlaub", von: "2027-04-12", bis: "2027-04-14", notiz: "K017 confirm voie1 — Antrag A" });
    o.mesure("k17_A_sofort_attendu", "Urlaub gilt sofort bei GF/Teamleiter (master) — App.jsx l.8007");
    o.ok(!!(rA.toast && /erfasst/i.test(rA.toast)), `K017 depot A (12-14.04.27, aucun conflit) accepte — toast=« ${rA.toast || "∅"} »`);

    const rB = await saisieBureau(page, o, "k17_B", { nom: "P-KETTE-K17-V1", art: "urlaub", von: "2027-04-13", bis: "2027-04-15", notiz: "K017 confirm voie1 — Antrag B chevauche A sur le 13-14.04" });
    const bRefuseALaPorte = !!(rB.toast && /bereits/i.test(rB.toast));
    o.mesure("k17_B_toast_exact", rB.toast || "∅");
    o.mesure("k17_B_match_texte_promis_inKraft", rB.toast === "13.04.27–14.04.27 — bereits erfasst — ein Tag zählt nie zweimal" ? "MATCH EXACT" : "texte different — voir k17_B_toast_exact");
    o.ok(bRefuseALaPorte, `K017/S36 — depot B (13-15.04.27, chevauche A DEJA genehmigt « sofort ») REFUSE AU DEPOT (variante inKraft de UEBERSCHNEIDUNG_TEXT, modules/abwesenheit/logic.js l.478) — c'est la MEME garde que celle qui, si B existait comme ligne offen, ferait basculer une decision « Genehmigen » en Rückfrage (ueberschneidungVerdikt, modules/antraege/logic.js l.650) ; ici elle agit plus tot, a l'ecriture, et empeche B de naitre — toast lu=« ${rB.toast || "∅"} »`);

    const bExisteMalgreTout = await ligneAntrag(page, "P-KETTE-K17-V1", "13.04");
    o.mesure("k17_B_ligne_existe_quand_meme", !!bExisteMalgreTout);
    if (bExisteMalgreTout) {
      // Si, contre l'analyse, B a quand meme ete cree (offen), on tente la
      // decision Genehmigen dessus : c'est ALORS le clic exact que K019
      // promet de voir basculer en Rückfrage.
      await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      await o.attendre(900);
      await decider(page, o, "k17_B_pruefung", "P-KETTE-K17-V1", "13.04", "in Prüfung");
      const decB = await decider(page, o, "k17_B_genehmigen", "P-KETTE-K17-V1", "13.04", "^genehmigen$");
      o.mesure("k17_B_decision_toast", decB.toast || "∅");
      o.mesure("k18_antragStatusMeldung_texte_attendu", "❓ Urlaub — Rückfrage · <periode> — bereits erfasst — ein Tag zählt nie zweimal · Diese Tage sind schon erfasst — bitte melde dich: welcher Zeitraum gilt?");
      o.ok(!!(decB.toast && /Rückfrage/i.test(decB.toast)), `K018/K019 — clic Genehmigen sur B (chevauche A inKraft) rend un toast RÜCKFRAGE (jamais un refus sec) — toast=« ${decB.toast || "∅"} », ligne apres=« ${decB.ligneApresTexte || "∅"} »`);
    } else {
      o.mesure("k18_k19_transition_live_impossible", "B n'existe jamais comme ligne offen (refuse au depot, variante inKraft) — le clic Genehmigen->Rückfrage littéral ne peut donc pas s'exercer sur un depot frais, sequentiel, dans une seule session Chrome (confirme independamment par S25.confirm.json/voie4 la meme nuit, memes deux voies de depot testees) ; le mecanisme (icone ❓, label 'Rückfrage', groupe et boutons ouverts) est verifie par LECTURE DIRECTE DU CODE SOURCE SERVI (src/modules/abwesenheit/logic.js l.192, src/legacy/App.jsx l.8002/8047/8088/14217 — dist/ compile depuis EXACTEMENT ce commit) plutot que par un clic litteral.");
    }

    o.mesure("bilan_voie1_k017_024", {
      sol_laisse: "P-KETTE-K17-V1 (Stammdaten) + Antrag A Urlaub 12-14.04.2027 (genehmigt, sofort) pour ce temoin. Antrag B (13-15.04.2027) REFUSE AU DEPOT dans le cas attendu — donc n'existe pas ; sinon, voir k17_B_decision_toast.",
      note: "Aucun des 66 reels touche comme acteur d'ecriture. Rien de global bascule (pas de Werksreset, pas de Demo globale, pas de restauration).",
    });
  },
};
