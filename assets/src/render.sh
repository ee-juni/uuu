#!/usr/bin/env bash
set -euo pipefail

src="$(cd "$(dirname "$0")" && pwd)"
out="$(dirname "$src")"
chrome="${CHROME:-/usr/bin/google-chrome}"

for font in "Public Sans" "Inter" "Geist" "Noto Color Emoji"; do
  if [ -z "$(fc-list "$font")" ]; then
    echo "Missing font: $font. Install it, then run this script again." >&2
    exit 1
  fi
done

render() {
  local page="$1" size="$2" theme="$3" image="$4"
  if ! timeout 60 "$chrome" --headless=new --hide-scrollbars --force-device-scale-factor=2 \
    --window-size="$size" --screenshot="$out/$image" "file://$src/$page?theme=$theme" 2>/dev/null; then
    echo "Could not render $image with $chrome." >&2
    return 1
  fi
  echo "$image $(stat -c %s "$out/$image") bytes"
}

jobs=()
render hero.html 1200,872 light hero.png & jobs+=($!)
render hero.html 1200,872 dark hero-dark.png & jobs+=($!)
render rules.html 1200,476 light rules.png & jobs+=($!)
render rules.html 1200,476 dark rules-dark.png & jobs+=($!)
for job in "${jobs[@]}"; do wait "$job"; done
