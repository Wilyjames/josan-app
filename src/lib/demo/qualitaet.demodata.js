// ============================================================
//  LE SEMIS DE LA QUALITÉ (clauses 345 et 346, 02.10.2026).
//
//  « Il faut également update les données demo que ça soit adaptée à tt les
//  nouveaux updates du système » ; « tous les écrans doivent être bien
//  expliqués par les données demo ».
//
//  CE QU'IL MONTRE, ET POURQUOI CHAQUE LIGNE EXISTE. Le registre des écarts a
//  six étapes et sept états dérivés : une démonstration qui n'en montrerait
//  qu'un laisserait cinq écrans sans exemple. On pose donc UN dossier PAR
//  ÉTAT, du signalement d'un Mitarbeiter jusqu'à la clôture, plus la
//  libération du modèle de la Baustellenkontrolle. Qui ouvre l'écran voit
//  alors, du premier coup d'œil, ce que le module sait faire.
//
//  TOUT PASSE PAR LES PORTES. Aucun état n'est écrit à la main : chaque
//  dossier avance par les gestes de `nichtkonformitaetenRepository`, et la
//  libération par `qmFreigabeRepository`. Un semis qui fabriquerait la forme
//  divergerait au premier correctif du module — et il montrerait des écrans
//  que l'app ne sait pas produire.
//
//  CE QU'IL NE FAIT PAS. Il n'écrit rien si la clef est DÉJÀ PLEINE : rejoué,
//  il ne double rien. Il n'invente aucune date : les jours viennent des
//  semaines de la démo, l'heure vient de l'horloge. Il ne nomme que les cinq
//  personnes et les chantiers de `demoData()`. Et il ne fabrique AUCUNE
//  signature : la libération porte le nom de la personne qui la pose, jamais
//  une signature dessinée.
// ============================================================
import { sGet } from "../storage.js";
import { isoDay, dayDate } from "../dates.js";
import { nichtkonformitaetenRepository as REGISTER, NK_KEY } from "../audit/nichtkonformitaeten.js";
import {
  qmFreigabeRepository, QM_FREIGABEN_KEY, QM_VORLAGEN,
} from "../../modules/projekte/qmFreigabe.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Vide ? Une clef pleine ne se réécrit jamais : le semis se rejoue sans
 *  rien doubler, et c'est la règle de `demoWeltRest`. */
async function leer(key) {
  const v = await sGet(key, null);
  if (v == null) return true;
  if (Array.isArray(v)) return v.length === 0;
  if (typeof v === "object") return Object.keys(v).length === 0;
  return v === "";
}

/** Les chantiers que les semaines de la démo nomment, sans doublon. */
function baustellenVon(...wochen) {
  const vus = [];
  for (const w of wochen)
    for (const b of (w && w.blocks) || [])
      for (const t of (b && b.titles) || []) if (txt(t) && !vus.includes(txt(t))) vus.push(txt(t));
  return vus;
}

/** Un jour de la semaine donnée, en ISO. Jamais une date écrite en dur. */
function tagVon(woche, tag) {
  const d = woche ? dayDate(woche.monday, tag) : null;
  return d ? isoDay(d) : "";
}

/** L'instant d'un geste : le jour du plan, à une heure de bureau. */
const umVon = (isoTag, stunde) => (isoTag ? `${isoTag}T${String(stunde).padStart(2, "0")}:00:00.000Z` : new Date().toISOString());

/**
 *  LE SEMIS.
 *
 *  @param lage `{ ma, w0, w1, w2, data }` — les cinq personnes et les trois
 *              semaines de `demoData()`.
 *  @returns une phrase courte, ou `""` quand il n'y avait rien à poser.
 */
export async function seede(lage) {
  const ma = (lage && Array.isArray(lage.ma) ? lage.ma : []).filter((p) => p && txt(p.name));
  const w0 = lage && lage.w0;
  const w1 = (lage && lage.w1) || w0;
  const orte = baustellenVon(w0, w1, lage && lage.w2);
  // SANS PERSONNES NI CHANTIERS, ON NE SÈME RIEN. Inventer un nom ici ferait
  // entrer dans la démonstration quelqu'un qui n'existe pas.
  if (!ma.length || !orte.length) return "";

  const gesagt = [];
  const qm = txt(ma[0].name);
  const melder = txt((ma[1] || ma[0]).name);
  const verantwortlich = txt((ma[2] || ma[0]).name);
  const ort = (i) => orte[i % orte.length];
  // 02.10.2026 · ACCORD AVEC LA FENÊTRE 4 : les deux dossiers nés d'une
  //  Kontrolle tombent sur les chantiers où elle sème son détail de Schicht,
  //  pour que la démonstration montre UN chantier lu des deux côtés au lieu de
  //  deux histoires parallèles. Le nom n'est pris QUE s'il existe dans les
  //  semaines passées en `lage` : sinon on retombe sur le rang, parce qu'un
  //  semis ne nomme jamais un chantier que ce monde-là ne porte pas.
  const ortOder = (name, i) => (orte.includes(name) ? name : ort(i));
  // Les jours : lundi et mercredi de la semaine passée, lundi de la courante.
  const tagA = tagVon(w0, 0) || isoDay(new Date());
  const tagB = tagVon(w0, 2) || tagA;
  const tagC = tagVon(w1, 0) || tagB;

  if (await leer(NK_KEY)) {
    const ziel = (i) => ({ art: "baustelle", id: ort(i), bezeichnung: ort(i) });
    // LA PORTE REND SON ACTE, PAS LE DOSSIER : `{ art, nichtkonformitaet }`.
    //  Lire `r.id` rendait `undefined`, et les cinq gestes suivants
    //  repondaient « cette non-conformite n est pas au registre » — cinq
    //  dossiers restaient donc au premier etat, et la demonstration n aurait
    //  montre qu un ecran sur cinq. On lit ce que la porte rend.
    const neu = async (p) => {
      const r = await REGISTER.erfassen(p);
      return r && !r.refus && r.nichtkonformitaet ? r.nichtkonformitaet : null;
    };

    // ① SIGNALÉ PAR UN MITARBEITER, et pas encore évalué : c'est l'état que
    //    son propre écran lui montre, et le premier que le registre connaît.
    await neu({
      herkunft: "meldung", ziel: ziel(0),
      titel: "Absperrung am Gleis unvollständig",
      beschreibung: "Zwei Baken fehlten beim Schichtbeginn.",
      von: melder, drole: "mitarbeiter", jetzt: umVon(tagA, 7),
    });

    // ② ÉVALUÉ : la gravité est posée, rien d'autre.
    const ortIBK = ortOder("Kaiserslautern Hbf", 1);
    const b = await neu({
      herkunft: "kontrolle", herkunftRef: "KON-DEMO-1",
      ziel: { art: "baustelle", id: ortIBK, bezeichnung: ortIBK },
      titel: "Warnweste ohne gültige Prüfung",
      beschreibung: "Bei der internen Kontrolle festgestellt.",
      von: qm, drole: "qm", jetzt: umVon(tagA, 9),
    });
    if (b) {
      await REGISTER.bewerten({
        id: b.id, schwere: "mittel", wesentlich: false,
        begruendung: "Einzelfall, keine Auswirkung auf die Sicherung.",
        von: qm, drole: "qm", jetzt: umVon(tagA, 10),
      });
    }

    // ③ MESURE EN COURS : évaluée, et une mesure corrective avec sa date.
    const c = await neu({
      herkunft: "reklamation", ziel: ziel(2),
      titel: "Kunde meldet verspäteten Schichtbeginn",
      beschreibung: "Reklamation des Auftraggebers zur Vorwoche.",
      von: qm, drole: "qm", jetzt: umVon(tagB, 8),
    });
    if (c) {
      await REGISTER.bewerten({
        id: c.id, schwere: "hoch", wesentlich: true,
        begruendung: "Wiederholung, der Kunde hat es schriftlich gemeldet.",
        von: qm, drole: "qm", jetzt: umVon(tagB, 9),
      });
      await REGISTER.massnahmeHinzufuegen({
        id: c.id, art: "korrektur",
        text: "Treffpunkt eine halbe Stunde früher ansetzen und bestätigen lassen.",
        verantwortlich, frist: tagC,
        von: qm, drole: "qm", jetzt: umVon(tagB, 10),
      });
    }

    // ④ CORRECTION DÉCLARÉE, EFFICACITÉ À VÉRIFIER : l'état que la maison
    //    confond le plus souvent avec « clos », et qui ne ferme rien.
    const d = await neu({
      herkunft: "audit", ziel: ziel(3),
      titel: "Unterweisung nicht dokumentiert",
      beschreibung: "Im internen Audit aufgefallen.",
      von: qm, drole: "qm", jetzt: umVon(tagB, 11),
    });
    if (d) {
      await REGISTER.bewerten({
        id: d.id, schwere: "mittel", wesentlich: true,
        begruendung: "Ohne Dokument ist die Unterweisung nicht nachweisbar.",
        von: qm, drole: "qm", jetzt: umVon(tagB, 12),
      });
      const m = await REGISTER.massnahmeHinzufuegen({
        id: d.id, art: "vorbeugung",
        text: "Unterweisung nachholen und im Dokument ablegen.",
        verantwortlich, frist: tagC,
        von: qm, drole: "qm", jetzt: umVon(tagB, 13),
      });
      const mid = m && m.massnahme ? m.massnahme.id
        : (m && Array.isArray(m.massnahmen) ? txt(m.massnahmen[m.massnahmen.length - 1].id) : "");
      if (mid) {
        await REGISTER.korrekturMelden({
          id: d.id, massnahmeId: mid,
          text: "Unterweisung am Folgetag nachgeholt.",
          von: verantwortlich, drole: "teamleiter", jetzt: umVon(tagC, 8),
        });
      }
    }

    // ⑤ CLOS, et clos COMME LA MAISON L'EXIGE : l'efficacité vérifiée avec sa
    //    preuve, puis la clôture. Une correction déclarée ne ferme rien.
    const ortFremd = ortOder("Mannheim Rbf", 4);
    const e = await neu({
      herkunft: "kontrolle", herkunftRef: "KON-DEMO-2",
      ziel: { art: "baustelle", id: ortFremd, bezeichnung: ortFremd },
      titel: "Erste-Hilfe-Kasten unvollständig",
      beschreibung: "Bei der internen Kontrolle festgestellt.",
      von: qm, drole: "qm", jetzt: umVon(tagA, 13),
    });
    if (e) {
      await REGISTER.bewerten({
        id: e.id, schwere: "gering", wesentlich: false, begruendung: "Zwei Pflaster fehlten.",
        von: qm, drole: "qm", jetzt: umVon(tagA, 14),
      });
      // AUD-D15-002 (04.11.2026) : la clôture attend les six étapes R13 — le dossier de démonstration les porte.
      await REGISTER.sofortmassnahme({ id: e.id, text: "Pflaster aus dem Fahrzeugkasten ergänzt.", von: qm, drole: "qm", jetzt: umVon(tagA, 14) });
      await REGISTER.ursacheFesthalten({ id: e.id, warum: ["Pflaster verbraucht", "Nicht nachbestellt", "Kein Bestandsblatt im Kasten",
        "Prüfung nicht im Wochenplan", "Zuständigkeit nicht benannt"], ergebnis: "Bestandsprüfung fehlte im Ablauf.", von: qm, drole: "qm", jetzt: umVon(tagA, 14) });
      const m = await REGISTER.massnahmeHinzufuegen({
        id: e.id, art: "korrektur", text: "Kasten auffüllen und Bestand prüfen.",
        verantwortlich, frist: tagB,
        von: qm, drole: "qm", jetzt: umVon(tagA, 15),
      });
      const mid = m && m.massnahme ? m.massnahme.id
        : (m && Array.isArray(m.massnahmen) ? txt(m.massnahmen[m.massnahmen.length - 1].id) : "");
      if (mid) {
        await REGISTER.korrekturMelden({
          id: e.id, massnahmeId: mid, text: "Kasten aufgefüllt.",
          von: verantwortlich, drole: "teamleiter", jetzt: umVon(tagB, 8),
        });
      }
      await REGISTER.wirksamkeitPruefen({
        id: e.id, wirksam: true,
        nachweis: "Bestandsliste nach dem Auffüllen, abgelegt im Dokument der Baustelle.",
        text: "Zwei Wochen später erneut geprüft.",
        von: qm, drole: "qm", jetzt: umVon(tagC, 9),
      });
      await REGISTER.schliessen({
        id: e.id, text: "Wirksamkeit bestätigt.",
        von: qm, drole: "chefin", jetzt: umVon(tagC, 10),
      });
    }

    const liste = await REGISTER.liste();
    if (Array.isArray(liste) && liste.length) gesagt.push(`${liste.length} Abweichungen in allen Ständen`);
  }

  // LA LIBÉRATION DU MODÈLE DE LA KONTROLLE : posée et datée, par une
  // personne, et sans aucune signature fabriquée.
  if (await leer(QM_FREIGABEN_KEY)) {
    const [vorlage] = Object.keys(QM_VORLAGEN);
    if (vorlage) {
      const r = await qmFreigabeRepository.freigabeErteilen({
        vorlage, version: QM_VORLAGEN[vorlage].version,
        von: qm, drole: "qm",
      });
      if (r && !r.refus) gesagt.push("QM-Freigabe der Kontroll-Vorlage");
    }
  }

  return gesagt.length ? `Qualität: ${gesagt.join(", ")}.` : "";
}
