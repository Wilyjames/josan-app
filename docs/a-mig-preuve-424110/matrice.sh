#!/bin/bash
D=/tmp/pg424; R=$D/req.sh
A='{"role":"authenticated","sub":"00000000-0000-4000-8000-0000000a0001"}'
I='{"role":"authenticated","sub":"00000000-0000-4000-8000-0000000a0002"}'
N='{"role":"anon"}'
echo "anon GET /profiles      : $($R anon "$N" GET /profiles 'select id from public.profiles')"
echo "anon GET /schichten     : $($R anon "$N" GET /schichten 'select 1 from public.schichten')"
echo "anon sans jwt /profiles : $($R anon '' GET /profiles 'select id from public.profiles')"
echo "actif GET /profiles     : $($R authenticated "$A" GET /profiles 'select id from public.profiles')"
echo "actif GET /schichten    : $($R authenticated "$A" GET /schichten 'select 1 from public.schichten')"
echo "inactif GET /profiles   : $($R authenticated "$I" GET /profiles 'select id from public.profiles')"
echo "inactif GET /schichten  : $($R authenticated "$I" GET /schichten 'select 1 from public.schichten')"
