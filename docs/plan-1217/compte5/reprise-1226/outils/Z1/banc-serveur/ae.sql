load 'auto_explain'; set auto_explain.log_min_duration=0; set auto_explain.log_analyze=on; set auto_explain.log_nested_statements=on; set auto_explain.log_timing=on; set client_min_messages=log;
select netz_zwilling_verlauf_roh(30,null) \g /dev/null
