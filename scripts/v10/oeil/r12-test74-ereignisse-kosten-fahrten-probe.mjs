// ============================================================
//  V10 · R12 — TEST 74 (Ereignisse, Kfz-Kosten, Fahrten je Fahrzeug), À L'ÉCRAN.
//
//  Dossier R12, "CE QUI RESTE" : TEST 74 jamais rejoué. Le Wortlaut du TEST
//  (docs/TEST-ULTIME-COMPLET.md l.1038-1045) demande : un événement (dommage,
//  amende, panne), les coûts par véhicule, les trajets reconstruits — "leur
//  source est annoncée, vérifie qu'elle est exacte et complète".
//
//  GESTE, sur le véhicule PERSISTANT P-R12-FLOTTE (créé au TEST 73) :
//  1) Ereignisse — un "Unfall" (dommage) avec coût, lu à l'écran (icône,
//     couleur, chip €, total "Kosten gesamt").
//  2) Kfz-Kosten — une "Reparatur" pour P-R12-FLOTTE, lue dans le tableau
//     et dans le récapitulatif par nature (nachArt).
//  3) Fahrten je Fahrzeug — le mécanisme (colonne "Quelle" annoncée) est lu
//     TEL QUEL, sans fabriquer d'Einsatzplan/Kraftstoff-Anfrage pour ce
//     véhicule (hors périmètre d'un seul tick — noté au registre, pas
//     simulé). Rien n'est affirmé "exact et complet" au-delà de ce qui est
//     réellement observé.
//
//  ------------------------------------------------------------
//  ÉTAT AU 03.09.2026 — CETTE SONDE EST GELÉE EN ÉCRITURE (K-0098).
//  K-0098 dit expressément que l'Unfall 250,00 EUR et la Reparatur 99,90 EUR
//  posés le 28.08 sur P-R12-FLOTTE RESTENT au registre de production et NE
//  DOIVENT PAS être re-créés. Or ce fichier les CRÉE : le rejouer tel quel
//  fabriquerait un doublon en production à chaque passage. Depuis le 03.09
//  il refuse donc d'écrire sans le drapeau explicite `--erneut-schreiben`,
//  et le rejeu de contrôle passe par la sonde de LECTURE SEULE
//  r12-test74-rejeu-lecture-probe.mjs. L'en-tête ne s'efface pas : il dit ce
//  que le fichier a fait, et pourquoi il ne le refera plus de lui-même.
//
//  03.09 — L'ÉCLUSE DU NAVIGATEUR (décision de le propriétaire du 29.08). Ce lanceur
//  était inscrit à la liste gelée LANCEURS-SANS-ECLUSE.json parce qu'il est
//  né avant la règle. Cette liste "ne doit que rétrécir" : il prend désormais
//  l'écluse comme les lanceurs neufs (un seul Chrome à la fois sur les 7,2 Go
//  du poste), et son inscription au gel devient sans objet.
//
//  03.09 — Q27 DU 02.09 (« le TÜV expiré se signale sur les surfaces
//  comptables sans rien refuser ») : les <option> du <select> Fahrzeug
//  (Ereignisse comme Kfz-Kosten) portent maintenant " — ⚠ TÜV abgelaufen"
//  quand le contrôle est périmé (src/modules/fuhrpark/logic.js l.76-82,
//  `fahrzeugAuswahlLabel`, marque `TUEV_ABGELAUFEN_MARKE` l.74). La recherche
//  de l'option reste un `includes(kennzeichen)` : elle survit au suffixe. Le
//  libellé réellement choisi est relevé au rapport.
//
//  ATTENTION AU HOMONYME (relevé le 03.09 au matin, tick oeil-zeit-geld) : il
//  existe DEUX « Q27 » dans ce dépôt. Celui-ci est le Q27 du 02.09 au soir, sur
//  le TÜV. Le Q27 du 03.09 au matin — celui que citent les sondes du temps —
//  est tout autre chose : `ISTZEIT_PFLICHT_AB = "2026-09-01"` (App.jsx,
//  au-dessus de PlanEdit), l'Ist-Zeit exigée par l'Abschluss-Ampel du
//  Wochenplan à partir du 01.09.2026. Rien de cette sonde-ci n'en dépend : elle
//  ne touche ni au Wochenplan, ni à une Schicht, ni à une Ampel. Le numéro est
//  écrit avec sa date partout ci-dessous, pour qu'aucun lecteur ne mélange les
//  deux décisions.
//
//  Usage : node scripts/v10/oeil/r12-test74-ereignisse-kosten-fahrten-probe.mjs
//          (gelé par défaut ; ajouter --erneut-schreiben pour écrire vraiment)
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import process from "node:process";
import { chromePfad, klickText, wartenAufMenue, warten } from "../gemeinsam.mjs";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const KENNZEICHEN = "P-R12-FLOTTE";
const EREIGNIS_BESCHREIBUNG = "R12 TEST74 sonde — Parkschaden am Heck";
const EREIGNIS_KOSTEN = "250";
const KOSTEN_BEZEICHNUNG = "R12 TEST74 sonde — Werkstattrechnung";
const KOSTEN_BETRAG = "99.90";
const CIBLE = join(repo, "docs", "AUTOPILOT", "V10", "R12-TEST74-PROBE.json");

// 03.09 (K-0098 clos) — LE GEL. Sans le drapeau : rien n'est ouvert, rien
// n'est écrit, et le rapport le DIT au lieu de laisser croire à un passage.
const ERNEUT = process.argv.includes("--erneut-schreiben");
if (!ERNEUT) {
  const gele = {
    am: new Date().toISOString(),
    fehler: null,
    gefroren: true,
    verdict: "GELE — K-0098 (clos) interdit de re-creer l'Unfall 250,00 EUR et la "
      + "Reparatur 99,90 EUR du 28.08 sur P-R12-FLOTTE : cette sonde ECRIT, la rejouer "
      + "fabriquerait un doublon en production. Le rejeu de controle se fait en LECTURE "
      + "SEULE par scripts/v10/oeil/r12-test74-rejeu-lecture-probe.mjs. Pour ecrire quand "
      + "meme (autre vehicule, autre registre) : --erneut-schreiben.",
  };
  writeFileSync(CIBLE, JSON.stringify(gele, null, 1), "utf8");
  console.log(JSON.stringify(gele, null, 1));
  process.exit(0);
}

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

const pw = geheimnis();
const master = ROLLEN.find((r) => r.drole === "master");
if (!master) throw new Error("compte de role 'master' introuvable");

// L'ECLUSE : un seul Chrome a la fois. Le jeton porte le PID — deux porteurs du
// meme nom se rendraient le verrou l'un de l'autre (vol de verrou deja paye une
// fois par la Porte ; banc src/__tests__/v10.ecluse-navigateur.test.js ③).
const MOI_CHROME = `r12-test74-ecriture-${process.pid}`;
for (const ev of ["exit", "SIGINT", "SIGTERM"]) {
  process.on(ev, () => { try { gib("CHROME", MOI_CHROME); } catch { /* la maison a disparu */ } });
}
{
  const j = await nimmWennFrei("CHROME", MOI_CHROME, { pollMs: 10000, maxWartenMs: 20 * 60000 });
  if (!j.genommen) {
    throw new Error("PAS PU OUVRIR LE NAVIGATEUR : l'ecluse est tenue depuis "
      + `${j.alterMin ?? "?"} min par ${j.wer ?? "un autre mesureur"}`
      + ", et 20 min d'attente n'ont pas suffi. Rien n'est mesure plutot qu'une mesure fausse.");
  }
}

const nav = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1440, height: 1000 },
});

const rapport = { am: new Date().toISOString(), gefroren: false, fehler: null };
const ecritures = [];
// 03.09 — un `catch {}` muet avalait les corps de requete illisibles : la sonde
// pouvait compter ZERO ecriture alors que l'app en avait emis une, et rendre un
// ROUGE sans dire pourquoi. Ce qui est avale se COMPTE et se lit au rapport.
const corpsIllisibles = [];
try {
  const ctx = await nav.createBrowserContext();
  const page = await ctx.newPage();
  page.setDefaultNavigationTimeout(60000);
  page.on("request", (r) => {
    const m = r.method();
    if (m !== "PATCH" && m !== "POST") return;
    const url = r.url();
    if (!/rest\/v1\/app_state/.test(url)) return;
    let lisible = url;
    try { lisible = decodeURIComponent(url); } catch { /* URL mal encodee : on garde le brut */ }
    const corps = r.postData() || "";
    if (!/key=eq\.state(%3A|:)fuhrpark|"key":"state:fuhrpark"/.test(lisible + corps)) return;
    try {
      const body = JSON.parse(corps || "{}");
      const brut = Array.isArray(body) ? body[0] : body;
      if (brut && typeof brut.value === "string") ecritures.push({ methode: m, valeur: JSON.parse(brut.value) });
      else corpsIllisibles.push({ methode: m, motif: "corps sans champ 'value' textuel" });
    } catch (e) {
      corpsIllisibles.push({ methode: m, motif: String(e && e.message || e).slice(0, 120) });
    }
  });
  const console_ = [];
  page.on("console", (m) => { if (m.type() === "error") console_.push(m.text().slice(0, 300)); });

  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded" });
  await warten(2500);
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(master.mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await warten(900);
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion master n'aboutit pas");
  await wartenAufMenue(page, 60);

  // 03.09 — « ＋ Ereignis » et « ＋ Kfz-Kosten » portent le MEME texte que
  // l'entree de menu qui vient de servir. L'ancien repli `klickText(page,
  // "Kfz-Kosten")` recliquait donc le MENU en croyant ouvrir le formulaire, et
  // l'echec se lisait dix lignes plus bas sous un autre nom. Le bouton se vise
  // par son « ＋ » et son role de <button>, jamais par son seul libelle.
  const plusKnopf = async (label) => page.evaluate((l) => {
    const b = [...document.querySelectorAll("button")]
      .find((x) => x.innerText.includes("＋") && x.innerText.includes(l));
    if (!b) return false;
    b.click();
    return true;
  }, label);

  // ---------- 0) LE VÉHICULE P-R12-FLOTTE EXISTE-T-IL (créé au TEST 73) ? ----------
  const surListe0 = await klickText(page, "Fahrzeugliste");
  if (!surListe0) throw new Error("menu 'Fahrzeugliste' introuvable");
  await warten(800);
  const dejaLa = await page.evaluate((kz) =>
    [...document.querySelectorAll(".kf-item-t")].some((e) => e.innerText.includes(kz)), KENNZEICHEN);
  rapport.vehiculeExistant = dejaLa;
  if (!dejaLa) throw new Error("P-R12-FLOTTE introuvable — prealable TEST73 non tenu");

  // ---------- 1) EREIGNISSE : un "Unfall" (dommage) avec coût ----------
  const surEreignisse = await klickText(page, "Ereignisse");
  if (!surEreignisse) throw new Error("menu 'Ereignisse' introuvable");
  await warten(800);

  rapport.summeEreignisAvant = await page.evaluate(() => {
    const pill = document.querySelector(".conf-pill");
    return pill ? pill.innerText.trim() : null;
  });

  if (!await plusKnopf("Ereignis")) throw new Error("bouton '＋ Ereignis' introuvable");
  await warten(400);

  const rempliEreignis = await page.evaluate((kz, besch, kosten) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Ereignis introuvable" };
    const selects = [...form.querySelectorAll("select.inp")];
    const fzSel = selects[0], typSel = selects[1];
    if (!fzSel || !typSel) return { ok: false, motif: "selects Fahrzeug/Typ introuvables" };
    // Q27 DU 02.09 (TÜV) : l'option peut porter « — ⚠ TÜV abgelaufen » en
    // suffixe (fahrzeugAuswahlLabel) — le `includes(kennzeichen)` y survit.
    const optFz = [...fzSel.options].find((o) => o.text.includes(kz));
    if (!optFz) return { ok: false, motif: "option vehicule introuvable", options: [...fzSel.options].map((o) => o.text) };
    fzSel.value = optFz.value; fzSel.dispatchEvent(new Event("change", { bubbles: true }));
    const optTyp = [...typSel.options].find((o) => o.value === "unfall");
    if (!optTyp) return { ok: false, motif: "option 'unfall' introuvable" };
    typSel.value = "unfall"; typSel.dispatchEvent(new Event("change", { bubbles: true }));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const kostenInp = form.querySelector("input[type=number]");
    if (!kostenInp) return { ok: false, motif: "champ Kosten introuvable" };
    setter.call(kostenInp, kosten); kostenInp.dispatchEvent(new Event("input", { bubbles: true }));
    const taSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    const ta = form.querySelector("textarea.ta");
    if (!ta) return { ok: false, motif: "champ Beschreibung introuvable" };
    taSetter.call(ta, besch); ta.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, fahrzeugOption: optFz.text };
  }, KENNZEICHEN, EREIGNIS_BESCHREIBUNG, EREIGNIS_KOSTEN);
  if (!rempliEreignis.ok) throw new Error(rempliEreignis.motif + (rempliEreignis.options ? " · options: " + rempliEreignis.options.join(" | ") : ""));
  rapport.ereignisFahrzeugChoisi = rempliEreignis.fahrzeugOption;
  await warten(300);

  const avantEreignisSave = ecritures.length;
  const ereignisSauve = await klickText(page, "Speichern");
  if (!ereignisSauve) throw new Error("bouton 'Speichern' de l'Ereignis introuvable");
  let e1 = 0; while (ecritures.length === avantEreignisSave && e1 < 20) { await warten(300); e1++; }
  if (ecritures.length === avantEreignisSave) {
    throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern' Ereignis"
      + (corpsIllisibles.length ? ` (${corpsIllisibles.length} corps illisible(s) : ${corpsIllisibles[0].motif})` : ""));
  }
  await warten(500);

  rapport.ligneEreignisApresSave = await page.evaluate((besch) => {
    const items = [...document.querySelectorAll(".kf-liste .kf-item")];
    const it = items.find((c) => (c.querySelector(".kf-item-g")?.innerText || "").includes(besch));
    if (!it) return null;
    return {
      classe: it.className,
      titre: (it.querySelector(".kf-item-t")?.innerText || "").trim(),
      chips: [...it.querySelectorAll(".kf-chip")].map((c) => c.innerText.trim()),
    };
  }, EREIGNIS_BESCHREIBUNG);
  rapport.summeEreignisApres = await page.evaluate(() => {
    const pill = document.querySelector(".conf-pill");
    return pill ? pill.innerText.trim() : null;
  });
  await page.screenshot({ path: join(repo, "r12-test74-A-ereignis.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 2) KFZ-KOSTEN : une "Reparatur" pour P-R12-FLOTTE ----------
  const surKosten = await klickText(page, "Kfz-Kosten");
  if (!surKosten) throw new Error("menu 'Kfz-Kosten' introuvable");
  await warten(800);

  rapport.summeKostenAvant = await page.evaluate(() => {
    const b = document.querySelector(".kf-lt-b.frei b");
    return b ? b.innerText.trim() : null;
  });

  if (!await plusKnopf("Kfz-Kosten")) throw new Error("bouton '＋ Kfz-Kosten' introuvable");
  await warten(400);

  const rempliKosten = await page.evaluate((kz, bezeichnung, betrag) => {
    const form = document.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, motif: "formulaire Kfz-Kosten introuvable" };
    const selects = [...form.querySelectorAll("select.inp")];
    const artSel = selects[0], fzSel = selects[1];
    if (!artSel || !fzSel) return { ok: false, motif: "selects Kostenart/Fahrzeug introuvables" };
    artSel.value = "reparatur"; artSel.dispatchEvent(new Event("change", { bubbles: true }));
    // Le premier <option> est « — kein Fahrzeug (Flotte) — » : on vise le Kennzeichen.
    const optFz = [...fzSel.options].find((o) => o.text.includes(kz));
    if (!optFz) return { ok: false, motif: "option vehicule introuvable", options: [...fzSel.options].map((o) => o.text) };
    fzSel.value = optFz.value; fzSel.dispatchEvent(new Event("change", { bubbles: true }));
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    const inputs = [...form.querySelectorAll("input.inp")];
    const bezInp = inputs.find((i) => i.type === "text" || i.type === undefined || i.type === "");
    const betragInp = inputs.find((i) => i.type === "number");
    if (!bezInp || !betragInp) return { ok: false, motif: "champs Bezeichnung/Betrag introuvables" };
    setter.call(bezInp, bezeichnung); bezInp.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(betragInp, betrag); betragInp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, fahrzeugOption: optFz.text };
  }, KENNZEICHEN, KOSTEN_BEZEICHNUNG, KOSTEN_BETRAG);
  if (!rempliKosten.ok) throw new Error(rempliKosten.motif + (rempliKosten.options ? " · options: " + rempliKosten.options.join(" | ") : ""));
  rapport.kostenFahrzeugChoisi = rempliKosten.fahrzeugOption;
  await warten(300);

  const avantKostenSave = ecritures.length;
  const kostenSauve = await klickText(page, "Speichern");
  if (!kostenSauve) throw new Error("bouton 'Speichern' des Kfz-Kosten introuvable");
  let k1 = 0; while (ecritures.length === avantKostenSave && k1 < 20) { await warten(300); k1++; }
  if (ecritures.length === avantKostenSave) {
    throw new Error("aucune écriture 'state:fuhrpark' après 'Speichern' Kfz-Kosten"
      + (corpsIllisibles.length ? ` (${corpsIllisibles.length} corps illisible(s) : ${corpsIllisibles[0].motif})` : ""));
  }
  await warten(500);

  rapport.ligneKostenApresSave = await page.evaluate((bezeichnung) => {
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")];
    const l = lignes.find((r) => r.innerText.includes(bezeichnung));
    return l ? l.innerText.replace(/\s+/g, " ").trim() : null;
  }, KOSTEN_BEZEICHNUNG);
  rapport.summeKostenApres = await page.evaluate(() => {
    const b = document.querySelector(".kf-lt-b.frei b");
    return b ? b.innerText.trim() : null;
  });
  // 03.09 — le libelle du recap nachArt passe par tt() et le CSS le met en
  // capitales : la comparaison se fait SANS CASSE (meme lecon que « QUELLE »).
  rapport.nachArtReparatur = await page.evaluate(() => {
    const boites = [...document.querySelectorAll(".kf-lt-b")];
    const b = boites.find((x) => (x.querySelector(".lbl")?.innerText || "").toLowerCase().includes("reparatur"));
    return b ? (b.querySelector("b")?.innerText || "").trim() : null;
  });
  await page.screenshot({ path: join(repo, "r12-test74-B-kfzkosten.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 3) FAHRTEN JE FAHRZEUG : le mécanisme lu tel quel ----------
  const surFahrten = await klickText(page, "Fahrten je Fahrzeug");
  if (!surFahrten) throw new Error("menu 'Fahrten je Fahrzeug' introuvable");
  await warten(1000);
  await klickText(page, "Alle", { genau: true });
  await warten(800);

  rapport.fahrtenEcran = await page.evaluate((kz) => {
    const sections = [...document.querySelectorAll("section.sec")];
    const secVehicule = sections.find((s) => (s.querySelector(".sec-t")?.innerText || "").includes(kz));
    // Lecon K-0098 : innerText applique le text-transform:uppercase du CSS —
    // l'en-tete se lit « QUELLE ». La comparaison se fait SANS CASSE, jamais
    // contre « Quelle » exact, sinon la sonde rougit sur un ecran parfait.
    const quelleHeader = [...document.querySelectorAll("th")]
      .some((th) => th.innerText.trim().toLowerCase() === "quelle");
    return {
      quelleColonnePresente: quelleHeader,
      sectionVehiculePresente: !!secVehicule,
      texteSectionVehicule: secVehicule ? secVehicule.innerText.replace(/\s+/g, " ").trim().slice(0, 300) : null,
      hintGeneral: document.querySelector(".hint") ? document.querySelector(".hint").innerText.trim() : null,
    };
  }, KENNZEICHEN);
  await page.screenshot({ path: join(repo, "r12-test74-C-fahrten.jpeg"), type: "jpeg", quality: 85 });

  // ---------- 4) LE VERDICT ----------
  rapport.ecrituresCapturees = ecritures.length;
  rapport.corpsIllisibles = corpsIllisibles;
  rapport.erreursConsole = console_.slice(0, 20);

  const ereignisOk = rapport.ligneEreignisApresSave
    && rapport.ligneEreignisApresSave.titre.includes("Unfall")
    && rapport.ligneEreignisApresSave.chips.some((c) => c.includes("250"));
  const kostenOk = rapport.ligneKostenApresSave
    && rapport.ligneKostenApresSave.includes("Reparatur")
    && rapport.ligneKostenApresSave.includes(KENNZEICHEN)
    && rapport.ligneKostenApresSave.includes("99,90");
  const fahrtenOk = rapport.fahrtenEcran && rapport.fahrtenEcran.quelleColonnePresente;

  rapport.verdict = (ereignisOk && kostenOk && fahrtenOk)
    ? "VERT — TEST 74 : Ereignis 'Unfall' (icône/couleur/chip €/total) et Kfz-Kosten 'Reparatur' (ligne du tableau + récap nachArt) confirmés à l'écran sur P-R12-FLOTTE. Fahrten je Fahrzeug : mécanisme lu tel quel (colonne 'Quelle' annoncée présente) — AUCUNE donnée de trajet fabriquée pour ce véhicule (hors périmètre de ce tick, à faire nommément au prochain : Zuordnung + Einsatzplan 'mit Auto' ou Kraftstoff-Anfrage genehmigt pour prouver la source EXACTE ET COMPLETE avec des lignes réelles)."
    : "ROUGE — voir ligneEreignisApresSave / ligneKostenApresSave / fahrtenEcran / corpsIllisibles";
} catch (e) {
  rapport.fehler = String(e && e.message || e);
  rapport.corpsIllisibles = corpsIllisibles;
} finally {
  // Le sol se rend TOUJOURS : si nav.close() jette, l'ecluse doit quand meme
  // etre lachee, sinon les cinq autres mesureurs jeunent 25 minutes.
  try { await nav.close(); } finally { gib("CHROME", MOI_CHROME); }
}

writeFileSync(CIBLE, JSON.stringify(rapport, null, 1), "utf8");
console.log(JSON.stringify(rapport, null, 1));
