// ============================================================
//  VERNETZUNG V6.reprise · netz (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Le domaine netz, ce sont les COMMANDES DU ZWILLING LUI-MÊME : le Josan-Assistent (la porte par laquelle un humain
//  demande et dit Ja), les Daueraufträge et l'apprentissage (ce que le Zwilling a le droit de faire seul), le Netz-Motor et
//  les Regler du Netz. Le recadrage pose que la prudence est le niveau RÉGLÉ du Regler : si le Zwilling actionnait ses
//  propres commandes, ce niveau ne freinerait plus rien. Raison structurelle, nommée : aucun exécuteur ici, plafond 1.
//  Ces commandes restent paramétrables — par un humain.
// ============================================================
export const NETZ_GRUENDE = Object.freeze({
  ASSISTENT: "Der Assistent ist die Tür, durch die ein Mensch fragt und Ja sagt: der Zwilling ruft sich nicht selbst auf und sagt nicht selbst Ja",
  REGLER: "Steuert, was der Zwilling allein darf (Dauerauftrag, Lernen, Netz-Motor, Regler des Netzes): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr",
});
const nur = (grund) => ({ deckel: 1, deckelGrund: grund });
const A = nur(NETZ_GRUENDE.ASSISTENT);
const S = nur(NETZ_GRUENDE.REGLER);
export const NETZ_REPRISE = Object.freeze({
  ...Object.fromEntries(["auftragMitJa.entwurfVorbereiten", "auftragMitJa.auftragAusfuehren", "auftragMitJa.auftragZuruecknehmen", "szenario.szenarioSpeichern",
    "relais.relaisSenden", "geste.gesteAusfuehren", "auftragsliste.auftragAnnehmen", "dauerauftragGeraet.dauerauftragGetan"].map((k) => [`nz.assistent.${k}`, A])),
  ...Object.fromEntries(["dauerauftragGeraet.dauerauftragAnlegen", "dauerauftragVorbereiten.dauerauftragSetzen", "dauerauftragVorbereiten.vorbereitungAntworten",
    "dauerauftragVorbereiten.dauerauftraegeSichern", "lernen.rueckmeldungGeben", "lernen.lernenZuruecksetzen"].map((k) => [`nz.assistent.${k}`, S])),
  ...Object.fromEntries(["ablaufFuehren.ablaufDossierLeitung", "ablaufFuehren.netzMotorEntscheiden", "ablaufFuehren.netzPausieren", "ablaufFuehren.netzFortsetzen",
    "netzEskalationEinstellen.eskalationUebernehmen", "netzEskalationEinstellen.eskalationZuruecksetzen", "netzEskalationEinstellen.verantwortungUebernehmen",
    "netzEskalationEinstellen.verantwortungZuruecksetzen", "netzEskalationEinstellen.funktionLastUebernehmen", "netzEskalationEinstellen.funktionLastZuruecksetzen"]
    .map((k) => [`nz.tagesbericht.${k}`, S])),
});
