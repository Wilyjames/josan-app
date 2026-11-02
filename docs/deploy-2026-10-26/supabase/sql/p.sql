select email, role, drole, droles, aktiv from public.profiles where email like 'p-rolle-%@josan-test.invalid' and (aktiv is false or drole in ('master','chefin')) order by email;
