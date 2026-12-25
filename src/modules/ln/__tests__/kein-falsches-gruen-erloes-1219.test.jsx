// ============================================================
//  fix:kein_falsches_gruen_1219 · lot D (DOSSIER, 19.12.2026, prod 42dc6dfa54) — LN · Erlös je Schicht (ErloesSchirm.jsx).
//   ① AN : Rechnungsausgang non lu → « Rechnungsausgang nicht gelesen. », jamais « Kein Rechnungsausgang geladen — hochladen » ;
//      Erlös-Zuordnung non lue → l'avis, aucune Schicht montrée « — keine — » ; contre-épreuve sur la prod.
//   ② clé AUS (absente, « aus », « AN », « true », vide) : HTML = celui de 42dc6dfa54 (git show), non lu et lu ; AN et lu : idem.
//   ③ ErloesSchirm.jsx : même nombre de lignes que 42dc6dfa54, chaque ligne changée porte la clé ou sa valeur.
//  Limite : les deux hôtes (LnManagementView, StatistikBereich) importent la paie et ne sont pas ouverts ; « registre non lu »
//  est lu ici comme `rechnreg` absent ou une erreur de lecture de state:rechnreg.
//  Données inventées. Aucun fichier de paie ouvert ni importé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ERLOES_SCHICHT_QK } from "../erloesSchicht.js";
import ErloesSchirm from "../components/ErloesSchirm.jsx";
import { basisOrdner } from "../../../__tests__/_basisDatei.js";   // C2-ROUGES-URGENT (21.12) : les copies d'avant hors de src/ (course ENOENT des parcours de src/)

const WURZEL = path.resolve(__dirname, "../../../..");
const PROD = "42dc6dfa54";
const KLAR = "fix:kein_falsches_gruen_1219";
const DATEI = "src/modules/ln/components/ErloesSchirm.jsx";
const B = basisOrdner(WURZEL);
const AUS_WERTE = [undefined, "aus", "AN", "true", ""];
const karte = (w) => schalterLeserSetzen(() => (w === undefined ? {} : { [KLAR]: w }));
const ausProd = () => execFileSync("git", ["show", `${PROD}:${DATEI}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");
const P = { data: { weeks: [] }, fin: null, drole: "chefin", toast: () => {} };
const mit = (C, x = {}) => r(h(QueryClientProvider, { client: queryClient }, h(C, { ...P, ...x })));

let Alt;
beforeAll(async () => { const TMP = B.datei("src/modules/ln/components/.ErloesSchirm-prod-1219.tmp.jsx", ausProd()); Alt = (await import(/* @vite-ignore */ TMP)).default; });
afterAll(() => B.weg());
beforeEach(() => queryClient.clear());
afterEach(() => schalterLeserSetzen(null));

describe("① AN : non lu ≠ « kein Rechnungsausgang » / « nicht zugeordnet »", () => {
  it("registre absent → « Rechnungsausgang nicht gelesen. » ; Zuordnung en lecture → l'avis ; la prod disait « Kein … geladen »", () => {
    karte("an");
    const html = mit(ErloesSchirm);
    expect(html).toContain("Rechnungsausgang nicht gelesen.");
    expect(html).not.toContain("Kein Rechnungsausgang geladen");
    expect(html).toContain('data-anker="erloes-zuordnung-nicht-gelesen"');
    expect(html).toContain("Erlös-Zuordnung wird gelesen");
    expect(mit(Alt)).toContain("Kein Rechnungsausgang geladen — Tab „Daten“ → Register hochladen.");
  });
  it("Zuordnung en erreur → « nicht gelesen — keine Schicht wird als nicht zugeordnet gezeigt »", async () => {
    karte("an");
    queryClient.setQueryDefaults(ERLOES_SCHICHT_QK, { retryOnMount: false });
    await queryClient.fetchQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => { throw new Error("Lesefehler (erfunden)"); }, retry: false }).catch(() => null);
    expect(mit(ErloesSchirm, { rechnreg: { rows: [] } })).toContain("Erlös-Zuordnung nicht gelesen — keine Schicht wird als nicht zugeordnet gezeigt.");
    queryClient.setQueryDefaults(ERLOES_SCHICHT_QK, {});
  });
});

describe("② clé AUS = 42dc6dfa54 ; AN et lu = 42dc6dfa54", () => {
  it("non lu et lu", () => {
    for (const w of AUS_WERTE) {
      karte(w);
      queryClient.clear(); expect(mit(ErloesSchirm), "non lu " + w).toBe(mit(Alt));
      queryClient.setQueryData(ERLOES_SCHICHT_QK, {}); expect(mit(ErloesSchirm, { rechnreg: { rows: [] } }), "lu " + w).toBe(mit(Alt, { rechnreg: { rows: [] } }));
    }
    karte("an");
    queryClient.clear(); queryClient.setQueryData(ERLOES_SCHICHT_QK, {});
    expect(mit(ErloesSchirm, { rechnreg: { rows: [] } })).toBe(mit(Alt, { rechnreg: { rows: [] } }));
  });
});

const SGET = [["import { wocheInZeit } from \"../../statistik/kopfZeit1225.js\"; import { useWechsel } from \"../../kraftstoff/kopfWoche1225.js\"; ", ""], [", zeit = null, anker = null }) {", " }) {"], ["  const inZeit = (i) => (zeit ? wocheInZeit(weeks, { periode: zeit.periode, anker }, i) : i), wieOben = () => { const i = standardWoche(weeks), k = inZeit(i); return k < 0 ? i : k; }, [wi, setWi] = useState(wieOben); useWechsel(zeit ? zeit.key : \"\", () => setWi(wieOben()));   // 25.12 (Chef) : die Woche folgt der Wahl oben", "  const [wi, setWi] = useState(() => standardWoche(weeks));"], ["{zeit && !weekProp && inZeit(wi) < 0 && <div className=\"hint\" role=\"status\" data-anker=\"erloes-woche-nicht-geladen\">{zeit.titel}: {tt(\"keine Woche geladen. Gezeigt wird die laufende Woche.\")}</div>}", ""], /* Z2 25.12. (Chef : « changer les dates ») : die Woche folgt der Wahl oben */ ["style={geld.zeilen.length > 4 ? undefined : { maxHeight: \"none\", overflow: \"visible\" }}", "style={{ maxHeight: \"none\", overflow: \"visible\" }}"] /* 24.12., ordre du Chef : une longue liste défile dans sa boîte */, ['import { useRechnregEineQuelle } from "../useRechnregEineQuelle1213.js"; export default', "export default"], ["rechnreg: regRoh, fin: finProp", "rechnreg, fin: finProp"], [" const rechnreg = useRechnregEineQuelle(regRoh);", ""], ["import { ausgangNummern, rechnungBetragText }", "import { ausgangNummern }"], ["${DAYS_S[s.d] || \"\"} ${anzeigeTag(s.datum)}", "${DAYS_S[s.d] || \"\"} ${s.datum}"], ["${rechnungBetragText(r)}", "${eur(r.eingNetto)}"], ['import { sgetGefallen } from "../../../lib/sgetEhrlich1219.js"; ', ""], ["import { ERLOES_SCHICHT_KEY, ERLOES_SCHICHT_QK", "import { ERLOES_SCHICHT_QK"], ["(kfg && !zuordnungQ.isSuccess) || (!!zuordnungQ.isSuccess && sgetGefallen(ERLOES_SCHICHT_KEY))", "kfg && !zuordnungQ.isSuccess"], ["zuordnungQ.isError || zuordnungQ.isSuccess ?", "zuordnungQ.isError ?"]]; describe("③ ligne à ligne contre 42dc6dfa54", () => {
  it(DATEI, () => {
    const a = ausProd().split("\n"), n = fs.readFileSync(path.join(WURZEL, DATEI), "utf8").split("\n").map((l) => SGET.reduce((x, [f, t]) => x.split(f).join(t), l));   // borné à CE lot : fragments du voisin fix:sget_ehrlich_1219 retirés
    expect(n.length).toBe(a.length);
    const anders = n.map((l, i) => [i + 1, l, a[i]]).filter(([, l, x]) => l !== x);
    expect(anders.length).toBe(5);
    for (const [k, l] of anders) expect(/keinFalschesGruen|Ungelesen/.test(l), `${DATEI}:${k}`).toBe(true);
  });
});
