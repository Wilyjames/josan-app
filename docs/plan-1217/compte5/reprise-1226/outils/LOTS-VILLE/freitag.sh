#!/bin/bash
# freitag.sh <commande…> : la même commande, l'horloge un vendredi vers midi (la base d'essai ne fabrique que des jours de semaine)
exec env LD_PRELOAD=/usr/lib/x86_64-linux-gnu/faketime/libfaketime.so.1 FAKETIME="-${STD:-13}h" FAKETIME_DONT_FAKE_MONOTONIC=1 FAKETIME_NO_CACHE=0 "$@"
