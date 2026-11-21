// 21.11.2026 · nuit 1121 · M8.ma — LA PASTILLE DE L'ONGLET TEAM ET « NEU IN TEAM · n UNGELESEN » COMPTENT COMME LA LISTE DE TEAM.
//  Avant : Disposition + chats de Baustelle + fils d'Abteilung. La liste de Team (maTeamB1/chatsZeilen.js) porte aussi
//  « Alle Mitarbeiter », les Gruppen (Unterweisung à confirmer comprise), le Sakra-Kanal et le Schwarzes Brett : un
//  message de la Disposition à tous, une Unterweisung, un Aushang → ligne en gras DANS Team, onglet sans pastille.
//  Sous team:pastille_vollstaendig_1121 (AUS par défaut) : le reste est lu une fois (TeamRestZaehler, monté par
//  l'en-tête du MA) et ajouté à la pastille et aux deux cartes « Neu in Team ». AUS : rien n'est lu, mêmes chiffres.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const SCHALTER = "team:pastille_vollstaendig_1121";
const AN = new Set();
const gefragt = [];
let ALLE = null, GRUPPEN = null, BILANZ = { ungelesen: 0 }, BRETT = 0, SAKRA = false;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => AN.has(k) }));
vi.mock("react", async (orig) => { const R = await orig(); const useEffect = (f) => { f(); }; return { ...R, default: { ...R, useEffect }, useEffect }; });
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()),
  useQuery: (o) => { gefragt.push({ key: o.queryKey, enabled: o.enabled !== false }); if (o.enabled === false) return { data: undefined };
    return { data: o.queryKey[0] === "team-alle" ? ALLE : o.queryKey[0] === "team-gruppen-meine" ? GRUPPEN : undefined }; },
  useQueries: ({ queries }) => queries.map(() => ({ data: [] })) }));
vi.mock("../../modules/chat/hooks.js", () => ({ useMaBaustellen: () => [{ id: "k1", baustelle: "BS-01" }], useSchichtUnread: () => ({ k1: 2 }), useMeineAbteilungsFaeden: () => [{ ungelesen: 1 }] }));
vi.mock("../../modules/ln/hooks.js", () => ({ useSakraKanal: () => ({ nachrichten: [], bilanz: BILANZ }) }));
vi.mock("../../modules/anschlaege/hooks.js", () => ({ useAnschlaege: () => ({ liste: [], ungelesen: BRETT }) }));
vi.mock("../../modules/ln/logic.js", async (orig) => ({ ...(await orig()), istSakra: () => SAKRA }));

const { renderToStaticMarkup } = await import("react-dom/server");
const { teamUngelesenSumme } = await import("../../modules/maHeute/logic.js");
const { TeamPastille } = await import("../../modules/maHeute/components/TabBadges.jsx");
const { chatsZeilen } = await import("../../modules/maTeamB1/chatsZeilen.js");
const rest = await import("../../modules/maHeute/teamRest.js").catch(() => null);
const zaehler = await import("../../modules/maHeute/components/TeamRestZaehler.jsx").catch(() => null);
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

// Ce que la Disposition vient de faire : un message à tous, une Unterweisung à confirmer, un message de groupe, un Aushang, un mot au Sakra-Kanal.
const WELT = () => {
  ALLE = { nachrichten: [{ id: "a1", text: "An alle", gelesen: false, mein: false }, { id: "a2", text: "alt", gelesen: true, mein: false }, { id: "a3", text: "von mir", gelesen: false, mein: true }] };
  GRUPPEN = { gruppen: [{ id: "g1", typ: "unterweisung", name: "Unterweisung", ungelesen: 0, offen: 1 }, { id: "g2", typ: "allgemein", name: "Kolonne", ungelesen: 2, offen: 0 }] };
  BILANZ = { ungelesen: 1 }; BRETT = 1; SAKRA = true;
};
const pastille = () => { const h = renderToStaticMarkup(<TeamPastille data={{}} name="MA-13" me={{ id: "ma-13" }} dispo={1} />); const m = />(\d+\+?)<\/i>/.exec(h); return m ? m[1] : ""; };
const zaehle = (p = {}) => { const Z = zaehler.default; renderToStaticMarkup(<Z data={{}} name="MA-13" meId="ma-13" nurLesen={false} {...p} />); return rest.teamRestStand(); };

beforeEach(() => { AN.clear(); gefragt.length = 0; ALLE = null; GRUPPEN = null; BILANZ = { ungelesen: 0 }; BRETT = 0; SAKRA = false; if (rest) rest.teamRestSetzen(0); });

describe("nuit 1121 · pastille Team — tous les fils de Team", () => {
  it("ROUGE sur la base : la somme prend le reste (Alle, Gruppen, Sakra-Kanal, Brett)", () => {
    expect(teamUngelesenSumme({ dispo: 1, schichten: { k1: 2 }, abteilungen: [{ ungelesen: 1 }] })).toBe(4);   // témoin : la somme d'avant
    expect(teamUngelesenSumme({ dispo: 1, schichten: { k1: 2 }, abteilungen: [{ ungelesen: 1 }], rest: 6 })).toBe(10);
    expect(teamUngelesenSumme({ dispo: 1, rest: -3 })).toBe(1); expect(teamUngelesenSumme({ dispo: 1, rest: "x" })).toBe(1);
  });
  it("le reste compte comme les lignes de la liste de Team (chatsZeilen), fil par fil", () => {
    expect(rest).toBeTruthy(); WELT();
    const zeilen = chatsZeilen({ alle: ALLE, gruppen: GRUPPEN.gruppen, sakra: { nachrichten: [], bilanz: BILANZ }, brett: { liste: [{ id: "b1", titel: "Aushang", ts: "2026-11-20T08:00:00Z" }], ungelesen: BRETT } });
    const liste = zeilen.reduce((s, z) => s + z.ungelesen, 0);
    expect(liste).toBe(6);   // Alle 1 + Unterweisung 1 (offen) + Kolonne 2 + Sakra 1 + Brett 1
    expect(rest.teamRestSumme({ alle: ALLE, gruppen: GRUPPEN.gruppen, sakra: { bilanz: BILANZ }, brett: { ungelesen: BRETT } })).toBe(liste);
    expect(rest.teamRestSumme()).toBe(0); expect(rest.teamRestSumme({ alle: null, gruppen: null, sakra: null, brett: null })).toBe(0);
  });
  it("sous EIN : le compteur lit, range 6, et la pastille de l'onglet dit 10 au lieu de 4", () => {
    expect(zaehler).toBeTruthy(); WELT(); AN.add(SCHALTER);
    expect(pastille()).toBe("4");
    expect(zaehle()).toBe(6);
    expect(pastille()).toBe("10");
    expect(gefragt.filter((g) => g.key[0] === "team-alle" || g.key[0] === "team-gruppen-meine").every((g) => g.enabled)).toBe(true);
  });
  it("Nur-Ansicht (vue empruntée) : Alle et Gruppen ne sont PAS demandés (ils répondraient pour le compte connecté) ; Sakra et Brett comptent", () => {
    WELT();
    expect(zaehle({ nurLesen: true })).toBe(2);
    const auth = gefragt.filter((g) => g.key[0] === "team-alle" || g.key[0] === "team-gruppen-meine");
    expect(auth.length).toBe(2); expect(auth.some((g) => g.enabled)).toBe(false);
  });
  it("pas Sakra : le Sakra-Kanal ne compte pas ; sans fiche : rien", () => {
    WELT(); SAKRA = false; expect(zaehle()).toBe(5);
    expect(zaehle({ meId: "" })).toBe(0);
  });
  it("AUS (prod d'aujourd'hui) : l'en-tête ne monte pas le compteur, la pastille dit 4, « Neu in Team » aussi", () => {
    WELT();
    const kopf = lies("../../modules/ma-design/MaKopfTor.jsx");
    expect(kopf).toContain("{teamPastilleAn() && <TeamRestZaehler data={daten} name={name} meId={meId} nurLesen={nurLesen} />}");
    expect(rest.teamPastilleAn()).toBe(false); AN.add(SCHALTER); expect(rest.teamPastilleAn()).toBe(true); AN.clear();
    expect(rest.teamRestStand()).toBe(0);
    expect(pastille()).toBe("4");
  });
  it("les deux cartes « Neu in Team » de Heute lisent le même reste que la pastille", () => {
    for (const p of ["../../modules/maHeute/components/NeuInTeamQuellen.jsx", "../../modules/ma-design/neuInTeamDaten.js", "../../modules/maHeute/components/TabBadges.jsx"]) {
      const s = lies(p); expect(s).toContain("const rest = useTeamRest();"); expect(s).toMatch(/teamUngelesenSumme\(\{[^}]*abteilungen: abt, rest \}\)/);
    }
  });
});
