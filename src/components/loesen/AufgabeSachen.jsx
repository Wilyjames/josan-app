// 25.12.2026 · DAS DOSSIER BEIM DIENST (V7, FONCTIONS-1 ; Schalter zwilling:loest_alles_1224 und zwilling:dossier_1225, AUS : nichts) — die Aufgabe aus dem Zwilling trägt die Knöpfe ihrer Sache : wer sie bekommt, löst sie hier, dann geht sie mit zu (lib/zwilling/loesen/relais.js).
import { useState } from "react";
import { queryClient } from "../../data/queryClient.js";
import { dossierAn } from "../../lib/zwilling/loesen/beweis-lauf.js";
import { OFFEN, sachenVon } from "../../lib/zwilling/loesen/relais.js";
import Loesungen from "./Loesungen.jsx";
import { loestAn } from "./schalter.js";

export default function AufgabeSachen({ t }) {
  const [da] = useState(() => { const l = loestAn() && dossierAn() && OFFEN.includes(t.status || "offen") ? sachenVon(t) : []; return l.length ? { ursache: l[0].u, dinge: [{ id: `aufgabe:${t.id}`, name: t.titel }] } : null; });   // einmal gelesen : nach dem Druck bleiben Ergebnis und « Rückgängig » stehen
  return da ? <Loesungen ursache={da.ursache} dinge={da.dinge} onErledigt={() => { queryClient.invalidateQueries({ queryKey: ["koordination"] }).catch(() => {}); }} /> : null;
}
