#!/usr/bin/env bash
# SessionStart hook for Claude Code cloud sessions (claude.ai/code, mobile Code tab).
# No-op on local machines. In the cloud it:
#   1. makes sure the Node major version from .nvmrc is on PATH (installs it if the
#      environment setup script didn't), persisting PATH via $CLAUDE_ENV_FILE;
#   2. runs `npm ci` when node_modules is missing.
set -euo pipefail

[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/..}"

want_major="$(tr -dc '0-9' < .nvmrc)"
node_dir="/opt/node${want_major}"

current_major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
if [ "$current_major" != "$want_major" ]; then
  if [ ! -x "$node_dir/bin/node" ]; then
    echo "Installing Node ${want_major} into ${node_dir}..."
    base="https://nodejs.org/dist/latest-v${want_major}.x"
    tmp="$(mktemp -d)"
    curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"
    file="$(grep -o "node-v[0-9.]*-linux-x64.tar.xz" "$tmp/SHASUMS256.txt" | head -1)"
    curl -fsSL "$base/$file" -o "$tmp/$file"
    (cd "$tmp" && grep " $file\$" SHASUMS256.txt | sha256sum -c -)
    mkdir -p "$node_dir"
    tar -xJf "$tmp/$file" -C "$node_dir" --strip-components=1
    rm -rf "$tmp"
  fi
  export PATH="$node_dir/bin:$PATH"
  if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
    echo "export PATH=\"$node_dir/bin:\$PATH\"" >> "$CLAUDE_ENV_FILE"
  fi
fi
echo "Using Node $(node -v), npm $(npm -v)"

if [ ! -d node_modules ]; then
  npm ci --prefer-offline --no-audit --no-fund
fi
