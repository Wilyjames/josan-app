// ============================================================
//  TAGESBERICHT · A+2b — les Angaben du Datenschutzhinweis (Art. 13) : la GF les remplit dans l'app (client).
//  ① pur (hinweisAngaben.js) : tout vide = HINWEIS_TEXT octet pour octet ; une valeur remplace son trou, un champ vide
//     garde le sien ; les refus = ceux du serveur (mêmes messages) ; « noch offen » dans l'ordre du texte
//  ② la porte (repository.js) : les deux RPC en littéral, leurs arguments ; PT409 → le conflit du module ; démo : mêmes
//     règles (leitung seule écrit, rejeu identique, version, Fassung + 1 après complet, le Hinweis suit)
//  ③ DatenschutzHinweis montre les VALEURS (rendu réel) ; un champ vide garde son trou ; la Fassung et « Verstanden »
//     viennent du serveur (Angaben), la constante n'est qu'un défaut
//  ④ l'éditeur HinweisAngaben : « Art. 13 vollständig » / « noch offen: … », la phrase « erst angezeigt, wenn … eingeschaltet ist » (sans nom de clé),
//     aucun tb-kopf, aucun bouton désactivé sans motif (seul l'aller-retour) ; comportement (miniHooks) : « Speichern »
//     envoie la saisie et la version lue, un refus 22023 tel quel, contrôle local sans requête, PT409 → « Neu laden »
//  ⑤ Tagesberichte · Team : l'éditeur sous l'onglet Stamm (clé tagesbericht:datenschutz_angaben, r5), nulle part ailleurs
//  r2 (verdict k97p) : ④ la phrase dit « … wenn alle Angaben vollständig sind und … eingeschaltet ist » ; sous le champ
//     « Unterschrift der Geschäftsführung », en clair : la signature reste celle de la GF (l'Administration peut écrire) ;
//     ② démo : texte incomplet → « Verstanden » 22023 ; le couple (fassung, texte)
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const Z = vi.hoisted(() => ({ demo: false, rpc: null, angaben: null, hinweis: null, schreiben: null, bestaetigen: null, neuLaden: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => Z.rpc(...a) } }));
vi.mock("../../../lib/storage.js", async (original) => ({ ...(await original()), get DEMO() { return Z.demo; } }));   // intégration TB.2 int2 : partiel, comme d3-vertretung (verlauf.js importé par la pile)
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => false }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: [] }) }));
vi.mock("../hooks.js", async (orig) => {
  const o = await orig();
  const lese = (k, v) => ({ [k]: v, laedt: false, fehler: null, neuLaden: () => {} });
  return {
    ...o,
    useTeam: () => lese("team", { personen: [] }),
    useStamm: () => ({ ...lese("stamm", { funktionen: [], themen: [], zuordnungen: [], personen: [] }), schreiben: async () => ({}), laeuft: false, schreibFehler: null }),
    useHinweis: () => ({ hinweis: Z.hinweis, laedt: false, fehler: null, neuLaden: () => {}, bestaetigen: (...a) => Z.bestaetigen(...a), laeuft: false, bestaetigenFehler: null }),
    useHinweisAngaben: (opt) => ({ angaben: opt && opt.an === false ? null : Z.angaben, laedt: false, fehler: null,
      neuLaden: (...a) => Z.neuLaden(...a), schreiben: (...a) => Z.schreiben(...a), laeuft: false }),
  };
});

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { HINWEIS_TEXT, HINWEIS_FASSUNG, HINWEIS_TEXT_FASSUNG, TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { DATENSCHUTZ_SCHALTER, DATENSCHUTZ_ANGABEN_SCHALTER } from "../schalter.js";
import { ANGABEN_FELDER, ANGABEN_LEER, LUECKE, angabenOffen, angabenPruefen, angabenVollstaendig, hinweisTextMit } from "../hinweisAngaben.js";
import { tagesberichtRepository as repo, KONFLIKT_CODE } from "../repository.js";
import { demoSpeicherErstellen, _demoZuruecksetzen } from "../demo.js";

const HEUTE = "2026-11-25";
const VOLL = Object.freeze({
  verantwortlich: "Beispiel GmbH, Musterweg 1, 00000 Musterstadt",
  kontakt: "datenschutz@beispiel.invalid",
  auftragsverarbeiter: "Beispiel-KI-Anbieter; Vertrag nach Art. 28 DSGVO vom 01.11.2026",
  rechtsgrundlagen: "Rechtsgrundlagen geprüft am 20.11.2026",
  freigabe: "Die Geschäftsführung",
  freigabe_am: "2026-11-24",
});
const angabenVon = (felder, extra = {}) => ({ felder: { ...ANGABEN_LEER, ...felder }, version: 1, fassung: 1,
  vollstaendig: angabenVollstaendig({ ...ANGABEN_LEER, ...felder }), geaendert_am: "2026-11-24T09:00:00.000Z", ...extra });
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const BEIDE = { ...MODUL, [DATENSCHUTZ_SCHALTER]: "an" };
const ANGABEN = { ...MODUL, [DATENSCHUTZ_ANGABEN_SCHALTER]: "an" };   // r5 : la clé de la saisie
const nurText = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
let aufrufe;
const antwort = (r) => { Z.rpc = vi.fn(async (name, args) => { aufrufe.push([name, args]); return typeof r === "function" ? r(name, args) : r; }); };

beforeEach(() => {
  aufrufe = []; Z.demo = false; antwort({ data: { ok: true }, error: null }); _demoZuruecksetzen();
  Z.angaben = null; Z.hinweis = { aktuell: 1, fassung: null, am: null };
  Z.schreiben = vi.fn(async () => angabenVon({})); Z.bestaetigen = vi.fn(async () => ({ aktuell: 1, fassung: 1, am: "x" })); Z.neuLaden = vi.fn();
});
afterEach(() => { karte(undefined); _demoZuruecksetzen(); });

// ① ------------------------------------------------------------------------------------------------
describe("① pur : le texte et les règles", () => {
  it("tout vide (null, {}, valeurs blanches) = HINWEIS_TEXT octet pour octet", () => {
    for (const f of [null, undefined, {}, ANGABEN_LEER, { kontakt: "   ", freigabe_am: "" }]) expect(hinweisTextMit(f)).toBe(HINWEIS_TEXT);
    for (const t of Object.values(LUECKE)) expect(HINWEIS_TEXT, t).toContain(t);
  });
  it("tout rempli : chaque valeur à sa place, plus aucun trou « [ … ] » ; la date en TT.MM.JJJJ", () => {
    const t = hinweisTextMit(VOLL);
    expect(t).not.toMatch(/\[[^\]]*\]/);
    expect(t).toContain(`Verantwortlich: ${VOLL.verantwortlich}; Kontakt: ${VOLL.kontakt}.`);
    expect(t).toContain(`Art. 9 Abs. 2 lit. b DSGVO (${VOLL.rechtsgrundlagen}).`);
    expect(t).toContain(`übermittelt werden (${VOLL.auftragsverarbeiter}). Josan`);
    expect(t.split(/\n\s*\n/).at(-1)).toBe(`${VOLL.freigabe}, 24.11.2026`);
    expect(t.split(/\n\s*\n/)).toHaveLength(HINWEIS_TEXT.split(/\n\s*\n/).length);
    expect(t).not.toMatch(/<[a-z/!]/i);
  });
  it("un champ vide garde son trou visible (« … von der Geschäftsführung einzutragen ») ; un point final n'est pas doublé", () => {
    const t = hinweisTextMit({ verantwortlich: "Beispiel GmbH." });
    expect(t).toContain("Verantwortlich: Beispiel GmbH; Kontakt: [Kontakt — von der Geschäftsführung einzutragen].");
    expect(t).toContain(LUECKE.rechtsgrundlagen);
    expect(t).toContain(LUECKE.auftragsverarbeiter);
    expect(t).toContain(LUECKE.freigabe);
    expect(hinweisTextMit({ kontakt: "x@beispiel.invalid" })).toContain("Verantwortlich: [Unternehmen, Anschrift — von der Geschäftsführung einzutragen]; Kontakt: x@beispiel.invalid.");
    expect(hinweisTextMit({ freigabe_am: "2026-11-24" }).split(/\n\s*\n/).at(-1)).toBe("[Unterschrift der Geschäftsführung — von der Geschäftsführung einzutragen], 24.11.2026");
  });
  it("refus · les mêmes que le serveur, mêmes messages (22023) ; \"\" = null ; trim des espaces", () => {
    const faelle = [
      [null, "Eingabe ungültig — die Angaben als Objekt"], [[], "Eingabe ungültig — die Angaben als Objekt"],
      [{ firma: "x" }, "Unbekanntes Feld: firma"],
      [{ kontakt: 12 }, "Kontakt für Datenschutzfragen: Text erwartet"],
      [{ verantwortlich: "x".repeat(301) }, "Verantwortlicher (Unternehmen, Anschrift): höchstens 300 Zeichen"],
      [{ verantwortlich: "Zeile 1\nZeile 2" }, "Verantwortlicher (Unternehmen, Anschrift): nur eine Zeile, ohne Zeilenumbruch"],
      [{ freigabe_am: "24.11.2026" }, "Datum der Unterschrift ungültig — als JJJJ-MM-TT"],
      [{ freigabe_am: "2026-02-30" }, "Datum der Unterschrift ungültig — als JJJJ-MM-TT"],
      [{ freigabe_am: "2026-11-26" }, "Datum der Unterschrift: frühestens 01.01.2026, spätestens heute"],
      [{ freigabe_am: "2025-12-31" }, "Datum der Unterschrift: frühestens 01.01.2026, spätestens heute"],
    ];
    for (const [f, msg] of faelle) expect(angabenPruefen(f, { heute: HEUTE }), JSON.stringify(f)).toEqual({ fehler: msg, code: "22023" });
    expect(angabenPruefen({ kontakt: "  a@b.invalid  ", freigabe: "", freigabe_am: "" }, { heute: HEUTE }))
      .toEqual({ felder: { kontakt: "a@b.invalid", freigabe: null, freigabe_am: null } });
    // les messages du client sont écrits tels quels dans la migration (même texte au serveur)
    const mig = readFileSync(fileURLToPath(new URL("../../../../supabase/migrations/20261125330000_tagesbericht_hinweis_angaben.sql", import.meta.url)), "utf8");
    for (const t of ["Eingabe ungültig — die Angaben als Objekt", "Unbekanntes Feld: %", "%: Text erwartet", "%: nur eine Zeile, ohne Zeilenumbruch",
      "%: höchstens % Zeichen", "Datum der Unterschrift ungültig — als JJJJ-MM-TT", "Datum der Unterschrift: frühestens 01.01.2026, spätestens heute"]) {
      expect(mig, t).toContain(`'${t}'`);
    }
    for (const f of ANGABEN_FELDER.filter((x) => x.max)) expect(mig, f.key).toContain(`'${f.label}'`);
  });
  it("« noch offen » : les libellés vides, dans l'ordre du texte ; complet = rien d'offen", () => {
    expect(angabenOffen(null)).toEqual(ANGABEN_FELDER.map((f) => f.label));
    expect(angabenOffen({ ...VOLL, kontakt: null, freigabe_am: "" })).toEqual(["Kontakt für Datenschutzfragen", "Datum der Unterschrift"]);
    expect(angabenVollstaendig(VOLL)).toBe(true);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② la porte : les deux RPC, le conflit, la démo", () => {
  it("hinweisAngabenLesen → tagesbericht_hinweis_angaben_lesen() ; schreiben → (p_felder, p_version) ; formes fausses → null", async () => {
    await repo.hinweisAngabenLesen();
    await repo.hinweisAngabenSchreiben({ felder: { kontakt: "x@beispiel.invalid" }, version: 3 });
    await repo.hinweisAngabenSchreiben({ felder: ["x"], version: "z" });
    await repo.hinweisAngabenSchreiben();
    expect(aufrufe).toEqual([
      ["tagesbericht_hinweis_angaben_lesen", {}],
      ["tagesbericht_hinweis_angaben_schreiben", { p_felder: { kontakt: "x@beispiel.invalid" }, p_version: 3 }],
      ["tagesbericht_hinweis_angaben_schreiben", { p_felder: null, p_version: null }],
      ["tagesbericht_hinweis_angaben_schreiben", { p_felder: null, p_version: null }],
    ]);
    const quelle = readFileSync(fileURLToPath(new URL("../repository.js", import.meta.url)), "utf8");
    expect(quelle).toContain('supabase.rpc("tagesbericht_hinweis_angaben_lesen"');
    expect(quelle).toContain('supabase.rpc("tagesbericht_hinweis_angaben_schreiben"');
  });
  it("refus · PT409 du serveur → le conflit du module (« Neu laden ») ; 22023 et 42501 tels quels", async () => {
    antwort({ data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } });
    expect(await repo.hinweisAngabenSchreiben({ felder: {}, version: 1 })).toEqual({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE });
    antwort({ data: null, error: { code: "22023", message: "Unbekanntes Feld: firma" } });
    expect(await repo.hinweisAngabenSchreiben({ felder: { firma: 1 }, version: 1 })).toEqual({ fehler: "Unbekanntes Feld: firma", code: "22023" });
    antwort({ data: null, error: { code: "42501", message: "Tagesbericht ist ausgeschaltet" } });
    expect(await repo.hinweisAngabenLesen()).toEqual({ fehler: "Tagesbericht ist ausgeschaltet", code: "42501" });
  });
  it("démo · aucune requête ; lire (bureau) ; écrire : leitung seule, rejeu identique, version, Fassung + 1 après complet ; le Hinweis suit", async () => {
    Z.demo = true;
    const r0 = await repo.hinweisAngabenLesen();
    expect(r0).toEqual({ felder: ANGABEN_LEER, version: 0, fassung: HINWEIS_FASSUNG, vollstaendig: false, geaendert_am: null });
    let a = await repo.hinweisAngabenSchreiben({ felder: { ...VOLL, freigabe_am: null }, version: 0 });
    expect(a).toMatchObject({ version: 1, fassung: 1, vollstaendig: false });
    a = await repo.hinweisAngabenSchreiben({ felder: { freigabe_am: VOLL.freigabe_am }, version: 1 });
    expect(a).toMatchObject({ version: 2, fassung: 1, vollstaendig: true, felder: VOLL });
    expect(await repo.hinweisAngabenSchreiben({ felder: { kontakt: VOLL.kontakt }, version: 1 }), "rejeu identique").toEqual(a);
    expect(await repo.hinweisAngabenSchreiben({ felder: { kontakt: "neu@beispiel.invalid" }, version: 1 }))
      .toEqual({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE });
    a = await repo.hinweisAngabenSchreiben({ felder: { kontakt: "neu@beispiel.invalid" }, version: 2 });
    expect(a).toMatchObject({ version: 3, fassung: 2, vollstaendig: true });
    expect(aufrufe).toEqual([]);
    const s = demoSpeicherErstellen({ heute: HEUTE, leitung: false });
    expect(s.hinweisAngabenLesen().version).toBe(0);
    expect(s.hinweisAngabenSchreiben({ p_felder: { kontakt: "x@beispiel.invalid" }, p_version: 0 }))
      .toEqual({ fehler: "Keine Berechtigung — die Angaben des Datenschutzhinweises füllt die Geschäftsführung", code: "42501" });
    const g = demoSpeicherErstellen({ heute: HEUTE });
    // r2 · garde « Angaben vollständig » : rien de rempli → « Verstanden » refusé, rien écrit
    expect(g.hinweisLesen()).toMatchObject({ aktuell: 1, text_aktuell: HINWEIS_TEXT_FASSUNG, fassung: null, text: null, vollstaendig: false });
    expect(g.hinweisBestaetigen(1, HINWEIS_TEXT_FASSUNG)).toEqual({ fehler: "Der Datenschutzhinweis ist noch nicht vollständig", code: "22023" });
    expect(g.hinweisLesen().fassung).toBeNull();
    g.hinweisAngabenSchreiben({ p_felder: VOLL, p_version: 0 });
    g.hinweisAngabenSchreiben({ p_felder: { freigabe: "GF" }, p_version: 1 });
    expect(g.hinweisLesen().aktuell).toBe(2);
    expect(g.hinweisBestaetigen(1)).toMatchObject({ code: "22023" });
    expect(g.hinweisBestaetigen(2, HINWEIS_TEXT_FASSUNG + 1), "un texte que le serveur ne connaît pas").toMatchObject({ code: "22023" });
    expect(g.hinweisBestaetigen(2, HINWEIS_TEXT_FASSUNG)).toMatchObject({ aktuell: 2, fassung: 2, text: HINWEIS_TEXT_FASSUNG, vollstaendig: true });
    expect(g._stand().angaben.korrekturen.map((k) => [k.feld, k.vorher])).toContainEqual(["freigabe", VOLL.freigabe]);
  });
});

// ③ ------------------------------------------------------------------------------------------------
describe("③ DatenschutzHinweis montre les valeurs (rendu réel)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: DatenschutzHinweis } = await import("../components/DatenschutzHinweis.jsx");
  const html = () => renderToStaticMarkup(<DatenschutzHinweis />);

  it("rien de rempli : le texte d'hier avec ses quatre trous, Fassung 1", () => {
    const t = nurText(html());
    expect(t).toContain(`(Fassung 1.${HINWEIS_TEXT_FASSUNG})`);
    for (const l of Object.values(LUECKE)) expect(t).toContain(l);
  });
  it("tout rempli : les valeurs à leur place, aucun trou, la Fassung du serveur (2) ; aucun HTML des valeurs", () => {
    Z.angaben = angabenVon({ ...VOLL, kontakt: "<b>dsb@beispiel.invalid</b>" }, { fassung: 2 });
    Z.hinweis = { aktuell: 2, text_aktuell: HINWEIS_TEXT_FASSUNG, fassung: 1, text: HINWEIS_TEXT_FASSUNG, am: "2026-11-20T08:00:00Z" };
    const h = html();
    const t = nurText(h);
    expect(t).toContain(`(Fassung 2.${HINWEIS_TEXT_FASSUNG})`);
    expect(t).toContain(VOLL.verantwortlich);
    expect(t).toContain(VOLL.auftragsverarbeiter);
    expect(t).toContain("Die Geschäftsführung, 24.11.2026");
    expect(t).not.toMatch(/einzutragen\]|prüfen lassen\]/);
    expect(h).toContain("&lt;b&gt;dsb@beispiel.invalid&lt;/b&gt;");   // texte nu, jamais du HTML
    expect(h).not.toContain("<b>dsb@");
    expect(h).toContain(">Verstanden</button>");   // Fassung lue 1 < 2 : la carte revient
  });
  it("un champ vide garde son trou, les autres leurs valeurs", () => {
    Z.angaben = angabenVon({ ...VOLL, auftragsverarbeiter: null });
    const t = nurText(html());
    expect(t).toContain(LUECKE.auftragsverarbeiter);
    expect(t).toContain(VOLL.verantwortlich);
    expect(t).not.toContain(LUECKE.verantwortlichKontakt);
  });
});

// ④ ------------------------------------------------------------------------------------------------
describe("④ l'éditeur HinweisAngaben (rendu réel)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const M = await import("../components/HinweisAngaben.jsx");
  const html = (p) => renderToStaticMarkup(<M.HinweisAngabenAnsicht heute={HEUTE} {...p} />);

  it("rien de rempli : « noch offen: » + les six libellés, la phrase « erst angezeigt, wenn … eingeschaltet ist » (sans nom de clé), Fassung 1, six champs", () => {
    const h = html({ angaben: null });
    const t = nurText(h);
    expect(t).toContain(`noch offen: ${ANGABEN_FELDER.map((f) => f.label).join(", ")}`);
    expect(t).toContain("Die Datenschutz-Information wird erst angezeigt, wenn alle Angaben vollständig sind und der Datenschutzhinweis eingeschaltet ist.");
    expect(t, "aucun nom technique de clé à l'écran").not.toMatch(/tagesbericht:|read_from/);
    expect(t).toContain("Fassung 1");
    expect(h).toContain('type="date"');
    expect((h.match(/<input /g) || []).length).toBe(6);
    expect(h).toContain('min="2026-01-01"');
    expect(h).toContain(`max="${HEUTE}"`);
    expect(h).toContain('class="tb-angaben-stand tb-angaben-stand--offen"');
  });
  it("complet : « Art. 13 vollständig », les valeurs dans les champs, la Fassung, la date de signature", () => {
    const h = html({ angaben: angabenVon(VOLL, { fassung: 3, version: 7 }) });
    const t = nurText(h);
    expect(t).toContain("Art. 13 vollständig");
    expect(t).not.toContain("noch offen");
    expect(t).toContain("Fassung 3");
    expect(t).toContain("unterschrieben am 24.11.2026");
    expect(h).toContain(`value="${VOLL.kontakt}"`);
    expect(h).toContain('class="tb-angaben-stand tb-angaben-stand--voll"');
  });
  it("r2 · sous le champ « Unterschrift der Geschäftsführung », en clair : la signature reste celle de la GF (aria-describedby)", () => {
    for (const a of [null, angabenVon(VOLL)]) {
      const h = html({ angaben: a });
      const feld = /<label class="tb-feld" data-feld="freigabe">([\s\S]*?)<\/label>/.exec(h);
      expect(feld, "le champ freigabe").not.toBeNull();
      expect(nurText(feld[1])).toBe(`Unterschrift der Geschäftsführung ${M.ANGABEN_UNTERSCHRIFT_GF}`);
      expect(M.ANGABEN_UNTERSCHRIFT_GF).toBe("Unterschreiben muss die Geschäftsführung selbst — auch wenn die Administration die Angaben speichert.");
      const id = /<span class="tb-angaben-meta" id="([^"]+)" data-anker="tagesbericht\.angaben\.unterschrift-gf">/.exec(feld[1]);
      expect(id, "le texte porte un id").not.toBeNull();
      expect(feld[1]).toContain(`aria-describedby="${id[1]}"`);
      expect(feld[1].indexOf("<input")).toBeLessThan(feld[1].indexOf(M.ANGABEN_UNTERSCHRIFT_GF));   // SOUS le champ
      // une seule fois, et sous ce champ seulement
      expect(h.split(M.ANGABEN_UNTERSCHRIFT_GF).length - 1).toBe(1);
    }
  });
  it("aucun en-tête tb-kopf (seule la bande du Ressort) ; un h3 de section ; aucun bouton désactivé sans motif", () => {
    const quelle = readFileSync(fileURLToPath(new URL("../components/HinweisAngaben.jsx", import.meta.url)), "utf8");
    expect(quelle).not.toMatch(/className="[^"]*tb-kopf/);
    expect(quelle).not.toMatch(/dangerouslySetInnerHTML|innerHTML|<select/);
    for (const m of quelle.matchAll(/disabled=\{([^}]+)\}/g)) expect(m[1].trim(), "seul l'aller-retour").toBe("laeuft");
    const h = html({ angaben: angabenVon(VOLL) });
    expect(h).not.toContain("tb-kopf");
    expect(h).toMatch(/<h3 id="[^"]+">Datenschutzhinweis · Angaben der Geschäftsführung \(Art\. 13 DSGVO\)<\/h3>/);
    expect(h).not.toContain("disabled");
    expect(html({ angaben: angabenVon(VOLL), laeuft: true })).toMatch(/<button type="submit"[^>]*disabled[^>]*>Wird gespeichert …<\/button>/);
  });
  it("refus · PT409 (conflit) → le message et « Neu laden » ; 22023 → le message seul", () => {
    const k = html({ angaben: angabenVon(VOLL), meldung: { fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE } });
    expect(k).toContain('<p class="tb-fehler" role="alert">Ein anderes Gerät war schneller — bitte neu laden</p>');
    expect(k).toMatch(/data-anker="tagesbericht\.angaben\.neu-laden"[^>]*>Neu laden<\/button>/);
    const f = html({ angaben: angabenVon(VOLL), meldung: { fehler: "Unbekanntes Feld: firma", code: "22023" } });
    expect(f).toContain("Unbekanntes Feld: firma");
    expect(f).not.toContain("Neu laden");
  });
  it("refus · Angaben illisibles (42501) : le message du serveur, pas de formulaire", () => {
    const h = html({ angaben: null, fehler: { fehler: "Tagesbericht ist ausgeschaltet", code: "42501" } });
    expect(h).toContain("Tagesbericht ist ausgeschaltet");
    expect(h).not.toContain("<form");
  });
  it("speicherMeldung : rien de changé, Fassung neuve, complet", () => {
    const v = angabenVon(VOLL, { version: 4, fassung: 2 });
    expect(M.speicherMeldung(v, v).text).toMatch(/Keine Änderung/);
    expect(M.speicherMeldung(v, { ...v, version: 5, fassung: 3 }).text).toMatch(/neue Fassung 3/);
    expect(M.speicherMeldung({ ...angabenVon({}), fassung: 2 }, { ...v, version: 5 }).text).toBe("Gespeichert — Art. 13 vollständig.");
    expect(M.speicherMeldung(angabenVon({}), { ...angabenVon({ kontakt: "x" }), version: 2 }).text).toBe("Gespeichert.");
  });
});

// ⑤ ------------------------------------------------------------------------------------------------
describe("⑤ Tagesberichte · Team : l'éditeur sous Stamm, sous la clé tagesbericht:datenschutz_angaben (r5)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagesberichteTeam } = await import("../components/TagesberichteTeam.jsx");
  const { default: MeinTagesbericht } = await import("../components/MeinTagesbericht.jsx");
  it("Stamm : l'éditeur sous la clé datenschutz_angaben « an » (datenschutz an ou non) ; les autres onglets : rien", () => {
    for (const k of [ANGABEN, { ...ANGABEN, [DATENSCHUTZ_SCHALTER]: "an" }]) {
      karte(k);
      const h = renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="stamm" />);
      expect(h, JSON.stringify(k)).toContain('data-anker="tagesbericht.angaben"');
      expect(h).toContain("Die Datenschutz-Information wird erst angezeigt, wenn alle Angaben vollständig sind und der Datenschutzhinweis eingeschaltet ist.");
      for (const start of ["cockpit", "kalender", "lesen"]) {
        expect(renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start={start} />), start).not.toContain("tb-angaben");
      }
    }
  });
  it("r5 · clé datenschutz_angaben absente ou « aus » (module an ; datenschutz an compris) : le Stamm d'hier — ni éditeur ni Angaben", () => {
    for (const k of [MODUL, { ...MODUL, [DATENSCHUTZ_ANGABEN_SCHALTER]: "aus" }, BEIDE, { ...MODUL, [DATENSCHUTZ_ANGABEN_SCHALTER]: "ein" }]) {
      karte(k);
      const h = renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="stamm" />);
      expect(h, JSON.stringify(k)).not.toContain("tb-angaben");
      expect(h, JSON.stringify(k)).not.toContain('data-anker="tagesbericht.angaben"');
    }
  });
  it("r5 · angaben « an » et datenschutz AUS : l'éditeur pour la leitung (Stamm), rien côté employés (Mein Tagesbericht = la question d'hier, mêmes octets)", () => {
    Z.angaben = angabenVon(VOLL, { version: 3 });   // même complètes : sans la clé datenschutz, aucune carte
    karte(MODUL);
    const gestern = renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} />);
    karte(ANGABEN);
    const stamm = renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start="stamm" />);
    expect(stamm).toContain('data-anker="tagesbericht.angaben"');
    const mein = renderToStaticMarkup(<MeinTagesbericht heute={HEUTE} />);
    expect(mein).toBe(gestern);
    expect(mein).toContain("Wer liest meinen Bericht?");
    expect(mein).not.toContain("tb-datenschutz");
    expect(mein).not.toContain("tb-angaben");
  });
});

// ④ bis — en dernier : miniHooks remplace React pour la suite du fichier
describe("④ l'éditeur : comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { schalterLeserSetzen: setzen } = await import("../../../lib/schalterKarte.js");
  const { default: HinweisAngaben, ANGABEN_NEUER_STAND: NEUER_STAND } = await import("../components/HinweisAngaben.jsx");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const anker = (b, a) => finden(b, "data-anker", a)[0];
  const feld = (b, k) => finden(b, "name", k)[0];
  beforeEach(() => { zuruecksetzen(); setzen(() => ANGABEN); });   // r5 : l'éditeur vit sous la clé datenschutz_angaben
  afterEach(() => { setzen(null); });

  it("« Speichern » : la saisie (trim, \"\" = null) et la version lue partent ; la réponse acceptée → « Gespeichert »", async () => {
    Z.angaben = angabenVon({ verantwortlich: VOLL.verantwortlich }, { version: 4 });
    Z.schreiben = vi.fn(async () => angabenVon({ verantwortlich: VOLL.verantwortlich, kontakt: VOLL.kontakt }, { version: 5 }));
    const e = <HinweisAngaben heute={HEUTE} />;
    let b = await rendern(e, R);
    feld(b, "kontakt").props.onChange({ target: { value: `  ${VOLL.kontakt} ` } });
    b = await rendern(e, R);
    anker(b, "tagesbericht.angaben.form").props.onSubmit({ preventDefault: () => {} }); await ruhe();
    expect(Z.schreiben).toHaveBeenCalledTimes(1);
    expect(Z.schreiben).toHaveBeenCalledWith({ version: 4, felder: { verantwortlich: VOLL.verantwortlich, kontakt: VOLL.kontakt,
      auftragsverarbeiter: null, rechtsgrundlagen: null, freigabe: null, freigabe_am: null } });
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.angaben.ok")).toBeTruthy();
  });
  it("refus · contrôle local (date future) : le message, AUCUNE requête", async () => {
    const e = <HinweisAngaben heute={HEUTE} />;
    let b = await rendern(e, R);
    feld(b, "freigabe_am").props.onChange({ target: { value: "2026-12-01" } });
    b = await rendern(e, R);
    anker(b, "tagesbericht.angaben.form").props.onSubmit({ preventDefault: () => {} }); await ruhe();
    expect(Z.schreiben).not.toHaveBeenCalled();
    b = await rendern(e, R);
    expect(finden(b, "role", "alert").map((n) => n.props.children)).toContain("Datum der Unterschrift: frühestens 01.01.2026, spätestens heute");
  });
  it("refus · PT409 (conflit) → « Neu laden » relit les Angaben ; 22023 du serveur tel quel, sans « Neu laden »", async () => {
    Z.angaben = angabenVon({ verantwortlich: VOLL.verantwortlich }, { version: 4 });
    Z.schreiben = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE }));
    const e = <HinweisAngaben heute={HEUTE} />;
    let b = await rendern(e, R);
    anker(b, "tagesbericht.angaben.form").props.onSubmit({ preventDefault: () => {} }); await ruhe();
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.angaben.neu-laden")).toBeTruthy();
    anker(b, "tagesbericht.angaben.neu-laden").props.onClick();
    expect(Z.neuLaden).toHaveBeenCalledTimes(1);
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.angaben.neu-laden")).toBeUndefined();
    Z.schreiben = vi.fn(async () => ({ fehler: "Kontakt für Datenschutzfragen: höchstens 200 Zeichen", code: "22023" }));
    anker(b, "tagesbericht.angaben.form").props.onSubmit({ preventDefault: () => {} }); await ruhe();
    b = await rendern(e, R);
    expect(finden(b, "role", "alert").map((n) => n.props.children)).toContain("Kontakt für Datenschutzfragen: höchstens 200 Zeichen");
    expect(anker(b, "tagesbericht.angaben.neu-laden")).toBeUndefined();
  });
  it("r3 (k97p A4) · une version neuve en relecture de fond n'efface pas la saisie en cours : elle est signalée, le geste l'adopte", async () => {
    Z.angaben = angabenVon({ verantwortlich: VOLL.verantwortlich }, { version: 4 });
    Z.schreiben = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: KONFLIKT_CODE }));
    const e = <HinweisAngaben heute={HEUTE} />;
    let b = await rendern(e, R);
    feld(b, "kontakt").props.onChange({ target: { value: "meine@beispiel.invalid" } });
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.angaben.neuer-stand")).toBeUndefined();
    // un autre appareil a enregistré : la relecture de fond ramène la version 5
    Z.angaben = angabenVon({ verantwortlich: VOLL.verantwortlich, kontakt: "andere@beispiel.invalid" }, { version: 5 });
    b = await rendern(e, R);
    expect(feld(b, "kontakt").props.value, "la saisie reste").toBe("meine@beispiel.invalid");
    expect(anker(b, "tagesbericht.angaben.neuer-stand"), "le stand plus récent est signalé").toBeTruthy();
    expect(JSON.stringify(anker(b, "tagesbericht.angaben.neuer-stand"))).toContain(NEUER_STAND);
    // « Speichern » envoie la version d'où part la saisie (4), jamais la neuve : le serveur dira PT409
    anker(b, "tagesbericht.angaben.form").props.onSubmit({ preventDefault: () => {} }); await ruhe();
    expect(Z.schreiben.mock.calls[0][0].version).toBe(4);
    // le geste : le stand enregistré remplace la saisie
    b = await rendern(e, R);
    anker(b, "tagesbericht.angaben.uebernehmen").props.onClick();
    b = await rendern(e, R);
    expect(feld(b, "kontakt").props.value).toBe("andere@beispiel.invalid");
    expect(anker(b, "tagesbericht.angaben.neuer-stand")).toBeUndefined();
  });
  it("r3 (k97p A4) · formulaire non modifié : la version neuve est suivie d'elle-même, sans signal", async () => {
    Z.angaben = angabenVon({ verantwortlich: VOLL.verantwortlich }, { version: 4 });
    const e = <HinweisAngaben heute={HEUTE} />;
    await rendern(e, R);
    Z.angaben = angabenVon({ verantwortlich: VOLL.verantwortlich, kontakt: "andere@beispiel.invalid" }, { version: 5 });
    const b = await rendern(e, R);
    expect(feld(b, "kontakt").props.value).toBe("andere@beispiel.invalid");
    expect(anker(b, "tagesbericht.angaben.neuer-stand")).toBeUndefined();
    Z.schreiben = vi.fn(async () => Z.angaben);
    anker(b, "tagesbericht.angaben.form").props.onSubmit({ preventDefault: () => {} }); await ruhe();
    expect(Z.schreiben.mock.calls[0][0].version).toBe(5);
  });
  it("« Vorschau » : le texte tel que chacun le lira, avec la saisie en cours (aria-expanded)", async () => {
    const e = <HinweisAngaben heute={HEUTE} />;
    let b = await rendern(e, R);
    expect(anker(b, "tagesbericht.angaben.vorschau").props["aria-expanded"]).toBe(false);
    feld(b, "verantwortlich").props.onChange({ target: { value: "Beispiel GmbH" } });
    anker(b, "tagesbericht.angaben.vorschau").props.onClick();
    b = await rendern(e, R);
    expect(anker(b, "tagesbericht.angaben.vorschau").props["aria-expanded"]).toBe(true);
    expect(JSON.stringify(anker(b, "tagesbericht.angaben.vorschau-text"))).toContain("Beispiel GmbH; Kontakt: [Kontakt");
  });
  it("refus · clé tagesbericht:modul AUS : rien (null), aucune lecture", async () => {
    setzen(() => ({}));
    const b = await rendern(<HinweisAngaben heute={HEUTE} />, R);
    expect(b).toBeNull();
  });
  it("r5 · clé tagesbericht:datenschutz_angaben AUS (module an, datenschutz an ou non) : rien (null)", async () => {
    setzen(() => BEIDE);
    expect(await rendern(<HinweisAngaben heute={HEUTE} />, R)).toBeNull();
    setzen(() => MODUL);
    const b = await rendern(<HinweisAngaben heute={HEUTE} />, R);
    expect(b).toBeNull();
  });
});

