// ============================================================
//  15.08 · TEST 9 · DÉFAUT n°167 — LE LIEN WHATSAPP ÉTAIT BÂTI SUR UN
//  NUMÉRO BRUT, ET 24 SALARIÉS SUR 29 ÉTAIENT INJOIGNABLES.
//
//  Lu à l'écran, dans « WER HAT NICHT BESTÄTIGT », sur le vrai plan de la
//  KW 33, pour le salarié qui avait une Schicht non confirmée :
//
//      href = https://wa.me/0049…      (préfixe 00, numéro réel non repris ici)
//
//  wa.me n'accepte que le format international SANS « + » ni « 00 ». Cette
//  adresse ouvre une page d'erreur — et l'application affiche
//  « Erinnerung gesendet ». Le planificateur croit avoir relancé son monde.
//
//  ⚠ AUCUN NUMÉRO RÉEL DANS CE BANC. Ma première version en portait trois,
//  copiés des Stammdaten ; le banc « stammdaten » les a refusés, et il a
//  raison — ce qui compte ici est la FORME, jamais les chiffres.
//
//  Compté dans les Stammdaten de production : 29 salariés ont un numéro,
//  **24 commencent par 00**, 5 par 49, aucun ne porte de « + ».
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `normTel()` vit
//  UNE LIGNE au-dessus de `waLink()` dans le même fichier, et fait
//  exactement ce qu'il faut. Sur les cinq appelants de `waLink`, trois
//  passaient la valeur brute et deux la normalisaient : la même fonction
//  avec deux contrats, donc un contrat qui n'existe pas.
//
//  RÉFÉRENCE : les formes RÉELLES relevées en production (00491…, 491…,
//  0170…) — jamais des numéros inventés pour l'occasion.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normTel, waLink } from "../lib/format.js";
import { waHref, telHref } from "../lib/kontakt.js";
import { quelle } from "./_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

// Les FORMES relevées dans app:stammdaten — chiffres inventés, longueurs et
// préfixes identiques aux vrais. C'est le préfixe qui casse le lien, pas la
// personne.
const ECHT = {
  mit00: "004917000000001",    // la forme de 24 des 29 salariés
  ohne: "4917000000002",       // la forme des 5 autres
  getippt: "+49 511 0000003",  // ce qu'un humain tape dans le tableau
  deutsch: "0170 0000004",     // et la forme domestique
};

describe("n°167 · UNIT — wa.me n'accepte qu'une seule forme", () => {
  it("① le défaut d'origine, REJOUÉ : la version brute produit bien une adresse morte", () => {
    // sans cette reproduction, le banc ne mesurerait rien
    const alt = (tel, msg) => tel ? `https://wa.me/${tel}?text=${encodeURIComponent(msg)}` : "";
    expect(alt(ECHT.mit00, "x")).toContain("wa.me/" + ECHT.mit00);
    expect(alt(ECHT.mit00, "x"), "le 00 est précisément ce que wa.me refuse").toMatch(/wa\.me\/00/);
  });

  it("② le lien d'aujourd'hui ne peut plus commencer par 00 — aucune forme réelle", () => {
    for (const [nom, tel] of Object.entries(ECHT)) {
      const l = waLink(tel, "Hallo");
      // 12.10.2026 : le lien va droit à api.whatsapp.com/send (wa.me cassait
      // les émoticônes) ; le numéro y est le paramètre `phone`, même forme.
      expect(l, `${nom} : ${l}`).not.toMatch(/phone=(00|\+)/);
      expect(l, `${nom} : le numéro a disparu`).toMatch(/phone=49\d{6,}/);
    }
  });

  it("③ et il donne le MÊME numéro pour les quatre écritures du même abonné", () => {
    const ziel = "https://api.whatsapp.com/send?phone=491700000004";
    expect(waLink("0170 0000004", "").split("&")[0]).toBe(ziel);
    expect(waLink("+49 170 0000004", "").split("&")[0]).toBe(ziel);
    expect(waLink("00491700000004", "").split("&")[0]).toBe(ziel);
    expect(waLink("491700000004", "").split("&")[0]).toBe(ziel);
  });

  it("④ normaliser deux fois ne change rien — les appelants qui le faisaient déjà sont saufs", () => {
    for (const tel of Object.values(ECHT))
      expect(waLink(normTel(tel), "m")).toBe(waLink(tel, "m"));
  });

  it("⑤ sans numéro, le lien reste celui « sans destinataire » — on n'invente personne", () => {
    for (const rien of ["", null, undefined, "   ", "+", "()"])
      expect(waLink(rien, "Hallo Welt")).toBe("https://api.whatsapp.com/send?text=Hallo%20Welt");
  });

  it("⑥ le message continue d'être encodé", () => {
    expect(waLink(ECHT.mit00, "Schicht 07:00 & Treffpunkt?")).toContain("text=Schicht%2007%3A00%20%26%20Treffpunkt%3F");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le magasin, la mise en forme, et les deux écrans.
//  Sens 1 (donnée -> écran) : une valeur telle qu'elle DORT dans
//    app:stammdaten traverse waLink et arrive joignable.
//  Sens 2 (écran -> module) : les vrais fichiers appellent bien waLink avec
//    la valeur brute — c'est pourquoi la garde doit vivre dans waLink.
// ------------------------------------------------------------
const APP = quelle()
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const BOARD = readFileSync(new URL("../modules/bestaetigung/components/UnbestaetigtBoard.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const FORMAT = readFileSync(new URL("../lib/format.js", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n°167 · KETTE — du magasin jusqu'au lien que l'écran affiche", () => {
  it("⑦ les Stammdaten tels qu'ils dorment en production donnent des liens valides", () => {
    // extrait réel : le tableau mélange les deux écritures, et c'est justement
    // ce mélange qui rendait le résultat imprévisible.
    const stammdaten = [
      { name: "MA mit 00", tel: "004917000000001" },
      { name: "MA ohne 00", tel: "4917000000002" },
      { name: "MA ohne 00 (2)", tel: "4916000000003" },
      { name: "Ohne Nummer", tel: "" },
    ];
    const liens = stammdaten.map((m) => ({ name: m.name, href: waLink(m.tel, "Erinnerung") }));
    const kaputt = liens.filter((l) => !/phone=49\d{6,}&/.test(l.href) && l.name !== "Ohne Nummer");
    expect(kaputt.map((k) => k.name), "des salariés restent injoignables").toEqual([]);
    // et celui SANS numéro ne devient pas un destinataire inventé
    expect(liens[3].href).toBe(waLink("", "Erinnerung"));
  });

  it("⑧ kontakt.js et format.js disent le même numéro — deux portes, un seul contrat", () => {
    for (const tel of Object.values(ECHT)) {
      expect(waHref(tel, "m")).toBe(waLink(tel, "m"));
      expect(telHref(tel), `tel: doit rester appelable pour ${tel}`).toMatch(/^tel:/);
    }
  });

  it("⑨ les écrans appellent bien waLink avec la valeur BRUTE — d'où la garde à la porte", () => {
    // Si un jour ces appels normalisaient eux-mêmes, tant mieux : la garde
    // est idempotente. Ce que le banc interdit, c'est de RETIRER la garde.
    expect(BOARD).toMatch(/waLink\(tel,/);
    expect(APP).toMatch(/waLink\(curTel,/);
    expect(FORMAT, "waLink doit normaliser lui-même").toMatch(/export function waLink\([^)]*\)\{const d=normTel\(tel\);/);
    expect(FORMAT).toMatch(/send\?phone=\$\{d\}/);
    // le motif du défaut : interpoler le paramètre brut dans l'URL
    expect(FORMAT).not.toMatch(/phone=\$\{tel\}/);
  });

  // 12.10.2026 — Proprietaire : « même le texte n'a pas d'émoticône ». Mesuré :
  // la redirection wa.me change toute émoticône en « � » ; le lien va donc
  // droit à api.whatsapp.com/send, et l'émoticône y part entière (UTF-8 sur
  // quatre octets, %F0…).
  it("⑪ une émoticône part entière : pas de détour par wa.me", () => {
    const l = waLink(ECHT.mit00, "🕒 Arbeitszeit");
    expect(l.startsWith("https://api.whatsapp.com/send?phone=")).toBe(true);
    expect(l).toContain("text=%F0%9F%95%92%20Arbeitszeit");
    expect(FORMAT).not.toMatch(/https:\/\/wa\.me\//);
  });

  it("⑩ et le numéro affiché à l'humain garde son « + » là où il en faut un", () => {
    // App.jsx compose « tel:+ » + normTel(...) : le lien d'appel, lui, VEUT
    // le plus. Les deux formes coexistent, chacune à sa place.
    expect(APP).toMatch(/tel:\+"\+normTel\(/);
  });
});
