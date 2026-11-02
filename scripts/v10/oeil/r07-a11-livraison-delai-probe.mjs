// ============================================================
//  V10 · R07 — A11, contre-epreuve du delai (n407, K-0176/K-0214).
//
//  n407 (K-0176) avait mesure : clic "geliefert" -> Buchen sur une
//  Bestellung PSA, puis lecture de state:verwaltung stabilisee (500ms) —
//  AUCUN changement (bestand, statut, Kostenposition). Reste ouvert
//  depuis : defaut reel de dokumentTypSpeichern... non, de la livraison
//  PSA (repository), OU delai de propagation trop court dans LA SONDE.
//
//  K-0214 (nettoyage, tick different, bien plus tard) avait trouve la
//  MEME Bestellung deja a l'etat geliefert/kostenId pose — un fait de
//  passage, pas une contre-epreuve controlee.
//
//  Ce banc-ci REJOUE le geste et, au lieu d'un stabil() unique, RELIT
//  state:verwaltung en boucle (poll 500ms, jusqu'a 12s) apres le clic
//  Buchen : il note l'instant ou (si) bestand/statut/kostenLiee bascule,
//  ou confirme qu'apres 12s rien n'a bouge (defaut reel).
//
//  ADAPTATION 03.09.2026 (tick oeil-27, apres la nuit des 32 mesureurs +
//  45 reparateurs — 245 defauts, 73 graves, K-1452..K-1524, regles closes
//  par K-1542). TROIS DEFAUTS DE L'INSTRUMENT corriges ici, aucun de
//  l'application :
//   · le nettoyage vivait DANS le try : toute erreur entre la creation de
//     l'artikel et la fin laissait P-R07-A11-DELAI-ARTIKEL + sa Bestellung
//     + sa Kostenposition en PRODUCTION, et la course suivante mourait sur
//     « existe deja — sonde non jetable ». Il vit maintenant dans un
//     `finally`, idempotent, et DIT ce qu'il a fait (rapport.nettoyage).
//   · la ligne de la Bestellung etait cherchee par le seul nom de
//     l'artikel : la ligne de l'ARTIKEL le porte aussi, et le 🗑 tombait
//     sur elle. On discrimine par « geliefert », comme la sonde soeur
//     r07-a11-argent-probe.mjs le fait deja.
//   · le seuil de bascule etait « bestand === 15 » ecrit a la main. Il se
//     DERIVE desormais du bestand de depart + la menge commandee : la
//     sonde ne peut plus etre verte pour un mauvais motif si les valeurs
//     de semis changent.
//
//  Usage : node scripts/v10/oeil/r07-a11-livraison-delai-probe.mjs
// ============================================================
import puppeteer from "puppeteer-core";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import { chromePfad } from "../gemeinsam.mjs";
import { klick, stabil, text, bild, fehler } from "../fahrer.mjs";
import { ROLLEN } from "./rollen-konten.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const ARTIKEL_NOM = "P-R07-A11-DELAI-ARTIKEL";
const BESTELLUNG_BETRAG = 77.10;
const COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
const POLL_MS = 500;
const POLL_MAX = 24; // 24 * 500ms = 12s

function geheimnis() {
  const pw = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command",
    "$c = Import-Clixml '" + COFFRE + "'; " +
    "$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password); " +
    "try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) } " +
    "finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }"], { encoding: "utf8" }).trim();
  if (!pw) throw new Error("coffre des comptes de role vide - rejouer rollen-konten.mjs");
  return pw;
}

async function anmelden(page, mail, pw) {
  await page.goto("https://josan-cockpit.de/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await new Promise((s) => setTimeout(s, 2500));
  await page.focus("input[type=email]");
  await page.keyboard.sendCharacter(mail);
  await page.focus("input[type=password]");
  await page.keyboard.sendCharacter(pw);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  let dedans = false;
  for (let i = 0; i < 25 && !dedans; i++) {
    await new Promise((s) => setTimeout(s, 900));
    dedans = await page.evaluate(() => !document.querySelector("input[type=password]"));
  }
  if (!dedans) throw new Error("la connexion n'aboutit pas");
  for (let i = 0; i < 60; i++) {
    const a = await page.evaluate(() => document.body.innerText.includes("Mein Konto"));
    if (a) break;
    await new Promise((s) => setTimeout(s, 1000));
  }
}

async function lireVerwaltung(page) {
  return page.evaluate(async () => {
    const rep = await window.storage.get("state:verwaltung", true);
    return rep && rep.value ? JSON.parse(rep.value) : {};
  });
}

function confirmerModal(page, motTexte) {
  return page.evaluate((mot) => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return false;
    const btn = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes(mot));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  }, motTexte);
}

let nav, page;
// 03.09.2026 (oeil-27) : hissés au module pour que le `finally` puisse
// rendre le sol meme quand le try meurt au milieu d'une ecriture.
let artikelCree = null, bestCree = null, nettoyeDansLeTry = false;
const rapport = { am: new Date().toISOString(), etapes: [], poll: [] };
function bildSur(nom) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

/** LE SOL RENDU — 03.09.2026 (oeil-27). Supprime la Bestellung (qui fait
 *  tomber sa Kostenposition en cascade, repository.js) puis l'artikel.
 *  Idempotent : ce qui n'existe plus rend simplement `false`. Ne jette
 *  jamais — il RAPPORTE, car un nettoyage muet est un nettoyage qu'on
 *  croit fait. */
async function nettoyer(pourquoi) {
  const trace = { pourquoi, bestellung_cliquee: false, artikel_clique: false };
  try {
    await klick("PSA & Kleidung", { p: page });
    await stabil(page, { minMs: 300 });
    // La ligne de l'ARTIKEL porte le meme nom que celle de la Bestellung :
    // « geliefert » (ou « offen ») discrimine la commande. Sans lui, le 🗑
    // tombait sur l'artikel et laissait la Bestellung orpheline.
    trace.bestellung_cliquee = await page.evaluate((artNom) => {
      const tr = [...document.querySelectorAll("table.tbl tbody tr")]
        .find((r) => (r.innerText || "").includes(artNom)
          && ((r.innerText || "").includes("geliefert") || (r.innerText || "").includes("offen")));
      const btn = tr && [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM);
    if (trace.bestellung_cliquee) {
      await stabil(page, { minMs: 300 });
      trace.bestellung_confirmee = await confirmerModal(page, "löschen");
      await stabil(page, { minMs: 400 });
    }
    trace.artikel_clique = await page.evaluate((nom) => {
      const tr = [...document.querySelectorAll("table.tbl tbody tr")]
        .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nom));
      const btn = tr && [...tr.querySelectorAll("button.linkbtn")].find((b) => (b.innerText || "").trim() === "🗑");
      if (!btn) return false;
      btn.click();
      return true;
    }, ARTIKEL_NOM);
    if (trace.artikel_clique) {
      await stabil(page, { minMs: 300 });
      trace.artikel_confirme = await confirmerModal(page, "löschen");
      await stabil(page, { minMs: 400 });
    }
    const vwFinal = await lireVerwaltung(page);
    trace.contre_epreuve = {
      artikel_absent: !(vwFinal.psaArtikel || []).some((a) => a.name === ARTIKEL_NOM),
      bestellung_absente: !bestCree || !(vwFinal.psaBestellungen || []).some((b) => b.id === bestCree.id),
      kosten_psa_absente: !bestCree || !(vwFinal.kostenPositionen || []).some((k) => k.quelleId === bestCree.id),
    };
    trace.ok = Object.values(trace.contre_epreuve).every(Boolean);
  } catch (e) {
    // Jamais avale : un nettoyage qui echoue laisse de la production sale,
    // et le prochain tick doit LIRE pourquoi.
    trace.erreur = String((e && e.message) || e);
    trace.ok = false;
  }
  return trace;
}

try {
  const pw = geheimnis();
  const master = ROLLEN.find((r) => r.drole === "master");
  if (!master) throw new Error("compte de role 'master' introuvable");
  nav = await puppeteer.launch({
    executablePath: chromePfad(), headless: "new",
    args: ["--no-first-run", "--no-sandbox"], defaultViewport: { width: 1600, height: 1100 },
  });
  const ctx = await nav.createBrowserContext();
  page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => fehler.push("PAGEERROR " + String(e).slice(0, 300)));
  await anmelden(page, master.mail, pw);

  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  const okNavPsa = await klick("PERSONAL & KOSTEN", { p: page }) && await klick("PSA & Kleidung", { p: page });
  if (!okNavPsa) throw new Error("navigation 'PSA & Kleidung' a echoue");
  await stabil(page, { minMs: 400 });

  const avantVwPsa = await lireVerwaltung(page);
  if ((avantVwPsa.psaArtikel || []).some((a) => a.name === ARTIKEL_NOM)) throw new Error(ARTIKEL_NOM + " existe deja — sonde non jetable");
  rapport.psa_avant = { nb_artikel: (avantVwPsa.psaArtikel || []).length, nb_kosten: (avantVwPsa.kostenPositionen || []).length };

  const okOuvrirArt = await klick("＋ PSA-Artikel", { genau: true, p: page });
  if (!okOuvrirArt) throw new Error("clic '+ PSA-Artikel' a echoue");
  await stabil(page, { minMs: 300 });
  await page.evaluate((nom) => {
    const inp = [...document.querySelectorAll(".kf-item.blau input.inp")][0];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  }, ARTIKEL_NOM);
  await page.evaluate(() => {
    const inputs = [...document.querySelectorAll('.kf-item.blau input[type="number"]')];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inputs[0], "5"); inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(inputs[1], "2"); inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
  });
  const saveArtOk = await klick("Speichern", { genau: true, p: page });
  if (!saveArtOk) throw new Error("clic 'Speichern' (PSA-Artikel) a echoue");
  await stabil(page, { minMs: 400 });

  const vwApresArtikel = await lireVerwaltung(page);
  artikelCree = (vwApresArtikel.psaArtikel || []).find((a) => a.name === ARTIKEL_NOM);
  if (!artikelCree) throw new Error("l'artikel jetable n'est pas apparu au storage");
  rapport.psa_artikel_cree = { bestand: artikelCree.bestand, mindest: artikelCree.mindest };

  const okOuvrirBest = await klick("＋ Bestellung", { genau: true, p: page });
  if (!okOuvrirBest) throw new Error("clic '+ Bestellung' a echoue");
  await stabil(page, { minMs: 300 });
  const artikelSelOk = await page.evaluate((nom) => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")][0];
    const opt = [...sel.options].find((o) => o.textContent.trim() === nom);
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, ARTIKEL_NOM);
  if (!artikelSelOk) throw new Error("selection de l'artikel dans la Bestellung a echoue");
  await page.evaluate((menge, lieferant, betrag) => {
    const inputs = [...document.querySelectorAll(".kf-item.blau input.inp")];
    const setterI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setterI.call(inputs[0], String(menge)); inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
    setterI.call(inputs[1], lieferant); inputs[1].dispatchEvent(new Event("input", { bubbles: true }));
    const nb = [...document.querySelectorAll('.kf-item.blau input[type="number"]')];
    setterI.call(nb[1], String(betrag)); nb[1].dispatchEvent(new Event("input", { bubbles: true }));
  }, 10, "R07-A11-Delai-Testlieferant", BESTELLUNG_BETRAG);
  const saveBestOk = await klick("Speichern", { genau: true, p: page });
  if (!saveBestOk) throw new Error("clic 'Speichern' (Bestellung) a echoue");
  await stabil(page, { minMs: 400 });

  const vwApresBest = await lireVerwaltung(page);
  bestCree = (vwApresBest.psaBestellungen || []).find((b) => b.artikelId === artikelCree.id);
  if (!bestCree) throw new Error("la Bestellung jetable n'est pas apparue au storage");
  rapport.psa_bestellung_creee = { menge: bestCree.menge, betrag: bestCree.betrag, status: bestCree.status };

  // 03.09.2026 (oeil-27) : le seuil se DERIVE, il ne s'ecrit plus (« 15 »
  // etait 5+10 fige a la main — faux des qu'un semis change).
  const BESTAND_ATTENDU = (+artikelCree.bestand || 0) + (+bestCree.menge || 0);
  rapport.bestand_attendu = BESTAND_ATTENDU;

  // ---- LE GESTE MESURE : clic geliefert -> Buchen, puis POLL, pas stabil() unique ----
  const clicLivrerOk = await klick("geliefert", { p: page });
  if (!clicLivrerOk) throw new Error("clic '📦 geliefert' introuvable");
  await stabil(page, { minMs: 300 });
  const tBuchen0 = Date.now();
  const confLivrer = await confirmerModal(page, "Buchen");
  if (!confLivrer) throw new Error("confirmation de livraison ('Buchen') impossible");

  let bascule = null;
  for (let i = 0; i < POLL_MAX; i++) {
    await new Promise((r) => setTimeout(r, POLL_MS));
    const vw = await lireVerwaltung(page);
    const art = (vw.psaArtikel || []).find((a) => a.id === artikelCree.id);
    const best = (vw.psaBestellungen || []).find((b) => b.id === bestCree.id);
    const kosten = (vw.kostenPositionen || []).find((k) => k.quelleId === bestCree.id);
    const point = {
      t_ms: Date.now() - tBuchen0,
      bestand: art ? +art.bestand : null,
      statut: best ? best.status : null,
      kosten_liee: !!kosten,
    };
    rapport.poll.push(point);
    if (point.bestand === BESTAND_ATTENDU && point.statut === "geliefert" && point.kosten_liee) { bascule = point; break; }
  }
  await bildSur("r07-a11-delai-apres-poll.jpeg");

  rapport.verdict_delai = bascule
    ? { bascule: true, apres_ms: bascule.t_ms, lecture: "(b) delai de propagation — pas un defaut d'ecriture" }
    : { bascule: false, apres_ms: null, lecture: "(a) aucune bascule en " + (POLL_MAX * POLL_MS) + "ms — defaut reel probable" };

  // -------- NETTOYAGE (chemin normal ; le `finally` le rejoue si on meurt avant) --------
  rapport.nettoyage = await nettoyer("chemin_normal");
  nettoyeDansLeTry = rapport.nettoyage.ok;
  rapport.contre_epreuve_finale = rapport.nettoyage.contre_epreuve || null;
  rapport.nettoyage_ok = !!rapport.nettoyage.ok;

  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  // 03.09.2026 (oeil-27) : LE SOL SE REND ICI, quoi qu'il soit arrive.
  // Sans ce bloc, une erreur au milieu laissait l'artikel jetable en
  // production et la course suivante mourait sur « existe deja ».
  if (!nettoyeDansLeTry && page && artikelCree) {
    rapport.nettoyage_de_secours = await nettoyer("apres_erreur");
  }
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A11-LIVRAISON-DELAI.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  // Le catch ne « rate » plus en silence : il DIT pourquoi la fermeture a
  // echoue (un Chrome qui survit affame les autres mesureurs).
  if (nav) { try { await nav.close(); } catch (e) { rapport.fermeture_echec = String((e && e.message) || e); } }
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
}
