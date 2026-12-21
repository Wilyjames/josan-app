// ============================================================
//  06.11.2026 · LOT « anrufen » — UN BOUTON D'APPEL PARTOUT OÙ C'EST UTILE.
//
//  Demande de l'utilisateur : « ajoute partout où c'est utile » un bouton qui
//  ouvre le clavier du téléphone (lien tel:), gratuit, sans service tiers. Cela
//  remplace la décision du 18.07 « laisse les appels » (ContactActions
//  `call = false`).
//
//  Tour 2 (relecture de 64eecaaca, décision (A) de la coordination) : LE
//  NUMÉRO NE VOYAGE JAMAIS DANS UNE NOTIFICATION. La copie `state:notifv2` est
//  lue par toute session MA (B1) et un payload se forge (M3).
//
//   ① ContactActions montre 📞 par défaut ; `call={false}` l'éteint ; jamais
//     d'appel sans nom (m3) ;
//   ② la cloche : une Meldung (Notfall, Problem, Absage) montre « Kontakt
//     öffnen », qui ouvre le fil Dispo↔MA ; aucun champ du payload n'est lu ;
//   ③ B1 : ni la glocke, ni la valeur écrite dans `state:notifv2` ne portent
//     de numéro ou de champ `anrufen`, même si l'appelant en passe un ;
//   ④ SchichtDetail (contacts) et Unterkunft : le numéro est un lien tel: ;
//   ⑥ M2 : le lien nettoie le numéro, et refuse tout ce qui n'en est pas un ;
//   ⑦ App.jsx : l'en-tête du fil Dispo↔MA appelle par `anrufHref` (m1) ; les
//     trois Meldungen partent comme avant le lot.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { quelle, appAllein } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const kvStore = vi.hoisted(() => ({ werte: {}, geschrieben: [] }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "kv" : echt.backendFuer(d)), kvAus: () => false };
});
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sGet: async (k, d) => (k in kvStore.werte ? kvStore.werte[k] : d),
    sSet: async (k, v) => { kvStore.werte[k] = v; kvStore.geschrieben.push({ k, v }); return true; },
  };
});

const { default: ContactActions } = await import("../../components/ContactActions.jsx");
const { KontaktOeffnen } = await import("../../modules/notifications/components/NotificationCenter.jsx");
const { istMaMeldung } = await import("../../modules/notifications/maMeldung.js");
const M = await import("../../modules/notifications/maMeldung.js");
const { anrufHref } = await import("../../lib/kontakt.js");
const { notificationsRepository } = await import("../../modules/notifications/repository.js");

const TEL = "+49 170 1234567";
const ZIFFERN = "1701234567";
const RECHTE = { plan: ["einsatzleiter"] };
const NC_SRC = fs.readFileSync("src/modules/notifications/components/NotificationCenter.jsx", "utf8");

beforeEach(() => { kvStore.werte = {}; kvStore.geschrieben = []; });

describe("① ContactActions — l'appel est actif par défaut, jamais anonyme", () => {
  it("📞 avec le lien tel: normalisé", () => {
    const html = renderToStaticMarkup(<ContactActions name="Anna" tel={TEL} />);
    expect(html).toContain('href="tel:+491701234567"');
    expect(html).toContain("📞");
  });
  it("call={false} l'éteint, WhatsApp reste", () => {
    const html = renderToStaticMarkup(<ContactActions name="Anna" tel={TEL} call={false} />);
    expect(html).not.toContain("tel:");
    expect(html).toContain("whatsapp.com");
  });
  it("sans nom, pas de bouton d'appel (m3)", () => {
    for (const name of [undefined, "", "   "]) expect(renderToStaticMarkup(<ContactActions name={name} tel={TEL} />), String(name)).not.toContain("tel:");
  });
  it("aucun usage de la maison n'éteint l'appel, tous nomment le destinataire", () => {
    const fichiers = ["src/modules/material/components/MaterialVorschlaege.jsx", "src/modules/material/components/MaterialVerfolgung.jsx",
      "src/modules/ln/components/LnManagementView.jsx", "src/modules/ln/components/SakraKanal.jsx", "src/modules/chat/components/MaChatSchichten.jsx",
      "src/modules/dateien/components/BaustellenPostfach.jsx"];
    for (const f of fichiers) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/call=\{false\}/);
      for (const m of src.matchAll(/<ContactActions\b[^>]*>/g)) expect(m[0], f).toMatch(/\bname=\{/);
    }
  });
});

describe("② la cloche — « Kontakt öffnen » sur une Meldung, sans rien lire du payload", () => {
  const MELDUNG = { id: "ma-meldung:m1:dispo:einsatzleiter", an: "dispo:einsatzleiter", ziel: { view: "msgs" } };
  it("une Meldung montre le bouton, qui ouvre la glocke (son ziel : le fil)", () => {
    const html = renderToStaticMarkup(<KontaktOeffnen n={MELDUNG} onOeffnen={() => {}} />);
    expect(html).toContain("Kontakt öffnen");
    expect(html).not.toContain("tel:");
  });
  it("une autre glocke : rien", () => {
    expect(renderToStaticMarkup(<KontaktOeffnen n={{ id: "x-1" }} onOeffnen={() => {}} />)).toBe("");
    expect(istMaMeldung({ id: "ma-meldung:m1:dispo:x" })).toBe(true);
    expect(istMaMeldung({})).toBe(false);
  });
  it("un payload forgé (anrufen, tel, anrufen_ma) ne donne aucun lien tel:", () => {
    const forge = { ...MELDUNG, anrufen: [{ name: "Chef Müller", tel: "0900 123456" }], tel: "0900 123456", anrufen_ma: "ma-x" };
    const html = renderToStaticMarkup(<KontaktOeffnen n={forge} onOeffnen={() => {}} />);
    expect(html).not.toContain("tel:");
    expect(html).not.toContain("0900");
    expect(html).not.toContain("Müller");
  });
  it("le bouton est monté dans la ligne, son clic n'ouvre pas deux fois", () => {
    expect(NC_SRC).toMatch(/<KontaktOeffnen n=\{n\} onOeffnen=\{onOeffnen\} \/>/);
    const knopf = NC_SRC.slice(NC_SRC.indexOf("export function KontaktOeffnen"), NC_SRC.indexOf("function Anhaenge"));
    expect(knopf).toMatch(/onClick=\{\(e\) => \{ e\.stopPropagation\(\); onOeffnen\(n\); \}\}/);
    expect(NC_SRC).not.toMatch(/AnrufKnoepfe|n\.anrufen|anrufHref/);
  });
});

describe("③ B1 — aucun numéro dans la glocke ni dans state:notifv2", () => {
  it("maMeldungNotifs ignore tout Melder passé en plus", () => {
    for (const art of ["notfall", "problem", "absage"]) {
      const l = M.maMeldungNotifs(art, { msgId: "m1", text: "t", rollen: ["einsatzleiter"], melder: { name: "X", tel: TEL }, anrufen: [{ tel: TEL }] });
      expect(l.length, art).toBe(1);
      expect(JSON.stringify(l), art).not.toMatch(/anrufen|"tel"|1701234567/);
    }
    expect(M.anrufenFuer).toBeUndefined();
  });
  it("Notfall, Problem, Absage par le vrai repository (KV) : la valeur écrite entière ne porte ni numéro ni `anrufen`", async () => {
    for (const art of ["notfall", "problem", "absage"]) {
      let nach;
      const ok = await M.maMeldungSenden(notificationsRepository, art, { msgId: `b1-${art}`, text: "Meldung", rechte: RECHTE,
        melder: { name: "Helfer Zwei", tel: TEL }, finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
      if (nach) await nach;
      expect(ok, art).toBeTruthy();
    }
    const notifv2 = kvStore.geschrieben.filter((x) => x.k === "state:notifv2");
    expect(notifv2.length).toBeGreaterThan(0);
    const alles = JSON.stringify(notifv2.map((x) => x.v));
    expect(alles).toContain("ma-meldung:b1-notfall");
    expect(alles).not.toMatch(/anrufen/);
    expect(alles).not.toContain(ZIFFERN);
  });
});

describe("④ SchichtDetail et Unterkunft : le numéro est un lien tel:", () => {
  it("SchichtDetail — contacts du Schicht", () => {
    const src = fs.readFileSync("src/modules/einsatzsteuerung/components/SchichtDetail.jsx", "utf8");
    expect(src).toMatch(/<a href=\{anrufHref\(k\.tel\)\}/);
  });
  it("Unterkunft — Vermieter et contacts", () => {
    const src = fs.readFileSync("src/modules/unterkunft/components/UnterkunftBedarf.jsx", "utf8");
    expect(src).toMatch(/<a href=\{anrufHref\(h\.telefon\)\}>/);
    expect(src).toMatch(/<a key="tel" href=\{anrufHref\(u\.telefon\)\}>/);
    expect(src).toMatch(/: `☎ \$\{h\.telefon\}`/);   // invalide : le texte reste, sans lien
  });
});

describe("⑥ M2 — le lien nettoie le numéro et refuse ce qui n'en est pas un", () => {
  it.each([
    ["+49 170 1234567", "tel:+491701234567"],
    ["0171 1234567", "tel:+491711234567"],
    ["0151 / 222-333", "tel:+49151222333"],
    ["0171-1234567", "tel:+491711234567"],             // le « - » reste un séparateur
    ["+49 (0)171 1234567", "tel:+491711234567"],
    ["0049 171 1234567", "tel:+491711234567"],
    ["00 49 171 1234567", "tel:+491711234567"],
    ["0171 1234567", "tel:+491711234567"],
    ["+49 171 123 4567", "tel:+491711234567"],
    [" +49/171-1234567 ", "tel:+491711234567"],
    ["+33 6 12 34 56 78", "tel:+33612345678"],
    ["+1 212 555 0123", "tel:+12125550123"],
    ["491711234567", "tel:+491711234567"],             // forme rangée des Stammdaten (normTel)
    ["4917112345678", "tel:+4917112345678"],
    ["0900 123456", "tel:+49900123456"],
    // n2 : l'indicatif entre parenthèses en tête, le (0) retiré
    ["(0171) 1234567", "tel:+491711234567"],
    ["( 0171 ) 123 4567", "tel:+491711234567"],
    ["(030) 12345678", "tel:+493012345678"],
    ["(0049 171) 1234567", "tel:+491711234567"],
    ["+49 (0)171 1234567", "tel:+491711234567"],
    ["+49 (0) 171 1234567", "tel:+491711234567"],
    ["0171 (123) 4567", "tel:+491711234567"],         // m5 : une paire avec chiffres reste admise
    ["+49 1711234567890", ""],                         // n1 : 15 chiffres en +49 → plus de 13
    ["+33 6 12 34 56 78 9012", "tel:+336123456789012"],  // n1 : les autres pays gardent 15 (15 chiffres)
    // pas de bouton
    ["", ""], ["   ", ""], [null, ""], [undefined, ""],
    ["12", ""], ["123456", ""], ["112", ""],
    ["1234567", ""],                                   // sans indicatif : jamais « +1 »
    ["49012345", ""],                                  // 0 après 49
    ["49171 1234567", ""],                             // forme rangée avec séparateur : refusée
    ["abc", ""], ["0171 ABC 1234567", ""], ["0800-FLOWERS", ""],
    ["javascript:alert(1)", ""], ["tel:+491711234567", ""],
    ["01711234567;ext=9", ""], ["0171 1234567,9", ""], ["0171 1234567 ext 9", ""],
    ["++49 171 1234567", ""], ["0171+1234567", ""],
    ["0", ""], ["00000000", ""], ["+49 0 0 0 0 0 0 0", ""],
    ["+49 171 1234567 8901 234", ""],                  // plus de 15 chiffres
    // n1 : l'extension ne se colle plus au numéro allemand
    ["0171 1234567-12", ""], ["+49 171 1234567 12", ""], ["0049 171 1234567-12", ""],
    ["49171123456712", ""],
    // n2 : la parenthèse ne sert qu'à l'indicatif en tête
    ["(171) 1234567", ""], ["(0171 1234567", ""], ["(abc) 1234567", ""],
    // m5 : les parenthèses vont par paires, jamais vides
    ["0171) 1234567", ""], ["(0171))) 1234567", ""], ["0171 () 1234567", ""], ["((0171)) 1234567", ""],
    ["0171 1234567)", ""], ["0171 (1234567", ""], ["+49 (171 1234567", ""],
    // tour 3 : K9 parenthèses imbriquées, n4 paire vide en tête
    ["((0171) 1234567", ""], ["0171 ((123) 4567", ""], ["0171 ((123)) 4567", ""],
    ["()0171 1234567", ""], ["() 0171 1234567", ""], ["(   )0171 1234567", ""],
  ])("%j → %j", (ein, aus) => { expect(anrufHref(ein)).toBe(aus); });
  it("n3 — le commentaire de ContactActions décrit la règle d'aujourd'hui", () => {
    const src = fs.readFileSync("src/components/ContactActions.jsx", "utf8");
    expect(src).not.toMatch(/normTel \+ « \+ »/);
    expect(src).toMatch(/anrufHref \(règle stricte de kontakt\.js[^)]*13 au plus pour \+49/);
  });
  it("ContactActions suit la même règle", () => {
    expect(renderToStaticMarkup(<ContactActions name="A" tel="491701234567" />)).toContain('href="tel:+491701234567"');
    expect(renderToStaticMarkup(<ContactActions name="A" tel="1234567" />)).not.toContain("tel:");
  });
});

describe("⑦ App.jsx — deux lignes", () => {
  const app = quelle();
  it("l'en-tête du fil Dispo↔MA appelle par anrufHref, sans recopier la règle (m1)", () => {
    expect(app).toMatch(/<a href=\{anrufHref\(selMa\.tel\)\}/);
    expect(app).not.toMatch(/normTel\(selMa\.tel\)/);
    expect(app).toContain('import { anrufHref } from "../lib/kontakt.js";');
  });
  it("Notfall, Problem, Absage partent comme avant le lot : pas de Melder", () => {
    for (const art of ["notfall", "problem", "absage"])
      expect(app, art).toContain(`maMeldungSenden(notificationsRepository,"${art}",{msgId:m.id,text:m.text})`);
    expect(app).not.toMatch(/melder:\{/);
  });
  it("App.jsx garde 22520 lignes (compte de wc -l)", () => { expect((appAllein().match(/\n/g) || []).length).toBe(22520); });   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
});
