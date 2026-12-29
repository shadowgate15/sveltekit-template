#!/bin/sh
# Runs as a git post-checkout hook (registered by the `prepare` script), so a
# new worktree can run the app and its checks straight away. Git passes 1 as
# the third argument for a branch checkout and 0 for a file checkout.
[ "$3" = 1 ] || exit 0

if [ ! -f .env ] && [ -f .env.example ]; then
  cp .env.example .env
  echo "worktree-setup: created .env from .env.example"
fi

if [ ! -d node_modules ]; then
  echo "worktree-setup: installing dependencies"
  pnpm install --frozen-lockfile
fi
