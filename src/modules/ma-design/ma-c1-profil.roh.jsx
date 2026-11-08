// AUTO — scripts/maquette/extraire.mjs scripts/maquette/ecrans/ma-c1-profil.json (conversion brute)
// Source : maquettes/ma-mitarbeiter-app.html, état « W.tab='profil';W.sheet=null;render() », conteneur .pf-page.
import "./ma-c1-profil.css";

export default function MaC1ProfilRoh() {
  return (
    <div className="mc1">
      <div className="mc1-page mc1-pf-page" style={{zoom: "1"}}>
        <section className="mc1-card mc1-pfs" id="pf-foto">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">☺</span>
            <span>
              <h3>PROFILFOTO</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-foto">
              <span className="mc1-av mc1-xl">13</span>
              <div>
                <div className="mc1-pf-ac">
                  <label className="mc1-btn mc1-line mc1-sm2">
                    <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" />
                      <circle cx="12" cy="13" r="3.5" />
                    </svg>
                    Foto ändern
                    <input type="file" accept="image/*" id="pfFoto" hidden />
                  </label>
                </div>
                <p className="mc1-hint2">
                  Dein Foto sehen deine Kolleginnen und Kollegen im Team-Chat sowie die Disposition.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-folgen">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">📱</span>
            <span>
              <h3>JOSAN FOLGEN</h3>
              <p>Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.</p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-soc">
              <button className="mc1-btn mc1-line" data-a="toast" data-v="Facebook öffnet in einem neuen Tab">Facebook</button>
              <button className="mc1-btn mc1-line" data-a="toast" data-v="Instagram öffnet in einem neuen Tab">Instagram</button>
              <button className="mc1-btn mc1-line" data-a="toast" data-v="TikTok öffnet in einem neuen Tab">TikTok</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-lohn">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">≡</span>
            <span>
              <h3>MEINE LOHNABRECHNUNGEN</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-mat">
              <span className="mc1-ri">
                <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                </svg>
              </span>
              <span className="mc1-tx">
                <b>
                  {"Oktober 2026 "}
                  <i className="mc1-nw">neu</i>
                </b>
                <small>bereitgestellt am 05.11.2026</small>
              </span>
              <button className="mc1-mini" data-a="lohnSee" data-v="0">ansehen</button>
              <button className="mc1-mini" data-a="toast" data-v="Lohnabrechnung Oktober 2026 wird heruntergeladen">Herunterladen</button>
            </div>
            <div className="mc1-mat">
              <span className="mc1-ri">
                <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                </svg>
              </span>
              <span className="mc1-tx">
                <b>September 2026</b>
                <small>bereitgestellt am 05.10.2026</small>
              </span>
              <button className="mc1-mini" data-a="lohnSee" data-v="1">ansehen</button>
              <button className="mc1-mini" data-a="toast" data-v="Lohnabrechnung September 2026 wird heruntergeladen">Herunterladen</button>
            </div>
            <div className="mc1-mat">
              <span className="mc1-ri">
                <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5" />
                </svg>
              </span>
              <span className="mc1-tx">
                <b>August 2026</b>
                <small>bereitgestellt am 04.09.2026</small>
              </span>
              <button className="mc1-mini" data-a="lohnSee" data-v="2">ansehen</button>
              <button className="mc1-mini" data-a="toast" data-v="Lohnabrechnung August 2026 wird heruntergeladen">Herunterladen</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-daten">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">☰</span>
            <span>
              <h3>MEINE DATEN</h3>
              <p>
                Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-fr">
              <label className="mc1-fld">
                Startpunkt / Adresse
                <input id="pdA" defaultValue="Musterweg 1, 00000 Musterstadt" placeholder="Straße Nr., PLZ Ort" />
              </label>
              <button className="mc1-btn mc1-line mc1-sm2" data-a="pdSave" data-v="a">Speichern</button>
            </div>
            <div className="mc1-pf-fr">
              <label className="mc1-fld">
                Telefon
                <input id="pdT" defaultValue="+49 000 0000013" placeholder="+49 …" inputMode="tel" />
              </label>
              <button className="mc1-btn mc1-line mc1-sm2" data-a="pdSave" data-v="t">Speichern</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-nachw">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🎓</span>
            <span>
              <h3>MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)</h3>
              <p>
                Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-sd-warn mc1-sm">
              <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9.5v4M12 17h.01" />
              </svg>
              <span>
                <b>Dokument angefordert</b>
                Führerschein Klasse B (Vorder- und Rückseite) · von der Verwaltung
              </span>
            </div>
            <div className="mc1-mat">
              <span className="mc1-tx">
                <b>Führerschein Klasse B</b>
                <small>gültig bis 30.11.2026</small>
              </span>
              <span className="mc1-mst mc1-o">noch 21 Tage</span>
            </div>
            <div className="mc1-mat">
              <span className="mc1-tx">
                <b>Sicherungsposten-Schein (SiPo)</b>
                <small>gültig bis 31.08.2027</small>
              </span>
              <span className="mc1-mst mc1-g">gültig</span>
            </div>
            <div className="mc1-mat">
              <span className="mc1-tx">
                <b>Erste-Hilfe-Kurs</b>
                <small>gültig bis 15.03.2027</small>
              </span>
              <span className="mc1-mst mc1-g">gültig</span>
            </div>
            <div className="mc1-mat">
              <span className="mc1-tx">
                <b>Arbeitsmedizinische Untersuchung G25</b>
                <small>gültig bis 02.02.2027</small>
              </span>
              <span className="mc1-mst mc1-g">gültig</span>
            </div>
            <div className="mc1-pf-add">
              <label className="mc1-fld">
                Bezeichnung (z. B. Sehtest G25)
                <input id="nwN" defaultValue="Führerschein Klasse B (neu)" />
              </label>
              <label className="mc1-fld">
                Ablaufdatum
                <input id="nwD" type="date" />
              </label>
              <button className="mc1-file" data-a="nwFile">
                <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 15.5V3.5M7 8l5-5 5 5M4 15v3.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V15" />
                </svg>
                <span className="mc1-tx">
                  <b>Datei (optional)</b>
                  <small style={{display: "block", color: "var(--muted)"}}>Foto oder PDF</small>
                </span>
              </button>
              <button className="mc1-btn mc1-pri mc1-full" data-a="nwGo">Speichern</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-schul">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🛡</span>
            <span>
              <h3>{"MEINE UNTERWEISUNGEN & SCHULUNGEN"}</h3>
              <p>Was die Verwaltung für dich eingetragen hat — nur zum Lesen (ArbSchG §12).</p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-mat mc1-pf-u">
              <span className="mc1-tx">
                <b>Unterweisung: Arbeiten im Gleisbereich</b>
                <small>
                  bitte bis Di., 10.11.2026 bestätigen · Gruppe „Unterweisung Gleisbereich“ in Team
                </small>
                <small>Lesebestätigung offen</small>
                <button className="mc1-lnk" data-a="teamOpen" data-v="g-unt">In Team lesen und bestätigen ›</button>
              </span>
            </div>
            <div className="mc1-mat mc1-pf-u">
              <span className="mc1-tx">
                <b>
                  {"Schulung: ATWS-Bedienung "}
                  <i className="mc1-nw">neu</i>
                </b>
                <small>Di., 24.11.2026 · 08:00 – 16:00 · Depot Nord, Schulungsraum</small>
                <small>8 Std. · bezahlt</small>
              </span>
            </div>
            <div className="mc1-mat mc1-pf-u">
              <span className="mc1-tx">
                <b>Sicherheitsunterweisung Gleisbau 2026</b>
                <small>12.01.2026 · Depot Nord</small>
                <small>2 Std. · teilgenommen ✓</small>
              </span>
            </div>
            <div className="mc1-mat mc1-pf-u">
              <span className="mc1-tx">
                <b>Einweisung SAS · BS-014</b>
                <small>Mo., 09.11.2026 · 06:45 · am Stellwerk · vor Ort</small>
                <small>Pflicht für die Schicht</small>
              </span>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-anz">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🎨</span>
            <span>
              <h3>ANZEIGE</h3>
              <p>
                Nur auf DIESEM Gerät — dein Thema, deine Schriftgröße und deine Schriftart. Niemand sonst sieht davon etwas.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-row">
              <span>Hell oder dunkel</span>
              <span className="mc1-seg">
                <button data-a="anz" data-v="hell" aria-pressed="true">Hell</button>
                <button data-a="anz" data-v="dunkel" aria-pressed="false">Dunkel</button>
              </span>
            </div>
            <div className="mc1-pf-row">
              <span>Schriftgröße</span>
              <span className="mc1-seg">
                <button data-a="fs" data-v="-1" aria-label="Schrift kleiner">A−</button>
                <button disabled>100 %</button>
                <button data-a="fs" data-v="1" aria-label="Schrift größer">A+</button>
              </span>
            </div>
            <div className="mc1-pf-row">
              <span>Schriftart</span>
              <select id="pfFont" className="mc1-inp2" style={{maxWidth: "170px"}} defaultValue="Standard">
                <option>Standard</option>
                <option>Gut lesbar</option>
                <option>Serifen</option>
              </select>
            </div>
            <div className="mc1-pf-row">
              <small className="mc1-hint2">Diese drei Einstellungen bleiben auf diesem Gerät.</small>
              <button className="mc1-btn mc1-line mc1-sm2" data-a="anzReset">Wie im Haus</button>
            </div>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-notf">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🌐</span>
            <span>
              <h3>{"GEBURTSTAG & NOTFALLKONTAKT"}</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-fr">
              <label className="mc1-fld">
                Geburtstag
                <input id="pfGeb" type="date" defaultValue="" />
              </label>
              <button className="mc1-btn mc1-line mc1-sm2" data-a="gebSave">Speichern</button>
            </div>
            <label className="mc1-fld">
              Notfallkontakt — Name
              <input id="nfN" defaultValue="" placeholder="z. B. Ehepartner, Eltern …" />
            </label>
            <label className="mc1-fld">
              Notfallkontakt — Telefon
              <input id="nfT" defaultValue="" placeholder="+49 …" inputMode="tel" />
            </label>
            <button className="mc1-btn mc1-line mc1-full" data-a="nfGo">Speichern</button>
            <p className="mc1-hint2">
              Den Notfallkontakt sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.
            </p>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-verf">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">📅</span>
            <span>
              <h3>MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN</h3>
              <p>
                Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-vgrid">
              <div className="mc1-vd mc1-lock" title="Aus dem Wochenplan deiner Schichten">
                <small>Mo</small>
                <b>16.11.</b>
                <i className="mc1-xs">BS-014</i>
              </div>
              <div className="mc1-vd mc1-lock" title="Aus dem Wochenplan deiner Schichten">
                <small>Di</small>
                <b>17.11.</b>
                <i className="mc1-xs">BS-014</i>
              </div>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="18.11." aria-label="Mi 18.11.: frei">
                <small>Mi</small>
                <b>18.11.</b>
                <i>✓</i>
              </button>
              <div className="mc1-vd mc1-lock" title="Aus dem Wochenplan deiner Schichten">
                <small>Do</small>
                <b>19.11.</b>
                <i className="mc1-xs">Urlaub</i>
              </div>
              <div className="mc1-vd mc1-lock" title="Aus dem Wochenplan deiner Schichten">
                <small>Fr</small>
                <b>20.11.</b>
                <i className="mc1-xs">Urlaub</i>
              </div>
              <button className="mc1-vd mc1-r" data-a="vTap" data-v="21.11." aria-label="Sa 21.11.: nicht verfügbar">
                <small>Sa</small>
                <b>21.11.</b>
                <i>✕</i>
              </button>
              <button className="mc1-vd mc1-r" data-a="vTap" data-v="22.11." aria-label="So 22.11.: nicht verfügbar">
                <small>So</small>
                <b>22.11.</b>
                <i>✕</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="23.11." aria-label="Mo 23.11.: frei">
                <small>Mo</small>
                <b>23.11.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="24.11." aria-label="Di 24.11.: frei">
                <small>Di</small>
                <b>24.11.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="25.11." aria-label="Mi 25.11.: frei">
                <small>Mi</small>
                <b>25.11.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="26.11." aria-label="Do 26.11.: frei">
                <small>Do</small>
                <b>26.11.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="27.11." aria-label="Fr 27.11.: frei">
                <small>Fr</small>
                <b>27.11.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-b" data-a="vTap" data-v="28.11." aria-label="Sa 28.11.: möchte gern zusätzlich arbeiten">
                <small>Sa</small>
                <b>28.11.</b>
                <i>✚</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="29.11." aria-label="So 29.11.: frei">
                <small>So</small>
                <b>29.11.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="30.11." aria-label="Mo 30.11.: frei">
                <small>Mo</small>
                <b>30.11.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="1.12." aria-label="Di 1.12.: frei">
                <small>Di</small>
                <b>1.12.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="2.12." aria-label="Mi 2.12.: frei">
                <small>Mi</small>
                <b>2.12.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="3.12." aria-label="Do 3.12.: frei">
                <small>Do</small>
                <b>3.12.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="4.12." aria-label="Fr 4.12.: frei">
                <small>Fr</small>
                <b>4.12.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="5.12." aria-label="Sa 5.12.: frei">
                <small>Sa</small>
                <b>5.12.</b>
                <i>✓</i>
              </button>
              <button className="mc1-vd mc1-g" data-a="vTap" data-v="6.12." aria-label="So 6.12.: frei">
                <small>So</small>
                <b>6.12.</b>
                <i>✓</i>
              </button>
            </div>
            <div className="mc1-vleg">
              <span className="mc1-b">
                <i>✚</i>
                1 Tage möchte arbeiten
              </span>
              <span className="mc1-r">
                <i>✕</i>
                2 Tage nicht verfügbar
              </span>
              <span>
                <i>·</i>
                Aus dem Wochenplan deiner Schichten
              </span>
            </div>
            <p className="mc1-hint2">
              ✓ frei · ✚ möchte gern zusätzlich arbeiten · ✕ nicht verfügbar. Kein Ersatz für einen Urlaubsantrag!
            </p>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-push">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🔔</span>
            <span>
              <h3>BENACHRICHTIGUNGEN</h3>
              <p>
                Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <button className="mc1-tgl" data-a="push">
              <span className="mc1-grow">
                <b>🔕 Push aufs Handy</b>
              </span>
              <span className="mc1-switch" role="switch" aria-checked="false" />
            </button>
            <button className="mc1-tgl" data-a="nsT">
              <span className="mc1-grow">
                <b>🌙 Nicht stören außerhalb meiner Schichten</b>
                <br />
                <small>
                  Kommt trotzdem sofort: Notfall, Änderungen an deiner Schicht von heute oder morgen, „Dringend“.
                </small>
              </span>
              <span className="mc1-switch" role="switch" aria-checked="true" />
            </button>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-pw">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">✱</span>
            <span>
              <h3>Passwort ändern</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <label className="mc1-fld">
              Neues Passwort
              <input id="pw1" type="password" autoComplete="new-password" />
            </label>
            <label className="mc1-fld">
              Wiederholen
              <input id="pw2" type="password" autoComplete="new-password" />
            </label>
            <div className="mc1-pf-row">
              <button className="mc1-lnk" data-a="pwShow">Passwort anzeigen</button>
              <small className="mc1-hint2">Mindestens 6 Zeichen. Ändert dein Login-Passwort.</small>
            </div>
            <button className="mc1-btn mc1-pri mc1-full" data-a="pwGo">Passwort speichern</button>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-fz">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🚗</span>
            <span>
              <h3>MEIN FAHRZEUG</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-kv">
              <span>Bei mir</span>
              <b>FZ-07 · VW Crafter</b>
              <span>Kennzeichen</span>
              <b>XX-JB 107</b>
              <span>Übernommen</span>
              <b>02.11.2026 · km 48 210 · Tank ¾</b>
            </div>
            <div className="mc1-fg-a">
              <button className="mc1-btn mc1-line" data-a="pfGo" data-v="fzRueck">📝 Rückgabe / Protokoll</button>
              <button className="mc1-btn mc1-line" data-a="pfGo" data-v="fzPanne">⚠ Panne melden</button>
            </div>
            <button className="mc1-btn mc1-line mc1-full" data-a="fzAnf" data-v="1">Fahrzeug anfragen</button>
            <button className="mc1-btn mc1-pri mc1-full" data-a="pfGo" data-v="fzQr">
              <svg className="mc1-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" />
                <circle cx="12" cy="13" r="3.5" />
              </svg>
              QR am Fahrzeug scannen · ➡ Übernahme
            </button>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-unterk">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🏠</span>
            <span>
              <h3>MEINE UNTERKUNFT</h3>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-none">Aktuell ist dir keine Unterkunft zugeordnet.</div>
            <div className="mc1-grp-l">Kommend</div>
            <div className="mc1-kv">
              <span>Unterkunft</span>
              <b>Pension am Bahnhof Lindenweg</b>
              <span>📆</span>
              <b>14.11.2026 → 15.11.2026</b>
              <span>📍</span>
              <b>Lindenweg 3, am Bahnhof</b>
              <span>☎</span>
              <b>Rezeption · Nummer in der Unterkunftsliste</b>
              <span>Zimmer</span>
              <b>Zimmer 4</b>
            </div>
            <label className="mc1-fld">
              ⚠ Problem in der Unterkunft melden
              <textarea id="untTx" rows="2" placeholder="z. B. Heizung im Zimmer geht nicht" />
            </label>
            <button className="mc1-btn mc1-line mc1-full" data-a="untGo">Melden</button>
          </div>
        </section>
        <section className="mc1-card mc1-pfs" id="pf-fg">
          <div className="mc1-pfs-h">
            <span className="mc1-pfs-n">🚗</span>
            <span>
              <h3>MEINE FAHRGEMEINSCHAFT</h3>
              <p>
                Mit wem du fährst, wann und wo ihr euch trefft. Absagen bitte MIT Grund — deine Schicht bleibt davon unberührt.
              </p>
            </span>
          </div>
          <div className="mc1-pfs-b">
            <div className="mc1-pf-fg">
              <div className="mc1-pf-fgh">
                <b>Mo., 09.11. · BS-014</b>
                <span className="mc1-mst mc1-g">✓ Bestätigt — gute Fahrt!</span>
              </div>
              <small>Fahrer: MA-14 · Abfahrt 06:15 · Treffpunkt Depot Nord, Halle 2</small>
              <div className="mc1-fg-a">
                <button className="mc1-btn mc1-line mc1-sm2" data-a="fgNo" data-v="s5|zurueck">↩ Doch nicht mitfahren</button>
                <button className="mc1-lnk" data-a="fgNo" data-v="s5|problem">Problem melden</button>
              </div>
            </div>
            <div className="mc1-pf-fg">
              <div className="mc1-pf-fgh">
                <b>Di., 10.11. · BS-014</b>
                <span className="mc1-mst mc1-o">du fährst mit</span>
              </div>
              <small>Fahrer: MA-14 · Abfahrt 06:15 · Treffpunkt Depot Nord, Halle 2</small>
              <div className="mc1-fg-a">
                <button className="mc1-btn mc1-pri mc1-sm2" data-a="fgOk" data-v="s6">✓ Ich komme</button>
                <button className="mc1-btn mc1-line mc1-sm2" data-a="fgNo" data-v="s6|ab">✗ Kann nicht mitfahren</button>
              </div>
            </div>
            <div className="mc1-pf-fg">
              <div className="mc1-pf-fgh">
                <b>Mi., 11.11. · BS-021</b>
                <span className="mc1-mst mc1-g">du fährst</span>
              </div>
              <small>Mitfahrer: — · Abfahrt 06:15 · Treffpunkt Depot Nord, Halle 2</small>
            </div>
            <div className="mc1-pf-fg">
              <div className="mc1-pf-fgh">
                <b>Fr., 13.11. · BS-021</b>
                <span className="mc1-mst mc1-o">du fährst mit</span>
              </div>
              <small>Fahrer: MA-16 · Abfahrt 06:15 · Treffpunkt Depot Nord, Halle 2</small>
              <div className="mc1-fg-a">
                <button className="mc1-btn mc1-pri mc1-sm2" data-a="fgOk" data-v="s8">✓ Ich komme</button>
                <button className="mc1-btn mc1-line mc1-sm2" data-a="fgNo" data-v="s8|ab">✗ Kann nicht mitfahren</button>
              </div>
            </div>
            <div className="mc1-pf-fg">
              <div className="mc1-pf-fgh">
                <b>Sa., 14.11. · BS-040</b>
                <span className="mc1-mst mc1-o">du fährst mit</span>
              </div>
              <small>Fahrer: MA-14 · Abfahrt 20:15 · Treffpunkt Depot Nord, Halle 2</small>
              <div className="mc1-fg-a">
                <button className="mc1-btn mc1-pri mc1-sm2" data-a="fgOk" data-v="s9">✓ Ich komme</button>
                <button className="mc1-btn mc1-line mc1-sm2" data-a="fgNo" data-v="s9|ab">✗ Kann nicht mitfahren</button>
              </div>
            </div>
            <div className="mc1-pf-fg">
              <div className="mc1-pf-fgh">
                <b>Mo., 16.11. · BS-014</b>
                <span className="mc1-mst mc1-o">du fährst mit</span>
              </div>
              <small>Fahrer: MA-14 · Abfahrt 06:15 · Treffpunkt Depot Nord, Halle 2</small>
              <div className="mc1-fg-a">
                <button className="mc1-btn mc1-pri mc1-sm2" data-a="fgOk" data-v="s10">✓ Ich komme</button>
                <button className="mc1-btn mc1-line mc1-sm2" data-a="fgNo" data-v="s10|ab">✗ Kann nicht mitfahren</button>
              </div>
            </div>
            <div className="mc1-pf-fg">
              <div className="mc1-pf-fgh">
                <b>Di., 17.11. · BS-014</b>
                <span className="mc1-mst mc1-g">du fährst</span>
              </div>
              <small>Mitfahrer: — · Abfahrt 06:15 · Treffpunkt Depot Nord, Halle 2</small>
            </div>
          </div>
        </section>
        <div className="mc1-pf-foot">
          <button className="mc1-lnk" data-a="pfGo" data-v="start">Ersteinrichtung ansehen (erste Anmeldung)</button>
          <button className="mc1-btn mc1-line mc1-full" data-a="pfGo" data-v="ab">Abmelden</button>
          <div>
            <button className="mc1-lnk" data-a="toast" data-v="Impressum öffnet als Seite">Impressum</button>
            {" · "}
            <button className="mc1-lnk" data-a="toast" data-v="Datenschutzerklärung öffnet als Seite">Datenschutz</button>
          </div>
        </div>
        <div style={{height: "6px"}} />
      </div>
    </div>
  );
}
