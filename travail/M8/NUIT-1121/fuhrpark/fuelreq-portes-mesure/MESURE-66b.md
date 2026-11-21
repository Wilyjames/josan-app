# MESURE (b) du n°66 — les portes du Mitarbeiter sur state:fuelreq depuis un écran périmé — 2026-11-21T04:39:40Z

Branche m8/nuit-fuelreq-portes-mesure-1121 @0307ae6ee0 (base 8986bb8c7f), banc seul : src/__tests__/m8-nuit-1121/fuelreq-portes-mesure-pglite.test.js (46 tests : 45 cas + la règle). Monde PGlite, toutes les migrations, RLS par compte, poste d'un Mitarbeiter CONNECTÉ (letzteRolleMerken), carte eigen_* + mae:client + kraftstoff:* de la prod (00:03Z).

Voies : « en ligne » (la porte relit le magasin) · « lecture tombée » (navigator.onLine faux : la porte lit le miroir, l'écriture part quand même) · « tunnel » (l'hôte ne répond plus — Failed to fetch —, puis 2 retours de réseau par ausstandSenden). « rechargé » = session neuve, même stockage local.

| porte | la Disposition a… | voie | la porte | serveur (appels) | gardé | file → après retour | sGet (après / rechargé) | Papierkorb | ÉCART |
|---|---|---|---|---|---|---|---|---|---|
| belegErgaenzen | rien (témoin) | en ligne | rend | eintrag 200 | oui | [] | oui / oui | 0 | non |
| belegErgaenzen | rien (témoin) | lecture tombée | rend | eintrag 200 | oui | [] → [] | oui / oui | 0 | non |
| belegErgaenzen | rien (témoin) | tunnel | rend | eintrag 200 | oui | [netz] → [] | oui / oui | 0 | non |
| belegErgaenzen | Beleg geprüft | en ligne | LÈVE « Tankbeleg bereits geprüft — Nachreichen nicht mehr möglich (Status geprueft). Bitte im Chat zur Transaktion melden. » | aucun | non | [] | non / non | 0 | non |
| belegErgaenzen | Beleg geprüft | lecture tombée | LÈVE « Kollision (veraltet): state:fuelreq » | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 403 « Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felde… » | non | [kollision] → [] | non / non | 1 | non |
| belegErgaenzen | Beleg geprüft | tunnel | rend | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 400 Kollision ; eintrag 403 « Keine Berechtigung — Geldfelder eines Tankbelegs (gesendet, ausgezahlt, verbucht) und die Felde… » | non | [netz] → [] | non / non | 1 | ÉCART : rend, refusé au retour |
| belegverlustErfassen | rien (témoin) | en ligne | LÈVE « Belegverlust kann NUR der Kraftstoff-Manager erfassen » | aucun | non | [] | non / non | 0 | non |
| belegverlustErfassen | rien (témoin) | lecture tombée | LÈVE « Belegverlust kann NUR der Kraftstoff-Manager erfassen » | aucun | non | [] → [] | non / non | 0 | non |
| belegverlustErfassen | rien (témoin) | tunnel | LÈVE « Belegverlust kann NUR der Kraftstoff-Manager erfassen » | aucun | non | [] → [] | non / non | 0 | non |
| maNachtraeglich.belegVerlustMelden | rien (témoin) | en ligne | rend | eintrag 200 | oui | [] | oui / oui | 0 | non |
| maNachtraeglich.belegVerlustMelden | rien (témoin) | lecture tombée | rend | eintrag 200 | oui | [] → [] | oui / oui | 0 | non |
| maNachtraeglich.belegVerlustMelden | rien (témoin) | tunnel | rend | eintrag 200 | oui | [netz] → [] | oui / oui | 0 | non |
| maNachtraeglich.belegVerlustMelden | a4 : Beleg als fehlend gebucht (abgeschlossen) | en ligne | rend | eintrag 200 | oui | [] | oui / oui | 0 | non |
| maNachtraeglich.belegVerlustMelden | a4 : Beleg als fehlend gebucht (abgeschlossen) | lecture tombée | LÈVE « Kollision (veraltet): state:fuelreq » | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 200 | oui | [kollision] → [] | oui / oui | 0 | ÉCART à l'envers : lève, gardé au retour |
| maNachtraeglich.belegVerlustMelden | a4 : Beleg als fehlend gebucht (abgeschlossen) | tunnel | rend | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 400 Kollision ; eintrag 200 | oui | [netz] → [] | oui / oui | 0 | non |
| maNachtraeglich.belegVerlustMelden | a4 : Belegverlust vom Manager erfasst | en ligne | LÈVE « Zu dieser Anfrage fehlt kein Beleg » | aucun | non | [] | non / non | 0 | non |
| maNachtraeglich.belegVerlustMelden | a4 : Belegverlust vom Manager erfasst | lecture tombée | LÈVE « Kollision (veraltet): state:fuelreq » | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 200 | oui | [kollision] → [] | oui / oui | 0 | ÉCART à l'envers : lève, gardé au retour |
| maNachtraeglich.belegVerlustMelden | a4 : Belegverlust vom Manager erfasst | tunnel | rend | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 400 Kollision ; eintrag 200 | oui | [netz] → [] | oui / oui | 0 | non |
| maNachtraeglich.anfrageZurueckziehen | rien (témoin) | en ligne | rend | eintrag 200 | oui | [] | oui / oui | 0 | non |
| maNachtraeglich.anfrageZurueckziehen | rien (témoin) | lecture tombée | rend | eintrag 200 | oui | [] → [] | oui / oui | 0 | non |
| maNachtraeglich.anfrageZurueckziehen | rien (témoin) | tunnel | rend | eintrag 200 | oui | [netz] → [] | oui / oui | 0 | non |
| maNachtraeglich.anfrageZurueckziehen | a2 freigegeben | en ligne | LÈVE « Anfrage bereits bearbeitet — sie wird nicht mehr zurückgezogen » | aucun | non | [] | non / non | 0 | non |
| maNachtraeglich.anfrageZurueckziehen | a2 freigegeben | lecture tombée | LÈVE « Kollision (veraltet): state:fuelreq » | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [kollision] → [] | non / non | 1 | non |
| maNachtraeglich.anfrageZurueckziehen | a2 freigegeben | tunnel | rend | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [netz] → [] | non / non | 1 | ÉCART : rend, refusé au retour |
| maNachtraeglich.anfrageZurueckziehen | a2 abgelehnt | en ligne | LÈVE « Anfrage bereits bearbeitet — sie wird nicht mehr zurückgezogen » | aucun | non | [] | non / non | 0 | non |
| maNachtraeglich.anfrageZurueckziehen | a2 abgelehnt | lecture tombée | LÈVE « Kollision (veraltet): state:fuelreq » | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [kollision] → [] | non / non | 1 | non |
| maNachtraeglich.anfrageZurueckziehen | a2 abgelehnt | tunnel | rend | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [netz] → [] | non / non | 1 | ÉCART : rend, refusé au retour |
| einreichen (nach Ablehnung, dieselbe Schicht) | rien (témoin) | en ligne | rend | eintrag 200 | oui | [] | oui / oui | 0 | non |
| einreichen (nach Ablehnung, dieselbe Schicht) | rien (témoin) | lecture tombée | rend | eintrag 200 | oui | [] → [] | oui / oui | 0 | non |
| einreichen (nach Ablehnung, dieselbe Schicht) | rien (témoin) | tunnel | rend | eintrag 200 | oui | [netz] → [] | oui / oui | 0 | non |
| einreichen (nach Ablehnung, dieselbe Schicht) | a3 : Ablehnung aufgehoben | en ligne | LÈVE « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. » | aucun | non | [] | non / non | 0 | non |
| einreichen (nach Ablehnung, dieselbe Schicht) | a3 : Ablehnung aufgehoben | lecture tombée | LÈVE « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. » | eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfra… » | non | [verweigert] → [] | non / non | 1 | non |
| einreichen (nach Ablehnung, dieselbe Schicht) | a3 : Ablehnung aufgehoben | tunnel | rend | eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfra… » | non | [netz] → [teil_verweigert] | oui / oui | 0 | ÉCART : rend, refusé au retour |
| einreichen (nach Ablehnung, dieselbe Schicht) | a3 : aufgehoben und freigegeben | en ligne | LÈVE « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. » | aucun | non | [] | non / non | 0 | non |
| einreichen (nach Ablehnung, dieselbe Schicht) | a3 : aufgehoben und freigegeben | lecture tombée | LÈVE « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfrage ist nur möglich, wenn die alte abgelehnt wurde — eine offene Anfrage kannst du korrigieren. » | eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfra… » | non | [verweigert] → [] | non / non | 1 | non |
| einreichen (nach Ablehnung, dieselbe Schicht) | a3 : aufgehoben und freigegeben | tunnel | rend | eintrag 400 « Für diese Schicht gibt es schon eine Kraftstoff-Anfrage (offen oder genehmigt). Eine neue Anfra… » | non | [netz] → [teil_verweigert] | oui / oui | 0 | ÉCART : rend, refusé au retour |
| anfrageKorrigieren | rien (témoin) | en ligne | rend | eintrag 200 | oui | [] | oui / oui | 0 | non |
| anfrageKorrigieren | rien (témoin) | lecture tombée | rend | eintrag 200 | oui | [] → [] | oui / oui | 0 | non |
| anfrageKorrigieren | rien (témoin) | tunnel | rend | eintrag 200 | oui | [netz] → [] | oui / oui | 0 | non |
| anfrageKorrigieren | a2 freigegeben | en ligne | LÈVE « Anfrage bereits bearbeitet — sie kann nicht mehr korrigiert werden » | aucun | non | [] | non / non | 0 | non |
| anfrageKorrigieren | a2 freigegeben | lecture tombée | LÈVE « Kollision (veraltet): state:fuelreq » | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [kollision] → [] | non / non | 1 | non |
| anfrageKorrigieren | a2 freigegeben | tunnel | rend | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [netz] → [] | non / non | 1 | ÉCART : rend, refusé au retour |
| anfrageKorrigieren | a2 abgelehnt | en ligne | LÈVE « Anfrage bereits bearbeitet — sie kann nicht mehr korrigiert werden » | aucun | non | [] | non / non | 0 | non |
| anfrageKorrigieren | a2 abgelehnt | lecture tombée | LÈVE « Kollision (veraltet): state:fuelreq » | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [kollision] → [] | non / non | 1 | non |
| anfrageKorrigieren | a2 abgelehnt | tunnel | rend | eintrag 400 Kollision ; zeile 400 Kollision ; eintrag 400 Kollision ; eintrag 403 « Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge (state:fuelreq: anfragen: … » | non | [netz] → [] | non / non | 1 | ÉCART : rend, refusé au retour |

## La règle Mitarbeiter de state:fuelreq (app_state_ma_schreibregel, lue dans le monde)
```json
{
 "form": "objekt",
 "rest": {
  "form": "gleich"
 },
 "teile": {
  "chats": {
   "form": "liste",
   "eigen": [
    "fuelreq_tx:transaktionId",
    "wert:von=ma"
   ],
   "nur_neu": true,
   "kein_weg": true
  },
  "belege": {
   "form": "liste",
   "eigen": "fuelreq_tx:transaktionId",
   "kein_weg": true,
   "eigen_regel": {
    "form": "objekt",
    "rest": {
     "form": "frei"
    },
    "teile": {
     "status": {
      "form": "wert_in",
      "werte": [
       "eingereicht"
      ]
     }
    }
   }
  },
  "anfragen": {
   "aus": {
    "aus": {
     "neu": [
      "id:maId",
      "in:status=eingereicht"
     ],
     "form": "liste",
     "eigen": "id:maId",
     "kein_weg": true,
     "eigen_regel": {
      "form": "objekt",
      "teile": {
       "status": {
        "form": "wert_in",
        "werte": [
         "beleg_erhalten"
        ]
       }
      }
     }
    },
    "ein": {
     "form": "oder",
     "regeln": [
      {
       "neu": [
        "id:maId",
        "in:status=eingereicht"
       ],
       "form": "liste",
       "eigen": "id:maId",
       "kein_weg": true,
       "eigen_regel": {
        "form": "objekt",
        "teile": {
         "status": {
          "form": "wert_in",
          "werte": [
           "beleg_erhalten"
          ]
         }
        }
       }
      },
      {
       "form": "liste",
       "eigen": [
        "id:maId",
        "in:status=eingereicht",
        "ohne:bearbeiter",
        "ohne:ablehnungsgrund",
        "ohne:zurueckgezogen"
       ],
       "kein_neu": true,
       "kein_weg": true,
       "eigen_regel": {
        "form": "objekt",
        "teile": {
         "grund": {
          "form": "frei"
         },
         "nachtraeglich": {
          "form": "frei"
         },
         "betragVorschlag": {
          "form": "frei"
         }
        }
       }
      },
      {
       "form": "liste",
       "eigen": [
        "id:maId",
        "in:status=eingereicht,abgelehnt",
        "ohne:bearbeiter",
        "ohne:ablehnungsgrund"
       ],
       "kein_neu": true,
       "kein_weg": true,
       "eigen_regel": {
        "form": "objekt",
        "teile": {
         "status": {
          "form": "wert_in",
          "werte": [
           "abgelehnt"
          ]
         },
         "zurueckgezogen": {
          "form": "frei"
         }
        }
       }
      },
      {
       "form": "liste",
       "eigen": "id:maId",
       "kein_neu": true,
       "kein_weg": true,
       "eigen_regel": {
        "form": "objekt",
        "teile": {
         "belegVerlustGemeldet": {
          "form": "frei"
         }
        }
       }
      }
     ]
    },
    "form": "schalter",
    "schalter": "kraftstoff:ma_nachtraeglich"
   },
   "ein": {
    "form": "oder",
    "regeln": [
     {
      "aus": {
       "neu": [
        "id:maId",
        "in:status=eingereicht"
       ],
       "form": "liste",
       "eigen": "id:maId",
       "kein_weg": true,
       "eigen_regel": {
        "form": "objekt",
        "teile": {
         "status": {
          "form": "wert_in",
          "werte": [
           "beleg_erhalten"
          ]
         }
        }
       }
      },
      "ein": {
       "form": "oder",
       "regeln": [
        {
         "neu": [
          "id:maId",
          "in:status=eingereicht"
         ],
         "form": "liste",
         "eigen": "id:maId",
         "kein_weg": true,
         "eigen_regel": {
          "form": "objekt",
          "teile": {
           "status": {
            "form": "wert_in",
            "werte": [
             "beleg_erhalten"
            ]
           }
          }
         }
        },
        {
         "form": "liste",
         "eigen": [
          "id:maId",
          "in:status=eingereicht",
          "ohne:bearbeiter",
          "ohne:ablehnungsgrund",
          "ohne:zurueckgezogen"
         ],
         "kein_neu": true,
         "kein_weg": true,
         "eigen_regel": {
          "form": "objekt",
          "teile": {
           "grund": {
            "form": "frei"
           },
           "nachtraeglich": {
            "form": "frei"
           },
           "betragVorschlag": {
            "form": "frei"
           }
          }
         }
        },
        {
         "form": "liste",
         "eigen": [
          "id:maId",
          "in:status=eingereicht,abgelehnt",
          "ohne:bearbeiter",
          "ohne:ablehnungsgrund"
         ],
         "kein_neu": true,
         "kein_weg": true,
         "eigen_regel": {
          "form": "objekt",
          "teile": {
           "status": {
            "form": "wert_in",
            "werte": [
             "abgelehnt"
            ]
           },
           "zurueckgezogen": {
            "form": "frei"
           }
          }
         }
        },
        {
         "form": "liste",
         "eigen": "id:maId",
         "kein_neu": true,
         "kein_weg": true,
         "eigen_regel": {
          "form": "objekt",
          "teile": {
           "belegVerlustGemeldet": {
            "form": "frei"
           }
          }
         }
        }
       ]
      },
      "form": "schalter",
      "schalter": "kraftstoff:ma_nachtraeglich"
     },
     {
      "form": "liste",
      "eigen": [
       "id:maId",
       "in:status=eingereicht",
       "ohne:bearbeiter",
       "ohne:ablehnungsgrund",
       "ohne:zurueckgezogen"
      ],
      "kein_neu": true,
      "kein_weg": true,
      "eigen_regel": {
       "form": "objekt",
       "teile": {
        "grund": {
         "form": "frei"
        },
        "motiv": {
         "form": "frei"
        },
        "umwege": {
         "form": "frei"
        },
        "dateiId": {
         "form": "frei"
        },
        "fahrten": {
         "form": "frei"
        },
        "dateiIds": {
         "form": "frei"
        },
        "hinRueck": {
         "form": "frei"
        },
        "dateiName": {
         "form": "frei"
        },
        "kmEinfach": {
         "form": "frei"
        },
        "kmJeFahrt": {
         "form": "frei"
        },
        "korrektur": {
         "form": "frei"
        },
        "baustellen": {
         "form": "frei"
        },
        "dateiNamen": {
         "form": "frei"
        },
        "fahrzeugId": {
         "form": "frei"
        },
        "fahrzeugTyp": {
         "form": "frei"
        },
        "kmBerechnet": {
         "form": "frei"
        },
        "zielAdresse": {
         "form": "frei"
        },
        "startAdresse": {
         "form": "frei"
        },
        "betragJeFahrt": {
         "form": "frei"
        },
        "privatFahrzeug": {
         "form": "frei"
        },
        "betragVorschlag": {
         "form": "frei"
        },
        "besonderheitGrund": {
         "form": "frei"
        }
       }
      }
     }
    ]
   },
   "form": "schalter",
   "schalter": "kraftstoff:anfrage_korrektur"
  },
  "bewegungen": {
   "form": "liste",
   "eigen": [
    "id:maId",
    "in:grund=tankbeleg_differenz,korrektur"
   ],
   "nur_neu": true,
   "kein_weg": true
  },
  "doppelVersuche": {
   "form": "liste",
   "eigen": "fuelreq_tx:transaktionId",
   "nur_neu": true,
   "kein_weg": true
  },
  "doppelFreigaben": {
   "form": "liste",
   "eigen": "fuelreq_tx:transaktionId",
   "kein_neu": true,
   "kein_weg": true,
   "eigen_regel": {
    "form": "objekt",
    "rest": {
     "form": "gleich"
    },
    "teile": {
     "verbrauchtAm": {
      "form": "frei"
     },
     "verbrauchtVon": {
      "form": "frei"
     }
    }
   }
  }
 }
}
```
