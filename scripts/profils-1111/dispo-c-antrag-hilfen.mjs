// ============================================================
//  PROFILS 1111 · Einsatzleitung / Dispo · axe C — groupe `antrag` : gestes communs
//  aux sondes dispo-c-antrag-*.mjs (Anträge, ☎ Abwesenheit, Tausch, Aufgaben,
//  Notation, cloche). N'écrit rien dans l'app ; s'appuie sur dispo-c-lib.mjs
//  (non modifié). Aucun nom de personne ici : les lignes se choisissent par
//  leur DATE ou leur rang dans une liste.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { MA, warte, arg } from "./dispo-c-lib.mjs";

export { warte };
export const FAKE = "https://bank.supabase.co";
export const deDatum = (iso) => iso.slice(8, 10) + "." + iso.slice(5, 7) + "." + iso.slice(0, 4);

/** Menu latéral par son nom (la pastille chiffrée collée au nom est ignorée). */
export const nav = async (k, n) => {
  await k.page.evaluate((nm) => {
    const b = [...document.querySelectorAll(".side button, nav.side-nav button")].find((x) => x.innerText.trim().replace(/\d+$/, "").trim() === nm);
    if (!b) throw new Error("menu " + nm); b.click();
  }, n);
  await k.ruhe();
};
export const toasts = (k) => k.page.evaluate(() => [...document.querySelectorAll(".toast")].map((x) => x.innerText).join(" || "));
export const haupt = (k) => k.page.evaluate(() => (document.querySelector("main") || document.body).innerText);
/** Les écritures d'un contexte depuis `ab`, en une ligne chacune (statut, verbe, chemin, clef). */
export const schr = (k, ab = 0, filtre = null) => k.schreibungen(ab)
  .filter((x) => !/lesen|zaehlen|stand_seit|kopf_stand|push_|ma_status/.test(x.pfad))
  .filter((x) => !filtre || filtre.test(x.pfad + " " + x.key))
  .map((x) => `${x.verloren ? "PERDU" : x.st} ${x.m} ${x.pfad} ${x.key}`.trim());

/** Vrai hors ligne : navigator.onLine=false ET les requêtes Supabase coupées avant le serveur
 *  (ctx.setOffline seul ne coupe pas les routes servies par le banc). */
export async function offlineSchalter(k) {
  const z = { aus: false };
  await k.ctx.route(FAKE + "/**", (r) => (z.aus ? r.abort("internetdisconnected") : r.fallback()));
  return async (aus) => { z.aus = aus; await k.ctx.setOffline(aus); await warte(400); };
}

/** Second compte Mitarbeiter (inventé), rattaché au Mitarbeiter de rang `rang` de la liste. */
export async function zweiterMa(b, rang = 1) {
  const email = "pr-dispo-c-ma-zwei@bank.test"; const id = "00000000-0000-4000-8000-0000000dc0a2";
  const st = (await b.kv("app:stammdaten")).value; const m = (st.mitarbeiter || [])[rang];
  if (!m) throw new Error("kein Mitarbeiter im Rang " + rang);
  await b.db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, email]);
  await b.db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1,$2,'mitarbeiter',null,$3,true) on conflict (id) do nothing", [id, email, String(m.id)]);
  b.rest.nutzer.set(email, { id, email, rolle: "mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter" });
  return { email, maId: String(m.id) };
}

// ------------------------------------------------------------
//  Mitarbeiter (téléphone) : déposer une Krankmeldung sans pièce
// ------------------------------------------------------------
export async function maKontext(b) {
  const m = await b.kontext({ email: MA, name: "MA", mobil: true, vp: { width: 390, height: 844 } });
  await m.anmelden(); return m;
}
export async function maKrank(b, m, von, bis = von) {
  const p = m.page;
  await p.locator("button", { hasText: /^Team/ }).first().click();
  await p.locator("button.mx-einr").click();
  await p.locator("button.mx-c2-gefahr", { hasText: "Krankmeldung" }).click();
  const d = p.locator("input[type=date]:visible"); await d.nth(0).waitFor();
  await d.nth(0).fill(von); await d.nth(1).fill(bis);
  await p.getByRole("button", { name: "Krankmeldung senden" }).click(); await m.ruhe();
  const z = (await b.kv("state:antraege")).value.find((x) => x.von === von && x.typ === "krank" && /^a\d/.test(x.id));
  if (!z) throw new Error("Krankmeldung " + von + " nicht in der Basis");
  return z.id;
}

// ------------------------------------------------------------
//  Écran Anträge (Disposition) — la carte d'une demande, par sa date
// ------------------------------------------------------------
export const karte = (k, von) => k.page.locator(`xpath=//main//div[contains(@class,'antrag-btns')][contains(string(..), '${deDatum(von)}')]`).first();
export const frageOk = (k) => k.page.locator(".frage-box .btn-prim");
export const frageText = (k) => k.page.locator(".frage-box textarea");
export async function bestaetigen(k, von) { await karte(k, von).locator("button.ok").click(); await frageOk(k).waitFor(); await frageOk(k).click(); }
export async function ablehnenOeffnen(k, von, grund) { await karte(k, von).locator("button.no").click(); await frageText(k).waitFor(); await frageText(k).fill(grund); }

/** L'état d'UNE demande, en base (hors RLS) : statut, messages au Mitarbeiter, Verlauf. */
export async function antragStand(b, id) {
  const v = await b.kv("state:antraege"); const z = v.value.find((x) => x.id === id) || {};
  const ms = (await b.kv("state:msgs")).value; const arr = Array.isArray(ms) ? ms : Object.values(ms).flat();
  const von = z.von || "0000-00-00";
  const zu = arr.filter((x) => x && (String(x.id).includes(id) || (x.topic === "antrag" && String(x.text || "").includes(von))));
  const ev = await b.lesen("select aktion, vorher, nachher, akteur_name from public.event_log where domaene='antraege' and ref_text like $1 order by id", ["%" + id + "%"]);
  return { version: v.version, zeilen: v.value.filter((x) => x.id === id).length, status: z.status || null, grund: z.grund || null,
    nachrichten: zu.map((x) => (/genehmigt|bestätigt|erfasst/i.test(x.text) ? "ja" : /abgelehnt/i.test(x.text) ? "nein" : "andere")),
    verlauf: ev.map((e) => `${e.aktion}(${e.vorher || "-"}→${e.nachher || "-"}) ${String(e.akteur_name).replace(/@.*/, "")}`) };
}

// ------------------------------------------------------------
//  ☎ Abwesenheit erfassen (Disposition)
// ------------------------------------------------------------
export const telKnopf = (k) => k.page.locator("main button.btn-dark", { hasText: "Erfassen" });
export async function telFuellen(k, rangMa, von, bis, notiz) {
  const p = k.page;
  if (!(await telKnopf(k).count())) { await p.getByRole("button", { name: /Abwesenheit erfassen/ }).click(); await telKnopf(k).waitFor(); }
  await p.locator("main button.jw-knopf").first().click(); await p.locator("button.jw-zeile").nth(rangMa).waitFor(); await p.locator("button.jw-zeile").nth(rangMa).click();
  const d = p.locator("main input[type=date]"); await d.nth(0).fill(von); await d.nth(1).fill(bis);
  if (notiz) await p.locator("main input.inp[placeholder*='AU folgt']").fill(notiz);
}
export const telFormular = (k) => k.page.evaluate(() => ({ offen: !!document.querySelector("main input.inp[placeholder*='AU folgt']"),
  daten: [...document.querySelectorAll("main input[type=date]")].map((x) => x.value), notiz: (document.querySelector("main input.inp[placeholder*='AU folgt']") || {}).value || "" }));
export async function abwStand(b, von) {
  const v = await b.kv("state:antraege"); const z = v.value.filter((x) => x.von === von);
  const ms = (await b.kv("state:msgs")).value; const arr = Array.isArray(ms) ? ms : Object.values(ms).flat();
  return { version: v.version, zeilen: z.length, status: z.map((x) => x.status), notizen: z.map((x) => String(x.detail || "").split(" · ").pop()),
    nachrichten: arr.filter((x) => x && z.some((y) => String(x.id).includes(y.id))).length };
}

/** Dossier de travail des captures (jamais dans le dépôt). */
export function arbeit() {
  const d = arg("arbeit", process.env.DISPO_C_ARBEIT || ""); if (d) fs.mkdirSync(d, { recursive: true }); return d;
}
export const bild = async (k, name) => { const d = arbeit(); if (d) await k.page.screenshot({ path: path.join(d, name + ".png") }).catch(() => {}); };

/** Journal d'une sonde : cas joués, verdicts, code de sortie. */
export function protokoll(sonde) {
  const faelle = [];
  const fall = (nr, schirm, geste, messung, urteil, bekannt = "") => {
    faelle.push({ nr, ecran: schirm, geste, mesure: messung, verdict: urteil, connue: bekannt });
    console.log(`[${urteil}] ${nr} — ${schirm} — ${geste}${bekannt ? " (" + bekannt + ")" : ""}\n      ${JSON.stringify(messung)}`);
  };
  const ende = () => { const rot = faelle.filter((f) => f.verdict === "FAUTE").length;
    console.log(`\n${sonde} : ${faelle.length} cas, ${rot} faute(s), ${faelle.filter((f) => f.verdict === "NON JOUÉ").length} non joué(s) → code ${rot ? 1 : 0}`); return rot ? 1 : 0; };
  return { faelle, fall, ende };
}
