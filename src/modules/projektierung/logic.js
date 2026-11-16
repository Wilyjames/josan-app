// ============================================================
//  PROJEKTIERUNG · DU SIPLA LU À LA PROJEKTIERUNG (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, sections 3 à 5.
//  Entrée : l'objet de siplaModell(). Sortie : la décision, le tableau 3.1,
//  les textes de l'Abschnitt 3, la ou les feuilles, et les contrôles.
//
//  Trois réponses du propriétaire (16.11.2026) sont appliquées ici :
//    · la vitesse vient TOUJOURS du plan (2.9), elle varie d'un plan à l'autre ;
//    · le Sicherheitszuschlag reste à 25 s ;
//    · le nombre de Warngeber se calcule : un tous les 30 m, ou tous les 27 m.
// ============================================================
import { EINSCHALTUNG_WORT, STANDARD, blaetter, gleisRechnung, spalte31, warngeberAnzahl, warngeberNachAnnaeherung } from "./regeln.js";
import { regelwerk } from "./regelwerk.js";
import { festeAbsperrung } from "./festeAbsperrung.js";
import { pruefen } from "./pruefungen.js";
import { gleisStatus, schemaGleise } from "./schema.js";
import * as W from "./blattWortlaut.js";
import { STANDARD_PROFIL, kettenAusschaltung, profilVon, systemPlanung } from "./systeme.js";
import { weitereVon } from "./weitereProjektierungen.js";

const SIGNAL_ZEILE = { "2.0": "Ro 5", 2023: "Wa 2" };

/** Les deux bornes de « Von und Nach », lues dans le libellé de 1.3. */
export function vonNach(text) {
  const t = String(text || "");
  let m = t.match(/\bv\.\s*(\S+)\s+n\.\s*(\S+)/);
  if (m) return [m[1], m[2]];
  m = t.match(/\bvon\s+(.+?)\s+nach\s+(.+?)(?:\s+und\b|\s*\(|$)/);
  if (m) return [m[1].trim(), m[2].trim()];
  m = t.match(/\bvon\s+(.+?)\s+bis\s+(.+?)(?:,|\s*\(|$)/);
  if (m) return [m[1].trim(), m[2].trim()];
  m = t.match(/zwischen den Signalen\s+(\S+)\s+und\s+(\S+)/);
  if (m) return [m[1], m[2]];
  return null;
}

/** Ce que les Abschnitt 1 disent du chantier, ramené à une phrase par champ. */
export function arbeitsstelle(abschnitte1) {
  const fest = abschnitte1.find((a) => a.art === "fest");
  const wandernd = abschnitte1.find((a) => a.art === "wandernd");
  const punktuell = abschnitte1.find((a) => a.art === "punktuell");
  const m = (x) => (x == null ? null : String(x).replace(".", ","));
  let bemerkung = null;
  let rot = null;
  let laengeM = null;
  if (wandernd) {
    bemerkung = W.BEMERKUNG_WANDERND;
    laengeM = wandernd.laengeM;
    rot = W.ROT_PUNKTUELLE_WARNUNG
      + (fest && fest.laengeM != null && laengeM != null
        ? `\n${W.rotWanderndUndFest(m(laengeM), m(fest.laengeM))}`
        : laengeM != null ? ` ${m(laengeM)} m` : "");
  } else if (punktuell) {
    bemerkung = W.bemerkungPunktuell(punktuell.punkte.length);
    laengeM = punktuell.laengeM;
    rot = `${W.ROT_PUNKTUELLE_WARNUNG}${laengeM != null ? ` ${m(laengeM)} m` : ""}`;
  } else if (fest) {
    bemerkung = W.BEMERKUNG_FEST;
    laengeM = fest.laengeM;
    rot = laengeM != null ? W.rotFest(m(laengeM)) : null;
  }
  return { art: wandernd ? "wandernd" : punktuell ? "punktuell" : fest ? "fest" : null, laengeM, bemerkung, rot, wandernd: Boolean(wandernd || punktuell) };
}

/** Ce que le plan dit lui-même d'un réglage : la Räumzeit de l'Abschnitt 1
 *  vaut pour les voies de travail averties (la plus longue, s'il y en a
 *  plusieurs). */
export function erkannteWerte(modell) {
  const zeiten = (modell.abschnitte1 || []).map((a) => a.raeumzeitS).filter((x) => typeof x === "number");
  return zeiten.length ? { raeumzeitAglS: Math.max(...zeiten) } : {};
}

/** Les profils de système que la maison a complétés avec ses notices (hausProfil()). */
const systemProfile = (haus) => (haus && haus.systemProfile && typeof haus.systemProfile === "object" ? haus.systemProfile : {});

/**
 * @param {object} modell     rendu par siplaModell()
 * @param {object} optionen   le dossier : planKmAbsteigend, einschaltungWahl,
 *                            eigenerName, et tout paramètre de regelwerk.js ;
 *                            `haus` = les réglages de la maison (même forme)
 */
export function planen(modell, optionen = {}) {
  // Trois étages, du plus général au plus précis : la maison, ce que le plan
  // dit lui-même, puis ce que le planificateur a réglé sur ce dossier.
  const { haus, ...dossier } = optionen;
  const rw = regelwerk(haus, erkannteWerte(modell), {
    sicherheitszuschlagS: dossier.zuschlagS, raeumzeitNglS: dossier.raeumzeitS, ...dossier,
  });
  const opt = { ...dossier, werte: rw.werte };
  const hinweise = [...(modell.hinweise || []), ...pruefen(modell, opt)];
  for (const v of rw.verstoesse) hinweise.push({ code: v.code, name: v.parameter });
  const schluessel = (g) => `${g.art}${g.nr}`;

  const rechnungen = modell.gleise.map((g) => ({ gleis: schluessel(g), ...gleisRechnung(g, opt) }));
  const tabelle31 = modell.gleise.map((g) => ({ gleis: schluessel(g), name: g.name, ...spalte31(g, opt) }));
  for (const s of tabelle31) if (s.fehler) hinweise.push({ code: s.fehler, gleis: s.gleis });
  for (const r of rechnungen) for (const code of r.hinweise || []) hinweise.push({ code, gleis: r.gleis });

  const noetig = rechnungen.some((r) => r.projektierung);
  const absperrposten = rechnungen.some((r) => r.verfahren === "absperrposten");
  const erstes = modell.abschnitte1[0] || {};
  const ort = arbeitsstelle(modell.abschnitte1);

  const festeAbsperrungen = modell.gleise
    .filter((g, i) => String(rechnungen[i].verfahren || "").startsWith("feste_absperrung"))
    .map((g) => ({ gleis: schluessel(g), name: g.name || schluessel(g), ...festeAbsperrung(g, opt) }));
  for (const f of festeAbsperrungen) {
    if (f.fehler) hinweise.push({ code: f.fehler, gleis: f.gleis });
    for (const code of f.hinweise || []) hinweise.push({ code, gleis: f.gleis });
  }

  const abschnitt3 = {
    nebenDemGleis: modell.abschnitte1.some((a) => a.nebenDemGleis),
    "3.1": W.A3_SIEHE_TABELLE,
    "3.2": modell.gleise.some((g) => g.unter && g.unter.warngeberAufMaschinen) ? null : W.A3_ENTFAELLT,
    "3.4": (modell.texte && modell.texte["2.10"]) || null,
    "3.5": noetig ? W.A3_SIEHE_PROJEKTIERUNG : "",
    "3.6": W.A3_ENTFAELLT,   // posé plus bas, quand on sait si une feuille d'avertissement sort (2.12)
    "3.7": absperrposten ? W.A3_ABSPERRPOSTEN : "",
    "3.8": (modell.texte && modell.texte["2.11"]) || null,
    anlagen: noetig ? W.A3_ANLAGE : "",
    anlage9: noetig,
    signalZeile: SIGNAL_ZEILE[modell.kopf.ausgabe] || null,
  };

  let liste = [];
  if (noetig) {
    const r = blaetter(modell.gleise.map((g) => ({ ...g, name: g.name || schluessel(g) })), opt);
    if (r.fehler) hinweise.push({ code: r.fehler, gleis: r.gleis });
    else {
      for (const h of r.hinweise) hinweise.push({ code: h });
      const abstand = rw.werte.abstandWarngeberM;
      const zaehlung = rw.werte.warngeberZaehlung;
      const wg = ort.laengeM != null ? warngeberAnzahl(ort.laengeM, abstand, zaehlung) : null;
      const mitSystem = r.blaetter.some((b) => b.blattArt === "warnsystem");
      if (!mitSystem) { /* des postes seuls : pas de Warngeber à compter */ } else if (!wg || wg.fehler) hinweise.push({ code: "warngeber_laenge_fehlt" });
      // Dès que le calcul sort de l'usage de la maison (1 + 1), le dire :
      // quatre feuilles signées gardent 1 + 1 pour 200 m de chantier mobile.
      else if (wg.jeRichtung > STANDARD.warngeberJeRichtung) hinweise.push({ code: "warngeber_berechnet", laengeM: ort.laengeM, abstandM: abstand, gesamt: wg.gesamt });
      // La feuille montre toujours l'autre chiffre (règle de pose ↔ règle de la maison).
      if (mitSystem && wg && !wg.fehler && zaehlung === "aufstellregel" && wg.nachHausregel !== wg.gesamt) hinweise.push({ code: "warngeber_hausregel_anders", aufstellregel: wg.gesamt, hausregel: wg.nachHausregel });
      const agl = modell.gleise.find((g) => g.art === "agl");
      const bornes = vonNach(erstes.gleis) || vonNach(erstes.strecke);
      const gleisbild = modell.gleise.map((g, i) => ({ gleis: schluessel(g), name: g.name || schluessel(g), art: g.art, status: gleisStatus(tabelle31[i]), einschaltung: rechnungen[i].einschaltung || null, verfahren: rechnungen[i].verfahren || null }));
      liste = r.blaetter.map((b) => ({
        ...b,
        gleisbild,
        sicherungsplanNr: modell.kopf.nummer,
        gueltigVom: modell.kopf.inKraft, gueltigBis: modell.kopf.ausserKraft,
        auftragsort: erstes.ort === "freie_strecke" ? W.AUFTRAGSORT_FREIE_STRECKE : erstes.betriebsstelle || null,
        strecke: erstes.strecke || null,
        arbeitsgleisbereich: (agl && agl.name) || erstes.strecke || null,
        vonNach: bornes,
        bemerkung: ort.bemerkung, roteZeile: ort.rot, wanderndeBaustelle: ort.wandernd,
        // Un plan de postes n'a ni centrale ni Warngeber : ces cases restent vides.
        // Règle du propriétaire (défaut) : ⌈Annäherungsstrecke ÷ Abstand⌉, sur la plus longue des deux.
        warngeber: b.blattArt !== "warnsystem" ? null
          : zaehlung === "annaeherung" ? warngeberNachAnnaeherung(Math.max(b.links.annaeherungsstreckeM, b.rechts.annaeherungsstreckeM), abstand, ort.laengeM)
          : wg && !wg.fehler ? wg : { jeRichtung: STANDARD.warngeberJeRichtung, gesamt: 2, abstandM: abstand, abdeckungM: 2 * abstand },
        zentrale: b.blattArt === "warnsystem" ? STANDARD.zentrale : null,
        einschaltung: EINSCHALTUNG_WORT[b.einschaltArt] || null,
        warnsignal: STANDARD.warnsignal, warnsignalpegelDbA: rw.werte.warnsignalpegelDbA,
        stoerschallpegel: W.STOERSCHALL_SIEHE_SEITE_1,
        besonderheiten: W.BESONDERHEITEN,
      }));

      // Le système posé (fabricant, gamme) : sa liste de matériel et ses limites.
      // Sans choix : le profil sans marque, qui ne contrôle aucune limite.
      const profil = profilVon(systemProfile(haus)[dossier.systemProfil] || dossier.systemProfil || STANDARD_PROFIL);
      const laerm = modell.abschnitte1.flatMap((a) => (a.maschinen || []).map((x) => x.dbA)).filter((x) => typeof x === "number");
      let ohneGrenzen = false;
      liste = liste.map((b) => {
        if (b.blattArt !== "warnsystem") return b;
        const vKmh = Math.max(...modell.gleise.filter((g) => b.schutzgleise.includes(g.name || schluessel(g))).map((g) => g.vArbeitKmh).filter((x) => typeof x === "number"), 0);
        const s = systemPlanung(b, profil || dossier.systemProfil, {
          warnlaengeM: wg && !wg.fehler ? ort.laengeM : undefined, abstandM: abstand, vKmh: vKmh || undefined,
          stoerschallDbA: laerm.length ? Math.max(...laerm) : undefined, pegelDbA: rw.werte.warnsignalpegelDbA,
          detektor: dossier.systemDetektor, zentraleKm: dossier.zentraleKm, ausschaltstellen: dossier.ausschaltstellen,
          katastermaschine: dossier.katastermaschine === true,
        });
        for (const h of s.hinweise) {
          // Le réglage allumé a déjà ajouté les 150 m : la question ne se pose plus.
          // La règle des 150 m se décide désormais dans regeln.js (verlaengerung150) : la question ne se pose plus.
          if (h.code === "handschalter_agl_150m_pruefen") continue;
          // Sans marque choisie, une seule ligne pour tout le plan, pas une par feuille.
          if (h.code === "system_ohne_grenzen_geprueft") { ohneGrenzen = true; continue; }
          hinweise.push({ ...h, gleis: h.gleis || b.schutzgleise.join(" / ") });
        }
        return { ...b, system: profil ? { id: profil.id, hersteller: profil.hersteller || null, baureihe: profil.baureihe || null } : null, stueckliste: s.stueckliste };
      });
      if (ohneGrenzen) hinweise.push({ code: "system_ohne_grenzen_geprueft" });
    }
  }

  // 2.12 → 3.6 : l'extinction de chaînes. Rien ne s'éteint (« entfällt ») : 3.6
  // reste « entfällt ». Sinon 3.6 attend le texte du planificateur — le module
  // n'invente aucune phrase — et l'Anlage 3 est due.
  const mitWarnsystem = liste.some((b) => b.blattArt === "warnsystem");
  const ketten = kettenAusschaltung(modell, { mitWarnsystem, kennzeichnung: dossier.kennzeichnung36 });
  abschnitt3["3.6"] = ketten.abschnitt36;
  abschnitt3.anlage3 = ketten.anlage3;
  for (const h of ketten.hinweise) hinweise.push(h);
  const ergebnis = {
    projektierungNoetig: noetig, tabelle31, abschnitt3, blaetter: liste, arbeitsstelle: ort, hinweise,
    festeAbsperrungen, rechnungen, regelwerk: { werte: rw.werte, herkunft: rw.herkunft },
    kettenAusschaltung: { art: ketten.art, text: ketten.text, anlage3: ketten.anlage3 },
  };
  // Tout ce qui se projette en dehors de la feuille d'avertissement : plan de
  // postes, Absperrposten, Feste Absperrung, signaux de voie fermée, caténaire,
  // tunnel, grande vitesse, Gefahrenbereich et Sicherheitsraum.
  const weitere = weitereVon(modell, ergebnis, optionen);
  for (const h of weitere.hinweise) {
    const { gleis, ...rest } = h;
    hinweise.push(gleis ? h : rest);
  }
  ergebnis.weitere = weitere;
  // Le schéma ne trace que cinq voies : la feuille dit quand elle en laisse.
  for (const b of liste) {
    const { weggelassen } = schemaGleise(b);
    if (weggelassen) hinweise.push({ code: "schema_gleisbild_gekuerzt", gleis: b.schutzgleise.join(" / "), gezeichnet: (b.gleisbild || []).length - weggelassen, weggelassen });
  }
  // Une clé par Hinweis (elle sert à l'acquitter) : le côté entre dans la clé quand il
  // distingue deux alertes de la même feuille, et un doublon exact ne sort qu'une fois.
  const gesehen = new Set();
  ergebnis.hinweise = hinweise.map((h) => (h.seite && !h.feld ? { ...h, feld: h.seite } : h)).filter((h) => {
    const k = [h.code, h.gleis || h.abschnitt || h.name || h.maschine || (h.km != null ? String(h.km) : ""), typeof h.feld === "string" ? h.feld : ""].join("|");
    if (gesehen.has(k)) return false;
    gesehen.add(k);
    return true;
  });
  return ergebnis;
}
