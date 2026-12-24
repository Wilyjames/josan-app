// ============================================================
//  Z1 HOTFIX 5 (13.12.2026) — « Konten prüfen » (verwaltung:konten_hotfix_1213). Logique pure + rendu statique.
//  Monde : la répartition agrégée de prod relevée par Z1, personnes INVENTÉES (konten-hotfix-1213-faelle.js).
//   ① la clé : AUS par défaut (absente, « aus », « AN », illisible) ; AN seulement sur « an »
//   ② AUS = l'écran d'hier à l'octet : les six ajouts de StammdatenSchirm.jsx ramenés → empreinte du fichier
//      d'avant (095a96c556) ; chaque ajout est gardé par la clé (khfAn / khfPruefung)
//   ③ la règle du compte de test (une seule) ; la règle de l'app (eigeneAkte) ; G11 sous la clé
//   ④ les décomptes : 1 orphelin, 2 fiches à deux comptes (4 marques), 17 sans accès, comptes de test ignorés
//   ⑤ le rendu : titres et textes allemands, aucun <select>, aucun input date, chiffres calculés, feuille aux jetons
//   ⑥ les refus du serveur en allemand (jamais le mot brut)
// ============================================================
import fs from "node:fs"; import { MA3_STAMM } from "../../../__tests__/_ma3-nicht-gelesen-1223.js"; import { vorA3 } from "../../../__tests__/t36/_a3-1223-stamm.js";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { nichtVerknuepft } from "../kontoFix1208.js";
import { KONTEN_HOTFIX_1213, kontenHotfixAn, istTestkonto, nieAngemeldet, appAkte, appNichtVerknuepft, kontenPruefung,
  aktenSuchen, kontoAnzeige, kontenFehlerText, FEHLER_ALLGEMEIN, ficheAktiv } from "../kontenHotfix1213.js";
import KontenPruefung from "../KontenPruefung.jsx";
import { KONTEN_PRUEFUNG_CSS } from "../kontenPruefungStil.js";
import { ROLLEN16_STAMM_TEXT } from "../../../__tests__/t36/_1223-rollen16-stamm.js"; import { KONTEN_HOTFIX_1213_STAMM_TEXT } from "../../../__tests__/t36/_1213-konten-stamm.js"; import { P6_MAIL_1223_STAMM_TEXT } from "../../../__tests__/t36/_1223-p6-mail-stamm.js"; import { MA_ANLAGE_1218_STAMM_TEXT } from "../../../__tests__/t36/_1218-ma-anlage-stamm.js";   /* 18.12 PRIORITÄT 1 : stammdaten:ma_anlage_1218 (AUS) */
import { C4_NULL_1223_STAMM_TEXT } from "../../../__tests__/t36/_c4-null-1223-stamm.js"; import { WAS_FEHLT_1223_STAMM_TEXT } from "../../../__tests__/t36/_1223-was-fehlt-stamm.js";   // C2-EINSTELLEN 8 (AUS)
import { welt, HEUTE } from "./konten-hotfix-1213-faelle.js";

const SCHIRM = fs.readFileSync(path.join(process.cwd(), "src/modules/stammdaten/StammdatenSchirm.jsx"), "utf8");
const VORHER_SHA = "0de4f601feac2f4ac3f2310fa8bca9ffff011fd6eb181dbf4bcd5dd860274265";   // StammdatenSchirm.jsx @095a96c556
afterEach(() => schalterLeserSetzen(null));

describe("① la clé", () => {
  it("AUS par défaut ; AN seulement sur « an »", () => {
    expect(KONTEN_HOTFIX_1213).toBe("verwaltung:konten_hotfix_1213");
    schalterLeserSetzen(null); expect(kontenHotfixAn()).toBe(false);
    for (const w of ["aus", "AN", "true", true, 1]) { schalterLeserSetzen(() => ({ [KONTEN_HOTFIX_1213]: w })); expect(kontenHotfixAn()).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(kontenHotfixAn()).toBe(false);
    schalterLeserSetzen(() => ({ [KONTEN_HOTFIX_1213]: "an" })); expect(kontenHotfixAn()).toBe(true);
  });
});

describe("② AUS = l'écran d'hier, à l'octet", () => {
  it("les six ajouts ramenés, StammdatenSchirm.jsx est le fichier d'avant (empreinte)", () => {
    let s = SCHIRM; { const neu = "!!(vwFn.laedt||vwFn.lesefehler||vwFn.ohneWert)"; expect(s.split(neu).length - 1).toBe(2); s = s.split(neu).join("!!vwFn.laedt"); }   // S2 24.12 : nicht gelesene Verwaltung zählt nicht als « Funktion fehlt »
    for (const r of MA3_STAMM) { expect(s.split(r.neu).length - 1, r.neu.slice(0, 60)).toBe(r.anzahl); s = s.split(r.neu).join(r.alt); } s = vorA3(s);   // 23.12 : A3-PERSONAL ramené d abord
    for (const { neu } of WAS_FEHLT_1223_STAMM_TEXT) { expect(s.split(neu).length - 1, neu.slice(0, 60)).toBe(1); s = s.split(neu).join(""); }   // 23.12 : « was fehlt » (clé AUS)
    for (const r of [{ neu: ' import GeleseneZahl from "../gemeinsam/GeleseneZahl.jsx"; import { zahlOderStrich } from "../../lib/planUngelesen.js";', alt: "" }, { neu: ' import { LeseFehlerHinweis } from "../../components/LeseFehler.jsx"; import { UNGELESENE_LISTE } from "../verwaltung/leseFehlerUrteil.js";', alt: "" }, ...C4_NULL_1223_STAMM_TEXT, ...ROLLEN16_STAMM_TEXT, ...P6_MAIL_1223_STAMM_TEXT, ...MA_ANLAGE_1218_STAMM_TEXT]) { expect(s.split(r.neu).length - 1, r.neu.slice(0, 60)).toBe(1); s = s.split(r.neu).join(r.alt); }   // 18.12 : le panel MA (clé AUS) ramené d abord
    for (const r of KONTEN_HOTFIX_1213_STAMM_TEXT) { expect(s.split(r.neu).length - 1, r.neu.slice(0, 60)).toBe(r.anzahl); s = s.split(r.neu).join(r.alt); }
    // Z1 fusion (13.12) : F5b (95514f58ce) a monté StammZwilling sur le même écran (clé zwilling:modul_verhalten_1213, AUS = rien rendu) —
    // ses deux insertions, nommées et exigées une fois chacune, sont ôtées avant l'empreinte ; les six de HF5 restent jugées comme avant.
    for (const neu of [' import { StammZwilling } from "../zwillingRegler/verhalten/PersonalZwilling.jsx";   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213, AUS = rien rendu ni lu */',
      "<StammZwilling sd={sd} weeks={data.weeks} vw={vwFn} qualis={qualis}/>"]) { expect(s.split(neu).length - 1, neu.slice(0, 60)).toBe(1); s = s.split(neu).join(""); }
    expect(crypto.createHash("sha256").update(s).digest("hex")).toBe(VORHER_SHA);
  });
  it("chaque ajout visible est gardé par la clé : khfAn = clé AN ET droit d'inviter ; panneau et marque seulement si khfPruefung", () => {
    expect(SCHIRM).toContain("const khfAn=kontenHotfixAn()&&(isAdmin||darfEinladen);");
    expect(SCHIRM).toContain("const khfPruefung=useMemo(()=>(khfAn&&");
    expect(SCHIRM).toContain("(khfAn?appNichtVerknuepft(a,sd.mitarbeiter):nichtVerknuepft(a))");
    expect(SCHIRM).toContain("{khfPruefung&&<KontenPruefung ");
    expect(SCHIRM).toContain("{khfPruefung&&a&&khfPruefung.zweitkonto.has(a.id)&&");
    expect(renderToStaticMarkup(<KontenPruefung pruefung={null} />)).toBe("");
  });
});

describe("③ les règles", () => {
  it("compte de test = domaine de test ET jamais connecté (une seule règle)", () => {
    expect(istTestkonto({ email: "p-rolle-lohn@josan-test.invalid", last_sign_in_at: null })).toBe(true);
    expect(istTestkonto({ email: " P-Rolle-Lohn@JOSAN-TEST.invalid ", confirmed: false })).toBe(true);
    expect(istTestkonto({ email: "p-rolle-lohn@josan-test.invalid", last_sign_in_at: "2026-12-01T00:00:00Z" })).toBe(false);   // connecté : compte réel
    expect(istTestkonto({ email: "p-rolle-lohn@josan-test.invalid", confirmed: true })).toBe(false);
    expect(istTestkonto({ email: "jemand@josan-bank.test", last_sign_in_at: null })).toBe(false);   // autre domaine
    expect(nieAngemeldet({ last_sign_in_at: null, confirmed: true })).toBe(true);   // l'administration sait la vraie date
    expect(nieAngemeldet({ confirmed: false })).toBe(true);
  });
  it("règle de l'app (eigeneAkte) : par id, sinon par e-mail ; un id mort retombe sur l'e-mail", () => {
    const ma = [{ id: "a1", name: "Anton Erfundel", email: "anton@josan-bank.test" }, { id: "b2", name: "Berta Probstein", email: "berta@josan-bank.test" }];
    expect(appAkte({ mitarbeiter_id: "a1", email: "x@josan-bank.test" }, ma)).toEqual({ id: "a1", name: "Anton Erfundel" });
    expect(appAkte({ mitarbeiter_id: null, email: "BERTA@josan-bank.test" }, ma)).toEqual({ id: "b2", name: "Berta Probstein" });
    expect(appAkte({ mitarbeiter_id: "tot", email: "berta@josan-bank.test" }, ma)).toEqual({ id: "b2", name: "Berta Probstein" });
    expect(appAkte({ mitarbeiter_id: "tot", email: "x@josan-bank.test" }, ma)).toBeNull();
  });
  it("G11 sous la clé : seulement quand l'app ne relie VRAIMENT pas — plus pour un compte relié par source_key ni pour un double", () => {
    const { mitarbeiter, konten } = welt();
    const perKey = konten.find((p) => p.id === "konto-70");   // relié par source_key, sans uuid
    const doppel = konten.find((p) => p.id === "konto-doppel-0");
    const waise = konten.find((p) => p.id === "konto-waise");
    expect(nichtVerknuepft(perKey)).toBe(true);    // hier : signalé à tort
    expect(nichtVerknuepft(doppel)).toBe(true);    // hier : signalé à tort
    expect(appNichtVerknuepft(perKey, mitarbeiter)).toBe(false);
    expect(appNichtVerknuepft(doppel, mitarbeiter)).toBe(false);
    expect(appNichtVerknuepft(waise, mitarbeiter)).toBe(true);
    expect(appNichtVerknuepft({ ...waise, role: "disposition" }, mitarbeiter)).toBe(false);   // jamais un compte Dispo (L16 A.2)
    // sur la population : hier 30 + 2 faux signaux (sans uuid), sous la clé : aucun parmi les comptes reliés
    const reliesActifs = konten.filter((p) => p.role === "mitarbeiter" && p.aktiv !== false && p.id !== "konto-waise");
    expect(reliesActifs.filter(nichtVerknuepft).length).toBe(32);
    expect(reliesActifs.filter((p) => appNichtVerknuepft(p, mitarbeiter)).length).toBe(0);
  });
  it("fiche active : ni désactivée ni sortie (Austritt passé)", () => {
    expect(ficheAktiv({ aktiv: true }, HEUTE)).toBe(true);
    expect(ficheAktiv({ aktiv: false }, HEUTE)).toBe(false);
    expect(ficheAktiv({ aktiv: true, austritt: "2026-12-12" }, HEUTE)).toBe(false);
    expect(ficheAktiv({ aktiv: true, austritt: "2026-12-13" }, HEUTE)).toBe(true);   // jour de sortie : encore là
  });
});

describe("④ les décomptes (répartition de prod, personnes inventées)", () => {
  const { mitarbeiter, konten } = welt();
  const pr = kontenPruefung({ konten, mitarbeiter, heute: HEUTE });
  it("1 compte Mitarbeiter actif orphelin — le compte de test inactif et les Dispo de test n'y sont pas", () => {
    expect(pr.verwaist.map((p) => p.id)).toEqual(["konto-waise"]);
  });
  it("2 fiches à deux comptes : les deux comptes de chacune sont marqués (4 marques)", () => {
    expect(pr.doppelt.length).toBe(2);
    expect(pr.doppelt.every((g) => g.konten.length === 2)).toBe(true);
    expect([...pr.zweitkonto.keys()].sort()).toEqual(["konto-0", "konto-1", "konto-doppel-0", "konto-doppel-1"]);
  });
  it("17 fiches actives sans compte — chiffre calculé (les sorties ne comptent pas)", () => {
    expect(pr.ohneZugang.length).toBe(17);
    expect(pr.ohneZugang.some((m) => m.id.startsWith("ma-aus"))).toBe(false);
    expect(pr.freieAkten.map((m) => m.id)).toEqual(pr.ohneZugang.map((m) => m.id));
  });
  it("un compte de test qui tiendrait une fiche réelle ne lui donne pas d'accès (ignoré), mais la fiche n'est pas offerte au choix", () => {
    const m = pr.ohneZugang[0];
    const k = [...konten, { id: "t", email: "p-rolle-x@josan-test.invalid", role: "mitarbeiter", aktiv: true, confirmed: false, mitarbeiter_id: m.id }];
    const p2 = kontenPruefung({ konten: k, mitarbeiter, heute: HEUTE });
    expect(p2.ohneZugang.length).toBe(17);
    expect(p2.freieAkten.length).toBe(16);
    expect(p2.verwaist.map((p) => p.id)).toEqual(["konto-waise"]);
  });
  it("la recherche de la liste : nom, e-mail, casse et accents indifférents, plusieurs mots", () => {
    const akten = [{ id: "1", name: "Jörg Erfundel", email: "joerg@josan-bank.test" }, { id: "2", name: "Lia Probstein", email: "lia@josan-bank.test", personalnr: "4711" }];
    expect(aktenSuchen(akten, "jorg").map((m) => m.id)).toEqual(["1"]);
    expect(aktenSuchen(akten, "LIA prob").map((m) => m.id)).toEqual(["2"]);
    expect(aktenSuchen(akten, "4711").map((m) => m.id)).toEqual(["2"]);
    expect(aktenSuchen(akten, "").length).toBe(2);
    expect(kontoAnzeige({ email: "a@b.test" })).toBe("a@b.test");
    expect(kontoAnzeige({})).toBe("Konto ohne Namen");
  });
});

describe("⑤ le rendu", () => {
  const { mitarbeiter, konten } = welt();
  const pr = kontenPruefung({ konten, mitarbeiter, heute: HEUTE });
  const html = renderToStaticMarkup(<KontenPruefung pruefung={pr} einladeStand={(m) => (m.email ? { st: "einladbar" } : { st: "ohne_mail" })} onVerknuepfen={() => {}} onDeaktivieren={() => {}} onEinladen={() => {}} />);
  it("titres, chiffres calculés, gestes en allemand", () => {
    expect(html).toContain("Konten prüfen");
    expect(html).toContain("<b>1</b> Konto ohne Personalakte");
    expect(html).toContain("<b>2</b> Zweitkonten");   // les comptes en trop (2), chacun des 4 comptes marqué
    expect(html).toContain("<b>17</b> ohne App-Zugang");
    expect(html).toContain("17 Mitarbeiter ohne App-Zugang");
    expect(html).toContain("Mit Akte verknüpfen");
    expect(html.split("Zweites Konto derselben Akte").length - 1).toBe(4);
    expect(html.split("Konto deaktivieren").length - 1).toBe(4);
    expect(html).toContain("verwaist.konto@josan-bank.test");
  });
  it("aucun <select>, aucun input date, aucun mot technique", () => {
    expect(html).not.toMatch(/<select|type="date"|datetime-local/);
    expect(html).not.toMatch(/mitarbeiter_id|mitarbeiter_uuid|undefined|null|NaN|\bRPC\b|uuid/i);
  });
  it("tout est en ordre : l'état calme", () => {
    const h = renderToStaticMarkup(<KontenPruefung pruefung={{ verwaist: [], doppelt: [], zweitkonto: new Map(), ohneZugang: [], freieAkten: [] }} />);
    expect(h).toContain("Alle Konten sind ihren Personalakten zugeordnet");
  });
  it("la feuille : échelle --fs-* seulement, aucune couleur noire ni police écrite", () => {
    const tailles = [...KONTEN_PRUEFUNG_CSS.matchAll(/font-size:([^;}]+)/g)].map((m) => m[1]);
    expect(tailles.length).toBeGreaterThan(10);
    expect(tailles.every((t) => /^var\(--fs-[a-z0-9]+\)$/.test(t))).toBe(true);
    expect(KONTEN_PRUEFUNG_CSS).not.toMatch(/#000\b|#000000|rgb\(0, ?0, ?0\)|\bblack\b|font-family/i);
  });
});

describe("⑥ refus du serveur en allemand", () => {
  it("chaque mot court a sa phrase ; inconnu → phrase générale ; 42501 → droit", () => {
    expect(kontenFehlerText({ message: "akte_hat_konto" })).toMatch(/hat inzwischen schon ein Konto/);
    expect(kontenFehlerText({ message: "kein_zweitkonto" })).toMatch(/letzte Konto bleibt aktiv/);
    expect(kontenFehlerText({ message: "keine_berechtigung", code: "42501" })).toMatch(/Mitarbeiter-Zugang einladen/);
    expect(kontenFehlerText({ code: "42501", message: "permission denied for function konto_akte_verknuepfen" })).toMatch(/Recht/);
    expect(kontenFehlerText({ message: "TypeError: Failed to fetch" })).toBe(FEHLER_ALLGEMEIN);
    expect(kontenFehlerText(null)).toBe(FEHLER_ALLGEMEIN);
  });
});
