// ============================================================
//  ma-audit-fix-1208 · G13 (partie App.jsx) et CONFORT 5 — sous la clé ma:audit_fix_1208 (AUS = hier, à l'identique).
//   · G13 : le QR d'un véhicule (MaFahrzeugPanel, fzDeepId) — Fuhrpark illisible, ou liste vide : AUCUN mot, et le lien
//     restait en attente. Clé EIN : « Fahrzeuge konnten nicht gelesen werden … » / « Fahrzeug nicht gefunden ».
//   · CONFORT 5 : AntragModal (Urlaub) « Offizielle Vorlage herunterladen » — getFile qui lève : une promesse rejetée,
//     rien à l'écran. Clé EIN : le motif dans la feuille.
//  Les morceaux d'App.jsx sont exécutés tels qu'ils sont écrits. ROUGE sur c7856fce90 (clé EIN), VERT après.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { ausschnitt, auswerten } from "./_appQuelle.js";
import * as Fix from "../../modules/ma/auditFix1208.js";

const QR = ausschnitt("const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};\n  useEffect(()=>{", "},[fzDeepId")
  .replace("const gesperrt=nurLesen?{disabled:true,title:tt(MA_ANSICHT_SPERRWORT)}:{};\n  useEffect(()=>{", "");
function qr(fp, an) {
  const d = { fzDeepId: "fz-9", fp, nurLesen: false, toast: vi.fn(), tt: (x) => x, setSheetFz: vi.fn(), onFzConsumed: vi.fn(),
    fzQrUrteil: (a) => Fix.fzQrUrteil({ ...a, an }) };
  auswerten("(() => {" + QR + "})()", d);
  return d;
}

describe("G13 — le QR véhicule ne se tait plus", () => {
  it("clé EIN, lecture tombée : le dire, et libérer le lien", () => {
    const d = qr({ laedt: false, geladen: false, fehler: true, fahrzeuge: [] }, true);
    expect(d.toast).toHaveBeenCalledWith(expect.stringMatching(/nicht gelesen/), "err");
    expect(d.onFzConsumed).toHaveBeenCalled();
  });
  it("clé EIN, flotte vide (lue) : « Fahrzeug nicht gefunden »", () => {
    const d = qr({ laedt: false, geladen: true, fehler: false, fahrzeuge: [] }, true);
    expect(d.toast).toHaveBeenCalledWith("Fahrzeug nicht gefunden", "err");
  });
  it("clé AUS : la règle d'hier (vide = rien) ; trouvé = la fiche s'ouvre", () => {
    expect(qr({ laedt: false, geladen: false, fehler: true, fahrzeuge: [] }, false).toast).not.toHaveBeenCalled();
    const d = qr({ laedt: false, geladen: true, fahrzeuge: [{ id: "fz-9" }] }, false);
    expect(d.setSheetFz).toHaveBeenCalledWith({ id: "fz-9" }); expect(d.onFzConsumed).toHaveBeenCalled();
  });
});

const VORLAGE = ausschnitt("{vorlage&&<button type=\"button\" className=\"linkbtn no-print\" style={{marginBottom:6}}\n          onClick={", "}}>\n          📥")
  .replace("{vorlage&&<button type=\"button\" className=\"linkbtn no-print\" style={{marginBottom:6}}\n          onClick={", "") + "}";

describe("CONFORT 5 — la Vorlage illisible se dit", () => {
  it("clé EIN : getFile lève → le motif dans la feuille, pas de rejet", async () => {
    const d = { getFile: vi.fn(async () => { throw new Error("offline"); }), vorlage: { fileId: "v1", fname: "V.pdf" }, setFehler: vi.fn(), tt: (x) => x,
      downloadDataUrl: vi.fn(), auditFix1208An: () => true, maAuditFix1208An: () => true, VORLAGE_LESEFEHLER: Fix.VORLAGE_LESEFEHLER };
    await auswerten(VORLAGE, d)();   // ne rejette pas
    expect(d.setFehler).toHaveBeenCalledWith(Fix.VORLAGE_LESEFEHLER);
  });
});
