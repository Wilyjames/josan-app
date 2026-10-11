// ============================================================
//  09.10.2026 — « sur la version apk on ne peut pas demander l'autorisation
//  d'utiliser le micro, le son... l'app ne gère pas encore bien les
//  autorisations pour micro, caméra etc. »
//
//  ① LA CAUSE ÉTAIT AU SERVEUR. `public/_headers` envoyait
//     `microphone=()` : la page s'interdisait elle-même le micro, et la
//     dictée de l'assistant échouait sans que le navigateur pose la question,
//     dans Chrome comme dans l'APK (TWA = Chrome). `autoplay=()` pouvait
//     refuser le play() de l'aperçu caméra du scan Material.
//  ② LE REFUS SE TAISAIT. `onEnde` jetait son motif ; la caméra disait
//     « nicht verfügbar » pour un accès refusé. Les deux disent maintenant
//     quoi faire, dans les six langues.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { diktatGrund } from "../stimme.js";
import { kameraGrund } from "../../material/kamera.js";
import AUTO from "../../../i18n.auto.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const HEADERS = lies("../../../../public/_headers");
const politik = () => {
  const zeile = HEADERS.split(/\r?\n/).find((z) => /^\s*Permissions-Policy:/.test(z)) || "";
  return Object.fromEntries(zeile.replace(/^\s*Permissions-Policy:\s*/, "").split(",")
    .map((t) => t.trim().split("=")).filter((x) => x.length === 2));
};

describe("09.10 · le micro et la caméra se demandent", () => {
  it("① la page ne s'interdit plus le micro, ni la lecture de l'aperçu caméra", () => {
    const p = politik();
    expect(p.microphone).toBe("(self)");
    expect(p.camera).toBe("(self)");
    expect(p.autoplay).toBe("(self)");
    expect(p.geolocation).toBe("(self)");
    // Rien n'est ouvert à un cadre tiers.
    for (const v of Object.values(p)) expect(v === "()" || v === "(self)").toBe(true);
  });

  it("② un refus du micro se dit, une fin normale se tait", () => {
    expect(diktatGrund("fehler:not-allowed")).toBe("diktat_verweigert");
    expect(diktatGrund("fehler:service-not-allowed")).toBe("diktat_verweigert");
    expect(diktatGrund("fehler:audio-capture")).toBe("diktat_kein_mikro");
    expect(diktatGrund("fehler:network")).toBe("diktat_netz");
    expect(diktatGrund("fehler:bad-grammar")).toBe("diktat_fehler");
    expect(diktatGrund("nicht_verfuegbar")).toBe("diktat_nicht_verfuegbar");
    // Clause 536 (10.10) : « rien entendu » n'est plus une fin muette, le
    // bouton paraissait mort. Voir wortlaut-536-die-diktat-sagt-wo.test.js.
    expect(diktatGrund("fehler:no-speech")).toBe("diktat_nichts_gehoert");
    for (const still of ["ende", "fehler:aborted", undefined]) expect(diktatGrund(still)).toBeNull();
  });

  it("② chaque motif a sa phrase à l'écran, et la phrase existe dans les cinq autres langues", () => {
    const quelle = lies("../components/AssistentFrage.jsx");
    for (const k of ["diktat_verweigert", "diktat_kein_mikro", "diktat_netz", "diktat_fehler", "diktat_nicht_verfuegbar"]) {
      const m = quelle.match(new RegExp(k + ':\\s*"([^"]+)"'));
      expect(m, k).toBeTruthy();
      for (const l of ["fr", "en", "tr", "pl", "ro"]) expect(AUTO[l][m[1]], `${k} / ${l}`).toBeTruthy();
    }
  });

  it("② la caméra distingue un accès refusé d'une caméra absente", () => {
    // 10.10.2026, clause 537 : la phrase du refus disait « App →
    // Berechtigungen → Kamera », faux pour l'APK (une TWA) ; elle suit
    // maintenant l'appareil. Détail : material/__tests__/wortlaut-537-die-kamera-sagt-wo.test.js.
    const scan = lies("../../material/components/MaterialScan.jsx");
    expect(scan).toMatch(/kameraGrund\(e, plattformVon\(\)\)/);
    expect(scan).not.toMatch(/App → Berechtigungen/);
    expect(kameraGrund({ name: "NotAllowedError" }, "android")).toBe("kamera_verweigert_android");
    expect(kameraGrund({ name: "NotFoundError" }, "android")).toBeNull();
  });
});
