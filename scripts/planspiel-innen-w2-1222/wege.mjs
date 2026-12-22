// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — LES CHEMINS DU CHEF, FAITS DANS L'APP MONTÉE (AU-2.4, AU-4.2e à h, AU-10.C4 à C7).
//  Vrais clics (souris à 1440, doigt à 390) dans la vraie app, base inventée (saat.mjs), jamais la vraie base.
//  Chaque pas : l'état du départ, les clics, ce qu'on attend, ce qu'on obtient à l'écran ET dans la base, l'état relu après.
//    node scripts/planspiel-innen-w2-1222/wege.mjs --karte <clés de contrôle.tsv> [--breite 1440,390] [--nur material,c4] [--bilder <dossier>] [--json <fichier>]
//  Sortie 0 = tout est tenu ; sinon la liste des pas tombés.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { faelleSaeen, T, TAG, tt, ORT, P, ERSATZ, AUSFALL_C } from "./saat.mjs";

export const AN = ["planspiel:innen_modell_1222", "planspiel:plan_konzept_1222", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "unterkunft:meldung_status"];
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

/** Les gestes d'une personne dans un bâtiment : ouvrir, choisir un objet, suivre son geste, revenir. */
export function haus(g) {
  const p = g.page, mobil = p.viewportSize().width <= 414, druck = (l) => (mobil ? l.tap({ timeout: 8000 }) : l.click({ timeout: 8000 }));
  const h = {
    p, mobil, druck, wege: [],
    auf: async (id) => {
      const r0 = p.locator("#ps-rueckweg-1222 button").first(); if (await r0.count()) { await druck(r0); await warte(2500); }
      await p.evaluate(() => { const s = window.PL_SEITE; if (s && s.innenZu) s.innenZu(); }); h.wege.push(`Gebäude ${id}`);
      let r = null; for (let i = 0; i < 4 && r !== true; i++) { r = await g.klick(id); if (r !== true) await warte(800); }
      if (r !== true) throw new Error(`${id} : ${r}`);
      await p.waitForSelector(".pl-innen .gb-raum", { timeout: 60000 }); await g.ruhig(9000);
    },
    dinge: () => p.evaluate(() => [...document.querySelectorAll(".gb-schild")].map((e) => ({ id: e.dataset.oid, z: e.dataset.z, t: e.textContent.replace(/\s+/g, " ").trim() }))),
    raeume: () => p.evaluate(() => [...document.querySelectorAll(".gb-raum")].map((e) => e.innerText.replace(/\s+/g, " ").trim())),
    /** Choisir un objet, même rangé dans un groupe (« + 4 Dokumente aufklappen »). */
    ding: async (oid) => {
      const l = p.locator(`.gb-schild[data-oid="${oid}"]`).first();
      for (let i = 0; ; i++) try {
        for (let k = 0; !(await l.count()) && k < 6; k++) { const gr = p.locator('.gb-schild[data-oid^="gruppe:"]'); if (k >= await gr.count()) break; await druck(gr.nth(k)); await warte(500); }
        if (!(await l.count())) throw new Error(`${oid} : absent (${(await h.dinge()).map((d) => d.id).join(", ")})`);
        // l'étiquette, ou la figure elle-même quand l'étiquette est repliée
        const figur = p.locator(`.gb-ding[data-ding="${oid}"]`).first(); await druck(await l.isVisible() ? l : figur); await p.waitForSelector(`.el-fiche[data-el-fiche="${oid}"]`, { timeout: 4000 }); break;
      } catch (e) { if (i > 2) throw e; await warte(900); }
      h.wege.push(oid); const m = p.locator(".el-klapp", { hasText: "Mehr zeigen" }); if (await m.count()) await druck(m.first()); await warte(250); return h.fiche();
    },
    fiche: () => p.evaluate(() => { const f = document.querySelector(".el-fiche"); return f && { id: f.dataset.elFiche, text: f.innerText.replace(/\s*\n+\s*/g, " | "), gesten: [...f.querySelectorAll("a.el-geste")].map((a) => a.textContent.replace("→", "").trim()) }; }),
    geste: async (name) => { const l = p.locator(".el-fiche a.el-geste", { hasText: name }).first(); await druck(l); h.wege.push(`„${name}“`); await p.waitForSelector("#ps-rueckweg-1222", { timeout: 20000 }); await g.ruhig(9000); await warte(1200); return new URL(p.url()).pathname; },
    tippe: async (sel, name = sel) => { const l = typeof sel === "string" ? p.locator(sel).first() : sel; await l.scrollIntoViewIfNeeded(); await druck(l); h.wege.push(name); await warte(700); },
    fertig: async () => { await g.ruhig(9000); await warte(700); },
    /** Retour dans la ville : le même bâtiment, le même objet, et son état relu. `bis(fiche)` = l'état attendu ; → les ms qu'il a fallu. */
    zurueck: async (bis = null) => {
      await druck(p.locator("#ps-rueckweg-1222 button").first()); h.wege.push("Zurück"); await p.waitForSelector(".pl-innen .gb-raum", { timeout: 60000 });
      const t = Date.now(); let f = await h.fiche(); while (bis && !(await bis(f)) && Date.now() - t < 30000) { await warte(200); f = await h.fiche(); }
      await warte(600); return { fiche: await h.fiche(), ms: Date.now() - t };
    },
  };
  return h;
}

/** « Wenn? » : les réponses, le calcul, le texte du résultat. */
export function wenn(g) {
  const p = g.page, w = {
    oeffnen: async () => { await p.evaluate(() => { const s = window.PL_SEITE; if (s && s.innenZu) s.innenZu(); }); if (!(await p.$("[data-we-frage]"))) { await p.locator('[data-frage="wenn"]').first().click(); await p.waitForSelector("[data-wenn-eins] [data-we-frage]", { timeout: 30000 }); } const b = p.locator("text=Alles zurücksetzen"); if (await b.count()) await b.first().click(); await warte(300); },
    frage: async (id) => { const k = p.locator(`[data-we-frage="${id}"]`).first(); if (await k.getAttribute("aria-pressed") !== "true") await k.click(); await warte(250); },
    waehl: async (id, text) => { await w.frage(id); await p.locator(`[data-we-wahl="${id}"] .we-z`, { hasText: text }).first().click(); await warte(250); },
    fertig: async () => { await p.waitForSelector("[data-we-ergebnis]", { timeout: 60000 }); await p.waitForFunction(() => !/durchgerechnet …|Wird (neu )?gerechnet/.test(document.querySelector("[data-wenn-eins]").innerText), null, { timeout: 120000 }); },
    text: () => p.evaluate(() => `${(document.querySelector("[data-we-ereignisse]") || {}).innerText || ""}\n=====\n${((document.querySelector("[data-we-ergebnis]") || {}).innerText || "")}`.replace(/\n+/g, "\n")),
    baustellen: () => p.evaluate(() => [...document.querySelectorAll("[data-wo-ort]")].map((r) => [r.dataset.woOrt, ...[...r.children].slice(1).map((c) => c.innerText.trim())])),
  };
  return w;
}

export const lesen = (db) => async (k) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0], v = r ? r.value : null; return typeof v === "string" ? JSON.parse(v) : v; };

/** Un chemin = async ({ g, h, w, kv, soll, bild }) ; soll(nom, vrai, vu) note l'attendu et l'obtenu. */
export const WEGE = {
  /** AU-4.2h : retour à contrôler → accepté → le stock revient ; l'objet a changé d'état, pas la quantité comptée deux fois. */
  async material({ h, kv, soll, bild }) {
    const lager = async () => { const m = await kv("state:material"); return { r: m.rueckgaben.find((x) => x.id === "pa-mr1").status, b: m.bewegungen.filter((x) => x.artikelId === "pa-m2").length }; };
    const vor = await lager(); await h.auf("prof.material"); const f = await h.ding("rueckgabe:pa-mr1");
    soll("Rückgabe : l'état et le geste valable", /Wartet auf die Prüfung/.test(f.text) && f.gesten.join() === "Rückgabe freigeben oder ablehnen", f.gesten);
    await h.geste("Rückgabe freigeben"); soll("arrive sur « Prüfung »", await h.p.locator('[data-anker="material.verfolgung-tab-pruefung"].on').count() === 1);
    await h.tippe(h.p.getByText("✓ Freigeben"), "✓ Freigeben"); await h.fertig(); const nach = await lager();
    soll("base : pruefung → akzeptiert, un mouvement de plus", vor.r === "pruefung" && nach.r === "akzeptiert" && nach.b === vor.b + 1, { vor, nach });
    const z = await h.zurueck((x) => x && /Freigegeben/.test(x.text)); soll("au retour, le même objet dans son nouvel état", z.fiche && z.fiche.id === "rueckgabe:pa-mr1" && /Freigegeben und zurück im Lager/.test(z.fiche.text), z); await bild("material-rueckgabe");
  },
  /** AU-4.2e : proposition → confirmée avec Treffpunkt et Abfahrt → le trajet entre dans la pièce suivante. */
  async fahrgemeinschaft({ h, kv, soll, bild }) {
    const fahrten = async () => (await kv("state:fahrgemeinschaften")).fahrgemeinschaften.filter((x) => x.baustelle === ORT.D);
    const vor = (await fahrten()).length; await h.auf("prof.fahrgemeinschaft"); const f = await h.ding("vorschlag:pa-fgv-1"); soll("le Vorschlag attend une décision", f.gesten[0] === "Fahrgemeinschaft bestätigen", f.gesten);
    await h.geste("Fahrgemeinschaft bestätigen"); await h.tippe('[data-anker="fg.vorschlag-bestaetigen"]', "✓ Bestätigen (2)");
    const karte = h.p.locator('.uk-karte,.kf-item,div', { has: h.p.locator('[data-anker="fg.bestaetigen"]') }).last(); await karte.locator("input").nth(0).fill("Übungsplatz"); await karte.locator("input").nth(1).fill("05:00"); h.wege.push("Treffpunkt, Abfahrt 05:00");
    await h.tippe('[data-anker="fg.bestaetigen"]', "✓ Bestätigen"); await h.fertig(); const neu = await fahrten();
    soll("base : une Fahrgemeinschaft de plus, 05:00", neu.length === vor + 1 && neu.some((x) => x.abfahrtZeit === "05:00"), { vor, nach: neu.length, status: neu.map((x) => x.status) });
    await h.zurueck(async () => !(await h.dinge()).some((d) => d.id === "vorschlag:pa-fgv-1")); const id = neu.length ? `fahrgemeinschaft:${neu[neu.length - 1].id}` : "—", nach = await h.ding(id);
    soll("au retour : plus de Vorschlag, le trajet attend les Zusagen ou part", !(await h.dinge()).some((d) => d.id === "vorschlag:pa-fgv-1") && /05:00|Testdorf/.test(nach.text), nach.text.slice(0, 260)); await bild("fahrgemeinschaft-bestaetigt");
  },
  /** AU-4.2f : demande → acceptée → elle attend son Tankbeleg. */
  async kraftstoff({ h, kv, soll, bild }) {
    const stand = async () => (await kv("state:fuelreq")).anfragen.find((x) => x.id === "pa-kf-1").status; const vor = await stand();
    await h.auf("prof.kraftstoff"); const f = await h.ding("anfrage:pa-kf-1"); soll("deux décisions possibles, rien d'autre", f.gesten.join() === "Annehmen und Betrag freigeben,Anfrage ablehnen", f.gesten);
    await h.geste("Annehmen und Betrag"); const k = h.p.locator('[data-anfrage="pa-kf-1"][data-anker="kraftstoff.anfrage"]').first(), r = await k.boundingBox(); soll("la demande est sous les yeux", r && r.y > 0 && r.y < h.p.viewportSize().height, r);
    await h.tippe(k.locator('[data-anker="kraftstoff.anfrage.annehmen"]'), "✓ Annehmen"); await bild("kraftstoff-annehmen");
    await h.tippe(k.locator("textarea").first(), "Notiz"); await k.locator("textarea").first().fill("Übung"); await h.tippe(k.locator("button.bst-ok").first(), "✓ Annehmen & senden"); await h.fertig(); const nach = await stand();
    soll("base : eingereicht → angenommen", vor !== nach && /angenommen|genehmigt|freigegeben/.test(nach), { vor, nach });
    const z = await h.zurueck((x) => x && /Tankbeleg/.test(x.text)); soll("au retour, elle attend le Tankbeleg", z.fiche && /Tankbeleg/.test(z.fiche.text) && !z.fiche.gesten.includes("Annehmen und Betrag freigeben"), z); await bild("kraftstoff-beleg");
  },
  /** AU-2.4 et 4.2g : un lit occupé, sa période ; changer la fin recalcule toutes les nuits, un chevauchement est refusé ou dit. */
  async unterkunft({ h, kv, soll, bild }) {
    const alle = async () => (await kv("state:unterkunft")).unterkuenfte, c = (await alle()).find((x) => x.baustelle === ORT.C), a = (await alle()).find((x) => x.name === "Haus Übungsblick");
    await h.auf("prof.unterkunft"); const zwei = await h.ding(`bett:${c.id}:Bett 4`);
    soll("Bett 4 : deux séjours qui se suivent, avec leurs dates", zwei.text.includes(`${ERSATZ.name}: ${tt(T(-2))} bis ${tt(T(-1))}`) && zwei.text.includes(tt(TAG)), zwei.text.slice(0, 300));
    soll("jamais deux gestes contraires pour la même personne", !(zwei.gesten.some((x) => /zurücknehmen/.test(x)) && zwei.gesten.some((x) => /Auszug heute/.test(x))), zwei.gesten); await bild("unterkunft-bett");
    const b = a.belegungen.find((x) => x.bis && x.bis > T(-2)), bett = await h.ding(`bett:${a.id}:${b.bett}`), neu = T(-1); soll("occupé : sa période et le changement possible", bett.text.includes(tt(b.bis)) && bett.gesten.some((x) => /Zeitraum oder Bett anpassen/.test(x)), bett.gesten);
    await h.geste("Zeitraum oder Bett anpassen"); const zeile = h.p.locator('[data-anker="unterkunft.haeuser.karte"] tr', { hasText: b.name }).first(), feld = zeile.locator('input[type="date"]').nth(1);
    await feld.scrollIntoViewIfNeeded(); await feld.fill(neu); await feld.blur(); h.wege.push(`bis ${tt(neu)}`); await h.fertig();
    const j = h.p.locator("[role=dialog] button.btn-prim,[role=alertdialog] button.btn-prim").first(); if (await j.count()) await h.tippe(j, "bestätigen"); await h.fertig();
    const db = (await alle()).find((x) => x.id === a.id).belegungen.find((x) => x.id === b.id); soll("base : la nouvelle fin", db.bis === neu, { vor: b.bis, nach: db.bis });
    const z = await h.zurueck((x) => x && x.text.includes(`bis ${tt(neu)}`)), t = (z.fiche && z.fiche.text) || ""; soll("au retour : la nouvelle période, chaque nuit recalculée", t.includes(`bis ${tt(neu)}`) && t.includes(`${tt(TAG)}: frei`), z); await bild("unterkunft-geaendert");
  },
  /** AU-4.2e : panne → Meldung enregistrée → Kosten geschätzt → l'étape suivante. */
  async fuhrpark({ h, kv, soll, bild }) {
    const e = async () => (await kv("state:fuhrpark")).ereignisse.find((x) => x.id === "pa-fpe-1");
    await h.auf("prof.fuhrpark"); const f = await h.ding("panne:pa-fpe-1"); soll("panne sans Stand : d'abord la Meldung", f.gesten.join() === "Meldung bearbeiten und speichern", f.gesten);
    await h.geste("Meldung bearbeiten"); await h.tippe(h.p.locator('[data-fuhrpark-key="pa-fpe-1"] .kf-item-h button.linkbtn').first(), "✎"); await bild("fuhrpark-meldung"); await h.tippe(h.p.getByRole("button", { name: /Speichern/ }).first(), "Speichern"); await h.fertig();
    soll("base : le cycle est ouvert", (await e()).panneStatus === "gemeldet", (await e()).panneStatus || null);
    const z = await h.zurueck((x) => x && x.gesten.includes("Kosten schätzen")); soll("au retour : « Kosten schätzen »", z.fiche && z.fiche.gesten.join() === "Kosten schätzen", z);
    await h.geste("Kosten schätzen"); await h.p.locator('[data-fuhrpark-key="pa-fpe-1"] input').first().fill("1"); await h.tippe('[data-anker="fuhrpark-panne-schaetzen"]', "Kosten schätzen"); await h.fertig(); soll("base : geschaetzt", (await e()).panneStatus === "geschaetzt", (await e()).panneStatus || null);
    const y = await h.zurueck((x) => x && /an die Leitung/.test(x.gesten.join())); soll("au retour : l'étape suivante", y.fiche && y.fiche.gesten.join() === "Rechnung an die Leitung senden", y); await bild("fuhrpark-panne");
  },
};

