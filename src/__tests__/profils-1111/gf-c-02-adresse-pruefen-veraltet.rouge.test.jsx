// ============================================================
//  PR-gf-c-02 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU.
//  Stammdaten › Baustellen-Adressen › « 🌍 prüfen » : le géocodage dure quelques
//  secondes. Pendant ce temps, un collègue (ou mon autre onglet) corrige la rue.
//  Au retour, `schreiben(zeile.name, { ...f, lat, lon, geprueft })` repose
//  l'adresse CAPTURÉE AVANT l'attente : l'ancienne rue revient, marquée
//  « ✓ geprüft » avec les coordonnées de l'ancienne. `mutiereStammdaten` rejoue
//  bien sur la lecture fraîche, mais la mutation porte la ligne périmée entière.
//
//  Cause : src/modules/stammdaten/BaustellenAdressenPanel.jsx:38 (`const f = zeile.felder`)
//  et :47 (`{ ...f, lat: r.lat, lon: r.lon, geprueft: heuteIso() }`).
//  À verdir : dans la mutation, relire les champs frais
//  (`baustellenAdresseFelder(sd, name)`) et ne poser lat/lon/geprueft que si leur
//  texte est celui qui a été géocodé ; sinon ne rien écrire.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const krochen = vi.hoisted(() => ({ z: [], i: 0 }));
vi.mock("react", async (orig) => {
  const vrai = await orig();
  return { ...vrai,
    useState: (anfang) => { const i = krochen.i++; if (!(i in krochen.z)) krochen.z[i] = typeof anfang === "function" ? anfang() : anfang;
      return [krochen.z[i], (v) => { krochen.z[i] = typeof v === "function" ? v(krochen.z[i]) : v; }]; },
    useMemo: (f) => f(), useEffect: () => {}, useCallback: (f) => f };
});
vi.mock("../../modules/stammdaten/baustellenAdressen.js", async (orig) => ({ ...(await orig()), darfBaustellenAdresseBearbeiten: () => true }));
vi.mock("../../lib/geo.js", async (orig) => ({ ...(await orig()), adressePruefen: async () => ({ status: "geprueft", lat: 49.3, lon: 8.4 }) }));

const { default: Panel } = await import("../../modules/stammdaten/BaustellenAdressenPanel.jsx");
const { mitBaustellenAdresse, baustellenAdresseFelder } = await import("../../lib/baustellen-adresse.js");

const istElement = (x) => !!x && typeof x === "object" && "type" in x && "props" in x;
function baum(el, aus) {
  if (Array.isArray(el)) { for (const k of el) baum(k, aus); return; }
  if (!istElement(el)) return;
  if (typeof el.type === "function") { baum(el.type(el.props || {}), aus); return; }
  aus.push(el);
  if (el.props && el.props.children !== undefined) baum(el.props.children, aus);
}
const text = (el) => (Array.isArray(el) ? el.map(text).join("") : istElement(el) ? text(el.props.children) : el == null || el === false ? "" : String(el));

describe("PR-gf-c-02 · « prüfen » ne repose pas une adresse corrigée entre-temps", () => {
  it("la mutation partie après le géocodage garde la rue du collègue", async () => {
    const X = "Baustelle X (erfunden)";
    const sdA = mitBaustellenAdresse({}, X, { strasse: "Altweg 1", plz: "67346", ort: "Speyer", land: "Deutschland" });
    let mutation = null;
    const mutiere = vi.fn(async (m) => { mutation = m; });
    krochen.i = 0; const aus = [];
    baum(Panel({ weeks: [], stammdaten: sdA, mutiereStammdaten: mutiere, drole: "chefin" }), aus);
    const knopf = aus.find((e) => e.type === "button" && /prüfen/.test(text(e)));
    expect(knopf, "bouton « prüfen » de la ligne").toBeTruthy();
    // Pendant le géocodage, le collègue corrige la rue :
    const sdB = mitBaustellenAdresse(sdA, X, { strasse: "Neuweg 9", plz: "67346", ort: "Speyer", land: "Deutschland" });
    await knopf.props.onClick();
    // Témoin : sans correction entre-temps, la vérification pose bien ses coordonnées.
    expect(mutiere).toHaveBeenCalledTimes(1);
    expect(baustellenAdresseFelder(mutation(sdA), X).lat).toBe(49.3);
    // La faute : rejouée sur la lecture FRAÎCHE, la mutation ramène « Altweg 1 ».
    const nach = mutation(sdB);
    expect(baustellenAdresseFelder(nach, X).strasse).toBe("Neuweg 9");
  });
});
