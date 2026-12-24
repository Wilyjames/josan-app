// Z0 · 24.12.2026 — le matin de l'Administrator. Monde inventé : aucune personne, aucune adresse réelles.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { einladungen, kopfSatz, serverBild, taktVon, versandBild } from "../bild.js";
import { AdminMorgenAnsicht } from "../AdminMorgen.jsx";
import { SERVER_JOBS } from "../../../v2/ansicht/ueberwachung/register.js";
import { ansichtenVon } from "../../../../lib/roles.js";

const JETZT = Date.parse("2030-01-10T07:00:00Z"), vorH = (h) => new Date(JETZT - h * 3600000).toISOString();
const k = (id, o = {}) => ({ id, email: `${id}@beispiel.invalid`, role: "mitarbeiter", mitarbeiter_id: null, aktiv: true, confirmed: false, created_at: vorH(240), ...o });
const E = (konten, o) => einladungen(konten, { jetzt: JETZT, ...o });
const jobs = (o = {}) => ({ quellen: [], jobs: SERVER_JOBS.map((name) => ({ name, zeitplan: "17 1 * * *", aktiv: true, zuletzt: vorH(5), status: "succeeded", ...(o[name] || {}) })) });
const S = (o) => serverBild(jobs(o), { jetzt: JETZT });

describe("Einladungen", () => {
  it("seulement qui n'a jamais répondu, le plus ancien d'abord ; ni un compte bloqué, ni un compte actif", () => {
    const l = E([k("a", { created_at: vorH(30) }), k("b"), k("c", { confirmed: true }), k("d", { aktiv: false }), k("e", { created_at: vorH(2) })]);
    expect(l.map((x) => [x.id, x.lage, x.tage])).toEqual([["b", "alt", 10], ["a", "alt", 1], ["e", "frisch", 0]]);
  });
  it("un renvoi du Verlauf compte : le lien est neuf", () => {
    const [x] = E([k("a")], { verlauf: [{ aktion: "einladung_erneut_gesendet", ref: JSON.stringify({ userId: "a" }), ts: vorH(3) }, { aktion: "rollen_geaendert", ref: "{", ts: vorH(1) }] });
    expect([x.lage, x.tage]).toEqual(["frisch", 0]);
  });
  it("une autre adresse dans l'Akte, ou une Akte sortie : pas de renvoi dans le vide", () => {
    const mitarbeiter = [{ id: "m1", name: "Ada Beispiel", email: "neu@beispiel.invalid" }, { id: "m2", name: "Bo Muster", email: "b@beispiel.invalid", austritt: "2029-12-01" }];
    const l = E([k("a", { mitarbeiter_id: "m1" }), k("b", { mitarbeiter_id: "m2" })], { mitarbeiter });
    expect(l.map((x) => [x.name, x.lage])).toEqual([["Ada Beispiel", "adresse"], ["Bo Muster", "akte"]]);
  });
  it("pas lu, ou le serveur ne sait pas qui s'est connecté : null, jamais une liste", () => {
    expect(E(null)).toBe(null); expect(E([k("a", { statusUnbekannt: true })])).toBe(null); expect(E([])).toEqual([]);
  });
});

describe("Server", () => {
  it("tout tourne : rien à dire", () => { const b = S(); expect(b.sicherung.grund).toBe(null); expect(b.steht).toEqual([]); });
  it("la sauvegarde : en échec, manquée, ou sans trace", () => {
    expect(S({ "sicherung-taeglich": { status: "failed" } }).sicherung).toMatchObject({ grund: "fehlgeschlagen", rot: true });
    expect(S({ "sicherung-taeglich": { zuletzt: vorH(29) } }).sicherung).toMatchObject({ grund: "läuft nicht mehr", rot: true });
    expect(S({ "sicherung-taeglich": { zuletzt: null, status: null } }).sicherung).toMatchObject({ grund: "ohne Lauf", rot: true });
    expect(S({ "sicherung-taeglich": { status: "running", zuletzt: vorH(0) } }).sicherung).toMatchObject({ grund: "läuft gerade", rot: false });
  });
  it("les tâches : échec et silence en rouge, éteintes ensuite ; une tâche hebdomadaire sans trace n'est pas accusée", () => {
    const b = S({ "push-uhr": { zeitplan: "* * * * *", zuletzt: vorH(3) }, "ln-mail": { status: "failed" }, "waechter-uhr": { aktiv: false }, "papierkorb-frist": { zeitplan: "35 5 * * 1", zuletzt: null, status: null } });
    expect(b.steht.map((x) => [x.id, x.grund, x.rot])).toEqual(expect.arrayContaining([["push-uhr", "läuft nicht mehr", true], ["ln-mail", "fehlgeschlagen", true], ["waechter-uhr", "ausgeschaltet", false]]));
    expect(b.steht).toHaveLength(3); expect(b.steht[2].id).toBe("waechter-uhr");
  });
  it("refusé ou pas lu : null", () => { expect(serverBild({ fehler: true })).toBe(null); expect(serverBild({ quellen: [], jobs: null })).toBe(null); });
  it("l'horaire d'un job", () => { expect(["* * * * *", "*/15 * * * *", "9-59/15 * * * *", "7,22 * * * *", "17 1 * * *", "35 5 * * 1", "x"].map(taktVon)).toEqual([60000, 900000, 900000, 3600000, 86400000, null, null]); });
});

describe("Versand", () => {
  const v = (id, status, periode = "2030-W01") => ({ id, projekt_key: "p", periode_schluessel: periode, status, angelegt_am: vorH(5) });
  it("un échec remplacé par un envoi réussi n'attend plus", () => {
    expect(versandBild({ versand: [v(1, "fehler"), v(2, "gesendet"), v(3, "fehler", "2030-W02")], absender: [{ testmail_status: "abgelehnt" }, { testmail_status: "ok" }] })).toMatchObject({ fehler: [{ id: "3", periode: "KW 2" }], absender: 1 });
    expect(versandBild(null)).toBe(null);
  });
});

describe("La ligne et le bloc", () => {
  it("dit ce qui attend, et ce qui n'est pas lu", () => {
    expect(kopfSatz({ konten: undefined, server: undefined })).toEqual({ text: "wird gelesen …", rot: false });
    expect(kopfSatz({ konten: E([k("a"), k("b")]), server: S(), versand: false })).toEqual({ text: "2 Einladungen warten · Server läuft", rot: false });
    expect(kopfSatz({ konten: null, server: S({ "sicherung-taeglich": { status: "failed" }, "ln-mail": { status: "failed" } }), versand: null })).toEqual({ text: "Sicherung prüfen · 1 Aufgabe steht · Einladungen, Versand: nicht gelesen", rot: true });
  });
  const html = (o) => renderToStaticMarkup(<AdminMorgenAnsicht offen={[]} server={S()} versand={false} geh={() => {}} senden={() => {}} {...o} />);
  it("« Erneut senden » par personne ; après l'envoi, la réponse à sa place", () => {
    const offen = E([k("a"), k("b")]);
    expect(html({ offen }).match(/data-geste="admin-erneut"/g)).toHaveLength(2);
    const h = html({ offen, antwort: { a: { gut: true, text: "Neuer Link gesendet." } } }); expect(h.match(/data-geste="admin-erneut"/g)).toHaveLength(1); expect(h).toContain("Neuer Link gesendet.");
  });
  it("pas lu n'est jamais « alles gut »", () => { const h = html({ offen: null, server: null, versand: null }); expect(h.match(/nicht gelesen/g)).toHaveLength(3); expect(h).not.toContain("Alle"); });
  it("chaque bouton mène à un écran que l'Administrator ouvre déjà", () => { const da = ansichtenVon("master"); for (const w of ["konto", "stamm", "diagnose", "projekte"]) expect(da).toContain(w); });
});
