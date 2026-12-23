#!/usr/bin/env bash
# Pick a working SmartLead API key for this shell, without printing it.
#
#   source scripts/pick-smartlead-key.sh
#
# Tries SMARTLEAD_API_KEY first. If it is missing or SmartLead rejects it (401),
# tries SMARTLEAD_API_KEY_BACKUP. The working key is exported as SMARTLEAD_API_KEY,
# so everything after this (curl calls, node scripts) uses it unchanged.
# Prints one line: "SmartLead key: main", "SmartLead key: backup" or
# "SmartLead key: none (<reason>)". Sets SMARTLEAD_KEY_STATUS to main/backup/none.

_sl_base="${SMARTLEAD_BASE_URL:-https://server.smartlead.ai/api/v1}"

_sl_try() {  # $1 = key. Echoes the HTTP status code (000 on network failure).
  [ -n "$1" ] || { echo "empty"; return; }
  local code i
  for i in 1 2 3; do
    code=$(curl -s -o /dev/null -m 30 -w '%{http_code}' -G "$_sl_base/campaigns" --data-urlencode "api_key=$1")
    case "$code" in 200|401|403) break ;; esac
    sleep 5
  done
  echo "$code"
}

_sl_main=$(_sl_try "$SMARTLEAD_API_KEY")
if [ "$_sl_main" = "200" ]; then
  SMARTLEAD_KEY_STATUS=main
else
  _sl_backup=$(_sl_try "$SMARTLEAD_API_KEY_BACKUP")
  if [ "$_sl_backup" = "200" ]; then
    export SMARTLEAD_API_KEY="$SMARTLEAD_API_KEY_BACKUP"
    SMARTLEAD_KEY_STATUS=backup
  else
    SMARTLEAD_KEY_STATUS=none
  fi
fi
export SMARTLEAD_KEY_STATUS

case "$SMARTLEAD_KEY_STATUS" in
  main)   echo "SmartLead key: main" ;;
  backup) echo "SmartLead key: backup (main key answered: $_sl_main)" ;;
  none)   echo "SmartLead key: none (main answered: $_sl_main, backup answered: $_sl_backup)" ;;
esac
unset _sl_main _sl_backup _sl_base
unset -f _sl_try
