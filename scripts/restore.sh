#!/usr/bin/env bash
set -euo pipefail
umask 077

COMPOSE_FILE=""
DB_SERVICE="db"
ASSUME_YES=0
SRC=""

usage() {
  cat <<'EOF'
Remplace la base et les photos de Racontine par celles d'une sauvegarde.

  ./scripts/restore.sh DOSSIER [options]

  -f, --file FICHIER   fichier docker compose à utiliser
  -s, --service NOM    service Postgres (défaut : db)
  -y, --yes            ne pas demander confirmation
  -h, --help           cette aide

Le serveur est arrêté pendant l'opération puis relancé. La base est remplacée
en une seule transaction : en cas d'échec, l'ancienne reste en place.
Avec DATABASE_URL, la base est jointe directement : arrêtez le serveur vous-même.
EOF
  exit "${1:-0}"
}

while [ $# -gt 0 ]; do
  case "$1" in
    -f|--file)    COMPOSE_FILE="$2"; shift 2 ;;
    -s|--service) DB_SERVICE="$2"; shift 2 ;;
    -y|--yes)     ASSUME_YES=1; shift ;;
    -h|--help)    usage 0 ;;
    -*) echo "Option inconnue : $1" >&2; usage 1 ;;
    *) SRC="$1"; shift ;;
  esac
done

[ -n "$SRC" ] || { echo "✗ Indiquez le dossier de sauvegarde à restaurer." >&2; usage 1; }
[ -d "$SRC" ] || { echo "✗ Dossier introuvable : $SRC" >&2; exit 1; }

SRC="$(cd "$SRC" && pwd)"
cd "$(dirname "$0")/.."

DUMP="$SRC/base.dump"
PHOTOS="$SRC/uploads.tar.gz"
[ -f "$DUMP" ] || { echo "✗ Pas de base.dump dans $SRC" >&2; exit 1; }

compose() {
  if [ -n "$COMPOSE_FILE" ]; then docker compose -f "$COMPOSE_FILE" "$@"
  else docker compose "$@"; fi
}

if [ -n "${DATABASE_URL:-}" ]; then
  MODE="url"
elif command -v docker >/dev/null 2>&1 && compose ps --status running "$DB_SERVICE" 2>/dev/null | grep -q "$DB_SERVICE"; then
  MODE="compose"
else
  echo "✗ Aucune base joignable (démarrez la pile, ou posez DATABASE_URL)." >&2
  exit 1
fi

list_dump() {
  if [ "$MODE" = "url" ]; then pg_restore --list "$DUMP"
  else compose exec -T "$DB_SERVICE" pg_restore --list < "$DUMP"; fi
}
if ! LISTING=$(list_dump 2>&1); then
  echo "✗ Relecture de $DUMP impossible — on ne touche à rien :" >&2
  printf '%s\n' "$LISTING" | sed 's/^/    /' >&2
  exit 1
fi
TABLES=$(printf '%s\n' "$LISTING" | grep -c "TABLE DATA" || true)
[ "${TABLES:-0}" -ge 1 ] || { echo "✗ $DUMP est vide — on ne touche à rien." >&2; exit 1; }

echo "─────────────────────────────────────────────────────────────"
[ -f "$SRC/manifeste.txt" ] && cat "$SRC/manifeste.txt"
echo "─────────────────────────────────────────────────────────────"
echo "Cette restauration REMPLACE la base ($MODE) et le dossier uploads/."

if [ "$ASSUME_YES" -ne 1 ]; then
  printf "Taper « restaurer » pour confirmer : "
  read -r answer
  [ "$answer" = "restaurer" ] || { echo "Annulé — rien n'a été touché."; exit 0; }
fi

WORK="$(mktemp -d ./.restauration-XXXXXX)"
STOPPED=""
cleanup() {
  rm -rf "$WORK"
  if [ -n "$STOPPED" ]; then
    echo "→ Relance de : $STOPPED"
    compose up -d --force-recreate $STOPPED
  fi
}
trap cleanup EXIT

if [ -f "$PHOTOS" ]; then
  echo "→ Extraction des photos…"
  tar -xzf "$PHOTOS" -C "$WORK"
  [ -d "$WORK/uploads" ] || { echo "✗ L'archive ne contient pas uploads/ — on ne touche à rien." >&2; exit 1; }
fi

echo "→ Préparation de la base…"
SQL="$WORK/base.sql"
echo "set client_min_messages = warning; drop schema if exists drizzle cascade; drop schema if exists public cascade; create schema public;" > "$SQL"
if [ "$MODE" = "url" ]; then
  pg_restore --no-owner --no-privileges --file=- "$DUMP" >> "$SQL"
else
  compose exec -T "$DB_SERVICE" pg_restore --no-owner --no-privileges --file=- < "$DUMP" >> "$SQL"
  for service in server web; do
    if compose ps --status running --status restarting --services | grep -qx "$service"; then STOPPED="$STOPPED $service"; fi
  done
  if [ -n "$STOPPED" ]; then
    echo "→ Arrêt de :$STOPPED"
    compose stop $STOPPED
  fi
fi
sed -i '/^CREATE SCHEMA public;$/d' "$SQL"

echo "→ Restauration de la base…"
if [ "$MODE" = "url" ]; then
  psql --quiet --no-psqlrc --single-transaction -v ON_ERROR_STOP=1 -o /dev/null "$DATABASE_URL" < "$SQL"
else
  compose exec -T "$DB_SERVICE" sh -c \
    'exec psql --quiet --no-psqlrc --single-transaction -v ON_ERROR_STOP=1 -o /dev/null -U "$POSTGRES_USER" "${POSTGRES_DB:-$POSTGRES_USER}"' \
    < "$SQL"
fi

if [ -d "$WORK/uploads" ]; then
  if [ -d "./uploads" ]; then
    KEEP="uploads.avant-restauration-$(date +%Y%m%d-%H%M%S)"
    mv ./uploads "./$KEEP"
    echo "  · photos précédentes mises de côté dans ./$KEEP"
  fi
  mv "$WORK/uploads" ./uploads
else
  echo "  … pas d'archive de photos dans cette sauvegarde — uploads/ est laissé tel quel"
fi

count_sql() {
  if [ "$MODE" = "url" ]; then psql -tAc "$1" "$DATABASE_URL" 2>/dev/null || echo "?"
  else compose exec -T "$DB_SERVICE" sh -c \
         'exec psql -tAc "$1" -U "$POSTGRES_USER" "${POSTGRES_DB:-$POSTGRES_USER}"' sh "$1" 2>/dev/null || echo "?"; fi
}
ENTRIES=$(count_sql "select count(*) from entries" | tr -d '[:space:]')
CHILDREN=$(count_sql "select count(*) from children" | tr -d '[:space:]')
USERS=$(count_sql "select count(*) from \"user\"" | tr -d '[:space:]')

echo "✓ Restauré : $USERS compte(s), $CHILDREN carnet(s), $ENTRIES journée(s)"
if [ -z "$STOPPED" ]; then
  echo "  Démarrez le serveur pour qu'il applique les migrations."
fi
