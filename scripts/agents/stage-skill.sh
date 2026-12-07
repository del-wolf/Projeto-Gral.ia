#!/usr/bin/env bash
# Download a single catalogued skill to a private review directory. Never executes upstream code.
set -euo pipefail
umask 077
root=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)
lock="$root/docs/agents/skills.lock.tsv"
if [[ $# != 1 ]]; then echo 'Uso: bash scripts/agents/stage-skill.sh NOME_DA_SKILL' >&2; exit 2; fi
name=$1
[[ "$name" =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]*$ ]] || { echo 'Nome inválido' >&2; exit 2; }
line=$(awk -F '\t' -v n="$name" '$0 !~ /^#/ { m=split($4,a,"/"); if(a[m]==n){print; c++} } END{if(c!=1)exit 2}' "$lock") || { echo 'Skill não encontrada ou ambígua no catálogo.' >&2; exit 2; }
IFS=$'\t' read -r group upstream commit path blob <<< "$line"
[[ "$upstream" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ && "$commit" =~ ^[a-f0-9]{40}$ && "$blob" =~ ^[a-f0-9]{40}$ ]] || exit 2
[[ "$path" =~ ^[A-Za-z0-9_/-]+$ && "$path" != /* ]] || exit 2
base="$HOME/.local/share/gralia-agent-toolchain/staging"
mkdir -p "$base"
stage=$(mktemp -d "$base/$name.XXXXXXXX")
git init --bare -q "$stage/source.git"
git -C "$stage/source.git" -c core.hooksPath=/dev/null -c protocol.file.allow=never fetch --no-tags --depth=1 "https://github.com/$upstream.git" "$commit"
[[ $(git -C "$stage/source.git" rev-parse FETCH_HEAD) == "$commit" ]] || exit 3
[[ $(git -C "$stage/source.git" rev-parse "$commit:$path/SKILL.md") == "$blob" ]] || { echo 'Hash divergente; não instalar.' >&2; exit 3; }
if git -C "$stage/source.git" ls-tree -r "$commit" -- "$path" | grep -E '^(120000|160000) ' >/dev/null; then
  echo 'A skill contém symlink/submodule; exige revisão manual.' >&2; exit 3
fi
mkdir "$stage/review"
git -C "$stage/source.git" archive "$commit" "$path" | tar -xf - -C "$stage/review"
mkdir "$stage/licenses"
while IFS= read -r license; do
  case "$license" in
    LICENSE|LICENSE.txt|LICENSE.md|NOTICE|NOTICE.txt|COPYING)
      git -C "$stage/source.git" show "$commit:$license" > "$stage/licenses/$license" ;;
  esac
done < <(git -C "$stage/source.git" ls-tree --name-only "$commit")
[[ $(git hash-object "$stage/review/$path/SKILL.md") == "$blob" ]] || exit 3
printf '%s\n' "$upstream $commit $path $blob" > "$stage/PROVENANCE.txt"
printf '\nFonte fixada: %s @ %s\nRevisar pasta: %s\nLicenças upstream: %s\nNão instalada; nenhum script de terceiros executado.\n' "$upstream" "$commit" "$stage/review/$path" "$stage/licenses"
