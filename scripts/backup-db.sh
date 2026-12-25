#!/usr/bin/env sh
set -eu

if [ ! -f .env ]; then
  echo "Missing .env. Copy .env.example and configure it first." >&2
  exit 1
fi

mkdir -p backups
timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
output="backups/unirezerv-${timestamp}.dump"

# Docker Compose reads .env itself; do not source it as shell code.
docker compose exec -T db pg_dump \
  --format=custom \
  --no-owner \
  --username "${POSTGRES_USER:-unirezerv}" \
  --dbname "${POSTGRES_DB:-unirezerv}" > "$output"

echo "Database backup created: $output"
