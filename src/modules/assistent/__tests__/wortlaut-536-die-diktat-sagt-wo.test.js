// ============================================================
//  10.10.2026 · CLAUSE 536 — « le sprachenerkennung dans l app ne
//  fonctionne pas..corrige ».
//
//  Troisième demande sur la voix. L'en-tête du 09.10 (microphone=(self))
//  était servi en production ; la dictée échouait encore. Ce banc joue la
//  VRAIE `diktieren` contre un faux navigateur piloté événement par
//  événement, puis suit chaque motif jusqu'à sa phrase dans les six langues.
//
//  ① le chemin pour libérer le micro suit l'appareil (TWA = réglages de site
//     de Chrome, pas « App → Berechtigungen ») ;
//  ② un refus est vérifié par le micro lui-même, et réessayé une fois ;
//  ③ « network » en ligne nomme le service absent, essaie le local s'il est prêt ;
//  ④ « rien entendu » se dit, ce qui a été entendu avant l'arrêt n'est pas perdu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { diktieren, diktatGrund, diktatCode, plattformVon } from "../stimme.js";
import AUTO from "../../../i18n.auto.js";

const UA = {
  android: "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  ipad: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36",
};

const JA = { getItem: () => "ja", setItem() {}, removeItem() {} };

/** Un faux navigateur : chaque `new SpeechRecognition()` est gardé, le test
 *  tire lui-même ses événements. Les minuteries sont rangées, jamais lancées
 *  seules : `uhr(ms)` les fait tomber. */
function geraet({ ua = UA.android, online = true, mikro = "ok", lokal = null, touch = 0 } = {}) {
  const rek = [];
  const uhren = [];
  const spuren = { gestoppt: 0, gefragt: 0 };
  class Rek {
    constructor() { rek.push(this); this.gestartet = false; this.angehalten = false; this.abgebrochen = false; }
    start() { this.gestartet = true; }
    stop() { this.angehalten = true; }
    abort() { this.abgebrochen = true; }
  }
  Rek.prototype.processLocally = false;
  if (lokal) Rek.available = async () => lokal;
  const mediaDevices = mikro === null ? undefined : {
    getUserMedia: () => {
      spuren.gefragt += 1;
      if (mikro === "ok") return Promise.resolve({ getTracks: () => [{ stop: () => { spuren.gestoppt += 1; } }] });
      return Promise.reject(Object.assign(new Error(mikro), { name: mikro }));
    },
  };
  const w = {
    SpeechRecognition: Rek,
    navigator: { userAgent: ua, onLine: online, maxTouchPoints: touch, mediaDevices },
    setTimeout: (f, ms) => { uhren.push({ f, ms }); return uhren.length; },
    clearTimeout: (id) => { if (uhren[id - 1]) uhren[id - 1].f = null; },
  };
  const uhr = (bis) => {
    for (const u of uhren) if (u.f && u.ms <= bis) { const f = u.f; u.f = null; f(); }
  };
  return { w, rek, uhren, spuren, uhr };
}

const ruhe = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); };
const ergebnis = (...teile) => ({
  resultIndex: 0,
  results: teile.map(([t, fin]) => Object.assign([{ transcript: t }], { isFinal: !!fin })),
});

function lauf(g, sprache = "de") {
  const texte = [];
  const enden = [];
  const d = diktieren({ sprache, speicher: JA, w: g.w,
    onText: (t, f) => texte.push([t, f]), onEnde: (x) => enden.push(x) });
  return { d, texte, enden };
}

describe("UNIT · témoin positif : la dictée qui marche marche comme avant", () => {
  it("on parle, le texte final part UNE fois, la fin se tait", () => {
    const g = geraet();
    const { texte, enden } = lauf(g);
    const r = g.rek[0];
    expect(r.gestartet).toBe(true);
    expect(r.lang).toBe("de-DE");
    expect(r.continuous).toBe(false);
    r.onstart(); r.onaudiostart();
    r.onresult(ergebnis(["Wer arbeitet", false]));
    r.onresult(ergebnis(["Wer arbeitet heute", true]));
    r.onresult(ergebnis(["Wer arbeitet heute", true])); // Android rend parfois le final deux fois
    r.onend();
    expect(texte).toEqual([["Wer arbeitet", false], ["Wer arbeitet heute", true]]);
    expect(enden).toEqual(["ende"]);
    expect(diktatGrund(enden[0], "android")).toBeNull();
    expect(g.rek).toHaveLength(1);
  });

  it("la langue de l'écran est celle du moteur", () => {
    const g = geraet();
    lauf(g, "ro");
    expect(g.rek[0].lang).toBe("ro-RO");
  });
});

describe("UNIT · ④ la fin muette parle, et rien d'entendu n'est perdu", () => {
  it("« no-speech » se dit", () => {
    const g = geraet();
    const { enden } = lauf(g);
    g.rek[0].onerror({ error: "no-speech" });
    g.rek[0].onend();
    expect(enden).toEqual(["fehler:no-speech"]);
    expect(diktatGrund(enden[0])).toBe("diktat_nichts_gehoert");
  });

  it("une fin sans un mot et sans erreur se dit aussi", () => {
    const g = geraet();
    const { enden, texte } = lauf(g);
    g.rek[0].onstart();
    g.rek[0].onend();
    expect(texte).toEqual([]);
    expect(enden).toEqual(["fehler:no-speech"]);
  });

  it("arrêtée par la personne APRÈS avoir parlé : ce qui a été entendu part comme question", () => {
    const g = geraet();
    const { d, texte, enden } = lauf(g);
    g.rek[0].onresult(ergebnis(["Was fehlt", false]));
    d.stop();
    expect(g.rek[0].angehalten).toBe(true);
    g.rek[0].onend();
    expect(texte).toEqual([["Was fehlt", false], ["Was fehlt", true]]);
    expect(enden).toEqual(["ende"]);
  });

  it("arrêtée par la personne AVANT de parler : rien à dire", () => {
    const g = geraet();
    const { d, texte, enden } = lauf(g);
    d.stop();
    g.rek[0].onerror({ error: "aborted" });
    g.rek[0].onend();
    expect(texte).toEqual([]);
    expect(enden).toEqual(["ende"]);
    expect(diktatGrund(enden[0])).toBeNull();
  });
});

describe("UNIT · ② un refus est vérifié par le micro lui-même", () => {
  it("le micro est vraiment bloqué : le motif est « not-allowed », sans second essai", async () => {
    const g = geraet({ mikro: "NotAllowedError" });
    const { enden } = lauf(g);
    g.rek[0].onerror({ error: "not-allowed" });
    g.rek[0].onend();
    await ruhe();
    expect(g.spuren.gefragt).toBe(1);
    expect(enden).toEqual(["fehler:not-allowed"]);
    expect(g.rek).toHaveLength(1);
  });

  it("le micro répond (la question venait de s'ouvrir) : un second essai, et il marche", async () => {
    const g = geraet({ mikro: "ok" });
    const { texte, enden } = lauf(g);
    g.rek[0].onerror({ error: "not-allowed" });
    g.rek[0].onend();
    await ruhe();
    expect(g.spuren.gestoppt, "le micro emprunté est rendu avant le second essai").toBe(1);
    expect(g.rek).toHaveLength(1);
    g.uhr(300);
    expect(g.rek).toHaveLength(2);
    const r2 = g.rek[1];
    r2.onstart();
    r2.onresult(ergebnis(["Wer kann morgen", true]));
    r2.onend();
    expect(texte).toEqual([["Wer kann morgen", true]]);
    expect(enden).toEqual(["ende"]);
  });

  it("le micro répond mais le service refuse deux fois : c'est le SERVICE qui est nommé", async () => {
    const g = geraet({ ua: UA.iphone, mikro: "ok" });
    const { enden } = lauf(g);
    g.rek[0].onerror({ error: "service-not-allowed" });
    await ruhe(); g.uhr(300);
    g.rek[1].onerror({ error: "service-not-allowed" });
    await ruhe();
    expect(g.rek).toHaveLength(2);
    expect(enden).toEqual(["fehler:dienst:service-not-allowed"]);
    expect(diktatGrund(enden[0], plattformVon(g.w))).toBe("diktat_dienst_fehlt_mobil");
    expect(diktatCode(enden[0])).toBe("dienst:service-not-allowed");
  });

  it("micro occupé ou absent : « audio-capture »", async () => {
    for (const name of ["NotReadableError", "NotFoundError"]) {
      const g = geraet({ mikro: name });
      const { enden } = lauf(g);
      g.rek[0].onerror({ error: "audio-capture" });
      await ruhe();
      expect(enden, name).toEqual(["fehler:audio-capture"]);
      expect(diktatGrund(enden[0])).toBe("diktat_kein_mikro");
    }
  });

  it("sans `mediaDevices`, le motif du navigateur reste tel quel", async () => {
    const g = geraet({ mikro: null });
    const { enden } = lauf(g);
    g.rek[0].onerror({ error: "not-allowed" });
    await ruhe();
    expect(enden).toEqual(["fehler:not-allowed"]);
  });

  it("arrêtée pendant la vérification : fin muette, pas de second essai", async () => {
    const g = geraet({ mikro: "ok" });
    const { d, enden } = lauf(g);
    g.rek[0].onerror({ error: "not-allowed" });
    d.stop();
    await ruhe(); g.uhr(300);
    expect(enden).toEqual(["ende"]);
    expect(g.rek).toHaveLength(1);
  });
});

describe("UNIT · ③ « network » en ligne n'est pas un réseau coupé", () => {
  it("hors ligne : le réseau, comme avant", () => {
    const g = geraet({ online: false });
    const { enden } = lauf(g);
    g.rek[0].onerror({ error: "network" });
    expect(enden).toEqual(["fehler:network"]);
    expect(diktatGrund(enden[0])).toBe("diktat_netz");
  });

  it("en ligne, sans reconnaissance locale : le service absent est nommé", async () => {
    const g = geraet({ ua: UA.windows });
    const { enden } = lauf(g);
    g.rek[0].onerror({ error: "network" });
    await ruhe();
    expect(enden).toEqual(["fehler:dienst:network"]);
    expect(diktatGrund(enden[0], plattformVon(g.w))).toBe("diktat_dienst_fehlt");
  });

  it("en ligne, reconnaissance locale prête : elle prend le relais", async () => {
    const g = geraet({ ua: UA.windows, lokal: "available" });
    const { texte, enden } = lauf(g);
    g.rek[0].onerror({ error: "network" });
    await ruhe();
    expect(g.rek).toHaveLength(2);
    expect(g.rek[1].processLocally).toBe(true);
    g.rek[1].onresult(ergebnis(["Wer ist krank", true]));
    g.rek[1].onend();
    expect(texte).toEqual([["Wer ist krank", true]]);
    expect(enden).toEqual(["ende"]);
  });

  it("reconnaissance locale seulement téléchargeable : rien ne se télécharge en silence", async () => {
    const g = geraet({ ua: UA.windows, lokal: "downloadable" });
    const { enden } = lauf(g);
    g.rek[0].onerror({ error: "network" });
    await ruhe();
    expect(g.rek).toHaveLength(1);
    expect(enden).toEqual(["fehler:dienst:network"]);
  });
});

describe("UNIT · la veille : un navigateur qui n'écoute jamais", () => {
  it("rien après 20 s : arrêt, et le service est nommé", () => {
    const g = geraet();
    const { enden } = lauf(g);
    expect(g.uhren.some((u) => u.ms === 20000)).toBe(true);
    g.uhr(20000);
    expect(g.rek[0].abgebrochen).toBe(true);
    expect(enden).toEqual(["fehler:dienst:stumm"]);
  });

  it("un navigateur qui écoute n'est jamais coupé par la veille", () => {
    const g = geraet();
    const { enden } = lauf(g);
    g.rek[0].onstart();
    g.uhr(20000);
    expect(g.rek[0].abgebrochen).toBe(false);
    expect(enden).toEqual([]);
  });
});

describe("UNIT · motif, code et appareil", () => {
  it("le chemin du micro suit l'appareil", () => {
    expect(diktatGrund("fehler:not-allowed", "android")).toBe("diktat_verweigert_android");
    expect(diktatGrund("fehler:not-allowed", "ios")).toBe("diktat_verweigert_ios");
    expect(diktatGrund("fehler:not-allowed", "desktop")).toBe("diktat_verweigert");
    expect(diktatGrund("fehler:not-allowed")).toBe("diktat_verweigert");
    expect(diktatGrund("fehler:dienst:network", "android")).toBe("diktat_dienst_fehlt_mobil");
    expect(diktatGrund("fehler:dienst:stumm", "desktop")).toBe("diktat_dienst_fehlt");
    expect(diktatGrund("fehler:language-not-supported")).toBe("diktat_sprache");
    expect(diktatGrund("fehler:bad-grammar")).toBe("diktat_fehler");
  });

  it("le code brut accompagne chaque échec, jamais une fin normale", () => {
    expect(diktatCode("fehler:network")).toBe("network");
    expect(diktatCode("fehler:dienst:network")).toBe("dienst:network");
    expect(diktatCode("fehler:bad-grammar")).toBe("bad-grammar");
    for (const still of ["ende", "fehler:aborted", "nicht_erlaubt", null, undefined]) expect(diktatCode(still)).toBeNull();
  });

  it("l'appareil se lit dans le navigateur", () => {
    expect(plattformVon({ navigator: { userAgent: UA.android } })).toBe("android");
    expect(plattformVon({ navigator: { userAgent: UA.iphone } })).toBe("ios");
    expect(plattformVon({ navigator: { userAgent: UA.ipad, maxTouchPoints: 5 } })).toBe("ios");
    expect(plattformVon({ navigator: { userAgent: UA.ipad, maxTouchPoints: 0 } })).toBe("desktop");
    expect(plattformVon({ navigator: { userAgent: UA.windows } })).toBe("desktop");
    expect(plattformVon({})).toBeNull();
    expect(plattformVon(null)).toBeNull();
  });
});

// ------------------------------------------------------------
//  KETTE · du navigateur à la phrase de l'écran, dans les six langues.
//  La vraie dictée, le vrai motif, les phrases lues dans l'écran, le vrai
//  dictionnaire. Les commentaires sont retirés avant toute lecture de source.
// ------------------------------------------------------------
const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const SCHIRM = ohneKommentare(readFileSync(new URL("../components/AssistentFrage.jsx", import.meta.url), "utf8"));
const satz = (k) => { const m = SCHIRM.match(new RegExp(k + ':\\s*"([^"]+)"')); return m ? m[1] : null; };

async function grundVon(g, fehler) {
  const { enden } = lauf(g);
  g.rek[0].onerror({ error: fehler });
  await ruhe(); g.uhr(300);
  if (g.rek[1]) { g.rek[1].onerror({ error: fehler }); await ruhe(); }
  return diktatGrund(enden[0], plattformVon(g.w));
}

describe("KETTE · chaque échec du navigateur arrive à une phrase traduite", () => {
  const faelle = [
    ["APK sur Android, micro bloqué", { ua: UA.android, mikro: "NotAllowedError" }, "not-allowed", "diktat_verweigert_android"],
    ["ordinateur, micro bloqué", { ua: UA.windows, mikro: "NotAllowedError" }, "not-allowed", "diktat_verweigert"],
    ["iPhone, micro bloqué", { ua: UA.iphone, mikro: "NotAllowedError" }, "not-allowed", "diktat_verweigert_ios"],
    ["iPhone, service refusé à l'app de l'écran d'accueil", { ua: UA.iphone, mikro: "ok" }, "service-not-allowed", "diktat_dienst_fehlt_mobil"],
    ["ordinateur sans service (Brave, Opera)", { ua: UA.windows }, "network", "diktat_dienst_fehlt"],
    ["téléphone hors ligne", { ua: UA.android, online: false }, "network", "diktat_netz"],
    ["rien entendu", { ua: UA.android }, "no-speech", "diktat_nichts_gehoert"],
    ["langue inconnue du moteur", { ua: UA.android }, "language-not-supported", "diktat_sprache"],
    ["autre échec", { ua: UA.windows }, "bad-grammar", "diktat_fehler"],
  ];
  for (const [name, opt, fehler, schluessel] of faelle) {
    it(name, async () => {
      const k = await grundVon(geraet(opt), fehler);
      expect(k).toBe(schluessel);
      const de = satz(k);
      expect(de, `${k} n'a pas de phrase à l'écran`).toBeTruthy();
      for (const l of ["fr", "en", "tr", "pl", "ro"]) expect(AUTO[l][de], `${k} / ${l}`).toBeTruthy();
    });
  }

  it("① le chemin faux « App → Berechtigungen → Mikrofon » a quitté l'écran", () => {
    expect(SCHIRM).not.toContain("App → Berechtigungen → Mikrofon");
    expect(satz("diktat_verweigert_android")).toMatch(/Website-Einstellungen/);
    expect(satz("diktat_verweigert_android")).toMatch(/josan-cockpit\.de/);
    expect(satz("diktat_verweigert")).toMatch(/Adressleiste/);
    expect(satz("diktat_verweigert_ios")).toMatch(/Safari/);
  });

  it("l'écran donne l'appareil au motif et montre le code du navigateur", () => {
    expect(SCHIRM).toMatch(/diktatGrund\(grund,\s*plattformVon\(\)\)/);
    expect(SCHIRM).toMatch(/diktatCode\(grund\)/);
    expect(SCHIRM).toMatch(/data-anker="assistent\.stimme-code"/);
  });
});

describe("UNIT · le banc a des dents", () => {
  it("un faux navigateur qui ne tire aucun événement ne produit aucune fin", () => {
    const g = geraet();
    const { enden, texte } = lauf(g);
    expect(enden).toEqual([]);
    expect(texte).toEqual([]);
  });
});
