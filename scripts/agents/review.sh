#!/usr/bin/env bash
# Perfis explícitos, compatíveis com a sintaxe observada do MCO 0.13.0.
set -euo pipefail
usage() {
  printf '%s\n' 'Uso: bash scripts/agents/review.sh <leads|deepseek|mimo|nemotron|free> <repo> <prompt> [--execute]' 'Padrão: dry-run; --execute é autorização explícita para consumir cota. Sem escrita, Copilot, síntese ou debate.' >&2
}
if (( $# < 3 || $# > 4 )); then usage; exit 2; fi
profile=$1; target=$2; prompt=$3
if (( $# == 4 )) && [[ $4 != --execute ]]; then usage; exit 2; fi
[[ -n $prompt && -d $target ]] || { usage; exit 2; }
target=$(cd "$target" && pwd -P)
[[ "$(git -C "$target" rev-parse --show-toplevel)" == "$target" ]] || { echo 'Use a raiz do repositório de teste.' >&2; exit 2; }
command -v mco >/dev/null
[[ $(mco --version) == *0.13.0* ]] || { echo 'Revalidar sintaxe: versão MCO diferente de 0.13.0.' >&2; exit 2; }
case "$profile" in
  leads) agents=(--providers codex,agy) ;;
  deepseek) agents=(--agent deepseek=opencode:opencode/deepseek-v4.1-flash-free) ;;
  mimo) agents=(--agent mimo=opencode:opencode/mimo-v2.6-flash-free) ;;
  nemotron) agents=(--agent nemotron=opencode:opencode/nemotron-3.5-lightning-free) ;;
  free) agents=(--agent deepseek=opencode:opencode/deepseek-v4.1-flash-free --agent mimo=opencode:opencode/mimo-v2.6-flash-free --agent nemotron=opencode:opencode/nemotron-3.5-lightning-free) ;;
  *) usage; exit 2 ;;
esac
# Todos os perfis iniciais ficam limitados a repositórios de revisão descartáveis.
if [[ $target != /tmp/gralia-review.* ]]; then
  echo 'Use somente uma cópia sintética/sanitizada em /tmp/gralia-review.*' >&2
  exit 2
fi
flags=(--dry-run)
if (( $# == 4 )); then flags=(); fi
head_before=$(git -C "$target" rev-parse --verify HEAD)
before=$(git -C "$target" status --porcelain=v1 --untracked-files=all)
[[ -z $before ]] || { echo 'O repositório de revisão precisa estar limpo; não faça reset.' >&2; exit 2; }
set +e
mco review --repo "$target" "${agents[@]}" --execution-mode read_only \
  --prompt "$prompt Não altere arquivos, não delegue nem acesse credenciais. Não execute ações externas. Se não houver evidência, informe." \
  "${flags[@]}" --json
rc=$?
set -e
after=$(git -C "$target" status --porcelain=v1 --untracked-files=all)
if [[ "$before" != "$after" || "$(git -C "$target" rev-parse --verify HEAD)" != "$head_before" ]]; then
  echo 'ALERTA: estado Git mudou. Não descartar alterações; revisar manualmente.' >&2
  exit 3
fi
exit "$rc"
