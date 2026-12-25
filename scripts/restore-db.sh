#!/usr/bin/env sh
set -eu

backup_file="${1:-}"
if [ -z "$backup_file" ] || [ ! -f "$backup_file" ]; then
  echo "Usage: sh scripts/restore-db.sh backups/unirezerv-YYYYMMDDTHHMMSSZ.dump" >&2
  exit 1
fi

if [ ! -f .env ]; then
  echo "Missing .env. Copy .env.example and configure it first." >&2
  exit 1
fi

echo "WARNING: this replaces database objects in the configured UniRezerv database."
printf "Type RESTORE to continue: "
read confirmation
[ "$confirmation" = "RESTORE" ] || { echo "Restore cancelled."; exit 1; }

# Docker Compose reads .env itself; do not source it as shell code.
docker compose exec -T db pg_restore \
  --clean --if-exists --no-owner --exit-on-error \
  --username "${POSTGRES_USER:-unirezerv}" \
  --dbname "${POSTGRES_DB:-unirezerv}" < "$backup_file"

echo "Database restore completed from: $backup_file"
