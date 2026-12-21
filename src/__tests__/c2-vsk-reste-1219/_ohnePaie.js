//  C2-VSK-RESTE (I163g) : copie de c2-vsk-1219/_ohnePaie.js (un seul écart, lohnarten, marqué I163g) (vsk-a 9c786ef9f6, pas encore dans la tête). Origine :
//  C2-VSK (I150k, compte 2) · RÈGLE C1 07:44Z — LA PAIE NI LUE NI CHARGÉE. Importé EN PREMIER par chaque banc du lot.
//  Les écrans V2 montés (Lage, Vergleich, Krise, Dossier, Wochenplan, Tafel) et la table des droits atteignent, par leur graphe
//  d'import (souvent des import() paresseux de l'app), des modules de paie. Chacun est remplacé ici par une ATTRAPPE
//  (./_paieAttrappe.js) : le fichier de paie n'est jamais ouvert, et toute fonction de paie APPELÉE lève. Les bancs restant
//  verts, aucun chemin testé ne calcule avec la paie. Liste tirée du graphe d'import (noms testés par istPaie AVANT lecture,
//  outil hors dépôt) ; elle est vérifiée par le banc ohne-paie-1219.test.js (tout module de paie du graphe est ici).
//  Preuve : node --import paie-garde.wache.mjs vitest run <banc> → « [wache] N lectures, 0 paie ».
// ============================================================
import { vi } from "vitest";

vi.mock("../../lib/lohn.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/lib/lohn.js"));
vi.mock("../../lib/lohnEinstellungenWirkung.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/lib/lohnEinstellungenWirkung.js"));
vi.mock("../../lib/lohnEntscheide1111.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/lib/lohnEntscheide1111.js"));
// lohnKontoProfile : appelé par les droits (rechte.js, roles.js) — remplacé comme I160h b1497a8b1a : le profil seul, aucun droit de paie.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../lib/lohnMineurs.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/lib/lohnMineurs.js"));
vi.mock("../../lib/lohnSchalter1117b1e.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/lib/lohnSchalter1117b1e.js"));
// I163g : écart unique avec la copie — sentinelle.js (via data/repositories/planung.js) fait `new Set(ABZUG_LOHNARTEN)` au chargement ;
// l'attrappe y donne une liste VIDE (aucune valeur de paie lue, aucune ; toute fonction appelée lève toujours).
vi.mock("../../lib/lohnarten.js", async () => { const a = (await import("./_paieAttrappe.js")).attrappe("src/lib/lohnarten.js"); return new Proxy(a, { get: (t, k) => (k === "ABZUG_LOHNARTEN" ? Object.freeze([]) : t[k]) }); });
vi.mock("../../lib/lohnsaetze.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/lib/lohnsaetze.js"));
vi.mock("../../lib/woche.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/lib/woche.js"));
vi.mock("../../modules/antraege/lohnAuditFix1208.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/antraege/lohnAuditFix1208.js"));
vi.mock("../../modules/dateien/lohnexport.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/dateien/lohnexport.js"));
vi.mock("../../modules/dokumentation/buecher/lohn.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/dokumentation/buecher/lohn.js"));
vi.mock("../../modules/fuhrpark/lohnEntscheidung.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/fuhrpark/lohnEntscheidung.js"));
vi.mock("../../modules/lohn/auditFix1208.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/auditFix1208.js"));
vi.mock("../../modules/lohn/azk.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/azk.js"));
vi.mock("../../modules/lohn/azkAuszahlungMonat.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/azkAuszahlungMonat.js"));
vi.mock("../../modules/lohn/azkEinstellungenRegel.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/azkEinstellungenRegel.js"));
vi.mock("../../modules/lohn/buero.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/buero.js"));
vi.mock("../../modules/lohn/fuhrparkAbzug.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/fuhrparkAbzug.js"));
vi.mock("../../modules/lohn/istGilt.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/istGilt.js"));
vi.mock("../../modules/lohn/klaerung.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/klaerung.js"));
vi.mock("../../modules/lohn/logic.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/logic.js"));
vi.mock("../../modules/lohn/lohnGruppeKategorien.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/lohnGruppeKategorien.js"));
vi.mock("../../modules/lohn/lohnGruppeMaId.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/lohnGruppeMaId.js"));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/lohnGruppeQuelle.js"));
vi.mock("../../modules/lohn/lohnMonatQuelle.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/lohnMonatQuelle.js"));
vi.mock("../../modules/lohn/lohnMonatRezept.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/lohnMonatRezept.js"));
vi.mock("../../modules/lohn/mindestGrund.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/mindestGrund.js"));
vi.mock("../../modules/lohn/nachweis.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/nachweis.js"));
vi.mock("../../modules/lohn/rechte.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/rechte.js"));
vi.mock("../../modules/lohn/repository.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/repository.js"));
vi.mock("../../modules/lohn/sonderfall.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/sonderfall.js"));
vi.mock("../../modules/lohn/vertragsWochen.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/lohn/vertragsWochen.js"));
vi.mock("../../modules/statistik/lohnPforte.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/statistik/lohnPforte.js"));
vi.mock("../../modules/statistik/lohnSichtbarkeit.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/statistik/lohnSichtbarkeit.js"));
vi.mock("../../modules/statistik/lohnkosten.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/statistik/lohnkosten.js"));
vi.mock("../../modules/zeitbefund/maLohnSicht.js", async () => (await import("./_paieAttrappe.js")).attrappe("src/modules/zeitbefund/maLohnSicht.js"));

export const PAIE_ATTRAPPEN = ["src/lib/lohn.js", "src/lib/lohnEinstellungenWirkung.js", "src/lib/lohnEntscheide1111.js", "src/lib/lohnKontoProfile.js", "src/lib/lohnMineurs.js", "src/lib/lohnSchalter1117b1e.js", "src/lib/lohnarten.js", "src/lib/lohnsaetze.js", "src/lib/woche.js", "src/modules/antraege/lohnAuditFix1208.js", "src/modules/dateien/lohnexport.js", "src/modules/dokumentation/buecher/lohn.js", "src/modules/fuhrpark/lohnEntscheidung.js", "src/modules/lohn/auditFix1208.js", "src/modules/lohn/azk.js", "src/modules/lohn/azkAuszahlungMonat.js", "src/modules/lohn/azkEinstellungenRegel.js", "src/modules/lohn/buero.js", "src/modules/lohn/fuhrparkAbzug.js", "src/modules/lohn/istGilt.js", "src/modules/lohn/klaerung.js", "src/modules/lohn/logic.js", "src/modules/lohn/lohnGruppeKategorien.js", "src/modules/lohn/lohnGruppeMaId.js", "src/modules/lohn/lohnGruppeQuelle.js", "src/modules/lohn/lohnMonatQuelle.js", "src/modules/lohn/lohnMonatRezept.js", "src/modules/lohn/mindestGrund.js", "src/modules/lohn/nachweis.js", "src/modules/lohn/rechte.js", "src/modules/lohn/repository.js", "src/modules/lohn/sonderfall.js", "src/modules/lohn/vertragsWochen.js", "src/modules/statistik/lohnPforte.js", "src/modules/statistik/lohnSichtbarkeit.js", "src/modules/statistik/lohnkosten.js", "src/modules/zeitbefund/maLohnSicht.js"];
