// ============================================================
//  HOTFIX 30.11.2026 — LE JOURNAL « Stellvertretend hochgeladene Belege » (StellvertretendKontrolle) EST LISIBLE.
//  Hier, chaque ligne montrait l'UUID du compte qui a agi suivi du code de rôle brut (« (material) »), l'UUID de la
//  transaction, la taille en octets (« 1089776 B »), l'empreinte SHA-256 entière et les ids archivés en clair.
//  Le banc ROUGIT si :
//   ① un compte hors Mitarbeiter n'est pas nommé (nom porté par la marque du Beleg au Leitstand, ou table élargie) ;
//   ② un compte inconnu n'affiche pas « unbekanntes Konto » (l'UUID ne reste que dans `title`) ;
//   ③ l'en-tête d'une ligne contient un UUID visible, ou le code de rôle brut au lieu du libellé allemand ;
//   ④ l'empreinte SHA-256 paraît hors de « Prüfdetails » (replié) ;
//   ⑤ la taille ne se lit pas en KB/MB (de-DE) ;
//   ⑥ la transaction ne se lit pas « Nr · jour · € » quand la carte est chargée, ou « Transaktion » + 8 signes sinon ;
//   ⑦ l'archivage ne se dit pas « Ersetzte Datei archiviert » / « N frühere Dateien archiviert ».
//  DONNÉES INVENTÉES (noms neutres, UUID fabriqués).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const { StellvertretendKontrolle } = await import("../../modules/kraftstoff/components/BelegStellvertretend.jsx");

const KONTO_BUERO = "00000000-0000-4000-8000-00000000b001";
const KONTO_FREMD = "00000000-0000-4000-8000-00000000f00d";
const TX_BEKANNT = "11111111-2222-4333-8444-555555555555";
const TX_FREMD = "99999999-aaaa-4bbb-8ccc-dddddddddddd";
const SHA = "f31b9c" + "0123456789abcdef".repeat(3) + "0123456789";   // 64 signes hex
const SHA2 = "a".repeat(64);
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

const zeilen = [
  { id: "p-1", aktion: "ersetzen", am: "2026-11-30T13:29:18.000Z", akteur: KONTO_BUERO, akteur_rolle: "material", mitarbeiter_id: "ma-1",
    transaktion_id: TX_BEKANNT, eingang: "whatsapp", eingang_am: "2026-11-30", begruendung: "Foto per WhatsApp erhalten",
    datei_name: "Tankbelege_65.pdf", datei_groesse: 1089776, sha256: SHA, ersetzt_datei_ids: ["5il1pi5"], abweichung: false },
  { id: "p-2", aktion: "hochladen", am: "2026-11-29T09:00:00.000Z", akteur: KONTO_FREMD, akteur_rolle: "material", mitarbeiter_id: "ma-2",
    transaktion_id: TX_FREMD, eingang: "email", begruendung: "Beleg per E-Mail erhalten",
    datei_name: "IMG_20261129_123456789012345678901234567890.jpg", datei_groesse: 845000, sha256: SHA2, ersetzt_datei_ids: ["a1", "b2", "c3"], abweichung: true },
];
const karten = [
  { id: "an-1", maId: "ma-1", name: "MA Eins", nummer: "K-12", transaktion: { id: TX_BEKANNT, maId: "ma-1", betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z" },
    beleg: { id: "b-1", transaktionId: TX_BEKANNT, status: "eingereicht", stellvertretend: { protokollId: "p-1", akteur: "Büro Zwei", rolle: "material" } } },
];
const namen = { "ma-2": "MA Drei" };

/** Le texte VISIBLE d'un fragment : sans balises, sans attributs (title compris). */
const sichtbar = (html) => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/** Le HTML de la ligne `id`, sans son bloc Prüfdetails. */
function zeile(html, id) {
  const i = html.indexOf(`data-zeile="${id}"`);
  expect(i, "ligne " + id).toBeGreaterThan(-1);
  const rest = html.slice(i);
  const j = rest.indexOf("data-zeile=", 12);
  return j > 0 ? rest.slice(0, j) : rest;
}
const ohnePruef = (h) => h.replace(/<details[\s\S]*?<\/details>/g, "");
const pruef = (h) => (h.match(/<details[^>]*data-teil="pruefdetails"[\s\S]*?<\/details>/) || [""])[0];
const kopf = (h) => (h.match(/<div class="kf-item-h"[^>]*>[\s\S]*?<\/div>/) || [""])[0];

const html = renderToStaticMarkup(<StellvertretendKontrolle zeilen={zeilen} namen={namen} karten={karten} />);
const z1 = zeile(html, "p-1"), z2 = zeile(html, "p-2");

describe("① ② l'acteur est nommé", () => {
  it("① un compte Büro (hors Mitarbeiter) est nommé par la marque du Beleg au Leitstand", () => {
    expect(sichtbar(kopf(z1))).toContain("Büro Zwei (Materialwirtschaft)");
  });
  it("① une table de noms élargie par l'appelant nomme aussi le compte", () => {
    const h = renderToStaticMarkup(<StellvertretendKontrolle zeilen={[zeilen[1]]} namen={{ [KONTO_FREMD]: "Büro Vier" }} />);
    expect(sichtbar(kopf(h))).toContain("Büro Vier (Materialwirtschaft)");
  });
  it("② un compte inconnu : « unbekanntes Konto », l'UUID seulement dans title", () => {
    expect(sichtbar(kopf(z2))).toContain("unbekanntes Konto (Materialwirtschaft)");
    expect(z2).toContain(`title="${KONTO_FREMD}"`);
    expect(sichtbar(z2)).not.toContain(KONTO_FREMD);
  });
});

describe("③ l'en-tête", () => {
  it("aucun UUID visible, aucun code de rôle brut", () => {
    for (const z of [z1, z2]) {
      const k = sichtbar(kopf(z));
      expect(k, k).not.toMatch(UUID_RE);
      expect(k).not.toContain("(material)");
      expect(k).toMatch(/^(Ersetzt|Hochgeladen) · \d{1,2}\.\d{1,2}\.2026/);
    }
    expect(sichtbar(ohnePruef(html))).not.toMatch(UUID_RE);   // nulle part hors Prüfdetails
  });
});

describe("④ l'empreinte", () => {
  it("le SHA-256 n'apparaît que dans Prüfdetails, replié", () => {
    for (const [z, sha] of [[z1, SHA], [z2, SHA2]]) {
      expect(z.split(sha).length - 1, "une seule fois").toBe(1);
      expect(ohnePruef(z)).not.toContain(sha);
      const p = pruef(z);
      expect(p).toContain(sha);
      expect(p).toMatch(/^<details(?![^>]*\bopen)[^>]*>/);   // replié
      expect(sichtbar(p)).toMatch(/^Prüfdetails /);
    }
  });
  it("Prüfdetails garde l'id de transaction complet, les ids archivés et le nom de fichier complet", () => {
    const p = sichtbar(pruef(z2));
    expect(p).toContain(TX_FREMD);
    expect(p).toContain("a1, b2, c3");
    expect(p).toContain("IMG_20261129_123456789012345678901234567890.jpg");
    expect(sichtbar(pruef(z1))).toContain("5il1pi5");
  });
});

describe("⑤ la taille", () => {
  it("en KB ou MB, à l'allemande", () => {
    const groesse = (b) => sichtbar(ohnePruef(renderToStaticMarkup(<StellvertretendKontrolle zeilen={[{ ...zeilen[0], datei_name: "x.pdf", datei_groesse: b }]} />)));
    expect(groesse(3.4 * 1024 * 1024)).toContain("x.pdf · 3,4 MB");
    expect(groesse(2048)).toContain("x.pdf · 2 KB");
    const s1 = sichtbar(ohnePruef(z1)), s2 = sichtbar(ohnePruef(z2));
    expect(s1).toContain("1,0 MB");
    expect(s2).toContain("825 KB");
    expect(s1).not.toMatch(/\d{5,} B\b/);
    expect(s2).not.toMatch(/\d{5,} B\b/);
  });
});

describe("⑥ la transaction", () => {
  it("carte chargée : « Nr · jour de Berlin · € »", () => {
    expect(sichtbar(ohnePruef(z1))).toMatch(/Transaktion: K-12 · 20\.11\.2026 · 40,00\s€/);
  });
  it("inconnue : « Transaktion » et 8 signes, l'id complet dans title", () => {
    expect(sichtbar(ohnePruef(z2))).toContain("Transaktion 99999999");
    expect(z2).toContain(`title="${TX_FREMD}"`);
  });
});

describe("⑦ l'archivage et les noms", () => {
  it("« Ersetzte Datei archiviert » / « N frühere Dateien archiviert », sans les ids hors Prüfdetails", () => {
    expect(sichtbar(ohnePruef(z1))).toContain("Ersetzte Datei archiviert");
    expect(sichtbar(ohnePruef(z1))).not.toContain("5il1pi5");
    expect(sichtbar(ohnePruef(z2))).toContain("3 frühere Dateien archiviert");
    expect(sichtbar(ohnePruef(z2))).not.toContain("Archiviert:");
  });
  it("le Mitarbeiter est nommé par la table ou par la carte", () => {
    expect(sichtbar(ohnePruef(z1))).toContain("Mitarbeiter: MA Eins");
    expect(sichtbar(ohnePruef(z2))).toContain("Mitarbeiter: MA Drei");
  });
  it("le nom de fichier visible porte son nom complet en title (tronqué proprement)", () => {
    expect(ohnePruef(z2)).toMatch(/<span title="IMG_20261129_123456789012345678901234567890\.jpg" style="[^"]*text-overflow:ellipsis/);
  });
});
