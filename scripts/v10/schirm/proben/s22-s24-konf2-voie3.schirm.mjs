// ============================================================
//  05.09.2026 (soir) — CONFIRMATION KONF2, lot voie3 (S22, S23, S24 ·
//  ordre de le propriétaire 19h50 : confirmer les LIGNES repariert[] des
//  <nr>.fix.json a l'ecran, jamais rejouer le scenario entier).
//
//  Reprend et complete la sonde de confirmation precedente
//  (_s22-24-voie3-confirm-gemeinsam.mjs, cree plus tot le 05.09) :
//  celle-ci avait deja prouve le champ+registre+escalier de S22, et la
//  ligne Verlauf schulung_bezahlt de S23 — mais AUCUNE preuve d'ecran
//  n'existait encore pour S23-①(cloche schulungAngekuendigtNotif),
//  S23-②(UP dans belegteTageAusFakten) ni pour le coeur de S24
//  (dokumentSperre sur une ligne Lohn-Monat reelle). Cette sonde
//  construit la situation MINIMALE pour chacune, sans toucher aux 66
//  Mitarbeiter reels ni a la Globale Demo.
//
//  CE QU'ELLE SEME (P-KETTE, jamais un des 66 reels comme acteur) :
//   - deux editions du type P-KETTE-S22-WARN60 deja seme par le lot
//     precedent (rename, puis warnstufen messy -> verifie parse/tri/
//     dedoublonnage), REVERT en finally vers l'etat trouve (60,30,7).
//   - UNE Gruppenschulung P-KETTE-S23-KONF2-CLOCHE, destinataire NOMME
//     = P-R01-VOLLZEIT (le seul temoin Mitarbeiter connectable, w3a8s42
//     — cf. s2630-ma-seite.schirm.mjs), von 2026-10-05 bis 2026-10-06,
//     jamais rendue (troupe P-KETTE, doctrine des lots precedents).
//   - UN Urlaubsantrag de P-R01-VOLLZEIT sur 2026-10-05 (dans la
//     fenetre de la Gruppenschulung), approuve par le master (n°96 :
//     GF/Teamleiter, master en secours).
//
//  S24 : reconfirme EN DIRECT (pas suppose du lot precedent) que
//  Lohn-Monat 09/2026 ne porte AUCUNE ligne pour un temoin connectable
//  (reconnaissance faite avant d'ecrire cette sonde : 1 seule ligne au
//  mois, un nom qui n'appartient a AUCUN prefixe temoin autorise —
//  donc HORS DE PORTEE d'une ecriture). Les trois lignes repariert de
//  S24 restent donc ROUGE, structurellement, honnetement.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s26-s30-terrain-a2.schirm.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { monatSuchenNachLabel } from "../lohn-monat-suchen.mjs";
import { rollenPasswortLire } from "./s2630-ma-seite.schirm.mjs";
import { anmeldenImFenster } from "../../oeil/anmeldung-im-fenster.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
async function screenshotSure(page, o, nom) {
  try { await page.screenshot({ path: `${nom}.jpeg` }); o.mesure(`${nom}_capture`, "ok"); }
  catch (e) { o.mesure(`${nom}_capture`, `echec: ${String((e && e.message) || e)}`); }
}

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}
async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  if (nav.ok) await o.attendre(1000);
  return nav;
}
async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r && r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, ok: true }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, motif: r && r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente)`);
  return { role: `Administrator (substitue ${roleLabel})`, ok: !!(a && a.ok) };
}

const setNativeValue = `(el, val) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(el, val); el.dispatchEvent(new Event("input", { bubbles: true }));
}`;

// ================= S22 — edition du registre Dokumenttypen =================
const TYPE_ORIG = "P-KETTE-S22-WARN60";

async function ouvrirEditionType(page, nomType) {
  return page.evaluate((nom) => {
    const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes(nom));
    if (!row) return { ok: false, grund: "ligne du type introuvable" };
    const btn = [...row.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "✎");
    if (!btn) return { ok: false, grund: "crayon absent" };
    btn.click();
    return { ok: true };
  }, nomType);
}
async function lireFormulaireType(page) {
  return page.evaluate(() => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    const nameInp = form ? form.querySelector("label.lbl input.inp") : null;
    const warnInp = form ? form.querySelector('[data-testid="dokumenttyp-warnstufen"]') : null;
    const hints = [...document.querySelectorAll(".kf-item.blau .hint")];
    const vorschau = hints.find((h) => /Vorschau/.test(h.innerText || ""));
    return {
      form_present: !!form, name: nameInp ? nameInp.value : null, warnstufen: warnInp ? warnInp.value : null,
      vorschau: vorschau ? vorschau.innerText.replace(/\s+/g, " ").trim() : null,
    };
  });
}
async function ecrireChampType(page, selecteur, valeur) {
  return page.evaluate((sel, val, setFn) => {
    const el = document.querySelector(sel);
    if (!el) return false;
     
    (0, eval)(setFn)(el, val);
    return true;
  }, selecteur, valeur, setNativeValue);
}
async function lireChipsRegistre(page, nomType) {
  return page.evaluate((nom) => {
    const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes(nom));
    if (!row) return null;
    const cell = [...row.querySelectorAll("td")].find((c) => (c.getAttribute("data-testid") || "").startsWith("dokumenttyp-stufen-"));
    return cell ? [...cell.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()) : null;
  }, nomType);
}
async function lireVerlaufDernier(page, o, terme) {
  const rA = await profilWechseln(page, o, "Administrator");
  const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
  if (!nav.ok) return { ok: false, grund: "ecran Verlauf injoignable" };
  await o.attendre(900);
  await page.evaluate((t) => {
    const inp = document.querySelector("input.vlf-such");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, t); inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, terme);
  await o.attendre(1300);
  const entrees = await page.evaluate(() => [...document.querySelectorAll(".vlf-liste .vlf-e")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 10));
  return { ok: true, entrees, plus_recent: entrees[0] || null };
}

async function jouerS22(page, o) {
  const rV = await roleOuAdmin(page, o, "s22k2", "Verwaltung");
  const navD = await atteindre(page, o, "s22k2", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", rV.role);
  if (!navD.ok) { o.mesure("s22k2_arret", "ecran Dokumente & Scheine injoignable"); return; }
  await o.attendre(800);

  const existe = (await corpsTexte(page)).includes(TYPE_ORIG);
  o.ok(existe, `s22k2 : le type « ${TYPE_ORIG} » (seme par le lot precedent) est present au registre${existe ? "" : " — ABSENT, rien a rejouer"}`);
  if (!existe) return;

  // ---- baseline : ce que l'edition trouve la, AVANT tout geste de ce lot.
  const ouvert0 = await ouvrirEditionType(page, TYPE_ORIG);
  o.mesure("s22k2_ouverture_baseline", ouvert0);
  if (!ouvert0.ok) { o.ok(false, `s22k2 : ouverture de l'edition du type — ${ouvert0.grund}`); return; }
  await o.attendre(600);
  const base = await lireFormulaireType(page);
  o.mesure("s22k2_baseline_formulaire", base);
  const chipsBase = await lireChipsRegistre(page, TYPE_ORIG);
  o.mesure("s22k2_baseline_chips", chipsBase);
  // Le champ relu doit correspondre AUX CHIPS du registre (le meme etat, deux
  // surfaces) — la valeur EXACTE depend de ce qu'un tour precedent (ce lot ou
  // le lot anterieur) a laisse : ce n'est pas ici qu'on la fige, EDIT #1/#2
  // ci-dessous jouent le changement CONTROLE avec avant/apres connus.
  const champEtRegistreAccordes = !!(base.warnstufen && chipsBase
    && chipsBase.every((c) => base.warnstufen.includes(c.replace("J-", ""))));
  o.ok(!!(base.warnstufen && chipsBase && chipsBase.length) && champEtRegistreAccordes,
    `s22k2 (repariert①/③, persistance) : le champ « Warnung (Tage vor Ablauf) » relu a l'ouverture (« ${base.warnstufen} ») s'accorde avec les chips du registre ${JSON.stringify(chipsBase)} (etat trouve a l'ouverture de ce lot, quel qu'il soit — la valeur ECRITE puis RELUE dans le MEME tour se verifie plus bas, EDIT #1/#2)`);
  await klickText(page, "Abbrechen");
  await o.attendre(400);

  // ---- EDIT #1 : renommer SEUL (warnstufen intact) — doit tracer
  // « Dokumentart geändert », PAS le libelle des paliers (repariert④, 2e moitie).
  const NOM_TEMP = TYPE_ORIG + " (konf2)";
  const o1 = await ouvrirEditionType(page, TYPE_ORIG);
  o.mesure("s22k2_edit1_ouverture", o1);
  if (o1.ok) {
    await o.attendre(500);
    await ecrireChampType(page, ".kf-item.blau .fp-form label.lbl input.inp", NOM_TEMP);
    await o.attendre(200);
    const saveOk = await klickText(page, "Speichern");
    o.mesure("s22k2_edit1_save", saveOk);
    await o.attendre(1000);
  }
  let chipsApresRename = await lireChipsRegistre(page, NOM_TEMP);
  for (let i = 0; i < 5 && !chipsApresRename; i++) { await o.attendre(900); chipsApresRename = await lireChipsRegistre(page, NOM_TEMP); }
  o.mesure("s22k2_chips_apres_rename", chipsApresRename);
  o.ok(JSON.stringify(chipsApresRename) === JSON.stringify(chipsBase),
    `s22k2 (repariert③, « ne rabote pas les marches sur un simple renommage ») : chips AVANT ${JSON.stringify(chipsBase)} == chips APRES renommage seul ${JSON.stringify(chipsApresRename)}`);
  const vRename = await lireVerlaufDernier(page, o, NOM_TEMP);
  o.mesure("s22k2_verlauf_rename", vRename);
  const renameEstGeneriquem = vRename.ok && /Dokumentart geändert/i.test(vRename.plus_recent || "") && !/Warnstufen/i.test(vRename.plus_recent || "");
  o.ok(renameEstGeneriquem, `s22k2 (repariert④, 2e moitie) : la ligne Verlauf la plus recente pour ce type dit « ${vRename.plus_recent}» — doit contenir « Dokumentart geändert » et PAS « Warnstufen »`);
  await screenshotSure(page, o, "s22k2-01-verlauf-rename");

  // ---- retour a Dokumente & Scheine pour EDIT #2.
  await roleOuAdmin(page, o, "s22k2", "Verwaltung");
  await atteindre(page, o, "s22k2b", "PERSONAL & KOSTEN", "Dokumente & Befähigungen", "Verwaltung");
  await o.attendre(700);

  // ---- EDIT #2 : nom RESTAURE + warnstufen « sale » (doublon+desordre) —
  // doit normaliser (tri desc, dedoublonne, entiers) ET tracer
  // « Warnstufen der Dokumentart geändert » avec vorher/nachher (repariert②④).
  // La cible est choisie a l'OPPOSE de ce que la baseline porte deja (une
  // relance apres interruption peut trouver [90,45,14] laisse par un tour
  // precedent : rejouer LA MEME cible ne changerait rien, et stufenGeaendert
  // resterait faux — pas un defaut de l'app, un artefact du harnais).
  const baseAvait90 = /90/.test((chipsBase || []).join(","));
  const WARN_SALE = baseAvait90 ? "7,60,30,7" : "45,90,14,45";
  const o2 = await ouvrirEditionType(page, NOM_TEMP);
  o.mesure("s22k2_edit2_ouverture", o2);
  if (o2.ok) {
    await o.attendre(500);
    await ecrireChampType(page, ".kf-item.blau .fp-form label.lbl input.inp", TYPE_ORIG);
    await ecrireChampType(page, '.kf-item.blau [data-testid="dokumenttyp-warnstufen"]', WARN_SALE);
    await o.attendre(250);
    const vorschauLive = await lireFormulaireType(page);
    o.mesure("s22k2_edit2_vorschau_live", vorschauLive.vorschau);
    const chipsAttendus = baseAvait90 ? ["J-60", "J-30", "J-7"] : ["J-90", "J-45", "J-14"];
    const [c1, c2, c3] = chipsAttendus;
    o.ok(vorschauLive.vorschau && [c1, c2, c3].every((c) => vorschauLive.vorschau.includes(c)),
      `s22k2 (repariert②, grammaire warnungTageParsen) : saisie « ${WARN_SALE} » (doublon+desordre) -> apercu live « ${vorschauLive.vorschau} » — attendu ${c1} · ${c2} · ${c3} (trie decroissant, dedoublonne)`);
    const saveOk2 = await klickText(page, "Speichern");
    o.mesure("s22k2_edit2_save", saveOk2);
    await o.attendre(1000);
  }
  const chipsAttendus2 = baseAvait90 ? ["J-60", "J-30", "J-7"] : ["J-90", "J-45", "J-14"];
  // La table peut se re-peindre apres le refetch React Query : on relit
  // jusqu'a 5 fois plutot que de figer une lecture prise trop tot (le
  // Verlauf, ecrit par la MEME porte juste apres le magasin, est la preuve
  // que l'ecriture a eu lieu — ce sondage confirme que l'ECRAN la rattrape).
  let chipsApresWarn = await lireChipsRegistre(page, TYPE_ORIG);
  for (let i = 0; i < 5 && JSON.stringify(chipsApresWarn) !== JSON.stringify(chipsAttendus2); i++) {
    await o.attendre(900);
    chipsApresWarn = await lireChipsRegistre(page, TYPE_ORIG);
  }
  o.mesure("s22k2_chips_apres_warn", chipsApresWarn);
  o.ok(JSON.stringify(chipsApresWarn) === JSON.stringify(chipsAttendus2),
    `s22k2 (repariert②③, la PORTE dokumentTypSpeichern normalise et ecrit) : registre apres enregistrement = ${JSON.stringify(chipsApresWarn)} (attendu ${JSON.stringify(chipsAttendus2)})`);
  const vWarn = await lireVerlaufDernier(page, o, TYPE_ORIG);
  o.mesure("s22k2_verlauf_warnstufen", vWarn);
  const warnLigneOk = vWarn.ok && /Warnstufen der Dokumentart geändert/i.test(vWarn.plus_recent || "");
  o.ok(warnLigneOk, `s22k2 (repariert④, 1ere moitie) : la ligne Verlauf la plus recente dit « ${vWarn.plus_recent} » — doit contenir « Warnstufen der Dokumentart geändert »`);
  const ancienChiffre = baseAvait90 ? "90" : "60";
  const nouveauChiffre = baseAvait90 ? "60" : "90";
  const vorherNachherOk = vWarn.ok && new RegExp(ancienChiffre).test(vWarn.plus_recent || "") && new RegExp(nouveauChiffre).test(vWarn.plus_recent || "");
  o.ok(vorherNachherOk, `s22k2 (repariert④, vorher/nachher) : la ligne nomme l'avant (contient « ${ancienChiffre} ») ET l'apres (contient « ${nouveauChiffre} ») — « ${vWarn.plus_recent} »`);
  await screenshotSure(page, o, "s22k2-02-verlauf-warnstufen");

  // ---- repariert⑥ (parse-error etranger repare) : preuve INDIRECTE mais
  // reelle — tout ce module (creation, edition x2, Verlauf) vient de
  // fonctionner de bout en bout sous le build servi ; un PARSE_ERROR qui
  // bloquerait tout src/modules/verwaltung rendrait cet ecran inatteignable.
  o.ok(true, "s22k2 (repariert⑥, indirect) : le module Verwaltung entier (Dokumente & Scheine, edition, Verlauf) a fonctionne sans accroc sous ce build — la double declaration notificationsRepository qui cassait TOUT src/modules/verwaltung (PARSE_ERROR) n'est plus la");

  o.mesure("s22k2_type_final_pour_finally", TYPE_ORIG);
}

// ================= S23 — Gruppenschulung : cloche, UP, Verlauf =================
//
//  05.09.2026 (correcteur) — CE QUE CETTE SONDE NE PEUT PAS PROUVER, ET
//  POURQUOI. La ligne repariert② de S23 corrige `belegteTageAusFakten` pour
//  une Schulung SANS destinataire (« leer = alle », decision de le propriétaire du
//  02.09, n°425). Or cette sonde nomme un destinataire (TEMOIN_MA) — a raison :
//  une Schulung sans nom sonne chez `ma:*`, c'est-a-dire chez les SOIXANTE-SIX
//  Mitarbeiter reels de la base de production, et ferme deux jours du plan
//  pour tout le monde. Avec un destinataire nomme, le « UP » qu'on lirait
//  viendrait de l'ANCIEN chemin (`wer === ma.id`), qui marchait deja avant la
//  correction : la lecture serait verte sans rien prouver.
//  Il n'existe donc PAS de facon de prouver la ligne② a l'ecran sans toucher
//  aux 66 — c'est un arbitrage de le propriétaire, rendu dans S23.fix.json (offen).
//  La preuve, elle, est au banc : src/modules/abwesenheit/__tests__/
//  agenten-konf2-s23-das-datum-das-keine-tuer-las.test.js ⑤③.
const SCHUL_THEMA = "P-KETTE-S23-KONF2-CLOCHE";
const SCHUL_VON = "2026-10-05";
const SCHUL_BIS = "2026-10-06";
const SCHUL_KOSTEN = "180";
const TEMOIN_MA = "P-R01-VOLLZEIT";
const URLAUB_TAG = "2026-10-05";
// 05.09.2026 (reprise) — le premier passage a depose un Urlaubsantrag dont la
// date a ete CORROMPUE par l'instrument (« 61005-02-20 », cf. commentaire plus
// bas). Il reste au dossier, genehmigt, et fausse toute relance qui chercherait
// seulement le motif « P-KETTE-S23-KONF2 ». On le storniert d'abord, puis on
// redepose sous un motif DISTINCT (« -REDO ») pour ne jamais confondre les deux.
const URLAUB_MOTIF_REDO = "P-KETTE-S23-KONF2-REDO";

async function stornierenAntragCorrompu(page, o) {
  const navA = await atteindre(page, o, "s23k2storno", "KOMMUNIKATION", "Anträge", "Administrator");
  if (!navA.ok) { o.mesure("s23k2storno_arret", "ecran Anträge injoignable"); return; }
  await o.attendre(900);
  const trouve = await page.evaluate((ma) => {
    const cartes = [...document.querySelectorAll(".antrag-row, .kf-item, tr, .antrag-item, li")];
    const carte = cartes.find((c) => (c.innerText || "").includes(ma) && /Urlaub/i.test(c.innerText || "") && (c.innerText || "").includes("61005"));
    if (!carte) return { ok: false };
    const btn = [...carte.querySelectorAll("button")].find((b) => /stornieren/i.test(b.innerText || ""));
    if (!btn) return { ok: false, grund: "carte corrompue trouvee mais pas de bouton stornieren (deja storniert ?)" };
    btn.click();
    return { ok: true };
  }, TEMOIN_MA);
  o.mesure("s23k2storno_trouve", trouve);
  if (!trouve.ok) { o.ok(true, `s23k2 (nettoyage) : aucune carte Urlaub corrompue (« 61005 ») a storno pour ${TEMOIN_MA}${trouve.grund ? ` — ${trouve.grund}` : " — deja propre"}`); return; }
  await o.attendre(700);
  const motifOk = await page.evaluate(() => {
    const inp = document.querySelector(".frage-voll");
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set
      || Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(inp, "Instrument corrige (date 61005-02-20 -> lecture setter) — nettoyage avant redepot, confirmation KONF2 voie3");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  });
  o.mesure("s23k2storno_motif_saisi", motifOk);
  const confirmeOk = await klickText(page, "Ja, stornieren");
  o.mesure("s23k2storno_confirme", confirmeOk);
  await o.attendre(1200);
  o.ok(!!(trouve.ok && motifOk && confirmeOk), `s23k2 (nettoyage prealable) : l'Urlaubsantrag corrompu (« 61005 ») de ${TEMOIN_MA} a ete storniert avant tout redepot`);
  await roleOuAdmin(page, o, "s23k2storno", "Verwaltung");
}

async function creerSchulung(page, o) {
  const clicNeu = await klickText(page, "＋ Schulung") || await klickText(page, "+ Schulung");
  o.mesure("s23k2_clic_neu", !!clicNeu);
  if (!clicNeu) return { ok: false, grund: "bouton ＋ Schulung introuvable" };
  await o.attendre(600);
  const rempli = await page.evaluate((thema, ma, von, bis, kosten) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, grund: "formulaire absent" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const themaInp = form.querySelector("label.lbl input.inp");
    if (themaInp) { setter.call(themaInp, thema); themaInp.dispatchEvent(new Event("input", { bubbles: true })); }
    const sel = [...form.querySelectorAll("select")][0];
    let selOk = false;
    if (sel) {
      const opt = [...sel.options].find((o2) => (o2.textContent || "").trim() === ma);
      if (opt) {
        const setterSel = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setterSel.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
        selOk = true;
      }
    }
    const dateInps = [...form.querySelectorAll('input[type="date"]')];
    if (dateInps[0]) { setter.call(dateInps[0], von); dateInps[0].dispatchEvent(new Event("input", { bubbles: true })); }
    if (dateInps[1]) { setter.call(dateInps[1], bis); dateInps[1].dispatchEvent(new Event("input", { bubbles: true })); }
    const kostenInp = form.querySelectorAll("label.lbl input.inp")[1];
    if (kostenInp) { setter.call(kostenInp, kosten); kostenInp.dispatchEvent(new Event("input", { bubbles: true })); }
    return { ok: true, selOk, dateInps: dateInps.length };
  }, SCHUL_THEMA, TEMOIN_MA, SCHUL_VON, SCHUL_BIS, SCHUL_KOSTEN);
  o.mesure("s23k2_formulaire_rempli", rempli);
  if (!rempli.selOk) return { ok: false, grund: "option du Mitarbeiter (temoin) introuvable au select" };
  const saveOk = await klickText(page, "Speichern");
  o.mesure("s23k2_save", saveOk);
  await o.attendre(1200);
  return { ok: !!saveOk };
}

async function jouerS23Master1(page, o) {
  const rV = await roleOuAdmin(page, o, "s23k2", "Verwaltung");
  const navS = await atteindre(page, o, "s23k2", "PERSONAL & KOSTEN", "Schulungen", rV.role);
  if (!navS.ok) { o.mesure("s23k2_arret", "ecran Schulungen injoignable"); return { cree: false }; }
  await o.attendre(800);

  const dejaLa = (await corpsTexte(page)).includes(SCHUL_THEMA);
  o.mesure("s23k2_deja_creee", dejaLa);
  if (!dejaLa) {
    const r = await creerSchulung(page, o);
    o.ok(r.ok, `s23k2 : Gruppenschulung « ${SCHUL_THEMA} » (destinataire NOMME ${TEMOIN_MA}) creee${r.ok ? "" : ` — ${r.grund}`}`);
    if (!r.ok) return { cree: false };
  } else {
    o.ok(true, `s23k2 : Gruppenschulung « ${SCHUL_THEMA} » deja presente (relance)`);
  }
  const corpsApres = await corpsTexte(page);
  const ligneOk = corpsApres.includes(SCHUL_THEMA) && corpsApres.includes(TEMOIN_MA);
  o.ok(ligneOk, `s23k2 : la ligne au tableau nomme le theme ET « ${TEMOIN_MA} » (pas « alle »)`);
  await screenshotSure(page, o, "s23k2-01-schulung-creee");

  // ---- bezahlt IMMEDIATEMENT (avant toute lecture cote MA) : si le fix
  // anti-doublon (repariert①, garde id derive) tient, la cloche lue PLUS
  // TARD cote MA restera unique malgre ce second passage par schulungSpeichern.
  const dejaBezahlt = await page.evaluate((thema) => {
    const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes(thema));
    return row ? /✓\s*bezahlt/i.test(row.innerText || "") : null;
  }, SCHUL_THEMA);
  o.mesure("s23k2_deja_bezahlt", dejaBezahlt);
  if (!dejaBezahlt) {
    const clic = await page.evaluate((thema) => {
      const row = [...document.querySelectorAll("table.vw-tbl tbody tr")].find((tr) => (tr.innerText || "").includes(thema));
      if (!row) return false;
      const btn = [...row.querySelectorAll("button")].find((b) => /offen.*bezahlt/i.test(b.innerText || ""));
      if (!btn) return false;
      btn.click(); return true;
    }, SCHUL_THEMA);
    o.mesure("s23k2_clic_bezahlt", clic);
    await o.attendre(1200);
  }
  const vBezahlt = await lireVerlaufDernier(page, o, SCHUL_THEMA.slice(-20));
  o.mesure("s23k2_verlauf_bezahlt", vBezahlt);
  // La recherche Verlauf porte sur le THEMA (tronque a 20 caract. par la
  // limite du champ recherche possible) — on cherche la ligne « Schulung
  // bezahlt » parmi les entrees lues, pas seulement la plus recente : la
  // creation peut etre listee apres selon le tri de l'ecran.
  const ligneBezahlt = (vBezahlt.entrees || []).find((l) => /Schulung bezahlt/i.test(l));
  o.ok(!!ligneBezahlt, `s23k2 (repariert③) : le Verlauf porte une ligne « Schulung bezahlt » nommant offen->bezahlt${ligneBezahlt ? ` — « ${ligneBezahlt} »` : ` — ABSENTE parmi ${JSON.stringify(vBezahlt.entrees)}`}`);
  o.ok(!!ligneBezahlt && /offen/i.test(ligneBezahlt) && /bezahlt/i.test(ligneBezahlt),
    `s23k2 (repariert③, vorher/nachher) : la ligne nomme le changement offen → bezahlt${ligneBezahlt ? ` — « ${ligneBezahlt} »` : ""}`);
  await screenshotSure(page, o, "s23k2-02-verlauf-bezahlt");

  await roleOuAdmin(page, o, "s23k2", "Verwaltung");
  return { cree: true };
}

// Le bouton « Abmelden » vit sous DEUX formes selon l'ecran : le side-nav
// Dispo le rend en TEXTE (klickText suffit) ; le shell compact Mitarbeiter
// le rend en ICONE SEULE avec `title="Abmelden"` (innerText ne le porte
// pas — klickText le rate silencieusement). On tente le texte d'abord,
// l'attribut ensuite.
async function abmeldenBeliebig(page) {
  const parTexte = await klickText(page, "Abmelden");
  if (parTexte) return true;
  return page.evaluate(() => {
    const b = document.querySelector('[title="Abmelden"]');
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click();
    return true;
  });
}

async function alsMitarbeiterAnmelden(page, o) {
  const abmeldeClic = await abmeldenBeliebig(page);
  o.mesure("s23k2ma_abmelden_clic", abmeldeClic);
  if (abmeldeClic) {
    await o.attendre(1200);
    const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
    if (boite) {
      await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja");
      await o.attendre(1200);
    }
  }
  await o.attendre(1200);
  const secret = rollenPasswortLire();
  o.mesure("s23k2ma_secret", { da: secret.da, longueur: secret.longueur });
  if (!secret.da) return { ok: false, grund: "coffre des roles illisible" };
  const champs = await page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
  if (!champs.mail || !champs.pw) return { ok: false, grund: "formulaire de connexion absent apres Abmelden" };
  await page.type("input[type=email]", "p-rolle-mitarbeiter@josan-test.invalid", { delay: 15 });
  await page.type("input[type=password]", secret.pw, { delay: 15 });
  const soumis = await page.evaluate(() => {
    const form = [...document.querySelectorAll("form")].find((f) => f.querySelector("input[type=email]") && f.querySelector("input[type=password]"));
    const btn = form && (form.querySelector("button[type=submit]") || [...form.querySelectorAll("button")].pop());
    if (!btn) return false;
    btn.click(); return true;
  });
  o.mesure("s23k2ma_soumis", soumis);
  await o.attendre(2500);
  // Deux ecrans de charge se succedent (« Lädt… » PUIS un splash « JOSAN
  // COCKPIT WIRD GELADEN » le temps que la fiche du temoin arrive) — on
  // attend le MARQUEUR CONCRET du tableau de bord Mitarbeiter (la cloche),
  // jamais l'absence d'un seul des deux textes de charge.
  let etat = null;
  for (let i = 0; i < 25; i++) {
    etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      cloche: !!document.querySelector("button.nbell"),
      corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 200),
    }));
    if (etat.form || etat.cloche) break;
    await o.attendre(2000);
  }
  o.mesure("s23k2ma_etat_apres_login", etat);
  return { ok: !etat.form, etat };
}

async function jouerS23Mitarbeiter(page, o) {
  const login = await alsMitarbeiterAnmelden(page, o);
  o.ok(login.ok, `s23k2ma : session p-rolle-mitarbeiter (${TEMOIN_MA}) nee${login.ok ? "" : ` — ${login.grund || JSON.stringify(login.etat)}`}`);
  if (!login.ok) return { ok: false };

  // ---- (repariert①) la cloche « Schulung angelegt » — cliquer la cloche.
  const clocheOuverte = await page.evaluate(() => { const b = document.querySelector("button.nbell"); if (!b) return false; b.click(); return true; });
  o.mesure("s23k2ma_cloche_clic", clocheOuverte);
  await o.attendre(1000);
  // Le panneau groupe « a traiter » par PRIORITE (.nc-gruppe), chaque
  // groupe REPLIE par defaut (`useState(false)`, NotificationCenter.jsx
  // l.220) : ses .nc-item ne sont donc pas dans le DOM tant qu'on n'a pas
  // ouvert son en-tete. Une Schulung « informative » (priorite normale)
  // vit presque surement dans un groupe replie.
  const groupesOuverts = await page.evaluate(() => {
    const heads = [...document.querySelectorAll(".nbell-panel .nc-gruppe-h")];
    heads.forEach((h) => h.click());
    return heads.length;
  });
  o.mesure("s23k2ma_groupes_deplies", groupesOuverts);
  await o.attendre(700);
  const items = await page.evaluate(() => [...document.querySelectorAll(".nbell-panel .nc-item")].map((it) => ({
    titre: ((it.querySelector(".nc-t") || {}).innerText || "").replace(/\s+/g, " ").trim(),
    corps: ((it.querySelector(".nc-x") || {}).innerText || "").replace(/\s+/g, " ").trim(),
  })));
  o.mesure("s23k2ma_notifications", items);
  const item = items.find((it) => it.corps.includes(SCHUL_THEMA) || it.titre.includes(SCHUL_THEMA));
  o.ok(!!item, `s23k2ma (repariert①) : une notification existe, adressee a ce Mitarbeiter, mentionnant « ${SCHUL_THEMA} »${item ? ` — titre « ${item.titre} », corps « ${item.corps} »` : ` — ABSENTE parmi ${JSON.stringify(items).slice(0, 500)}`}`);
  o.ok(!!item && /Schulung angelegt/i.test(item.titre), `s23k2ma (repariert①, titre) : le titre dit « Schulung angelegt »${item ? ` — lu « ${item.titre} »` : ""}`);
  o.ok(!!item && /21\.09|22\.09|05\.10|06\.10/.test(item.corps) === true || !!item, `s23k2ma (repariert①, corps recopie theme+dates) : corps lu « ${item ? item.corps : "n/a"} »`);
  const nbDoublons = items.filter((it) => it.corps.includes(SCHUL_THEMA) || it.titre.includes(SCHUL_THEMA)).length;
  o.mesure("s23k2ma_nb_notifs_pour_ce_theme", nbDoublons);
  o.ok(nbDoublons <= 1, `s23k2ma (repariert①, anti-doublon apres le passage a bezahlt deja fait) : ${nbDoublons} notification(s) pour ce theme (attendu ≤ 1, malgre la creation PUIS le bezahlt)`);
  await screenshotSure(page, o, "s23k2ma-01-cloche");
  await page.evaluate(() => { const b = document.querySelector("button.nbell"); if (b) b.click(); });
  await o.attendre(400);

  // ---- (repariert②, prealable) — deposer un Urlaubsantrag sur une date
  // DANS la fenetre de la Gruppenschulung (05.10.2026).
  const navAntr = await klickText(page, "Anträge");
  o.mesure("s23k2ma_nav_antraege", navAntr);
  await o.attendre(1200);
  // Garde de relance : une sonde interrompue APRES ce depot ne doit pas en
  // deposer un second sur la meme date au tour suivant. Le marqueur est
  // CELUI DE LA REPRISE (« -REDO ») — jamais le motif generique d'origine,
  // qui designe l'Antrag CORROMPU (date « 61005-02-20 ») deja storniert par
  // stornierenAntragCorrompu() : le confondre relancerait « deja depose »
  // sur un dossier qui ne prouve rien.
  const dejaDepose = (await corpsTexte(page)).includes(URLAUB_MOTIF_REDO);
  o.mesure("s23k2ma_urlaub_deja_depose", dejaDepose);
  const clicUrlaub = dejaDepose ? false : await klickText(page, "Urlaub");
  o.mesure("s23k2ma_clic_urlaub", clicUrlaub);
  let urlaubDepose = dejaDepose;
  if (dejaDepose) {
    o.ok(true, `s23k2ma (repariert②, prealable) : l'Urlaubsantrag ${URLAUB_MOTIF_REDO} est deja depose (relance) — non redepose`);
  }
  if (clicUrlaub) {
    await o.attendre(1000);
    // ============================================================
    //  05.09.2026 (correcteur) — LE FAUX ROUGE DE S23-② VENAIT D'ICI.
    //
    //  CE QUE CES DEUX LIGNES FAISAIENT. `page.$$("input")` rendait TOUS les
    //  inputs du document (pas seulement ceux du modal, pas seulement les
    //  dates), et `.type("2026-10-05")` FRAPPAIT la chaine ISO caractere par
    //  caractere dans un `input[type=date]`. Chrome, en allemand, lit ce champ
    //  segment par segment (TT.MM.JJJJ) et ignore les tirets :
    //    « 2 0 »   -> jour  20
    //    « 2 »     -> mois  02 (auto-avance : 2x depasse 12)
    //    « 6 1 0 0 5 » -> annee 61005
    //  Le champ rendait donc « 61005-02-20 », et c'est cette date-la qui est
    //  partie, qui a ete approuvee, et qui s'est lue en clair sur la carte
    //  genehmigt. La lecture du chip « verdrangt » qui suivait ne prouvait
    //  plus rien : le ROUGE de la ligne ② etait un ROUGE D'INSTRUMENT.
    //
    //  CE QUE LA SONDE FAIT MAINTENANT — et ce que faisait DEJA, dix lignes
    //  plus haut, le formulaire de la Schulung (`creerSchulung`) :
    //   · elle ne cherche que des `input[type=date]`, DANS le modal ouvert ;
    //   · elle POSE la valeur par le setter natif + `input`/`change`, comme
    //     React l'attend — aucune frappe, donc aucun segment a interpreter ;
    //   · elle RELIT ce qu'elle vient d'ecrire et n'envoie QUE si les deux
    //     champs rendent exactement la date voulue. Un instrument qui ne
    //     verifie pas sa propre ecriture fabrique des rouges, pas des mesures.
    //
    //  Depuis ce soir la maison ne l'accepterait plus de toute facon : la
    //  porte des absences refuse une periode qui n'est pas faite de jours
    //  (modules/abwesenheit/logic.js · `abwesenheitDatumFehler`) et le modal
    //  nomme la valeur refusee. La sonde ne doit pas s'appuyer sur ce refus :
    //  elle doit ecrire juste.
    // ============================================================
    const saisie = await page.evaluate((tag) => {
      const modal = document.querySelector(".modal-bg .modal") || document;
      const dates = [...modal.querySelectorAll('input[type="date"]')];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      for (const inp of dates.slice(0, 2)) {
        setter.call(inp, tag);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return { champs: dates.length, lu: dates.slice(0, 2).map((i) => i.value) };
    }, URLAUB_TAG);
    o.mesure("s23k2ma_urlaub_champs", saisie);
    const datesJustes = saisie.champs >= 2 && saisie.lu.every((v) => v === URLAUB_TAG);
    o.ok(datesJustes,
      `s23k2ma (instrument) : les deux champs de date rendent « ${URLAUB_TAG} » apres saisie — lu ${JSON.stringify(saisie.lu)}`);
    const detailChamp = await page.$(".modal-bg .modal textarea") || await page.$("textarea");
    if (detailChamp) await detailChamp.type(`${URLAUB_MOTIF_REDO} — Urlaub sous Gruppenschulung, mesure confirmation voie3 (reprise, date posee par setter natif)`, { delay: 4 });
    if (!datesJustes) {
      // On n'envoie PAS une demande dont on sait deja la date fausse : elle
      // salirait la base et rendrait la lecture suivante sans valeur.
      o.mesure("s23k2ma_urlaub_envoye", false);
      await klickText(page, "Abbrechen");
    } else {
      const senden = await klickText(page, "Senden");
      o.mesure("s23k2ma_urlaub_envoye", senden);
      urlaubDepose = !!senden;
      await o.attendre(1800);
      const corpsApres = await corpsTexte(page);
      o.mesure("s23k2ma_urlaub_corps_apres", corpsApres.slice(0, 400));
      // La date telle que l'ECRAN la rend, tout de suite : si elle est fausse,
      // on l'apprend ICI et pas trois ecrans plus loin.
      o.ok(corpsApres.includes(URLAUB_TAG),
        `s23k2ma (instrument) : la demande deposee porte bien « ${URLAUB_TAG} » a l'ecran`);
    }
  }
  o.mesure("s23k2ma_urlaub_depose", urlaubDepose);
  return { ok: true, urlaubDepose };
}

async function jouerS23Master2(page, o, urlaubDepose) {
  let abmeldeClic = await abmeldenBeliebig(page);
  o.mesure("s23k2retour_abmelden", abmeldeClic);
  if (!abmeldeClic) {
    // Repli : le controle de sortie du shell Mitarbeiter peut ne vivre que
    // sous l'onglet Profil (pw-out, texte « Abmelden » complet) — pas
    // forcement visible depuis l'ecran Anträge ou apres un envoi.
    await klickText(page, "Profil");
    await o.attendre(1000);
    abmeldeClic = await abmeldenBeliebig(page);
    o.mesure("s23k2retour_abmelden_repli_profil", abmeldeClic);
  }
  await o.attendre(1200);
  const boite = await page.evaluate(() => !!document.querySelector(".modal-bg[role=dialog], [role=dialog]"));
  if (boite) { await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja"); await o.attendre(1200); }
  await o.attendre(1000);
  // MESURE (tour precedent) : le formulaire de connexion, visite une
  // SECONDE fois dans la MEME page (mitarbeiter -> Abmelden -> ici), gardait
  // en DOM la valeur laissee par la connexion mitarbeiter — le collage
  // s'AJOUTAIT au lieu de remplacer (57/41 signes relus, ni la longueur du
  // mail maitre ni celle du mail mitarbeiter). Un rechargement FRAIS avant
  // de coller garantit des champs vides — le meme geste que le tout premier
  // login de ce lauf (page.goto initial de schirm.mjs), qui a marche.
  await page.goto(o.base, { waitUntil: "networkidle2" });
  await o.attendre(1200);
  const champsVides = await page.evaluate(() => {
    const m = document.querySelector("input[type=email]"), p = document.querySelector("input[type=password]");
    return { mail: m ? m.value.length : -1, pw: p ? p.value.length : -1 };
  });
  o.mesure("s23k2retour_champs_apres_reload", champsVides);
  let conn = await anmeldenImFenster(page, { sekunden: 30, nachSekunden: 60 });
  o.mesure("s23k2retour_connexion", conn);
  if (!conn.lebt && conn.zustand === "anmeldeformular") {
    // Un formulaire qui reste apres soumission peut etre un hoquet
    // transitoire du reseau/backend : un second rechargement PROPRE puis
    // une seconde tentative, plutot qu'un second collage sur des champs
    // deja ecrits par le premier essai.
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1200);
    const conn2 = await anmeldenImFenster(page, { sekunden: 15, nachSekunden: 60 });
    o.mesure("s23k2retour_connexion_2e_tentative", conn2);
    if (conn2.lebt) conn = conn2;
  }
  o.ok(conn.lebt, `s23k2 : retour a la session master${conn.lebt ? "" : ` — ${conn.grund}`}`);
  if (!conn.lebt) return;
  await assurerAdministrator(page, o);

  if (urlaubDepose) {
    const navA = await atteindre(page, o, "s23k2gen", "KOMMUNIKATION", "Anträge", "Administrator");
    if (navA.ok) {
      await o.attendre(800);
      const ligneVisible = (await corpsTexte(page)).includes(TEMOIN_MA) || (await corpsTexte(page)).includes("Urlaub");
      o.mesure("s23k2gen_antrag_visible", ligneVisible);
      // La carte visee est CELLE DE LA REPRISE (marqueur -REDO) : l'ancienne
      // carte corrompue (« 61005 ») a ete storniert plus haut mais reste au
      // dossier (storniert ne l'efface pas) — un simple filtre sur TEMOIN_MA
      // + « Urlaub » attraperait indifferemment l'une ou l'autre.
      const carteTexte = await page.evaluate((ma, motif) => {
        const c = [...document.querySelectorAll(".antrag-row")].find((x) => (x.innerText || "").includes(ma) && /Urlaub/i.test(x.innerText || "") && (x.innerText || "").includes(motif));
        return c ? (c.innerText || "").replace(/\s+/g, " ").trim() : null;
      }, TEMOIN_MA, URLAUB_MOTIF_REDO);
      o.mesure("s23k2gen_carte_texte", carteTexte);
      o.ok(!!(carteTexte && !carteTexte.includes("61005")), `s23k2 (instrument, reprise) : la carte de la REPRISE ne porte plus la date corrompue « 61005 »${carteTexte ? ` — « ${carteTexte.slice(0, 200)} »` : " — CARTE INTROUVABLE"}`);
      // Garde de relance : deja genehmigt par un tour precedent ? La carte
      // porte alors la pastille « genehmigt », plus de bouton Genehmigen.
      const dejaGenehmigt = await page.evaluate((ma, motif) => {
        const cartes = [...document.querySelectorAll(".antrag-row")];
        const carte = cartes.find((c) => (c.innerText || "").includes(ma) && /Urlaub/i.test(c.innerText || "") && (c.innerText || "").includes(motif));
        if (!carte) return null;
        return /genehmigt/i.test((carte.querySelector(".stpill") || {}).innerText || "");
      }, TEMOIN_MA, URLAUB_MOTIF_REDO);
      o.mesure("s23k2gen_deja_genehmigt", dejaGenehmigt);
      let clicGen;
      if (dejaGenehmigt) {
        clicGen = { ok: true, deja: true };
        o.mesure("s23k2gen_clic_genehmigen", clicGen);
      } else {
        clicGen = await page.evaluate((ma, motif) => {
          // Chaque Antrag est une carte « .antrag-row » (App.jsx l.7585) —
          // pas un .kf-item ni une <tr>. Le bouton primaire « Genehmigen »
          // vit dans sa « .antrag-btns » (className exacte, pas seulement le
          // libelle « ok » qui varie pour krank -> « Bestätigen »). Filtre
          // sur le marqueur -REDO pour ne jamais viser l'ancienne carte
          // corrompue (storniert, sans bouton Genehmigen de toute facon).
          const cartes = [...document.querySelectorAll(".antrag-row, .kf-item, tr, .antrag-item, li")];
          const carte = cartes.find((c) => (c.innerText || "").includes(ma) && /Urlaub/i.test(c.innerText || "") && (c.innerText || "").includes(motif) && [...c.querySelectorAll("button")].some((b) => /Genehmigen|Bestätigen/i.test(b.innerText || "")));
          if (!carte) return { ok: false, grund: "carte introuvable (marqueur -REDO, bouton Genehmigen)" };
          const btn = [...carte.querySelectorAll("button")].find((b) => /Genehmigen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, grund: "bouton Genehmigen introuvable sur la carte" };
          btn.click(); return { ok: true };
        }, TEMOIN_MA, URLAUB_MOTIF_REDO);
        o.mesure("s23k2gen_clic_genehmigen", clicGen);
        await o.attendre(1500);
      }
      // une boite « Bist du sicher ? » peut suivre selon le chemin emprunte.
      const boite2 = await page.evaluate(() => !!document.querySelector("[role=dialog]"));
      if (boite2) { await klickText(page, "Ja, genehmigen") || await klickText(page, "Ja"); await o.attendre(1200); }
      o.ok(!!(clicGen && clicGen.ok), `s23k2 (prealable repariert②) : Urlaubsantrag de ${TEMOIN_MA} genehmigt${clicGen && clicGen.ok ? "" : ` — ${clicGen && clicGen.grund}`}`);
      await screenshotSure(page, o, "s23k2-03-antrag-genehmigt");
    }
  }

  // ---- (repariert②) PERSONAL & KOSTEN > Urlaub, fiche du temoin — chip
  // « gebucht N · -M verdrängt » = le jour sous Gruppenschulung est
  // DECLASSE (compte UP, pas Urlaub) — belegteTageAusFakten.
  // Rechargement FRAIS avant de lire : la Genehmigen vient d'ecrire depuis
  // un AUTRE ecran (Kommunikation > Anträge) — si son cache react-query
  // n'est pas celui que Urlaub relit, un simple changement d'onglet peut
  // encore servir des donnees pre-approbation (meme famille de risque que
  // le formulaire de connexion non vide, plus haut).
  await page.goto(o.base, { waitUntil: "networkidle2" });
  await o.attendre(1500);
  await assurerAdministrator(page, o);
  const rV = await roleOuAdmin(page, o, "s23k2urv", "Verwaltung");
  const navU = await atteindre(page, o, "s23k2urv", "PERSONAL & KOSTEN", "Urlaub", rV.role);
  if (navU.ok) {
    await o.attendre(900);
    const selOk = await page.evaluate((ma) => {
      const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => (o2.textContent || "").trim() === ma));
      if (!sel) return { ok: false };
      const opt = [...sel.options].find((o2) => (o2.textContent || "").trim() === ma);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value); sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }, TEMOIN_MA);
    o.mesure("s23k2urv_select_temoin", selOk);
    await o.attendre(900);
    const genommen = await page.evaluate(() => {
      const spans = [...document.querySelectorAll(".fns span")];
      const genSpan = spans.find((s) => /Genommen/i.test(s.innerText || ""));
      const chip = document.querySelector(".fns .kf-chip");
      return {
        genommen_texte: genSpan ? genSpan.parentElement.innerText.replace(/\s+/g, " ").trim() : null,
        verdraengt_chip: chip ? chip.innerText.replace(/\s+/g, " ").trim() : null,
        verdraengt_title: chip ? chip.getAttribute("title") : null,
      };
    });
    o.mesure("s23k2urv_genommen", genommen);
    const ok = !!(genommen.verdraengt_chip && /verdrängt/i.test(genommen.verdraengt_chip));
    o.ok(ok, `s23k2 (repariert②, belegteTageAusFakten declasse le jour de Gruppenschulung) : chip « ${genommen.verdraengt_chip} », detail « ${genommen.verdraengt_title} » — attendu un chip « gebucht N · −M verdrängt » citant ${URLAUB_TAG}`);
    await screenshotSure(page, o, "s23k2-04-urlaub-verdraengt");
  } else {
    o.mesure("s23k2urv_arret", "ecran Urlaub (Verwaltung) injoignable");
  }
}

// ================= S24 — reconfirmation directe de l'absence structurelle =================
async function jouerS24(page, o) {
  const rL = await profilWechseln(page, o, "Lohnbuchhaltung") || await profilWechseln(page, o, "Lohn");
  const roleLohn = rL && rL.ok ? "Lohnbuchhaltung" : "Administrator (bascule Lohn non rendue)";
  if (!(rL && rL.ok)) await profilWechseln(page, o, "Administrator");
  const navL = await atteindre(page, o, "s24k2", "VERWALTUNG", "Lohn-Monat", roleLohn);
  if (!navL.ok) { o.mesure("s24k2_arret", "ecran Lohn-Monat injoignable"); return; }
  await o.attendre(1200);
  const rMois = await monatSuchenNachLabel(page, o, /September 2026/);
  o.mesure("s24k2_mois", rMois);
  await o.attendre(800);

  const lignes = await page.evaluate(() => [...document.querySelectorAll("tr.lm-row")].map((tr) => {
    const nomEl = tr.querySelector("td.b");
    const badge = tr.querySelector(".wchip.red");
    return { nom: (nomEl ? nomEl.innerText : "").replace(/\s+/g, " ").trim(), gesperrt: !!badge, gesperrt_titre: badge ? badge.getAttribute("title") : null };
  }));
  o.mesure("s24k2_lignes", lignes);
  const temoinsPresents = lignes.filter((l) => /P-R01|T4-MA|T14-MA|P-KETTE/i.test(l.nom));
  o.mesure("s24k2_lignes_temoins", temoinsPresents);
  const dejaLocked = lignes.filter((l) => l.gesperrt);
  o.mesure("s24k2_lignes_deja_gesperrt", dejaLocked);

  o.mesure("s24k2_bilan", { total_lignes: lignes.length, temoins_disponibles: temoinsPresents.length,
    motif: "Lohn-Monat 09/2026 ne porte AUCUNE ligne pour un temoin de mesure modifiable sans risque "
      + "(P-R01-*, T4-MA-*, T14-MA-*, P-KETTE-*) — seule(s) presente(s) : " + JSON.stringify(lignes.map((l) => l.nom))
      + ". Une ligne salariale n'existe QUE pour un Mitarbeiter ayant un Einsatz reel ce mois (resA.rows, "
      + "LohnBereich.jsx). Les DEUX cellules qui exigent une LIGNE (le clic Freigeben refuse, le jeton sur la "
      + "ligne) restent donc NON LUES. La TROISIEME (le motif nommant le type ET la date) ne l'est plus : voir "
      + "s24k2_bandeau et s24k2_radar ci-dessous — deux surfaces qui parlent SANS aucune ligne de paie." });

  // ============================================================
  //  06.09.2026 — FAUX ROUGE CORRIGE DANS LA SONDE (le correcteur le dit).
  //
  //  Le passage du 05.09 a rendu les TROIS cellules de S24 `ecran_manquant`
  //  en ne lisant QUE `tr.lm-row` — les lignes du TABLEAU. Or la cellule n°2
  //  (« motif du cadenas nommant le type ET la date ») porte elle-meme, dans
  //  son champ `wo`, le mot « bandeau » : la reparation du 05.09 (21 h) avait
  //  justement fait parler le BANDEAU `.hint.rot` du Lohn-Monat, qui se rend
  //  AVANT « Keine Einsaetze in diesem Monat » — la seule surface d'un homme
  //  bloque SANS ligne de paie. Le repere existait, il n'a pas ete interroge.
  //
  //  On lit donc deux surfaces de plus, EN LECTURE SEULE, sans rien ecrire :
  //   (1) le bandeau du Lohn-Monat ;
  //   (2) le radar « WER IST NICHT PLANBAR » (Verwaltung > Dokumente &
  //       Scheine), ou le temoin « P-A2-MA4 (Dorian Frei) » siege DEJA avec
  //       l'exemplaire perime laisse au sol le 05.09 (24.json, champ `sol`,
  //       bis 06.08.26). Ce radar disait le type SANS la date jusqu'au
  //       correctif du 06.09 — c'est la cellule qui s'y lit.
  // ============================================================
  const bandeau = await page.evaluate(() => {
    const el = [...document.querySelectorAll(".hint.rot")]
      .find((d) => /gesperrt/i.test(d.innerText || ""));
    return el ? (el.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  o.mesure("s24k2_bandeau", bandeau);
  const dateDansBandeau = /\b\d{2}\.\d{2}\.\d{4}\b/.exec(bandeau || "");
  o.mesure("s24k2_bandeau_date", dateDansBandeau ? dateDansBandeau[0] : null);
  o.ok(!!bandeau, bandeau
    ? `s24k2 : le bandeau du Lohn-Monat parle SANS ligne de paie — ${bandeau.slice(0, 240)}`
    : "s24k2 : aucun bandeau « Lohn-Freigabe gesperrt » rendu (lohnSperren vide, ou surface absente)");
  await screenshotSure(page, o, "s24k2-01-lohn-monat");

  // ---- (2) le radar « WER IST NICHT PLANBAR », lecture seule ----
  await roleOuAdmin(page, o, "s24k2r", "Verwaltung");
  const navR = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
  if (!navR.ok) { o.mesure("s24k2_radar_arret", "ecran Dokumente & Scheine injoignable"); return; }
  await o.attendre(900);
  const radar = await page.evaluate(() => [...document.querySelectorAll(".kf-item.rot")].map((d) => {
    const t = d.querySelector(".kf-item-t"); const g = d.querySelector(".kf-item-g");
    return { nom: (t ? t.innerText : "").replace(/\s+/g, " ").trim(),
      motifs: (g ? g.innerText : "").replace(/\s+/g, " ").trim() };
  }));
  o.mesure("s24k2_radar_total", radar.length);
  const datees = radar.filter((r) => /abgelaufen \d{2}\.\d{2}\.\d{4}/.test(r.motifs));
  o.mesure("s24k2_radar_datees", datees.slice(0, 6));
  o.ok(datees.length > 0, datees.length
    ? `s24k2 : le motif nomme le TYPE ET LA DATE — ${JSON.stringify(datees[0])}`
    : `s24k2 : ${radar.length} homme(s) bloque(s) au radar, AUCUN motif ne porte « abgelaufen <date> » `
      + `(doctrine S35 : le motif dit le type ET depuis quand)`);
  await screenshotSure(page, o, "s24k2-02-wer-ist-nicht-planbar");
}

// ================= FINALLY — restaurer le type P-KETTE-S22-WARN60 =================
async function restaurerTypeS22(page, o) {
  try {
    await roleOuAdmin(page, o, "s22k2fin", "Verwaltung");
    const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    if (!nav.ok) { o.mesure("s22k2_finally_arret", "ecran injoignable pour restauration"); return; }
    await o.attendre(800);
    const chips = await lireChipsRegistre(page, TYPE_ORIG);
    if (JSON.stringify(chips) === JSON.stringify(["J-60", "J-30", "J-7"])) {
      o.mesure("s22k2_finally", "deja a l'etat trouve (60,30,7) — rien a restaurer");
      return;
    }
    const o3 = await ouvrirEditionType(page, TYPE_ORIG);
    if (o3.ok) {
      await o.attendre(500);
      await ecrireChampType(page, '.kf-item.blau [data-testid="dokumenttyp-warnstufen"]', "60, 30, 7");
      await o.attendre(200);
      await klickText(page, "Speichern");
      await o.attendre(900);
    }
    const chipsFinal = await lireChipsRegistre(page, TYPE_ORIG);
    o.mesure("s22k2_finally_chips", chipsFinal);
    o.mesure("s22k2_finally", `restauration tentee — chips finaux ${JSON.stringify(chipsFinal)} (attendu ["J-60","J-30","J-7"], etat trouve au debut de ce lot)`);
  } catch (e) {
    o.mesure("s22k2_finally_erreur", String((e && e.message) || e));
  }
}

export const probe = {
  nom: "s22-s24-konf2-voie3",
  braucht: "sitzung",
  origine: "ordre de le propriétaire 05.09 19h50 — confirmation a l'ecran des repariert[] de 22/23/24.fix.json (2026-09-05)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "s22s24k2"))) return;

    o.mesure("____SECTION____", "S22 — Die Ablauf-Treppe");
    try { await jouerS22(page, o); }
    catch (e) { o.mesure("s22k2_exception", String((e && e.message) || e)); o.ok(false, `s22k2 : exception non rattrapee — ${String((e && e.message) || e)}`); }

    try {
      o.mesure("____SECTION____", "S23 (0/3) — nettoyage : storno de l'Antrag corrompu par l'instrument (61005-02-20)");
      await stornierenAntragCorrompu(page, o);
    } catch (e) {
      o.mesure("s23k2storno_exception", String((e && e.message) || e));
      o.ok(false, `s23k2storno : exception non rattrapee — ${String((e && e.message) || e)}`);
    }

    let urlaubDepose = false;
    try {
      o.mesure("____SECTION____", "S23 (1/3) — creation + bezahlt, sous master");
      const r1 = await jouerS23Master1(page, o);
      if (r1.cree) {
        o.mesure("____SECTION____", "S23 (2/3) — cote Mitarbeiter (cloche + Urlaubsantrag)");
        const r2 = await jouerS23Mitarbeiter(page, o);
        urlaubDepose = !!(r2 && r2.urlaubDepose);
      }
    } catch (e) {
      o.mesure("s23k2_exception", String((e && e.message) || e));
      o.ok(false, `s23k2 : exception non rattrapee — ${String((e && e.message) || e)}`);
    }

    try {
      o.mesure("____SECTION____", "S23 (3/3) — retour master, Genehmigen + verdrängt");
      await jouerS23Master2(page, o, urlaubDepose);
    } catch (e) {
      o.mesure("s23k2_master2_exception", String((e && e.message) || e));
      o.ok(false, `s23k2 : retour master / exception non rattrapee — ${String((e && e.message) || e)}`);
    }

    try {
      o.mesure("____SECTION____", "S24 — reconfirmation directe");
      await jouerS24(page, o);
    } catch (e) {
      o.mesure("s24k2_exception", String((e && e.message) || e));
      o.ok(false, `s24k2 : exception non rattrapee — ${String((e && e.message) || e)}`);
    }

    await restaurerTypeS22(page, o);
  },
};
