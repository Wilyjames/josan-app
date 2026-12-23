// MA-TELEFON 23.12.2026 — « App installieren » dans le menu (clé app:installieren_menue_1223, AUS).
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs"; import { renderToStaticMarkup } from "react-dom/server";
let AN = true; vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => AN && k === "app:installieren_menue_1223" }));
const P = await import("../appInstallieren.js"); const { default: AppInstallieren } = await import("../AppInstallieren.jsx");

const welt = ({ modus = false, marke = null } = {}) => { const h = {}, s = new Map(marke ? [[P.MARKE_INSTALLIERT, marke]] : []); return { h, s, navigator: {}, matchMedia: (q) => ({ matches: modus && /standalone/.test(q) }), addEventListener: (n, f) => { h[n] = f; }, removeEventListener: (n) => { delete h[n]; }, localStorage: { getItem: (k) => (s.has(k) ? s.get(k) : null), setItem: (k, v) => s.set(k, v), removeItem: (k) => s.delete(k) } }; };
const ereignis = (outcome) => ({ preventDefault: vi.fn(), prompt: vi.fn(async () => {}), userChoice: Promise.resolve({ outcome }) });
let ab = () => {}; afterEach(() => { ab(); AN = true; vi.unstubAllGlobals(); });

describe("App installieren", () => {
  it("① l'invitation est gardée, le clic l'ouvre une seule fois ; ensuite, les étapes", async () => {
    const w = welt(); ab = P.installAngebotHoeren(w); const e = ereignis("dismissed"); w.h.beforeinstallprompt(e);
    expect(e.preventDefault).toHaveBeenCalled(); expect(P.schonInstalliert(w)).toBe(false);
    expect(await P.installAngebotOeffnen()).toBe("nein"); expect(e.prompt).toHaveBeenCalledTimes(1); expect(await P.installAngebotOeffnen()).toBe(null);
  });
  it("② clé AUS : l'invitation du navigateur n'est pas retenue, le menu ne montre rien", () => {
    AN = false; const w = welt(); ab = P.installAngebotHoeren(w); const e = ereignis("accepted"); w.h.beforeinstallprompt(e); expect(e.preventDefault).not.toHaveBeenCalled();
    vi.stubGlobal("window", w); expect(renderToStaticMarkup(<AppInstallieren />)).toBe("");
  });
  it("③ déjà installée : rien (icône, marque) ; désinstallée puis proposée de nouveau : la ligne revient", () => {
    const icone = welt({ modus: true }); ab = P.installAngebotHoeren(icone); expect(P.schonInstalliert(icone)).toBe(true); expect(icone.s.get(P.MARKE_INSTALLIERT)).toBe("ja"); ab();
    const w = welt(); ab = P.installAngebotHoeren(w); w.h.appinstalled(); expect(P.schonInstalliert(w)).toBe(true);
    vi.stubGlobal("window", w); expect(renderToStaticMarkup(<AppInstallieren />)).toBe("");
    w.h.beforeinstallprompt(ereignis("accepted")); expect(P.schonInstalliert(w)).toBe(false); expect(renderToStaticMarkup(<AppInstallieren />)).toContain("App installieren");
  });
  it("④ stockage refusé : la ligne reste, rien ne casse", () => { const w = welt(); Object.defineProperty(w, "localStorage", { get() { throw new Error("zu"); } }); ab = P.installAngebotHoeren(w); w.h.appinstalled(); expect(P.schonInstalliert(w)).toBe(false); });
  it("⑤ iPhone, iPad, Android, ordinateur : ses propres étapes", () => {
    expect(P.geraetArt({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)" })).toBe("iphone"); expect(P.geraetArt({ userAgent: "Mozilla/5.0 (Macintosh)", maxTouchPoints: 5 })).toBe("iphone");
    expect(P.geraetArt({ userAgent: "Mozilla/5.0 (Linux; Android 14)" })).toBe("android"); expect(P.geraetArt({ userAgent: "Mozilla/5.0 (Windows NT 10.0)" })).toBe("rechner");
    expect(P.SCHRITTE.iphone.join(" ")).toContain("Zum Home-Bildschirm"); expect(P.SCHRITTE.android.join(" ")).toContain("App installieren");
  });
  it("⑥ branché : main.jsx, menu du bureau, menu de l'avatar", () => { const l = (p) => readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
    expect(l("main.jsx")).toContain("installAngebotHoeren();"); expect(l("legacy/App.jsx")).toContain("<AppInstallieren/></nav>"); expect(l("modules/ma-design/MaKopfTor.jsx")).toContain('<AppInstallieren form="ma"'); });
});
