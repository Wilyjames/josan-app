// ============================================================
//  14.11.2026 · P1 P28 (train 41, couloir LE-a) — UN MOIS POUR LES ONGLETS
//  DU LOHN (16-M1, source fix/k3-sperre-failclosed f497b31eec), derrière
//  read_from["lohn:monat_geteilt"] (AUS par défaut).
//   ① AUS : monatGeteiltProps rend {} — aucun onglet ne reçoit de mois commun
//     (chaque onglet garde son mois, comme au gel 39) ;
//   ② EIN : { gemeinsamerMonat, onMonat } ;
//   ③ LohnBereich tient le mois et le pose en CONTEXTE autour des onglets
//     (Monat, Nachweis, Klärung lisent useContext) ; les balises ne changent pas.
//  Part Büro (BueroTab.jsx) posée après P23 du couloir LM (m3/t41-lm2-1114).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const SCH = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (k) => (k === "lohn:monat_geteilt" ? SCH.an : false) }));
const { monatGeteiltProps, MONAT_GETEILT_SCHALTER } = await import("../../modules/lohn/components/monatGeteilt.js");

const lies = (p) => readFileSync(p, "utf8");
const LB = lies("src/modules/lohn/components/LohnBereich.jsx");
afterEach(() => { SCH.an = false; });

describe("P28 · lohn:monat_geteilt", () => {
  it("le nom de l'interrupteur", () => expect(MONAT_GETEILT_SCHALTER).toBe("lohn:monat_geteilt"));
  it("① AUS : aucune prop, chaque onglet son mois", () => {
    const set = () => {};
    expect(monatGeteiltProps("2026-09", set)).toEqual({});
  });
  it("② EIN : le mois commun et son retour", () => {
    SCH.an = true;
    const set = () => {};
    expect(monatGeteiltProps("2026-09", set)).toEqual({ gemeinsamerMonat: "2026-09", onMonat: set });
  });
  it("③ LohnBereich pose le contexte du mois commun autour des onglets ; les balises des onglets ne bougent pas", () => {
    // 23.12.2026 (Z4) : le mois commun commence avec celui que l'écran d'avant a demandé (monatWunsch1223.js) ; personne n'a demandé : null, comme avant
    expect(LB).toContain("const [lohnMonat, setLohnMonat] = useState(() => lohnMonatWunsch()); const mGeteilt = monatGeteiltProps(lohnMonat, setLohnMonat);");
    expect(LB).toContain('<MonatGeteiltKontext.Provider value={mGeteilt}>{seg === "monat" && <MonatRuhig ');
    expect(LB).toContain("</MonatGeteiltKontext.Provider>{/* P28 : fin du contexte du mois commun */}");
    expect(LB, "épingle r33-e2 tenue").toContain("<NachweisTab einsaetze={einsaetze} sd={sd} ist={ist} toast={toast} suche={suche} befund={befund} sonderfaelle={sonderfaelle}");   // P7-LOHN (23.12.2026) : `lohnRegeln` suit, la carte des Sonderfälle reste passée
    expect(LB).toContain("useContext(MonatGeteiltKontext) || {}; const [mkGewaehlt, setMk] = useState(gemeinsamerMonat || null); useEffect(() => { if (mkGewaehlt && onMonat) onMonat(mkGewaehlt); }, [mkGewaehlt, onMonat]);");
    for (const f of ["NachweisTab", "KlaerungTab"]) {
      const s = lies(`src/modules/lohn/components/${f}.jsx`);
      expect(s, f).toContain("const { gemeinsamerMonat = null, onMonat = null } = useContext(MonatGeteiltKontext) || {}; const [monat, setMonatLokal] = useState(gemeinsamerMonat || monthKey(new Date())); const setMonat = (m) => { setMonatLokal(m); if (onMonat && m) onMonat(m); };");
    }
    const BT = lies("src/modules/lohn/components/BueroTab.jsx");
    expect(BT, "épingle r05 tenue").toContain("const [monat, setMonat] = useState(monthKey(new Date()));");
    expect(BT).toContain("if (gemeinsamerMonat && gemeinsamerMonat !== gmGesehen) { setGmGesehen(gemeinsamerMonat); if (gemeinsamerMonat !== monat) setMonat(gemeinsamerMonat); } useEffect(() => { if (onMonat && monat) onMonat(monat); }, [monat, onMonat]);");
  });
});
