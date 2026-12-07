#!/usr/bin/env bash
# Run from any directory inside the Gral.ia git checkout. No global install.
set -u
cd "$(git rev-parse --show-toplevel)" || exit 1
command -v npx >/dev/null || { echo "npx is required"; exit 1; }
fail=0
install_skill() {
  local repo="$1" skill="$2"
  if [[ -f ".agents/skills/$skill/SKILL.md" ]]; then
    echo "EXISTS (preserved): $skill"
    return 0
  fi
  echo "Installing $skill from $repo"
  if npx --yes skills add "$repo" --skill "$skill" --agent codex --agent antigravity --yes && [[ -f ".agents/skills/$skill/SKILL.md" ]]; then
    echo "INSTALLED: $skill"
  else
    echo "FAILED / NOT VERIFIED: $skill" >&2
    fail=1
  fi
}
install_skill zarazhangrui/frontend-slides frontend-slides
install_skill hugohe3/ppt-master ppt-master
install_skill slidevjs/slidev slidev
install_skill anthropics/skills frontend-design
install_skill anthropics/skills pptx
install_skill yinzige/pptx-motion-lite pptx-motion-lite
install_skill KehanLiu/anim-slides anim-slides
install_skill remotion-dev/skills remotion-best-practices
install_skill hunkim/slide-skill slide-design
echo "Installed project skills:"
find .agents/skills -mindepth 2 -maxdepth 2 -name SKILL.md -print | sort
echo "Review source scripts, dependencies and git diff before execution or commit."
exit "$fail"
