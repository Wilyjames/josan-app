// C2-KONZEPT · 22.12.2026 — les six gestes de la fiche, dans TOUS les bâtiments (planspiel:fiche_sechs_gesten_1222). Mondes INVENTÉS.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
vi.mock("../../../../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => /^josan:wissen_(voll|kette)_1213$/.test(k) }));
import { frageStellen } from "../../../../../../lib/assistent/faktenraum.js";
import { Fiche } from "../bild/Fiche.jsx";
import { Sechs } from "../bild/Sechs.jsx";
import { SECHS, sechsVon } from "../sechs1222.js";
import { zumZeichnen } from "../uebernehmen.js";
import { ORTE } from "./_orte.js";
import { FICHE_SECHS_SCHALTER, ficheSechsAn, josanZum, sechsFuer, sechsHier, wennAn, wennZum, wunschEinloesen } from "../../../../host/ficheSechs1222.js";
import { modell1222Fertig } from "../../../../host/innenModell1222.js";
import { startFrageLegen, startFrageNehmen } from "../../../../../assistent/startFrage.js";

const LISTE = Object.keys(ORTE).map((ort) => { const M = zumZeichnen(ORTE[ort]()); return [ort, M, new Map(M.objekte.map((o) => [o.id, o]))]; }).filter(([, M]) => M.objekte.length);
const ORT = { titel: "Probehaus" }, KW = "2026-W52", OPT = { ort: ORT, kw: KW, wennAn: true, josan: true };
const nichts = () => {}, text = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/\s+/g, " ");
const fiche = (F, je, sechs) => renderToStaticMarkup(<Fiche F={F} je={je} onWahl={nichts} onZiel={nichts} zu={nichts} vorher={nichts} oeffnen={nichts} {...(sechs ? { sechs, ort: ORT, kw: KW } : {})} />);
const finde = (ort, id) => { const [, M, je] = LISTE.find(([o]) => o === ort); return [M.objekte.find((o) => o.id === id), je]; };
afterEach(() => vi.unstubAllGlobals());

it("au moins dix bâtiments ont des objets à montrer", () => { expect(LISTE.length).toBeGreaterThanOrEqual(10); });
describe.each(LISTE)("%s", (ort, M, je) => {
  it("chaque objet : les mêmes six gestes, tous avec une réponse lisible, sans mot technique ni promesse", () => {
    for (const o of M.objekte) {
      const h = fiche(o, je, { verlauf: true, josan: true }); expect([...h.matchAll(/data-geste6="(\w+)"/g)].map((x) => x[1]), o.id).toEqual(SECHS.map((s) => s.id));
      expect(h.indexOf("Was fehlt?") < 0 ? 0 : h.indexOf("Was fehlt?"), o.id).toBeLessThan(h.indexOf("data-sechs"));   // les cinq réponses d'abord
      for (const s of SECHS) {
        const r = renderToStaticMarkup(<Sechs F={o} je={je} sechs={{ verlauf: true, josan: true }} ort={ORT} kw={KW} onWahl={nichts} vorher={nichts} oeffnen={nichts} start={s.id} />), t = text(r.slice(r.indexOf("data-antwort6")));
        expect(t.length, `${o.id} ${s.id}`).toBeGreaterThan(s.name.length + 12); expect(t, `${o.id} ${s.id}`).not.toMatch(/undefined|\bnull\b|NaN|\[object|\d{4}-\d{2}-\d{2}|\.\./); expect(r).not.toContain("<select");
      }
    }
  });
  it("« Warum? » : quatre pas, de la valeur à sa source ; tout objet nommé existe ; « Was wäre, wenn? » : un choix, ou la raison", () => {
    for (const o of M.objekte) {
      const A = sechsVon(o, je, OPT); expect(A.warum.map((s) => s.id)).toEqual(["zahl", "schicht", "tatsache", "quelle"]); expect(A.warum[3].texte.join(" ")).toContain("Probehaus, KW 52");
      for (const x of [...A.stunden, ...A.warum.flatMap((s) => s.objekte), ...A.wirkung.gruppen.flatMap((g) => g.objekte)]) { expect(je.has(x.id)).toBe(true); expect(x.id).not.toBe(o.id); }
      expect(!!A.wenn.wahl.length).toBe(!A.wenn.grund); expect(new Set(A.wenn.wahl.map((w) => w.text)).size).toBe(A.wenn.wahl.length); if (A.wenn.grund) expect(A.wenn.stattdessen === null && (o.verantwortlich || o.gesten.length)).toBeFalsy();
      for (const w of A.wenn.wahl) expect(["person", "fahrzeug", "baustelle", "bett", "nachweis"]).toContain(w.wunsch.frage);
      const h = A.stunden.map((x) => x.stunden ?? -1); expect(h).toEqual([...h].sort((a, b) => b - a));
    }
  });
  it("« Frage an Josan » : chaque phrase est reconnue par l'assistant existant", () => {
    const welt = { data: { weeks: [], stammdaten: {} }, jetzt: new Date("2026-12-22T08:00:00Z") }, alle = new Set(M.objekte.flatMap((o) => sechsVon(o, je, OPT).josan));
    expect(alle.size).toBeGreaterThan(0); expect([...alle].filter((f) => { const r = frageStellen(f, { drole: "chefin", person: { name: "Probe Eins" } }, welt); return !r.erkannt || r.refus || r.praezisierung; })).toEqual([]);
  });
  it("AUS : la fiche d'hier, sans un bouton de plus", () => { for (const o of M.objekte) { const h = fiche(o, je, null); expect(h).not.toMatch(/geste6|el-sechs|data-sechs/); } });
});

describe("ce que disent les réponses", () => {
  it("une Schicht bloquée : le fait qui l'arrête, elle-même comme Schicht, ses personnes et son chantier à rejouer", () => {
    const [o, je] = finde("wochenplan", "schicht:2026-12-14:0-3"), A = sechsVon(o, je, OPT);
    expect(A.warum[1].selbst).toBe("Gleis Nord, 17.12.2026, 07:00–15:30"); expect(o.stunden).toBeGreaterThan(0); expect(A.warum[2].texte).toEqual(["Doppelt eingeteilt: Bert Beispiel, gleichzeitig auf Weiche West.", "Noch offen: Bestätigt: 1 von 2 · Material: Warnleuchte (nicht geliefert)."]); expect(A.kurz.join(" ")).toContain(`${o.stunden} Std. hängen daran.`);
    expect(A.wenn.wahl.map((w) => w.wunsch.frage)).toEqual(["person", "baustelle"]); expect(A.wenn.wahl[0].wunsch.ref).toBeNull(); expect(A.wenn.wahl[1].text).toBe("Gleis Nord fällt weg"); expect(A.josan[0]).toBe("Wer arbeitet am 17.12.2026?");
  });
  it("une Rechnung ne se rejoue pas : pourquoi, et le geste possible ; la preuve absente reste « nicht gelesen »", () => {
    const [o, je] = finde("finanzen", "rechnung:R-1"), A = sechsVon(o, je, OPT); expect(A.wenn.wahl.map((w) => w.wunsch.frage)).not.toContain("person");
    const r = sechsVon({ ...o, links: [] }, je, OPT).wenn; expect(A.warum[2].texte).toEqual(["1.190,00 € offen, 21 Tage überfällig.", "Nicht erfüllt: Zahlung vollständig."]);
    expect(r.grund).toMatch(/^Dieser Eintrag lässt sich nicht durchspielen\./); expect(r.stattdessen).toBe("Möglich ist: Rechnung im Rechnungsausgang öffnen.");
    const [n, jn] = finde("kommunikation", "nachricht:2"); expect(sechsVon(n, jn, OPT).warum[3].texte[0]).toBe("Nachweis: nicht gelesen.");
    expect(sechsVon(o, je, { ...OPT, wennAn: false }).wenn).toMatchObject({ wahl: [], grund: "Das Durchspielen ist gerade nicht eingeschaltet." });
  });
  it("la semaine n'est dite qu'une fois ; le nom d'un chantier s'arrête à ses deux-points", () => {
    const [o, je] = finde("wochenplan", "schicht:2026-12-14:0-3"); expect(sechsVon(o, je, { ...OPT, ort: { titel: "Wochenplan KW 52" } }).warum[3].texte.join(" ")).toContain("Gelesen in: Wochenplan KW 52.");
    expect(sechsVon({ ...o, name: "BÜ Probe: 1 Person ohne Fahrt", links: [] }, je, OPT).wenn.wahl.map((w) => w.text)).toEqual(["BÜ Probe fällt weg"]);
  });
  it("les heures sont comptées une fois ; une heure absente n'est jamais 0", () => {
    const s = (id, stunden) => ({ id, art: "schicht", name: id, zustand: "ok", links: ["a:1"], stunden, bedingungen: [], gesten: [] }), o = { id: "a:1", art: "projekt", name: "P", zustand: "offen", links: ["s:1"], stunden: null, bedingungen: [], gesten: [], fuenf: {} };
    const je = new Map([o, s("s:1", 8), s("s:2", null)].map((x) => [x.id, x])), w = sechsVon(o, je, OPT); expect([w.wirkung.stunden, w.wirkung.ohneStunden]).toEqual([8, 1]); expect(w.stunden.map((x) => x.stunden)).toEqual([8, null]);
  });
});

describe("l'hôte", () => {
  it("la clé : AUS → rien ; AN → seulement les écrans ouverts à ce profil ; le modèle de l'intérieur ne porte `sechs` que AN", async () => {
    expect(ficheSechsAn(() => { throw new Error("x"); })).toBe(false); expect(sechsFuer(["verlauf"], () => false)).toBeNull(); expect(sechsFuer(["verlauf"], (k) => k === FICHE_SECHS_SCHALTER)).toEqual({ verlauf: true, josan: false });
    const f = { PL_APP: { _profil: "chefin" } }; expect(sechsHier(f, () => false)).toBeNull(); expect(sechsHier(f, () => true)).toEqual({ verlauf: true, josan: true }); expect(sechsHier({}, () => true)).toEqual({ verlauf: false, josan: false });
    const m = { titel: "Finanzen", modell1222: ORTE.finanzen() }, opt = { rechte: ["finanzen", "assistent"], profil: "chefin", heute: "2026-12-22", kw: KW, offen: () => true };
    expect("sechs" in (await modell1222Fertig({ domaene: "finanzen" }, m, {}, { ...opt, an: () => false })).modell1222).toBe(false);
    expect((await modell1222Fertig({ domaene: "finanzen" }, m, {}, { ...opt, an: () => true })).modell1222.sechs).toEqual({ verlauf: false, josan: true });
  });
  it("« Was wäre, wenn? » : ferme le bâtiment, ouvre la simulation unique avec le vœu ; sans elle : rien", () => {
    const ruf = [], merk = { ereignisse: [1] }, f = { PL_APP: { wennSim: { merk, liste: () => [], montieren: (e) => ruf.push(["m", e]) } }, PL: { ruf: (...a) => ruf.push(a) }, PL_SEITE: { innenZu: () => ruf.push("zu") } };
    expect(wennAn(f)).toBe(true); expect(wennZum({ frage: "person", ref: "m1", montag: "2026-12-21" }, f)).toBe(true); expect(ruf).toEqual([["m", null], "zu", ["frage", "wenn"]]); expect(merk.montag).toBe("2026-12-21");
    expect(wennAn({ PL_APP: { wennSim: { merk } } })).toBe(false); expect(wennZum({ frage: "person" }, {})).toBe(false);
  });
  it("le vœu : par id, par nom s'il est unique ; introuvable : la question seule et la phrase", () => {
    const X = { ereignis: (art, ref) => ({ id: `${art}:${ref}`, art, ref }), auswahl: () => ({ gelesen: true, eintraege: [{ id: "f1", name: "XX-TE 1" }, { id: "f2", name: "XX-TE 2" }, { id: "f3", name: "XX-TE 2" }] }) }, b = { gelesen: true };
    const los = (wunsch, bb = b) => { const m = { wunsch, ereignisse: ["alt"] }; return [wunschEinloesen(m, bb, X), m]; };
    expect(los({ frage: "fahrzeug", ref: "f1" })[1].ereignisse[0].ref).toBe("f1"); expect(los({ frage: "fahrzeug", ref: "x", name: "XX-TE 1" })[1].ereignisse[0].ref).toBe("f1");
    const [, m] = los({ frage: "fahrzeug", ref: "x", name: "XX-TE 2" }); expect(m.ereignisse).toEqual([]); expect(m.hinweis).toMatch(/^XX-TE 2 kommt in dieser Woche/); expect(m.frage).toBe("fahrzeug");
    const [ok, w] = los({ frage: "fahrzeug", ref: "f1" }, { gelesen: false }); expect(ok).toBe(false); expect(w.wunsch).toBeTruthy(); expect(w.ereignisse).toEqual(["alt"]);
  });
  it("« Frage an Josan » : la phrase est déposée, l'écran de l'assistant s'ouvre ; refusé : rien ne reste", () => {
    const wo = []; startFrageLegen(""); expect(josanZum("Was droht?", (p) => { wo.push(p); return true; })).toBe(true); expect(wo).toEqual(["/assistent"]); expect(startFrageNehmen(Date.now(), (g) => g())).toBe("Was droht?");
    expect(josanZum("Was droht?", () => false)).toBe(false); expect(startFrageNehmen()).toBe("");
  });
  it("aucune écriture, aucun stockage", () => { for (const p of ["lesen/innen/modell1222/sechs1222.js", "lesen/innen/modell1222/bild/Sechs.jsx", "host/ficheSechs1222.js"]) expect(fs.readFileSync(`src/modules/planspiel1215/${p}`, "utf8")).not.toMatch(/supabase|localStorage|sessionStorage|fetch\(|\.(insert|upsert|update|delete)\(/); });
});
