// ============================================================
//  M2 · 12.11.2026 — Q6 « Einzelne Personen » : L'ÉCRAN (sans DOM, comme les
//  bancs voisins de l'adresse : renderToStaticMarkup + l'arbre React rendu).
//  Interrupteur read_from["rechte.je_konto"] (seule « ein » allume),
//  stammdaten.adresse_nur_recht EIN comme en Prod. Profil Kraftstoff SANS le
//  droit baustellen.adresse_bearbeiten (comme en Prod).
//   S1 EIN : le champ adresse est ouvert pour la personne (ligne active) avec
//      « Freigegeben für dich », grisé pour son collègue (même profil, sans ligne).
//   S2 AUS : la même ligne n'ouvre rien ; hatRecht rend ce qu'il rendait ;
//      aucune lecture de rechte_je_konto ne part.
//   S3 AUS : RechteMatrix = l'écran d'avant (DOM identique, pas d'onglet) ;
//      EIN : les onglets « Rollen » / « Einzelne Personen ».
//   S4 l'onglet : « vom Profil » grisé, Haken « nur für diese Person »,
//      geben / beenden par les RPC, la personne prévenue (konto:<id>).
//   S5 une ligne finie (bis passé) n'ouvre plus.
//  CAS INVENTÉS.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement, Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BaustellenAdressenPanel from "../../modules/stammdaten/BaustellenAdressenPanel.jsx";
import RechteMatrix, { RechteMatrixRollen } from "../../modules/rechte/RechteMatrix.jsx";
import RechteJeKonto from "../../modules/rechte/RechteJeKonto.jsx";
import { darfBaustellenAdresseBearbeiten, BAUSTELLEN_ADRESSE_RECHT } from "../../modules/stammdaten/baustellenAdressen.js";
import { hatRecht, setJeKontoSchalterLeser, setJeKontoZeilen, jeKontoAn, jeKontoLesen, jeKontoFreigabe, JE_KONTO_SCHALTER, JE_KONTO_GEBBAR } from "../../lib/rechte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { mitBaustellenAdresse } from "../../lib/baustellen-adresse.js";
import { _readFromFuerBank, readFromKarte } from "../../data/backendFlag.js";

const K = "00000000-0000-4000-8000-0000000000a1";   // die Person
const KOLLEGE = "00000000-0000-4000-8000-0000000000b2";
const VERW = "00000000-0000-4000-8000-0000000000c3";
const ZEILE = { recht: BAUSTELLEN_ADRESSE_RECHT, bis: null };

afterEach(() => { setRechteZeilen(null); _readFromFuerBank(null); setJeKontoZeilen(null); setJeKontoSchalterLeser(null); });
const prodWieRechte = () => setRechteZeilen(["administrator", "geschaeftsfuehrung", "einsatzleiter", "teamleiter", "verwaltung", "unterkunft"]
  .map((rolle) => ({ rolle, permission: BAUSTELLEN_ADRESSE_RECHT })));
const schalter = (je) => { _readFromFuerBank({ "stammdaten.adresse_nur_recht": "ein", ...(je == null ? {} : { [JE_KONTO_SCHALTER]: je }) }); setJeKontoSchalterLeser(readFromKarte); };

const SD = mitBaustellenAdresse({}, "Gleis Nord", { strasse: "Altweg 1", plz: "67346", ort: "Speyer" });
const sammle = (n, aus = []) => { if (Array.isArray(n)) n.forEach((x) => sammle(x, aus)); else if (isValidElement(n)) { aus.push(n); Children.forEach(n.props.children, (c) => sammle(c, aus)); } return aus; };
/** l'arbre d'un composant rendu une fois (ses hooks dans un hôte) */
function baum(Comp, props) {
  let b = null;
  const H = () => { b = Comp(props); return null; };
  renderToStaticMarkup(createElement(H));
  return sammle(b);
}
function panel(drole) {
  const html = renderToStaticMarkup(createElement(BaustellenAdressenPanel, { weeks: [], stammdaten: SD, mutiereStammdaten: async () => {}, drole }));
  const felder = baum(BaustellenAdressenPanel, { weeks: [], stammdaten: SD, mutiereStammdaten: async () => {}, drole }).filter((e) => e.type === "input");
  return { html, felder };
}
/** un faux client : compte chaque requête */
function fauxSb({ konto = K } = {}) {
  const log = [];
  const kette = (t) => { const c = { select: () => c, eq: () => c, maybeSingle: async () => ({ data: { drole: "kraftstoff", droles: [] }, error: null }),
    then: (ok) => Promise.resolve({ data: t === "rechte_je_konto" ? [ZEILE] : [], error: null }).then(ok) }; return c; };
  return { log, auth: { getSession: async () => ({ data: { session: { user: { id: konto } } } }) },
    from: (t) => { log.push("from:" + t); return kette(t); },
    rpc: async (n, p) => { log.push({ rpc: n, p }); return { data: { ok: true }, error: null }; } };
}

describe("Q6 · l'écran « Einzelne Personen » et le champ adresse", () => {
  it("la clé, la valeur ON et la liste fermée sont celles de la migration 420700", () => {
    expect(JE_KONTO_SCHALTER).toBe("rechte.je_konto");
    expect(JE_KONTO_GEBBAR).toEqual(["baustellen.adresse_bearbeiten"]);
    expect(jeKontoAn()).toBe(false);                      // aucun lecteur = AUS
    for (const w of [null, "aus", "an", "EIN", ""]) { schalter(w); expect(jeKontoAn(), String(w)).toBe(false); }
    schalter("ein"); expect(jeKontoAn()).toBe(true);
  });

  it("S1 EIN : champ ouvert pour la personne (« Freigegeben für dich »), grisé pour son collègue", () => {
    prodWieRechte(); schalter("ein");
    // l'onglet de la personne : sa ligne
    setJeKontoZeilen(K, [ZEILE], ["kraftstoff"]);
    expect(hatRecht(BAUSTELLEN_ADRESSE_RECHT, "kraftstoff")).toBe(true);
    expect(darfBaustellenAdresseBearbeiten("kraftstoff")).toBe(true);
    expect(jeKontoFreigabe(BAUSTELLEN_ADRESSE_RECHT, "kraftstoff")).toBe(true);
    const p = panel("kraftstoff");
    expect(p.html).toContain("Freigegeben für dich");
    expect(p.html).not.toContain("Nur lesen");
    expect(p.felder.length).toBeGreaterThan(0);
    expect(p.felder.every((f) => !f.props.disabled)).toBe(true);
    // la ligne ne vaut que pour SES profils : pas pour un autre profil posé dans le même onglet
    expect(hatRecht(BAUSTELLEN_ADRESSE_RECHT, "lnb")).toBe(false);
    // un profil qui a déjà le droit : pas de « Freigegeben für dich »
    setJeKontoZeilen(VERW, [ZEILE], ["verwaltung"]);
    expect(jeKontoFreigabe(BAUSTELLEN_ADRESSE_RECHT, "verwaltung")).toBe(false);
    expect(panel("verwaltung").html).not.toContain("Freigegeben für dich");
    // l'onglet du collègue (même profil) : aucune ligne pour SON compte
    setJeKontoZeilen(KOLLEGE, [], ["kraftstoff"]);
    expect(hatRecht(BAUSTELLEN_ADRESSE_RECHT, "kraftstoff")).toBe(false);
    const c = panel("kraftstoff");
    expect(c.html).toContain("Nur lesen");
    expect(c.html).not.toContain("Freigegeben für dich");
    expect(c.felder.every((f) => f.props.disabled === true)).toBe(true);
  });

  it("S2 AUS : la même ligne n'ouvre rien — hatRecht, le champ et le HTML comme avant ; aucune lecture", async () => {
    prodWieRechte();
    const vorher = (() => { schalter(null); return panel("kraftstoff").html; })();
    for (const w of [null, "aus", "an"]) {
      schalter(w);
      setJeKontoZeilen(K, [ZEILE], ["kraftstoff"]);
      expect(hatRecht(BAUSTELLEN_ADRESSE_RECHT, "kraftstoff"), String(w)).toBe(false);
      expect(darfBaustellenAdresseBearbeiten("kraftstoff")).toBe(false);
      expect(panel("kraftstoff").html).toBe(vorher);
      const sb = fauxSb();
      expect(await jeKontoLesen(sb)).toBe(false);
      expect(sb.log).toEqual([]);
    }
    // les autres droits ne regardent même pas l'interrupteur
    let gelesen = 0;
    setJeKontoSchalterLeser(() => { gelesen++; return { [JE_KONTO_SCHALTER]: "ein" }; });
    hatRecht("schreiben.plan", "kraftstoff"); hatRecht("rechte.write", "kraftstoff");
    expect(gelesen).toBe(0);
  });

  it("S3 RechteMatrix : AUS = l'écran d'avant (DOM identique, pas d'onglet) ; EIN = « Rollen » / « Einzelne Personen »", () => {
    prodWieRechte();
    for (const w of [null, "aus", "an"]) {
      schalter(w);
      const neu = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "kraftstoff" }));
      const alt = renderToStaticMarkup(createElement(RechteMatrixRollen, { rolleStart: "kraftstoff" }));
      expect(neu).toBe(alt);
      expect(neu).not.toContain("Einzelne Personen");
      expect(neu).not.toContain("tablist");
    }
    schalter("ein");
    const h = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "kraftstoff" }));
    expect(h).toContain("Einzelne Personen");
    expect(h).toContain('role="tablist"');
    expect(h).toContain(renderToStaticMarkup(createElement(RechteMatrixRollen, { rolleStart: "kraftstoff" })));   // l'onglet « Rollen » = l'écran d'avant
  });

  it("S4 l'onglet : vom Profil grisé, Haken « nur für diese Person », geben / beenden, la personne prévenue", async () => {
    prodWieRechte(); schalter("ein");
    const konten = [{ id: K, email: "kraft1@firma.test", drole: "kraftstoff", aktiv: true },
      { id: KOLLEGE, email: "kraft2@firma.test", drole: "kraftstoff", aktiv: true },
      { id: VERW, email: "verw@firma.test", drole: "verwaltung", aktiv: true }];
    // la personne de la Verwaltung : le profil donne déjà — grisé « vom Profil »
    const hv = renderToStaticMarkup(createElement(RechteJeKonto, { kontenStart: konten, wahlStart: VERW }));
    expect(hv).toContain("vom Profil");
    const iv = baum(RechteJeKonto, { kontenStart: konten, wahlStart: VERW }).find((e) => e.props["data-anker"] === "je-konto." + BAUSTELLEN_ADRESSE_RECHT);
    expect(iv.props).toMatchObject({ checked: true, disabled: true });
    // Kraftstoff : le Haken « nur für diese Person », date de fin facultative, motif court
    const sb = fauxSb(), gemeldet = [];
    const props = { supabase: sb, kontenStart: konten, wahlStart: K, melden: (n) => { gemeldet.push(n); }, toast: () => {} };
    const html = renderToStaticMarkup(createElement(RechteJeKonto, { ...props, supabase: null }));
    expect(html).toContain("nur für diese Person");
    expect(html).toContain("Bis (freiwillig)");
    expect(html).toContain('maxLength="200"');
    expect(html).toContain("Person");
    const b = baum(RechteJeKonto, props);
    expect(b.some((e) => e.type && e.type.name === "JosanWahl")).toBe(true);   // Wortlaut 459 : pas de liste native
    expect(b.some((e) => e.type === "select")).toBe(false);
    const haken = b.find((e) => e.props["data-anker"] === "je-konto." + BAUSTELLEN_ADRESSE_RECHT);
    expect(haken.props).toMatchObject({ checked: false, disabled: false });
    await haken.props.onChange({ target: { checked: true } });
    expect(sb.log.find((x) => x.rpc)).toEqual({ rpc: "rechte_je_konto_geben", p: { p_konto: K, p_recht: BAUSTELLEN_ADRESSE_RECHT, p_bis: null, p_grund: null } });
    expect(gemeldet[0]).toMatchObject({ kontoId: K, recht: BAUSTELLEN_ADRESSE_RECHT });
    // une ligne active : le Haken coché ; le décocher finit (jamais un DELETE)
    const b2 = baum(RechteJeKonto, { ...props, zeilenStart: [{ konto: K, recht: BAUSTELLEN_ADRESSE_RECHT, gegeben_am: "2026-11-12T10:00:00Z", bis: null, grund: "Adressen Kraftstoff" }] });
    const h2 = b2.find((e) => e.props["data-anker"] === "je-konto." + BAUSTELLEN_ADRESSE_RECHT);
    expect(h2.props.checked).toBe(true);
    await h2.props.onChange({ target: { checked: false } });
    expect(sb.log.filter((x) => x.rpc).map((x) => x.rpc)).toEqual(["rechte_je_konto_geben", "rechte_je_konto_beenden"]);
    expect(gemeldet).toHaveLength(2);
    // la notification : recht_geaendert à konto:<id>
    const { rechtEntzogenNotif } = await import("../../modules/notifications/ereignisse.js");
    expect(rechtEntzogenNotif({ kontoId: K, name: "kraft1@firma.test", bereich: "Baustellen-Adressen bearbeiten" })).toMatchObject({ an: "konto:" + K, typ: "recht_geaendert" });
  });

  it("S0 le lecteur de l'interrupteur est posé par baustellenAdressen.js (la carte read_from de l'app)", async () => {
    vi.resetModules();
    const R = await import("../../lib/rechte.js");
    expect(R.jeKontoAn()).toBe(false);
    const F = await import("../../data/backendFlag.js");
    await import("../../modules/stammdaten/baustellenAdressen.js");
    F._readFromFuerBank({ [R.JE_KONTO_SCHALTER]: "ein" });
    expect(R.jeKontoAn()).toBe(true);
    F._readFromFuerBank(null);
    expect(R.jeKontoAn()).toBe(false);
    vi.resetModules();
  });

  it("S5 EIN : une ligne finie (bis passé) n'ouvre plus ; une fin future ouvre ; lue par le compte connecté", async () => {
    prodWieRechte(); schalter("ein");
    setJeKontoZeilen(K, [{ ...ZEILE, bis: new Date(Date.now() - 1000).toISOString() }], ["kraftstoff"]);
    expect(darfBaustellenAdresseBearbeiten("kraftstoff")).toBe(false);
    setJeKontoZeilen(K, [{ ...ZEILE, bis: new Date(Date.now() + 3600e3).toISOString() }], ["kraftstoff"]);
    expect(darfBaustellenAdresseBearbeiten("kraftstoff")).toBe(true);
    setJeKontoZeilen(null);
    const sb = fauxSb();
    expect(await jeKontoLesen(sb)).toBe(true);
    expect(sb.log).toEqual(["from:rechte_je_konto", "from:profiles"]);
    expect(darfBaustellenAdresseBearbeiten("kraftstoff")).toBe(true);
  });
});
