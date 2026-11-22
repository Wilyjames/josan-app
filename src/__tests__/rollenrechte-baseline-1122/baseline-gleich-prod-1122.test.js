// n°1001 (22.11.2026, M8) — la baseline supabase/baseline/rollenrechte-produktion.json = l'export LU de la prod du 22.11.2026
// (public.role_permissions, lu en transaction read only, 1931 lignes). Rouge sur fd93c08627 (baseline « stand 2026-11-03 »,
// 1864 lignes). Écart avec le 03.11 : +71 / −4 (listes ci-dessous). Les 4 retraits sont tous einsatzleiter.
// Empreinte : sha256 de JSON.stringify(zeilen) de l'export (tableau compact, ordre de l'export).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import crypto from "node:crypto";

const DATEI = "supabase/baseline/rollenrechte-produktion.json";
const SHA_EXPORT_1122 = "48ff2c23336891d3212e82e39ae27ab472cd7b162d85b2f7592fe4b4eddae17d";
const SHA_BASELINE_0311 = "7c6160c1aeb63834a49b5176443be30084f6608b73e5a97f44452e405db42d2a";
const NEU_SEIT_0311 = [
  ["administrator", "ansicht.fzteam"],
  ["administrator", "antraege.vorschuss_betrag_sehen"],
  ["administrator", "fuhrpark.kosten_lesen"],
  ["administrator", "fuhrpark.voll_lesen"],
  ["administrator", "lesen.verbandbuch"],
  ["administrator", "lohn.einstellungen_pflegen"],
  ["administrator", "lohn.freigabe_brutto_lesen"],
  ["administrator", "lohn.urlaubkuerzung_entscheiden"],
  ["administrator", "material.miete_geld"],
  ["administrator", "schreiben.chat_anheften"],
  ["administrator", "schreiben.chat_gruppen"],
  ["administrator", "schreiben.leitlinien"],
  ["administrator", "sonder.arbzg_ausnahme"],
  ["administrator", "sonder.arbzg_regelung"],
  ["administrator", "sonder.aufgabe_geben"],
  ["administrator", "sonder.gf_abteilung_steuerung"],
  ["administrator", "sonder.ist_person_zuordnen"],
  ["administrator", "sonder.josan_ki"],
  ["administrator", "sonder.reparatur_freigeben"],
  ["administrator", "sonder.smart_radar"],
  ["administrator", "sonder.vertrag_kontingent_freigabe"],
  ["einsatzleiter", "material.miete_geld"],
  ["einsatzleiter", "schreiben.chat_gruppen"],
  ["einsatzleiter", "sonder.plan_mit_auto"],
  ["einsatzleiter", "sonder.vertrag_kontingent_freigabe"],
  ["fahrgemeinschaft", "fuhrpark.voll_lesen"],
  ["fuhrpark", "fuhrpark.voll_lesen"],
  ["geschaeftsfuehrung", "antraege.vorschuss_betrag_sehen"],
  ["geschaeftsfuehrung", "fuhrpark.kosten_lesen"],
  ["geschaeftsfuehrung", "fuhrpark.voll_lesen"],
  ["geschaeftsfuehrung", "lesen.verbandbuch"],
  ["geschaeftsfuehrung", "lohn.freigabe_brutto_lesen"],
  ["geschaeftsfuehrung", "material.miete_geld"],
  ["geschaeftsfuehrung", "schreiben.chat_anheften"],
  ["geschaeftsfuehrung", "schreiben.chat_gruppen"],
  ["geschaeftsfuehrung", "schreiben.leitlinien"],
  ["geschaeftsfuehrung", "sonder.arbzg_ausnahme"],
  ["geschaeftsfuehrung", "sonder.arbzg_regelung"],
  ["geschaeftsfuehrung", "sonder.aufgabe_geben"],
  ["geschaeftsfuehrung", "sonder.fuehrerschein_pflegen"],
  ["geschaeftsfuehrung", "sonder.gf_abteilung_steuerung"],
  ["geschaeftsfuehrung", "sonder.ist_person_zuordnen"],
  ["geschaeftsfuehrung", "sonder.josan_ki"],
  ["geschaeftsfuehrung", "sonder.reparatur_freigeben"],
  ["geschaeftsfuehrung", "sonder.smart_radar"],
  ["geschaeftsfuehrung", "sonder.vertrag_kontingent_freigabe"],
  ["kraftstoff", "fuhrpark.voll_lesen"],
  ["ln_manager", "sonder.smart_radar"],
  ["lohn", "antraege.vorschuss_betrag_sehen"],
  ["lohn", "fuhrpark.voll_lesen"],
  ["lohn", "lesen.verbandbuch"],
  ["lohn", "lohn.einstellungen_pflegen"],
  ["lohn", "lohn.freigabe_brutto_lesen"],
  ["lohn", "lohn.urlaubkuerzung_entscheiden"],
  ["lohn", "material.miete_geld"],
  ["lohn", "rechnung.register.import"],
  ["lohn", "sonder.ist_person_zuordnen"],
  ["materialwirtschaft", "material.miete_geld"],
  ["projektmanager", "fuhrpark.kosten_lesen"],
  ["projektmanager", "sonder.smart_radar"],
  ["qualitaetsmanagement", "fuhrpark.kosten_lesen"],
  ["qualitaetsmanagement", "fuhrpark.voll_lesen"],
  ["qualitaetsmanagement", "sonder.smart_radar"],
  ["statistiker", "fuhrpark.kosten_lesen"],
  ["teamleiter", "ansicht.fzteam"],
  ["teamleiter", "schreiben.chat_anheften"],
  ["teamleiter", "schreiben.chat_gruppen"],
  ["teamleiter", "sonder.aufgabe_geben"],
  ["teamleiter", "sonder.smart_radar"],
  ["verwaltung", "fuhrpark.voll_lesen"],
  ["verwaltung", "lesen.verbandbuch"],
];
const WEG_SEIT_0311 = [
  ["einsatzleiter", "ansicht.lohnauto"],
  ["einsatzleiter", "lohn.select"],
  ["einsatzleiter", "schreiben.nachtrag_entscheiden"],
  ["einsatzleiter", "sonder.plan_lohnschaetzung"],
];
// tri de l'export (collation de la base) : rôle puis droit, « _ » < « - » < « . » < chiffres/lettres
const T = (s) => s.replace(/_/g, "\x01").replace(/-/g, "\x02").replace(/\./g, "\x03");
const vor = (a, b) => (T(a[0]) < T(b[0]) || (a[0] === b[0] && T(a[1]) < T(b[1])));

const roh = fs.readFileSync(DATEI, "utf8");
const B = JSON.parse(roh);
const S = new Set(B.zeilen.map(([r, p]) => r + "|" + p));

describe("n°1001 · baseline des droits = export prod du 22.11.2026", () => {
  it("en-tête : stand 2026-11-22, même clés que le 03.11, anzahl = nombre de lignes = 1931", () => {
    expect(Object.keys(B)).toEqual(["stand", "quelle", "hinweis", "anzahl", "zeilen"]);
    expect(B.stand).toBe("2026-11-22");
    expect(B.anzahl).toBe(1931);
    expect(B.zeilen.length).toBe(1931);
  });
  it("même ensemble de lignes et même ordre que l'export (empreinte), sans doublon", () => {
    expect(S.size).toBe(B.zeilen.length);
    const sha = crypto.createHash("sha256").update(JSON.stringify(B.zeilen)).digest("hex");
    expect(sha).not.toBe(SHA_BASELINE_0311);
    expect(sha).toBe(SHA_EXPORT_1122);
  });
  it("même tri que le fichier du 03.11 (collation de l'export)", () => {
    const faux = [];
    for (let i = 1; i < B.zeilen.length; i++) if (!vor(B.zeilen[i - 1], B.zeilen[i])) faux.push(i);
    expect(faux).toEqual([]);
  });
  it("delta nommé avec le 03.11 : les 71 lignes neuves sont là, les 4 retraits einsatzleiter n'y sont plus", () => {
    expect(NEU_SEIT_0311.length).toBe(71);
    expect(WEG_SEIT_0311.length).toBe(4);
    expect(NEU_SEIT_0311.filter(([r, p]) => !S.has(r + "|" + p))).toEqual([]);
    expect(WEG_SEIT_0311.filter(([r, p]) => S.has(r + "|" + p))).toEqual([]);
    expect(B.zeilen.length - NEU_SEIT_0311.length + WEG_SEIT_0311.length).toBe(1864);
  });
  it("format du fichier inchangé : JSON indenté d'un espace, fin de ligne finale", () => {
    expect(roh).toBe(JSON.stringify(B, null, 1) + "\n");
  });
  it("si l'export lu est présent sur la machine, la baseline lui est identique ligne pour ligne", () => {
    const EXPORT = "/home/user/bus/travail/M6/NUIT-1121/ROLLENRECHTE-PROD-1122.json";
    if (!fs.existsSync(EXPORT)) return;
    const E = JSON.parse(fs.readFileSync(EXPORT, "utf8"));
    expect(B.zeilen).toEqual(E.zeilen);
    expect(B.stand).toBe(E.stand);
  });
});
