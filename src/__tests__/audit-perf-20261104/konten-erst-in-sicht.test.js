// ============================================================
//  04.11.2026 · AUD-D01-G1-012 (seconde moitié) — la liste des comptes n'est
//  plus lue au montage de « Mein Konto », mais quand TEAM & ROLLEN arrive à
//  l'écran. Rouge sur la base (AUD_APPJSX=<copie de la base>).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const APP = readFileSync(globalThis.process.env.AUD_APPJSX || new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const ANKER = new URL("../../components/SichtAnker.jsx", import.meta.url);

describe("AUD-D01-G1-012 · comptes lus à l'entrée en vue de TEAM & ROLLEN", () => {
  it("KontoView ne lit plus la liste au montage", () => {
    expect(APP).not.toContain("useEffect(()=>{if(isAdmin||kontenLesen){const c=kontenAusCache(kontenSchl);if(c)setKonten(c);else loadKonten();} },[]);");
    expect(APP).toContain("kontenJetzt.current={darf:isAdmin||kontenLesen,schl:kontenSchl,laden:loadKonten};const kontenAnfordern=useCallback(()=>{kontenGesehen.current=true;const j=kontenJetzt.current;if(!j.darf||kontenAngefragt.current===j.schl)return;kontenAngefragt.current=j.schl;const c=kontenAusCache(j.schl);if(c)setKonten(c);else{setKonten(null);j.laden();}},[]);");
  });
  it("les deux blocs TEAM & ROLLEN portent l'ancre", () => {
    expect(APP).toContain('<SichtAnker onSicht={kontenAnfordern}/><div className="rowbtns" style={{alignItems:"flex-end",flexWrap:"wrap",gap:10}}>');
    expect(APP).toContain('{kontenLesen&&<Sec n="🔐" t="TEAM & ROLLEN" sub="Zugänge der Disposition — nur lesend."><SichtAnker onSicht={kontenAnfordern}/>');
    expect(APP.split("onSicht={kontenAnfordern}").length - 1).toBe(2);
  });
  it("l'ancre n'appelle qu'à l'entrée en vue, une seule fois ; sans observateur, tout de suite", async () => {
    expect(existsSync(ANKER)).toBe(true);
    const { sichtBeobachten } = await import("../../lib/sichtBeobachten.js");
    let rueck = null, getrennt = 0, n = 0;
    class FakeIO { constructor(f) { rueck = f; } observe() {} disconnect() { getrennt++; } }
    const stop = sichtBeobachten({}, () => n++, { IO: FakeIO });
    expect(n).toBe(0);
    rueck([{ isIntersecting: false }]);
    expect(n).toBe(0);
    rueck([{ isIntersecting: true }]);
    rueck([{ isIntersecting: true }]);
    expect(n).toBe(1);
    stop();
    expect(getrennt).toBeGreaterThan(0);
    let m = 0;
    sichtBeobachten({}, () => m++, { IO: null });
    expect(m).toBe(1);
  });
});
