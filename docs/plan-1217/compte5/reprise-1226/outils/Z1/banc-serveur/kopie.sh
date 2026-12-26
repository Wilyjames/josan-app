#!/bin/bash
# kopie.sh <neu> [von] : copie de la base du banc
psql -h 127.0.0.1 -p 5499 -U postgres -d postgres -X -q -c "drop database if exists $1" -c "create database $1 template ${2:-monde}"
