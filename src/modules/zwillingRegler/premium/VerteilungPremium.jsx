// ============================================================
//  Z1 · D1 (13.12.2026) — « VERTEILUNG NACH KATALOG » EN PREMIUM (clé zwilling:premium_ueberall_1213 ; AUS : rien d'ici).
//  Mêmes lectures, mêmes gestes (VerteilungRegler.jsx les garde) ; ce qui change :
//   · la carte d'entrée : en-tête de section, ce que le réglage couvre, l'action principale (rien n'est lu avant l'ouverture,
//     donc aucun chiffre inventé) ;
//   · le panneau : les compteurs deviennent des tuiles lisibles d'un coup d'œil ; l'onglet Vertretung met en tête ce qui
//     brûle (absent aujourd'hui sans Vertretung), puis ce qui est réglé, et replie « keine Vertretung » ×n sous UNE ligne.
//  Les cartes de profil restent celles de VerteilungRegler.jsx (rendu par `karten`), pour que leurs gestes ne changent pas.
// ============================================================
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpAktion, ZpRuhig, ZpAbschnitt, ZpStatus } from "./Teile.jsx";

/** La carte d'entrée dans « Mein digitaler Zwilling ». */
export function VerteilungKartePremium({ titel, satz, oeffnen, panel = null }) {
  return (
    <Zp anker="zwilling.verteilung.karte" aria-label={titel}>
      <ZpKarte held>
        <ZpKopf marke={tt("Zwilling · Leitung")} titel={titel} satz={satz} klein
          rechts={<ZpAktion data-geste="verteilung-oeffnen" onClick={oeffnen}>{tt("Verteilung öffnen")}</ZpAktion>} />
        <div><ZpStatus stand="info">{tt("Entscheidungen · Aktionen · Meldungen · Vertretung je Profil")}</ZpStatus></div>
      </ZpKarte>
      {panel}
    </Zp>
  );
}

/** Les compteurs du panneau, en tuiles. `vertretungen` : la liste du serveur (absent/ohne). */
export function VerteilungZahlenPremium({ zahlen, darf, vertretungen = [] }) {
  const brennt = vertretungen.filter((x) => x.abwesend && !x.vertretung).length;
  const ohne = vertretungen.filter((x) => !x.vertretung).length;
  return (
    <Zp anker="zwilling.verteilung.zahlen">
      <ZpZahlen label={tt("Überblick")}>
        <ZpZahl label={tt("Zeilen im Katalog")} wert={zahlen.gesamt.toLocaleString("de-DE")} fuss={darf ? tt("du kannst jede Zeile ändern") : tt("nur lesen")} />
        <ZpZahl label={tt("Von der Geschäftsführung gewählt")} wert={zahlen.inhaberin} ton="akzent" fuss={tt("bleiben, wie gewählt")} />
        <ZpZahl label={tt("Geändert")} wert={zahlen.geaendert} fuss={tt("siehe Verlauf")} />
        {vertretungen.length ? (
          <ZpZahl label={tt("Heute ohne Vertretung")} wert={brennt} ton={brennt ? "gefahr" : "ok"}
            fuss={brennt ? tt("Profil abwesend, niemand übernimmt") : `${ohne} ${tt(ohne === 1 ? "Profil ohne eingetragene Vertretung" : "Profile ohne eingetragene Vertretung")}`} />
        ) : null}
      </ZpZahlen>
    </Zp>
  );
}

/** L'onglet Vertretung, trié par urgence ; `karten(liste)` rend les cartes d'aujourd'hui (mêmes gestes). */
export function VertretungGruppen({ liste = [], karten }) {
  const brennt = liste.filter((x) => x.abwesend && !x.vertretung);
  const geregelt = liste.filter((x) => x.vertretung);
  const ohne = liste.filter((x) => !x.vertretung && !x.abwesend);
  return (
    <Zp anker="zwilling.verteilung.vertretung">
      {brennt.length ? <ZpAbschnitt titel={<><ZpStatus stand="gefahr">{brennt.length}</ZpStatus>&nbsp;{tt("Heute abwesend, ohne Vertretung")}</>}>{karten(brennt)}</ZpAbschnitt> : null}
      {geregelt.length ? <ZpAbschnitt titel={<><ZpStatus stand="ok">{geregelt.length}</ZpStatus>&nbsp;{tt("Vertretung geregelt")}</>}>{karten(geregelt)}</ZpAbschnitt> : null}
      <ZpRuhig anzahl={ohne.length} wort={ohne.length === 1 ? "Profil ohne eingetragene Vertretung — heute alle da" : "Profile ohne eingetragene Vertretung — heute alle da"} anker="zwilling.verteilung.vertretung.ruhig">
        {karten(ohne)}
      </ZpRuhig>
    </Zp>
  );
}
