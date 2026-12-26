// ============================================================
//  P3-PROJEKT-AUTO, lot 4 (23.12.2026) — TROIS LIGNES « schau hier », JAMAIS PLUS.
//  Chargé seulement par projekte.js (clé vernetzung:wirkung_projekte_1217). Niveau 2 au plus : une proposition dans « Aufträge des
//  Zwillings », sans exécuteur : aucune écriture, aucune cloche, aucun message à une personne, aucun droit changé.
//   ① Aushang en vigueur, publié ou changé il y a 3 à 30 jours, avec des lectures non confirmées (offeneLeser, la règle du Brett) ;
//   ② Nachtrag avec montant, in Prüfung ou eingereicht, sans Nachweis (hatNachweis) ;
//   ③ Behinderung du Bautagebuch des 14 derniers jours, candidate à un Nachtrag (nachtragKandidaten, la règle de l'écran).
//  Seulement dans une session qui a déjà le droit de l'écran concerné. Une source non lue : exception, pas « rien ».
//  Le brouillon ne porte ni nom, ni titre, ni texte libre, ni montant : la liste des ordres est lue par tout le bureau.
//  ① et la lecture du Bautagebuch : au plus une fois par heure et par session (pas de charge à chaque passage de 5 min).
// ============================================================
import { sGetStand } from "../../storage.js";
import { berlinTag, berlinTagPlus, heuteIso } from "../../dates.js";
import { istSakra } from "../../funktionen.js";
import { DROLE_ORDER, darfSchreiben, schreibRechteAktuell } from "../../roles.js";
import { STAMMDATEN_KEY } from "../../lohnsaetze.js";
import { alleAnschlaege, inhaltStandVon, offeneLeser, NUR_BESETZTE_ROLLEN_SCHALTER } from "../../../modules/anschlaege/logic.js";
import { hatNachweis } from "../../../modules/projekte/nachtrag.js";
import { NACHTRAG_KEY, PROJEKTE_KEY, behinderungNachtragAn, nachtragKandidaten } from "../../../modules/projekte/logic.js";
import { bautagebuchDarf } from "../../../modules/projekte/behinderungKandidaten.js";
import { bautagebuchRepository } from "../../../modules/bautagebuch/repository.js";
import { behinderungLabel } from "../../../modules/bautagebuch/logic.js";
import { schalterAn } from "../../schalterKarte.js";
import { ich } from "../ich.js";
import { darfNachtrag } from "./projekteAuto1223.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const K = "pj.projekte.ablauf.nachtragKreislauf.";
export const AUSHANG_GESTE = "pj.anschlaege.erinnern.aushangOffen";
export const NACHWEIS_GESTE = `${K}nachweisFehlt`;
export const BEHINDERUNG_GESTE = `${K}behinderungAlsNachtrag`;
const AUSHANG_AB = 3; const AUSHANG_BIS = 30; const BEHINDERUNG_TAGE = 14;

export function darfAushang() { const i = ich(); return !!i && darfSchreiben("anschlaege", i.drole, schreibRechteAktuell()); }
/** Une source tombée arrête ; jamais une liste vide à la place. */
async function gelesen(k, d) { const { wert, gefallen } = await sGetStand(k, d); if (gefallen) throw new Error(`${k} nicht gelesen`); return wert == null ? d : wert; }
const STUNDE = 3600000; const gemerkt = new Map();
/** Au plus une lecture par heure, par session et par compte ; une panne n'est pas gardée. */
async function jeStunde(was, lesen) {
  const i = ich(); const k = `${was}:${i ? i.email || i.name : ""}`; const z = gemerkt.get(k);
  if (z && Date.now() - z.am < STUNDE) return z.wert;
  const wert = await lesen(); gemerkt.set(k, { am: Date.now(), wert }); return wert;
}
/** Bancs seulement. */
export const _hinweiseVergessen = () => gemerkt.clear();
const nur = (id, ablauf, schritt, text, felder, darf, deckelGrund) => Object.freeze({ id, ablauf, schritt, text, darf, deckel: 2, deckelGrund,
  entwurf: (c) => (txt(c[felder[0]]) ? Object.fromEntries(felder.map((f) => [f, txt(c[f])])) : {}) });

export const HINWEIS_GESTEN = Object.freeze([
  nur(AUSHANG_GESTE, "D2.anschlaege.erinnern", "anschlaege.erinnern", "Aushang noch nicht von allen bestätigt", ["aushangId", "vom", "gueltigBis"], darfAushang, "Eine Erinnerung schickt nur ein Mensch"),
  nur(NACHWEIS_GESTE, "projekte.ablauf.nachtragKreislauf", "projekte.nachtragNachweisSetzen", "Nachtrag ohne Nachweis: bitte beifügen", ["id", "nr", "stand"], darfNachtrag, "Den Nachweis wählt nur ein Mensch"),
  nur(BEHINDERUNG_GESTE, "projekte.ablauf.nachtragKreislauf", "projekte.mehrleistungAlsNachtrag", "Behinderung: Nachtrag prüfen", ["behinderungId", "projektId", "projektNr", "tag", "art"], darfNachtrag, "Ob eine Behinderung ein Nachtrag wird, entscheidet nur ein Mensch"),
]);

/** Wen ein Aushang erreicht : dieselben Quellen wie MsgsView → SchwarzesBrett (auch für die Karte « Aushang », aushang1226.js). */
export const aushangQuellen = (stamm, dispoProfile) => ({ mitarbeiter: stamm.mitarbeiter, droles: ["master", ...DROLE_ORDER], istSakra: (m) => istSakra(m && m.funktion), dispoProfile, nurBesetzteRollen: schalterAn(NUR_BESETZTE_ROLLEN_SCHALTER) === true });
/** Die Aushänge und wer sie noch nicht bestätigt hat, frisch gelesen (auch für die Erinnerung nach dem Ja, alleTueren1225.js). */
export async function aushangLeser() {
  const [store, lesungen, stamm, dispoProfile] = await Promise.all([gelesen("state:anschlaege", { items: [] }), gelesen("state:anschlag_lesungen", {}), gelesen(STAMMDATEN_KEY, null), gelesen("state:dispoprofiles", {})]);
  if (!stamm || !Array.isArray(stamm.mitarbeiter)) throw new Error("Stammdaten nicht gelesen");
  const quellen = aushangQuellen(stamm, dispoProfile);
  return alleAnschlaege(store).map((a) => ({ a, offen: offeneLeser(a, lesungen, quellen) }));
}
async function aushaengeOffen() {
  const heute = heuteIso(); const ab = berlinTagPlus(heute, -AUSHANG_BIS); const bis = berlinTagPlus(heute, -AUSHANG_AB);
  return (await aushangLeser()).map(({ a, offen }) => ({ a, offen, stand: txt(inhaltStandVon(a) || a.ts) })).map((x) => ({ ...x, vom: x.stand ? berlinTag(x.stand) : "" }))
    .filter(({ a, vom, offen }) => txt(a.id) && vom && vom >= ab && vom <= bis && offen.length > 0)
    .map(({ a, stand, vom }) => ({ schluessel: `pj.aushangOffen:${txt(a.id)}:${stand}`, ctx: { aushangId: txt(a.id), vom, gueltigBis: txt(a.gueltigBis) } }));
}

export const HINWEIS_AUSLOESER = Object.freeze([
  { id: AUSHANG_GESTE, geste: AUSHANG_GESTE, finden: async () => (darfAushang() ? jeStunde("aushang", aushaengeOffen) : []) },
  { id: NACHWEIS_GESTE, geste: NACHWEIS_GESTE, async finden() {
    if (!darfNachtrag()) return [];
    const l = await gelesen(NACHTRAG_KEY, []);
    return (Array.isArray(l) ? l : []).filter((n) => n && txt(n.id) && ["pruefung", "eingereicht"].includes(n.status) && +n.betrag > 0 && !hatNachweis(n))
      .map((n) => ({ schluessel: `pj.nachweisFehlt:${txt(n.id)}`, ctx: { id: txt(n.id), nr: txt(n.nr), stand: n.status === "pruefung" ? "in Prüfung" : "eingereicht" } }));
  } },
  { id: BEHINDERUNG_GESTE, geste: BEHINDERUNG_GESTE, async finden() {
    if (!darfNachtrag() || !behinderungNachtragAn() || bautagebuchDarf() !== true) return [];
    const heute = heuteIso();
    const buch = (await jeStunde("bautagebuch", () => bautagebuchRepository.liste(berlinTagPlus(heute, -BEHINDERUNG_TAGE), heute))).filter((e) => e && Array.isArray(e.behinderungen) && e.behinderungen.length);
    if (!buch.length) return [];
    const [projekte, vorhandene] = await Promise.all([gelesen(PROJEKTE_KEY, []), gelesen(NACHTRAG_KEY, [])]);
    const art = new Map(buch.flatMap((e) => e.behinderungen.filter((b) => b && txt(b.id)).map((b) => [`bh:${txt(b.id)}`, behinderungLabel(b.art)])));
    return (Array.isArray(projekte) ? projekte : []).filter((p) => p && txt(p.id) && !p.geloescht && !p.archiviert)
      .flatMap((p) => nachtragKandidaten({ projekt: { id: p.id, pnr: p.pnr, anrs: p.anrs, baustellen: p.baustellen }, ist: {}, vorhandene, bautagebuch: buch })
        .filter((k) => k.typ === "behinderung").map((k) => ({ schluessel: `pj.behinderung:${txt(p.id)}:${k.ref}`,
          ctx: { behinderungId: k.ref.slice(3), projektId: txt(p.id), projektNr: txt(p.pnr), tag: txt(k.detail), art: art.get(k.ref) || "" } })));
  } },
]);
