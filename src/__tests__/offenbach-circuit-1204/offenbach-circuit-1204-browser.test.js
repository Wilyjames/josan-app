// ============================================================
//  M10-C2 (04.12.2026) · OFFENBACH — BANC CHROMIUM DU CIRCUIT ENTIER, À L'ÉCRAN, EN 390 ET 1280.
//  plan → LN préparé au modèle InfraGO Büro → correction → signature bureau sur le pad → Freigabe → numéro
//  F/K/L/M-AAAA-NNNN → e-mail (simulé) avec le message standard → Verlauf → Nachtrag-Tracker et LV & Lose.
//  Le passage est joué par offenbach-circuit-1204-browser-lauf.mjs dans un processus à part (gabarit
//  hotfix-ln-papier-3-1113/sicht : app CONSTRUITE, monde PGlite de toutes les migrations, double PostgREST, réseau
//  bloqué hors 127.0.0.1, edge ln-mail simulée sans aucun envoi). Ce fichier JUGE ce que le passage a relevé.
//  Un « it » par étape : une étape qui manque ou casse donne SON rouge (et une entrée dans rapports/C/DEFAUTS.md).
//  DONNÉES INVENTÉES SEULEMENT. Lancer sous le verrou des bancs lourds :
//    /home/user/rapports/banc.sh env TZ=UTC npx vitest run src/__tests__/offenbach-circuit-1204/offenbach-circuit-1204-browser.test.js --maxWorkers=1
//  Variables : OFFENBACH_DIST (app construite, sinon construite ici), OFFENBACH_BILDER (dossier des captures).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bauen } from "./offenbach-circuit-1204-browser-welt.mjs";

const WURZEL = process.cwd();
const DIST = process.env.OFFENBACH_DIST || path.join(process.env.BANK_TMP || os.tmpdir(), "josan-offenbach-circuit-1204-dist");
const BILDER = process.env.OFFENBACH_BILDER || "";
const PROTOKOLL = process.env.OFFENBACH_PROTOKOLL || "";   // facultatif : journal détaillé du passage (mise au point)
const SKRIPT = path.join("src", "__tests__", "offenbach-circuit-1204", "offenbach-circuit-1204-browser-lauf.mjs");
const BREITEN = [1280, 390];
const ADR = { an: "bauueberwacher@example.com", cc: "projektbuero@example.com", absender: "ln-versand@example.com" };
const R = {};

beforeAll(() => {
  bauen(DIST, WURZEL);
  for (const b of BREITEN) {
    const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))) };
    const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--breite", String(b), ...(BILDER ? ["--bilder", BILDER] : []), ...(PROTOKOLL ? ["--protokoll", `${PROTOKOLL}-${b}.txt`] : [])],
      { cwd: WURZEL, env, encoding: "utf8", timeout: 1500000, maxBuffer: 1 << 26 });
    const z = aus.split("\n").find((x) => x.startsWith("ERGEBNIS "));
    R[b] = z ? JSON.parse(z.slice(9)) : { fehler: "kein ERGEBNIS", aus: aus.slice(-2000) };
    if (PROTOKOLL) fs.writeFileSync(`${PROTOKOLL}-${b}.json`, JSON.stringify(R[b], null, 1));
  }
}, 3600000);

// Un défaut prouvé = un cas `defaut` (it.fails) : la suite reste verte et chaque défaut garde son assertion rouge ;
// C2_ROUGE=1 les joue en `it` → ROUGES (preuve). Quand C5 corrige un défaut, son cas devient rouge : le passer en `it`.
// (Même convention que C1, offenbach-circuit-1204-pglite.test.js.)
const defaut = process.env.C2_ROUGE ? it : it.fails;
const st = (b, n) => ((R[b] && R[b].schritte) || {})[n] || { ok: false, fehler: "étape non relevée" };
const NR = /^[FKLM]-\d{4}-\d{4}$/;

for (const b of BREITEN) {
  describe(`Offenbach · circuit à l'écran · ${b} px`, () => {
    it("① la Leitung enregistre la lettre LN proposée (F, K, L) dans le projet", () => {
      for (const x of ["F", "K", "L"]) {
        const s = st(b, `1-buchstabe-${x}`);
        expect(s.ok, JSON.stringify(s)).toBe(true);
        expect(s.vorschlag, `proposition ${x}`).toBe(x);
        expect(s.gespeichert, `lettre ${x} en base`).toBe(x);
      }
    });
    defaut("DEFAUT D-C2-4 · ① la Leitung règle le LN-Versand du projet (Absender + Testmail, zuständig, An/CC, Versand aktiv)", () => {
      const s = st(b, "1-versand-einstellungen");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      const u = st(b, "1-versand-einstellungen-ursache");   // la cause, prouvée en SQL sous la Leitung (voir DEFAUTS.md D-C2-4)
      expect.soft(u.wiePostgrest && u.wiePostgrest.ok, `D-C2-4 · upsert tel que PostgREST le forme : ${JSON.stringify(u.wiePostgrest)} ; sans projekt_key dans le SET : ${JSON.stringify(u.ohneSchluessel)}`).toBe(true);
      expect(s.abs, "Absender + Testmail").toEqual([{ adresse: ADR.absender, testmail_status: "ok" }]);
      const f = (s.einst || []).find((e) => e.projekt_key === "banc-g990000010") || {};
      expect(f.zustaendig, "zuständig").toBe(ADR.absender);
      expect(f.an, "An").toEqual([ADR.an]);
      expect(f.cc, "CC").toEqual([ADR.cc]);
      expect(f.aktiv, "Versand aktiv").toBe(true);
    });
    it("② le plan est à l'écran (semaine cible) et la Leitung voit les LN préparés au modèle InfraGO Büro, numérotés F/L-AAAA-0001", () => {
      const e = st(b, "2-plan-el");
      expect(e.ok, JSON.stringify(e)).toBe(true);
      expect(e.kSichtbar, "Kasten K dans le plan").toBe(true);
      const s = st(b, "2-plan-leitung");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect((s.planFolger || []).length, "passage [planFolger]").toBeGreaterThan(0);
      for (const x of ["F", "L"]) {
        const ln = s.lns && s.lns[x];
        expect(ln, `LN ${x} préparé`).toBeTruthy();
        expect(ln.vorlage, `modèle ${x}`).toBe("LNW-INFRAGO");
        expect(ln.lnNummer, `numéro ${x}`).toMatch(new RegExp(`^${x}-\\d{4}-0001$`));
      }
    });
    defaut("DEFAUT D-C2-1 · ② le LN préparé sur l'appareil de l'Einsatzleitung (celle qui planifie) reçoit son numéro K-AAAA-0001", () => {
      const e = st(b, "2-plan-el");
      expect(e.ok, JSON.stringify(e)).toBe(true);
      expect(e.ln, "LN K préparé").toBeTruthy();
      expect(e.ln.vorlage).toBe("LNW-INFRAGO");
      expect(String(e.ln.lnNummer), `ln_nummer_ziehen : ${JSON.stringify(e.nummerRufe)}`).toMatch(/^K-\d{4}-0001$/);
    });
    it("③ le LN-Manager ouvre le LN F préparé : zones « LN-Management » (bureau) et Auftraggeber (Bauüberwacher)", () => {
      const s = st(b, "3-ln-oeffnen");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      const zonen = (s.zonen || []).map((z) => z.zone);
      expect(zonen, "zone bureau").toContain("ln_management");
      expect(zonen, "zone Bauüberwacher (complément 6 : il signe toujours)").toContain("auftraggeber");
    });
    it("③ correction (Bearbeiten) : la cellule corrigée enregistrée, le numéro gardé", () => {
      const s = st(b, "3-korrektur");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.zellWert, "cellule corrigée enregistrée").toBe(true);
      expect(s.nach.lnNummer, "numéro gardé").toBe(s.vor.lnNummer);
    });
    defaut("DEFAUT D-C2-5 · ③ règle d'or (OF-1, bueroFreigabeRefus) : la Freigabe d'un LN Büro est refusée tant que le bureau n'a pas signé", () => {
      const s = st(b, "3-freigabe-vor-unterschrift");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.unterschriftenVor || (s.ln && s.ln.unterschriften) || [], "pas encore signé").not.toContain("ln_management");
      const libere = !!(s.lnMail && s.lnMail.freigegeben) || (s.entscheidungen || []).some((e) => e.art === "freigabe");
      expect(libere, `Freigabe acceptée sans signature (D-C2-5) : ${JSON.stringify({ ln: s.ln, entscheidungen: s.entscheidungen, lnMail: s.lnMail, refus: s.refus, meldungen: s.meldungen })}`).toBe(false);
    });
    it("③ signature bureau sur le pad (zone LN-Management)", () => {
      const s = st(b, "3-unterschrift-pad");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.signiert, JSON.stringify(s)).toBe(true);
    });
    it("③ Freigabe après la signature : décision freigabe sur la version, PDF figé, LN libéré pour l'envoi", () => {
      const s = st(b, "3-freigabe");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.letzte && s.letzte.art, JSON.stringify(s.entscheidungen)).toBe("freigabe");
      expect(s.letzte && s.letzte.dateiId, "PDF figé de la Freigabe").toBeTruthy();
      expect(s.lnMail && s.lnMail.freigegeben, JSON.stringify(s.lnMail)).toBe(true);
    });
    it("③ numéro F-AAAA-NNNN : sur le LN, à l'écran (LN-Versand), et le PDF libéré part sous ce nom", () => {
      const s = st(b, "3-nummer-pdf");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.nummer, "numéro").toMatch(NR);
      expect(s.jahr, "année").toBe(String(R[b].periode.jahr));
      expect(s.pdf && s.pdf.kopf, "PDF figé").toBe("%PDF-");
      // le texte du PDF n'est pas cherchable (polices en glyphes) : le numéro est jugé par le nom de la pièce et l'écran
      const v = st(b, "4-versenden");
      expect((v.verlauf || []).some((z) => z.includes(s.nummer)), `écran LN-Versand : ${JSON.stringify(v.verlauf)}`).toBe(true);
      expect(v.mail && v.mail.anhaenge && v.mail.anhaenge[0] && v.mail.anhaenge[0].name, "pièce").toBe(`${s.nummer}.pdf`);
    });
    // M40-R17 (05.12), décision M10 119 : D-C2-3 est corrigé par la pose de M3 b00df8f9fd (lnb voit Projekte :
    // 20261204400000 + roles.js, décision 106 ; c'est la migration 20261204400000 seule qui le fait passer, roles.js seul ne change rien)
    // — l'`it.fails` passait en 390 et en 1280 ; durci en `it`, assertions inchangées (hier : defaut)
    it("DEFAUT D-C2-3 · ④ le LN-Manager atteint l'écran LN-Versand (Vorschau, « Jetzt versenden », « Erneut senden »)", () => {
      const s = st(b, "4-lnb-erreicht-versand");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.erreicht, `menu lnb : ${JSON.stringify(R[b].lnbMenue)}`).toBe(true);
    });
    it("④ Vorschau avec le vrai LN : objet [LN F-…], message standard rempli", () => {
      const s = st(b, "4-vorschau");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      const nr = st(b, "3-nummer-pdf").nummer;
      const echt = (s.vorschauen || []).find((v) => v.includes(`[LN ${nr}]`));
      expect(echt, JSON.stringify(s.vorschauen)).toBeTruthy();
      expect(echt).not.toMatch(/\{[A-Za-z-]+\}/);
    });
    it("④ e-mail (Graph simulé) : UN message, objet [LN F-…], message standard, destinataires saisis, le PDF en pièce", () => {
      const s = st(b, "4-versenden");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.anzahl, JSON.stringify({ fehler: s.fehler, betreffs: s.alleBetreffs })).toBe(1);
      const m = s.mail; const nr = st(b, "3-nummer-pdf").nummer;
      expect(m.absender).toBe(ADR.absender);
      expect(m.betreff).toContain(`[LN ${nr}]`);
      expect(m.betreff).toContain("Leistungsnachweise");
      expect(m.text).toContain("Sehr geehrte Damen und Herren");
      expect(m.text).not.toMatch(/\{[A-Za-z-]+\}/);
      expect(m.an).toEqual([ADR.an]); expect(m.cc).toEqual([ADR.cc]);
      expect(m.anhaenge.length, "une pièce").toBe(1);
      expect(m.anhaenge[0].kopf, "pièce = PDF").toBe("%PDF-");
    });
    it("④ idempotence : un second « Jetzt versenden » n'envoie rien", () => {
      const s = st(b, "4-zweites-versenden");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.neu).toBe(0);
    });
    it("⑤ Verlauf : liste « Versendet » de l'écran LN-Versand et badge du LN", () => {
      const v = st(b, "4-versenden");
      expect((v.verlauf || []).some((z) => z.includes("versendet")), JSON.stringify(v.verlauf)).toBe(true);
      const s = st(b, "4-badge-nach-versand");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.badge, "badge").toContain("versendet");
    });
    defaut("DEFAUT D-C2-6 (= C3 D-C3-10, C1-D6) · ⑤ Verlauf : l'envoi est tracé (« LN per E-Mail versendet ») au Verlauf de l'app ou du LN", () => {
      const a = st(b, "4-verlauf-app"); const d = st(b, "4-badge-nach-versand");
      expect(a.ok, JSON.stringify(a)).toBe(true);
      expect(!!(a.erwaehnt || d.verlaufErwaehnt), JSON.stringify({ app: a.auszug, ln: d.verlauf })).toBe(true);
    });
    it("⑥ Nachtrag-Tracker et LV & Lose : case Nachtrag-Modell, vues du modèle, 3 positions témoins du LV", () => {
      const s = st(b, "5-lv-lose");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.gespeichert, "case enregistrée").toBe(true);
      for (const v of ["Cockpit", "Alarm-Zentrale", "Nachträge", "NT-Antrag", "LV", "Parameter"]) expect(s.ansichten, v).toContain(v);
      expect(s.losKnopf, "vue Los").toBeTruthy();
      expect(s.positionen, "positions du LV").toBe(3);
    });
    defaut("DEFAUT D-C2-7 (= C4 D1, C1-D1) · ⑥ le LN Büro libéré et envoyé arrive dans le Los du Tracker (DEFAUTS.md D1, constaté à l'écran)", () => {
      const s = st(b, "5-lv-lose");
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.lnImLos, `Los : ${s.losAuszug}`).toBe(true);
    });
    defaut("DEFAUT D-C2-2 (= C1-D3) · scénario B : la lettre posée APRÈS la préparation — le LN M reçoit son numéro", () => {
      const a = st(b, "6-buchstabe-M-spaet"); const s = st(b, "6-nummer-nachgeholt");
      expect(a.ok && a.gespeichert === "M", JSON.stringify(a)).toBe(true);
      expect(s.ok, JSON.stringify(s)).toBe(true);
      expect(s.ln, "LN M préparé").toBeTruthy();
      expect(String(s.ln.lnNummer), JSON.stringify(s.ln)).toMatch(/^M-\d{4}-\d{4}$/);
    });
    it("géométrie : aucun débordement horizontal sur les écrans du circuit", () => {
      const g = (R[b] && R[b].geometrie) || [];
      expect(g.length, "écrans mesurés").toBeGreaterThan(5);
      console.log("C2-GEOMETRIE", b, JSON.stringify(g));
      expect(g.filter((x) => x.scroll > 0), JSON.stringify(g)).toEqual([]);
    });
    it("réseau : aucune requête hors 127.0.0.1 (aucun envoi réel)", () => {
      expect(R[b].fremdAlle, "sorties").toEqual([]);
    });
  });
}
