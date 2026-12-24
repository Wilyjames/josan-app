// ============================================================
//  JUMEAU-2 (24.12.2026) — LA PORTE DE RETOUR DE LA KOORDINATION (tâches, objectifs, rapports, décisions, reports).
//  `mitRueckweg` fait passer un geste par SA porte de toujours (mêmes règles, même Verlauf, mêmes cloches) et garde en plus le bild
//  d'avant, dans la même file d'écriture. `zurueckstellen` remet ce bild (rueckBild1224.js) : refusé si quelqu'un a changé la chose
//  depuis. L'histoire n'est jamais effacée : le retour y ajoute sa propre ligne. Les cloches que le geste avait posées s'éteignent.
//  Seule la façade du repository appelle ce fichier : la garde des droits et la file d'écriture sont les siennes.
// ============================================================
import { bildVon, zurueckAus, sagbar, RUECK_TEXT } from "../../lib/rueckBild1224.js";

// ce que le retour ne rejoue pas : les histoires, et la marque « gelesen » (un fait)
const OHNE = ["updatedAt", "statusVerlauf", "pruefungVerlauf", "leseHistorie", "bearbeitungsHistorie", "gelesenAm", "gelesenVon", "gelesenRolle"];
const LISTEN = Object.freeze({
  todos: { aktion: "aufgabe_zurueckgestellt", tueren: ["todoStatus", "todoLoeschen", "todoOrganisation", "todoOrganisationAkzeptieren", "todoOrganisationZurueckziehen", "todoPruefungAufheben"] },
  ziele: { aktion: "ziel_zurueckgestellt", tueren: ["zielStatus", "zielLoeschen"] },
  berichte: { aktion: "bericht_zurueckgestellt", tueren: ["berichtStatusSetzen", "berichtLoeschen"] },
  entscheidungen: { aktion: "entscheidung_zurueckgestellt", tueren: ["entscheidungZuruecknehmen"] },
  entscheidungAufschuebe: { aktion: "entscheidung_zurueckgestellt", schluessel: "lfd", tueren: ["entscheidungAufschubZuruecknehmen"] },
});
const txt = (v) => (v == null ? "" : String(v).trim());
const arr = (x) => (Array.isArray(x) ? x : []);

/** L'entrée visée et sa place. Deux reports peuvent porter la même lfd : celui qui vit encore, sinon le dernier (même choix que la porte). */
function finden(S, liste, id) {
  const art = LISTEN[liste], k = art.schluessel || "id", l = arr(S && S[liste]);
  const treffer = l.map((x, i) => [x, i]).filter(([x]) => x && txt(x[k]) === txt(id));
  const [eintrag, platz] = treffer.filter(([x]) => liste !== "entscheidungAufschuebe" || x.zurueckgezogen !== true).pop() || treffer[treffer.length - 1] || [null, -1];
  return { eintrag, platz, laenge: l.length };
}
function glocken(liste, e, id) {
  if (liste === "todos") return [`aufgabe:${id}:rueckmeldung`, ...(e.besitzerRolle ? [`aufgabe:${id}:${e.besitzerRolle}:status`] : [])];
  if (liste === "ziele") return [e.rolle, e.an].filter(Boolean).map((r) => `ziel:${id}:${r}:status`);
  if (liste === "entscheidungen") return [`entscheidung:${id}:geoeffnet`];
  if (liste === "entscheidungAufschuebe") return [`entscheidung:${txt(e.id)}:aufschub-zurueck:${txt(e.art)}`];
  return [];
}

export function rueckTueren({ kv, lesen, schreiben, spure, ziehZurueck, jetzt, danach = () => {} }) {
  return {
    /** → { ergebnis, bild } ; bild null : le geste n'a rien changé. */
    async mitRueckweg({ liste, id, tuer, args = [] } = {}) {
      if (!LISTEN[liste] || !LISTEN[liste].tueren.includes(tuer)) throw new Error("Unbekannte Tür");
      const vor = finden(await lesen(), liste, id);
      const ergebnis = await kv[tuer](...args);
      const S = await lesen(), l = arr(S[liste]), nachher = vor.platz < 0 || l.length < vor.laenge ? null : l[vor.platz];   // les portes changent sur place ou retirent
      return { ergebnis, bild: bildVon(vor.eintrag, nachher, { ohne: OHNE, platz: vor.platz }) };
    },
    async zurueckstellen({ liste, id, bild, wer = null, grund = "" } = {}) {
      const art = LISTEN[liste]; if (!art) throw new Error("Unbekannte Liste");
      if (!txt(grund)) throw new Error("Ohne Begründung ist keine Korrektur möglich");
      const S = await lesen(), l = arr(S[liste]), k = art.schluessel || "id";
      // un report retiré n'est plus « vivant » : on vise celui que CE geste a retiré
      const platz = liste === "entscheidungAufschuebe" && bild && bild.neu ? l.findIndex((x) => x && txt(x[k]) === txt(id) && x.zurueckAm === bild.neu.zurueckAm) : finden(S, liste, id).platz;
      const da = platz >= 0 ? l[platz] : null;
      if (liste === "entscheidungAufschuebe" && bild && bild.neu && !da) throw sagbar(RUECK_TEXT.geaendert);
      const ts = jetzt(), roh = zurueckAus(da, bild), mich = txt(wer) || null;
      const spur = { ts, wer: mich, rolle: null, grund: txt(grund) };
      const status = da && bild.neu && "status" in bild.neu ? { von: da.status || "offen", nach: roh.status || "offen" } : null;
      const neu = { ...roh, ...("updatedAt" in roh ? { updatedAt: ts } : {}),
        ...(status && liste === "todos" ? { statusVerlauf: [...arr(roh.statusVerlauf), { ...status, ...spur }] } : {}),
        ...(status && liste === "berichte" ? { bearbeitungsHistorie: [...arr(roh.bearbeitungsHistorie), { ...status, ...spur }] } : {}) };
      const raus = da ? l.map((x, i) => (i === platz ? neu : x)) : (() => { const c = [...l]; c.splice(Number.isInteger(bild.platz) && bild.platz >= 0 ? Math.min(bild.platz, c.length) : c.length, 0, neu); return c; })();
      await schreiben({ ...S, [liste]: raus });
      await spure({ aktion: art.aktion, akteur: mich, ref: txt(id), grund: txt(grund),
        vorher: da ? (da.status || null) : null, nachher: neu.status || null,
        details: { titel: neu.titel || neu.text || null, wiederDa: !da, felder: da ? Object.keys(bild.neu) : [] } });
      for (const g of glocken(liste, neu, txt(id))) await ziehZurueck(g);
      danach();
      return neu;
    },
  };
}
