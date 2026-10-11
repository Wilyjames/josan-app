// ============================================================
//  10.10.2026 · CLAUSE 537 — la caméra du scan Material dit OÙ elle se
//  libère, selon l'appareil.
//
//  Défaut repéré pendant la clause 536 : un refus de la caméra disait
//  « Kamera-Zugriff nicht erlaubt — bitte in den Einstellungen des Telefons
//  (App → Berechtigungen → Kamera) erlauben ». Pour l'APK (une TWA dont la
//  page vit dans Chrome, et dont le manifeste Android ne déclare aucune
//  caméra) ce chemin n'existe pas : la caméra se règle dans les réglages de
//  site de Chrome. Un ordinateur la règle à gauche de la barre d'adresse, un
//  iPhone dans Réglages → Safari → Kamera.
//
//  UNIT : le motif d'un échec, par appareil, et son code brut.
//  KETTE : les VRAIS voisins. Le navigateur (faux, I/O seulement) passe par
//  `plattformVon` de l'assistant, puis par `kameraGrund` du Material, puis
//  par le vrai dictionnaire et le vrai `ttFor`, jusqu'à la phrase dans les
//  six langues ; l'écran est lu sans ses commentaires. Dans l'autre sens, la
//  dictée de l'assistant et la caméra du Material donnent le même chemin pour
//  le même appareil.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { KAMERA_TEXT, kameraGrund, kameraCode } from "../kamera.js";
import { plattformVon } from "../../assistent/stimme.js";
import { ttFor } from "../../../i18n.js";
import AUTO from "../../../i18n.auto.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const ALT = "Kamera-Zugriff nicht erlaubt — bitte in den Einstellungen des Telefons (App → Berechtigungen → Kamera) erlauben, oder den Code manuell eingeben";
const FEHLT = "Kamera nicht verfügbar — bitte Code manuell eingeben";
const BIS_DAHIN = " Bis dahin den Code unten manuell eingeben.";

const UA = {
  android: "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36",
};
const fehler = (name) => Object.assign(new Error(name), { name });

describe("UNIT · le motif d'un échec de la caméra suit l'appareil", () => {
  it("un refus nomme le chemin de l'appareil", () => {
    for (const name of ["NotAllowedError", "SecurityError", "PermissionDeniedError"]) {
      expect(kameraGrund(fehler(name), "android"), name).toBe("kamera_verweigert_android");
      expect(kameraGrund(fehler(name), "ios"), name).toBe("kamera_verweigert_ios");
      expect(kameraGrund(fehler(name), "desktop"), name).toBe("kamera_verweigert");
      expect(kameraGrund(fehler(name)), name).toBe("kamera_verweigert");
    }
  });

  it("une caméra absente, occupée ou en panne n'est pas un refus", () => {
    for (const name of ["NotFoundError", "NotReadableError", "OverconstrainedError", "AbortError", "TypeError"]) {
      expect(kameraGrund(fehler(name), "android"), name).toBeNull();
    }
    expect(kameraGrund(null, "android")).toBeNull();
    expect(kameraGrund(undefined)).toBeNull();
    expect(kameraGrund({}, "ios")).toBeNull();
  });

  it("le code brut est le nom de l'erreur du navigateur", () => {
    expect(kameraCode(fehler("NotAllowedError"))).toBe("NotAllowedError");
    expect(kameraCode(fehler("NotReadableError"))).toBe("NotReadableError");
    expect(kameraCode({})).toBeNull();
    expect(kameraCode(null)).toBeNull();
  });

  it("chaque appareil a sa phrase, et chaque phrase garde le repli manuel", () => {
    expect(Object.keys(KAMERA_TEXT).sort()).toEqual(["kamera_verweigert", "kamera_verweigert_android", "kamera_verweigert_ios"]);
    for (const [k, satz] of Object.entries(KAMERA_TEXT)) {
      expect(satz.endsWith(BIS_DAHIN), k).toBe(true);
      expect(satz, k).not.toContain("—");
      expect(satz, k).not.toContain("App → Berechtigungen");
    }
    expect(KAMERA_TEXT.kamera_verweigert_android).toContain("Website-Einstellungen → Kamera → josan-cockpit.de → Zulassen");
    expect(KAMERA_TEXT.kamera_verweigert_android).toContain("Android-Einstellungen → Apps → Chrome → Berechtigungen → Kamera");
    expect(KAMERA_TEXT.kamera_verweigert).toContain("Adressleiste");
    expect(KAMERA_TEXT.kamera_verweigert_ios).toContain("iPhone-Einstellungen → Safari → Kamera");
  });
});

// ------------------------------------------------------------
//  KETTE · du navigateur à la phrase de l'écran, dans les six langues.
//  Les commentaires sont retirés avant toute lecture de source.
// ------------------------------------------------------------
const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const lies = (p) => ohneKommentare(readFileSync(new URL(p, import.meta.url), "utf8"));
const SCAN = lies("../components/MaterialScan.jsx");
const ASSISTENT = lies("../../assistent/components/AssistentFrage.jsx");
const mikroSatz = (k) => { const m = ASSISTENT.match(new RegExp(k + ':\\s*"([^"]+)"')); return m ? m[1] : null; };

/** Ce que l'écran du scan montre pour cet appareil et cette erreur d'accès. */
const satzFuer = (ua, name, w = { navigator: { userAgent: ua, maxTouchPoints: ua === UA.ipad ? 5 : 0 } }) => {
  const grund = kameraGrund(fehler(name), plattformVon(w));
  return grund ? KAMERA_TEXT[grund] : FEHLT;
};

describe("KETTE · chaque échec de la caméra arrive à une phrase traduite", () => {
  const faelle = [
    ["APK sur Android, caméra bloquée", UA.android, "NotAllowedError", KAMERA_TEXT.kamera_verweigert_android],
    ["iPhone, caméra bloquée", UA.iphone, "NotAllowedError", KAMERA_TEXT.kamera_verweigert_ios],
    ["iPad (se présente en Mac), caméra bloquée", UA.ipad, "NotAllowedError", KAMERA_TEXT.kamera_verweigert_ios],
    ["ordinateur, caméra bloquée", UA.windows, "NotAllowedError", KAMERA_TEXT.kamera_verweigert],
    ["ordinateur, page non sûre", UA.windows, "SecurityError", KAMERA_TEXT.kamera_verweigert],
    ["Android, caméra absente", UA.android, "NotFoundError", FEHLT],
    ["Android, caméra prise par une autre app", UA.android, "NotReadableError", FEHLT],
  ];
  for (const [name, ua, err, erwartet] of faelle) {
    it(name, () => {
      const de = satzFuer(ua, err);
      expect(de).toBe(erwartet);
      for (const l of SPRACHEN) {
        expect(AUTO[l][de], `${name} / ${l}`).toBeTruthy();
        expect(ttFor(l, de), `${name} / ${l} par le vrai ttFor`).toBe(AUTO[l][de]);
      }
    });
  }

  it("chaque traduction garde le chemin de son appareil", () => {
    for (const l of SPRACHEN) {
      const android = AUTO[l][KAMERA_TEXT.kamera_verweigert_android];
      expect(android, l).toContain("josan-cockpit.de");
      expect(android, l).toContain("Chrome");
      expect(android, l).toContain("⋮");
      expect(AUTO[l][KAMERA_TEXT.kamera_verweigert_ios], l).toContain("Safari");
      expect(AUTO[l][KAMERA_TEXT.kamera_verweigert], l).not.toContain("Safari");
    }
    expect(AUTO.fr[KAMERA_TEXT.kamera_verweigert_android]).toContain("Paramètres des sites");
    expect(AUTO.en[KAMERA_TEXT.kamera_verweigert_android]).toContain("Site settings");
  });

  it("l'ancien chemin faux a quitté l'écran et les cinq dictionnaires", () => {
    expect(SCAN).not.toContain("App → Berechtigungen");
    expect(SCAN).not.toContain("Kamera-Zugriff nicht erlaubt");
    for (const l of SPRACHEN) expect(AUTO[l][ALT], l).toBeUndefined();
  });

  it("l'écran donne l'appareil au motif, seulement pour une erreur d'accès, et montre le code", () => {
    expect(SCAN).toContain('import { KAMERA_TEXT, kameraGrund, kameraCode } from "../kamera.js";');
    expect(SCAN).toContain('import { plattformVon } from "../../assistent/stimme.js";');
    expect(SCAN).toMatch(/zugriff \? kameraGrund\(e, plattformVon\(\)\) : null/);
    // `zugriff` tombe juste après getUserMedia, AVANT la lecture de l'aperçu.
    const gum = SCAN.indexOf("navigator.mediaDevices.getUserMedia");
    const aus = SCAN.indexOf("zugriff = false", gum);
    const play = SCAN.indexOf(".play()", gum);
    expect(gum).toBeGreaterThan(0);
    expect(aus).toBeGreaterThan(gum);
    expect(play).toBeGreaterThan(aus);
    expect(SCAN).toContain("tt(KAMERA_TEXT[grund])");
    expect(SCAN).toMatch(/code: kameraCode\(e\)/);
    expect(SCAN).toMatch(/<p className="hint" role="alert" data-anker="material\.kamera-fehler"/);
    expect(SCAN).toMatch(/data-anker="material\.kamera-code"> \(\{kameraFehler\.code\}\)/);
    // Rouvrir le scanner efface l'ancienne phrase.
    expect(SCAN).toMatch(/onClick=\{\(\) => \{ setKameraFehler\(null\); setKamera\(true\); \}\}/);
  });

  it("dans l'autre sens : la dictée de l'assistant et la caméra donnent le même chemin", () => {
    const paare = [
      ["diktat_verweigert", "kamera_verweigert"],
      ["diktat_verweigert_android", "kamera_verweigert_android"],
      ["diktat_verweigert_ios", "kamera_verweigert_ios"],
    ];
    for (const [mikro, kamera] of paare) {
      const m = mikroSatz(mikro);
      expect(m, `${mikro} absent de l'écran de l'assistant`).toBeTruthy();
      const gleich = m.replace("Das Mikrofon", "Die Kamera").replace(/Mikrofon/g, "Kamera") + BIS_DAHIN;
      expect(KAMERA_TEXT[kamera], `${kamera} suit ${mikro}`).toBe(gleich);
    }
  });
});

describe("UNIT · le banc a des dents", () => {
  it("l'ancienne phrase échouerait à chaque critère d'appareil", () => {
    expect(ALT).not.toContain("Website-Einstellungen");
    expect(ALT).not.toContain("Adressleiste");
    expect(ALT).not.toContain("Safari");
    expect(ALT).toContain("App → Berechtigungen");
  });
});
