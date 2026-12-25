// JOSAN VOLL (Z1, 13.12.2026) — groupe « ressourcen » : ce que l'hôte lit pour Josan, en lecture seule.
// Chaque entrée : nom → async (ctx) => données. ctx = { drole, ansichten, kontoId, person }.
// Le résultat entre dans welt.wissen[nom] ; une erreur → null (« nicht gelesen »), jamais une exception.
//
// Chaque chargeur appelle la porte de LECTURE que l'écran du module appelle déjà
// (`uebersicht`, `leitstand`, `liste`, `statusList`). Il ne lit que pour un
// profil qui a la vue du domaine (sinon `null` : le domaine est refusé avant
// toute lecture). Ce que welt.file porte déjà (TÜV à venir, Führerscheine des
// Fahrer planifiés, Unterkunft fehlt, Fahrten nach Planänderung, Pflicht vor
// Einsatz, Auffälligkeiten, Rückgaben überfällig) n'est PAS relu ici.
// Ce qui touche à la paie ou à la santé ne passe pas : les comptes et
// Lohnabzüge du Kraftstoff sont retirés, les pièces « medizinisch » aussi.
import { ansichtenVon } from "../../../lib/roles.js";
import { planbarFrageAn } from "../../../lib/assistent/wissen/planbar1224.js";

const darf = (ctx, ansichten) => {
  let menu = [];
  try { menu = ansichtenVon(ctx && ctx.drole) || []; } catch { menu = []; }
  return ansichten.some((a) => menu.includes(a));
};
/** Un chargeur sûr : sans la vue → null ; toute erreur → null. */
const sicher = (ansichten, laden) => async (ctx) => {
  try {
    if (!darf(ctx, ansichten)) return null;
    const r = await laden(ctx);
    return r === undefined ? null : r;
  } catch { return null; }
};

const FZ_VIEWS = ["fzliste", "fzzuord", "fzwartung", "fzpostfach", "fzfuehrerschein"];

export const QUELLEN = {
  r_fuhrpark: sicher(FZ_VIEWS, async () => {
    const { fuhrparkRepository } = await import("../../fuhrpark/repository.js");
    const d = await fuhrparkRepository.uebersicht();
    if (!d || typeof d !== "object") return null;
    // Les coûts (kfzKosten, versicherungen) ne servent à aucun lecteur : ils restent à l'écran.
    return { fahrzeuge: d.fahrzeuge || [], zuordnungen: d.zuordnungen || [], fuehrerscheine: d.fuehrerscheine || {},
      fahrzeugAnfragen: d.fahrzeugAnfragen || [], ereignisse: (d.ereignisse || []).map((e) => e && ({
        id: e.id, typ: e.typ, fahrzeugId: e.fahrzeugId, status: e.status, panneStatus: e.panneStatus,
        meldungMaId: e.meldungMaId, meldungVon: e.meldungVon, deletedAt: e.deletedAt })) };
  }),
  r_kraftstoff: sicher(["fuel"], async () => {
    const { kraftstoffRepository } = await import("../../kraftstoff/repository.js");
    const d = await kraftstoffRepository.leitstand();
    return d && Array.isArray(d.anfragen) ? { anfragen: d.anfragen } : null;   // ni konten, ni lohnabzuege
  }),
  r_unterkuenfte: sicher(["unterkunft"], async () => {
    const { unterkunftRepository } = await import("../../unterkunft/repository.js");
    const l = await unterkunftRepository.liste();
    return Array.isArray(l) ? l.map((u) => u && ({ id: u.id, name: u.name, baustelle: u.baustelle, plaetze: u.plaetze,
      betten: u.betten, belegungen: u.belegungen || [], deletedAt: u.deletedAt, archiviert: u.archiviert })) : null;
  }),
  r_fahrgemeinschaften: sicher(["fahrgemeinschaft"], async () => {
    const { fahrgemeinschaftenRepository } = await import("../../fahrgemeinschaft/repository.js");
    const l = await fahrgemeinschaftenRepository.liste();
    return Array.isArray(l) ? l : null;
  }),
  r_material: sicher(["material", "matverfolgung"], async () => {
    const { materialRepository } = await import("../../material/repository.js");
    const d = await materialRepository.uebersicht();
    return d && Array.isArray(d.inventar) ? { inventar: d.inventar, bewegungen: d.bewegungen || [],
      rueckgaben: d.rueckgaben || [], nichtErhalten: d.nichtErhalten || [],
      miete: (Array.isArray(d.miete) ? d.miete : []).map((m) => ({ id: m.id, bezeichnung: m.bezeichnung, archiv: m.archiv || null, rueckgabeGeplant: m.rueckgabeGeplant || null })) } : null;   // A4 24.12 : le nom seul, pour reconnaître « Verlängere die Miete vom Bagger » ; les montants se lisent au moment du geste
  }),
  r_verwaltung: sicher(["dokumente", "stamm"], async () => {
    const { verwaltungRepository } = await import("../../verwaltung/repository.js");
    const d = await verwaltungRepository.uebersicht();
    if (!d || !Array.isArray(d.maDokumente) || !Array.isArray(d.dokumentTypen)) return null;
    const typen = d.dokumentTypen.filter((t) => t && t.kategorie !== "medizinisch");
    const erlaubt = new Set(typen.map((t) => t.id));
    return { ...(planbarFrageAn() ? { voll: { dokumentTypen: d.dokumentTypen, maDokumente: d.maDokumente, maFunktionen: d.maFunktionen || {} } } : {}),   // seulement pour la règle « nicht planbar » (wissen/planbar1224.js) : la coupe ci-dessous n'a ni Pflicht ni fonctions, elle dirait « alle planbar »
      dokumentTypen: typen.map((t) => ({ id: t.id, name: t.name, kategorie: t.kategorie, warnungTage: t.warnungTage })),
      maDokumente: d.maDokumente.filter((x) => x && erlaubt.has(x.typId)).map((x) => ({ id: x.id, mitarbeiterId: x.mitarbeiterId,
        typId: x.typId, ablaufAm: x.ablaufAm, deletedAt: x.deletedAt, createdAt: x.createdAt,
        pruefung: x.pruefung ? { status: x.pruefung.status } : undefined, pruefungOffenSeit: x.pruefungOffenSeit })),
      maFunktionen: d.maFunktionen || {},
    };
  }),
  r_postfachOffen: sicher(["postfach"], async () => {
    const [{ dokumentAblage, DOKUMENTE_ZAEHLEN }, { offenePflicht }] = await Promise.all([
      import("../../../lib/dokument/ablage.js"), import("../../../lib/dokument/objekt.js")]);
    const n = await dokumentAblage[DOKUMENTE_ZAEHLEN]("offenePflicht", (dok) => offenePflicht(dok).length > 0, { nurZahl: true });
    return typeof n === "number" ? n : null;
  }),
  r_postfachStatus: sicher(["postfach"], async () => {
    const { dateienRepository } = await import("../../dateien/repository.js");
    const s = await dateienRepository.statusList();
    if (!s || typeof s !== "object") return null;
    return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { status: v && v.status }]));
  }),
};
