// ============================================================
//  V10 · R07 — A5 (bords) : LA CATEGORIE HORS CATALOGUE, ETALON n324.
//
//  "Un type sans aucun document ; ... la categorie hors catalogue (n324 :
//  la porte la refuse en le disant)." Le n324 est CLOS depuis le 22.08
//  (RETEST-QUEUE l.211) avec ses deux etages (UNIT + KETTE au banc, preuve
//  d'ecran A->B->A sur un type P-* jetable). La remise a zero du 27.08 a
//  reinitialise tous les Reviere : ce tick REJOUE la meme preuve d'ecran,
//  fraiche, sous Campagne Zero — etalon de non-regression, pas un nouveau
//  defaut a chercher. L'injection d'une categorie hors catalogue en base
//  RESTE refusee (donnee corrompue) : on prouve la chaine avec une
//  categorie VALABLE ("sonstiges") sur un type Pflicht neuf, jetable.
//
//  Chaine prouvee : DokumentTypen (creation, kategorie="sonstiges",
//  pflicht=false) -> pflichtUmschalten -> dokumentTypSpeichern -> tous les
//  Mitarbeiter (aucun ne possede ce type neuf) tombent dans WER IST NICHT
//  PLANBAR avec un motif "(fehlt)" portant son nom -> la matrice
//  UEBERSICHT gagne une colonne -> retour arriere (pflicht=false) ->
//  suppression -> contre-epreuve identique a l'avant.
//
//  Usage : node scripts/v10/oeil/r07-a5-kategorie-hors-catalogue-probe.mjs
// ============================================================
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, text, bild, schliessen, fehler } from "../fahrer.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const TYP_NOM = "P-R07-A5-KETTE-PRUEFTYP";

const rapport = { am: new Date().toISOString(), etapes: [] };

function bildSur(nom, page) { return bild(nom, page).catch((e) => { rapport["bild_echec_" + nom] = String((e && e.message) || e); }); }

async function lireStorage(page) {
  return page.evaluate(async (nomTyp) => {
    const repV = await window.storage.get("state:verwaltung", true);
    const v = repV && repV.value ? JSON.parse(repV.value) : {};
    const repS = await window.storage.get("app:stammdaten", true);
    const s = repS && repS.value ? JSON.parse(repS.value) : {};
    const typ = (v.dokumentTypen || []).find((t) => t.name === nomTyp);
    return {
      dokumentTypenAnzahl: (v.dokumentTypen || []).length,
      mitarbeiterAnzahl: (s.mitarbeiter || []).length,
      typPresent: !!typ,
      typKategorie: typ ? typ.kategorie : null,
      typPflicht: typ ? !!typ.pflicht : null,
    };
  }, TYP_NOM);
}

/** Lit le radar "WER IST NICHT PLANBAR" et la table DOKUMENTTYPEN — REGISTER. */
async function lireEcran(page) {
  return page.evaluate((nomTyp) => {
    const sec = (titreBit) => [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes(titreBit));
    const secGesperrt = sec("WER IST NICHT PLANBAR");
    const secTypen = sec("DOKUMENTTYPEN — REGISTER");
    const gesperrtTitre = secGesperrt ? (secGesperrt.querySelector(".sec-t") || {}).innerText || "" : "";
    const items = secGesperrt ? [...secGesperrt.querySelectorAll(".kf-item")] : [];
    const avecMotifTyp = items.filter((it) => (it.innerText || "").includes(nomTyp));
    const registerTitre = secTypen ? (secTypen.querySelector(".sec-t") || {}).innerText || "" : "";
    const ligneTyp = secTypen ? [...secTypen.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp)) : null;
    const colonneUebersicht = [...document.querySelectorAll("table.tbl thead th")].some((th) => (th.title || th.innerText || "") === nomTyp);
    return {
      gesperrt_titre: gesperrtTitre,
      gesperrt_total: items.length,
      gesperrt_avec_motif_typ: avecMotifTyp.length,
      register_titre: registerTitre,
      ligne_typ_presente: !!ligneTyp,
      ligne_typ_bouton: ligneTyp ? ((ligneTyp.querySelectorAll("td")[2] || {}).innerText || "").trim() : null,
      colonne_uebersicht_presente: colonneUebersicht,
    };
  }, TYP_NOM);
}

async function creerTyp(page) {
  const okOuvrir = await klick("＋ Typ", { genau: true });
  if (!okOuvrir) throw new Error("clic '＋ Typ' a echoue");
  await stabil(page, { minMs: 300 });

  const nomOk = await page.evaluate((nom) => {
    const inputs = [...document.querySelectorAll(".kf-item.blau input.inp")];
    const inp = inputs[0];
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, nom);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, TYP_NOM);
  if (!nomOk) throw new Error("saisie du nom du type a echoue");

  const katOk = await page.evaluate(() => {
    const sel = [...document.querySelectorAll(".kf-item.blau select")][0];
    if (!sel) return false;
    const opt = [...sel.options].find((o) => o.value === "sonstiges");
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, "sonstiges");
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  });
  if (!katOk) throw new Error("selection Kategorie 'sonstiges' a echoue");

  const pflichtDecoche = await page.evaluate(() => {
    const box = document.querySelector(".kf-item.blau input[type=checkbox]");
    return !!box && box.checked === false;
  });
  if (!pflichtDecoche) throw new Error("case Pflicht n'est pas decochee par defaut a la creation");

  const saveOk = await klick("Speichern", { genau: true });
  if (!saveOk) throw new Error("clic 'Speichern' (creation type) a echoue");
  await stabil(page, { minMs: 400 });
}

async function basculerPflicht(page) {
  const clicOk = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return false;
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    if (!tr) return false;
    const btn = tr.querySelectorAll("td")[2].querySelector("button");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!clicOk) throw new Error("bouton bascule Pflicht introuvable sur la ligne du type");
  await stabil(page, { minMs: 400 });
}

async function supprimerTyp(page) {
  const clicOk = await page.evaluate((nomTyp) => {
    const sec = [...document.querySelectorAll(".sec")].find((s) => (s.innerText || "").includes("DOKUMENTTYPEN — REGISTER"));
    if (!sec) return false;
    const tr = [...sec.querySelectorAll("table.tbl tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").includes(nomTyp));
    if (!tr) return false;
    const btn = [...tr.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "🗑");
    if (!btn) return false;
    btn.click();
    return true;
  }, TYP_NOM);
  if (!clicOk) throw new Error("bouton loeschen (type) introuvable");
  await stabil(page, { minMs: 400 });

  const boite = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    if (!modal) return null;
    const btnOk = [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    return { titre: (modal.querySelector(".modal-h b") || {}).innerText || null,
      exige_un_mot: !!modal.querySelector("input[placeholder]"),
      bouton_disponible: !!btnOk };
  });
  rapport.boite_confirmation_suppression = boite;
  if (!boite || !boite.bouton_disponible) throw new Error("boite de confirmation de suppression introuvable");

  const confirmeOk = await page.evaluate(() => {
    const modal = document.querySelector(".modal-bg .modal");
    const btn = modal && [...modal.querySelectorAll("button")].find((b) => (b.innerText || "").includes("löschen") || (b.innerText || "").includes("OK"));
    if (!btn || btn.disabled) return false;
    btn.click();
    return true;
  });
  if (!confirmeOk) throw new Error("clic sur le bouton de confirmation de suppression impossible");
  await stabil(page, { minMs: 400 });
}

try {
  const page = await ecran();
  const t0 = await text(page);
  rapport.session_ok = t0.includes("Mein Konto") && t0.includes("Showroom");
  if (!rapport.session_ok) throw new Error("le menu lateral (Mein Konto/Showroom) n'est pas rendu — session absente");

  const okNav1 = await klick("PERSONAL & KOSTEN") && await klick("Dokumente & Scheine");
  if (!okNav1) throw new Error("navigation 'Dokumente & Scheine' a echoue");
  await stabil(page, { minMs: 400 });

  // -------- 1) ETAT AVANT --------
  const avantStorage = await lireStorage(page);
  if (avantStorage.typPresent) throw new Error(TYP_NOM + " existe deja avant tout geste — sonde non jetable");
  rapport.avant_storage = avantStorage;
  const avantEcran = await lireEcran(page);
  rapport.avant_ecran = avantEcran;
  if (avantEcran.ligne_typ_presente || avantEcran.colonne_uebersicht_presente)
    throw new Error(TYP_NOM + " deja visible a l'ecran avant tout geste");
  await bildSur("r07-a5-01-avant.jpeg", page);
  rapport.etapes.push({ pas: "etat_avant", ok: true });

  // -------- 2) CREER LE TYPE (kategorie valable "sonstiges", pflicht=false) --------
  await creerTyp(page);
  const apresCreationStorage = await lireStorage(page);
  rapport.apres_creation_storage = apresCreationStorage;
  const apresCreationEcran = await lireEcran(page);
  rapport.apres_creation_ecran = apresCreationEcran;
  await bildSur("r07-a5-02-apres-creation.jpeg", page);
  rapport.etapes.push({ pas: "creation_type_non_pflicht", ok:
    apresCreationStorage.typPresent && apresCreationStorage.typKategorie === "sonstiges" && !apresCreationStorage.typPflicht
    && apresCreationStorage.dokumentTypenAnzahl === avantStorage.dokumentTypenAnzahl + 1
    && apresCreationEcran.gesperrt_total === avantEcran.gesperrt_total
    && apresCreationEcran.colonne_uebersicht_presente });

  // -------- 3) BASCULER PFLICHT — personne ne possede ce type, tous bloques --------
  await basculerPflicht(page);
  const apresPflichtStorage = await lireStorage(page);
  rapport.apres_pflicht_storage = apresPflichtStorage;
  const apresPflichtEcran = await lireEcran(page);
  rapport.apres_pflicht_ecran = apresPflichtEcran;
  await bildSur("r07-a5-03-apres-pflicht.jpeg", page);
  rapport.etapes.push({ pas: "pflicht_bascule_bloque_tous", ok:
    apresPflichtStorage.typPflicht === true
    && apresPflichtEcran.gesperrt_avec_motif_typ === apresPflichtStorage.mitarbeiterAnzahl
    && apresPflichtEcran.gesperrt_total >= apresPflichtEcran.gesperrt_avec_motif_typ
    && apresPflichtEcran.ligne_typ_bouton === "⚠ Pflicht" });

  // -------- 4) RETOUR ARRIERE : pflicht=false, le motif disparait --------
  await basculerPflicht(page);
  const apresRetourStorage = await lireStorage(page);
  rapport.apres_retour_storage = apresRetourStorage;
  const apresRetourEcran = await lireEcran(page);
  rapport.apres_retour_ecran = apresRetourEcran;
  await bildSur("r07-a5-04-apres-retour.jpeg", page);
  rapport.etapes.push({ pas: "pflicht_retiree_debloque_tous", ok:
    apresRetourStorage.typPflicht === false
    && apresRetourEcran.gesperrt_avec_motif_typ === 0
    && apresRetourEcran.gesperrt_total === avantEcran.gesperrt_total
    && apresRetourEcran.ligne_typ_bouton === "·" });

  // -------- 5) SUPPRIMER LE TYPE --------
  await supprimerTyp(page);
  await bildSur("r07-a5-05-apres-suppression.jpeg", page);

  // -------- 6) CONTRE-EPREUVE --------
  const finalStorage = await lireStorage(page);
  rapport.final_storage = finalStorage;
  const finalEcran = await lireEcran(page);
  rapport.final_ecran = finalEcran;
  rapport.etapes.push({ pas: "contre_epreuve", ok:
    !finalStorage.typPresent
    && finalStorage.dokumentTypenAnzahl === avantStorage.dokumentTypenAnzahl
    && !finalEcran.ligne_typ_presente
    && !finalEcran.colonne_uebersicht_presente
    && finalEcran.gesperrt_total === avantEcran.gesperrt_total });

  rapport.verdict = rapport.etapes.every((e) => e.ok) ? "VERT" : "A_EXAMINER";
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
} catch (e) {
  rapport.erreur = String((e && e.message) || e);
  rapport.erreurs_console = fehler.slice();
  console.log(JSON.stringify(rapport, null, 2));
  process.exitCode = 1;
} finally {
  const cible = join(repo, "docs", "AUTOPILOT", "V10", "R07-A5-KATEGORIE-HORS-CATALOGUE.json");
  writeFileSync(cible, JSON.stringify(rapport, null, 1), "utf8");
  await schliessen();
}
