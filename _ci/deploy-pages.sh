#!/usr/bin/env bash
# Stores a built site in the branch gh-pages. The workflow deploy.yml puts that branch on the web.
#
#   deploy-pages.sh publish <site-dir>            the site of main goes to the root; previews are kept
#   deploy-pages.sh preview <site-dir> <branch>   the site of a branch goes to branch/<name>/
#   deploy-pages.sh remove  <branch>              deletes branch/<name>/
#   deploy-pages.sh prune                         deletes every branch/<name>/ except those of the branches
#                                                 named on the standard input, one per line
#   deploy-pages.sh slug    <branch>              prints <name>: the branch name as a folder name
#
# <name> is the branch name with every run of characters other than letters, digits,
# ".", "_" and "-" replaced by one "-": track/untyped-lambda-calculus -> track-untyped-lambda-calculus.
#
# Environment:
#   PAGES_REMOTE   where to push. Default: this repository on GitHub, with GITHUB_TOKEN.
#   PAGES_BRANCH   the branch that holds the built site. Default: gh-pages.
#   PREVIEW_DIR    the folder that holds the previews. Default: branch.
#   SOURCE_SHA     the commit the site was built from, for the commit message. Default: GITHUB_SHA.
#
# Several runs can write at the same time (two pull requests, or a pull request and main).
# Each run changes only its own folder, so a refused push is repeated on a fresh copy.

set -euo pipefail

PAGES_BRANCH="${PAGES_BRANCH:-gh-pages}"
PREVIEW_DIR="${PREVIEW_DIR:-branch}"
ATTEMPTS=8

die() { echo "deploy-pages: $*" >&2; exit 1; }

slug_of() {
  local name
  name="$(printf '%s' "$1" | sed -E 's/[^A-Za-z0-9._-]+/-/g; s/^[-.]+//; s/[-.]+$//')"
  [ -n "$name" ] || die "the branch name '$1' gives an empty folder name"
  printf '%s' "$name"
}

mode="${1:-}"
src=""
branch=""
case "$mode" in
  publish) [ $# -eq 2 ] || die "usage: publish <site-dir>"; src="$2" ;;
  preview) [ $# -eq 3 ] || die "usage: preview <site-dir> <branch>"; src="$2"; branch="$3" ;;
  remove)  [ $# -eq 2 ] || die "usage: remove <branch>"; branch="$2" ;;
  prune)   [ $# -eq 1 ] || die "usage: prune < list-of-branches-to-keep" ;;
  slug)    [ $# -eq 2 ] || die "usage: slug <branch>"; slug_of "$2"; echo; exit 0 ;;
  *)       die "usage: publish <site-dir> | preview <site-dir> <branch> | remove <branch> | prune | slug <branch>" ;;
esac

name=""
[ -z "$branch" ] || name="$(slug_of "$branch")"

keep=$'\n' # the folder names to keep, each between two line ends
if [ "$mode" = prune ]; then
  while IFS= read -r line; do
    [ -z "$line" ] || keep+="$(slug_of "$line")"$'\n'
  done
fi

if [ -n "$src" ]; then
  [ -f "$src/index.html" ] || die "'$src' has no index.html: render the site first"
  src="$(cd "$src" && pwd)"
fi
if [ "$mode" = publish ] && [ -e "$src/$PREVIEW_DIR" ]; then
  die "the site has a top-level '$PREVIEW_DIR', and that name is kept for the previews"
fi

if [ -z "${PAGES_REMOTE:-}" ]; then
  [ -n "${GITHUB_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ] \
    || die "set PAGES_REMOTE, or GITHUB_TOKEN and GITHUB_REPOSITORY"
  PAGES_REMOTE="https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
fi

sha="${SOURCE_SHA:-${GITHUB_SHA:-}}"
case "$mode" in
  publish) message="Publish main${sha:+ at ${sha:0:7}}" ;;
  preview) message="Preview of ${branch}${sha:+ at ${sha:0:7}}" ;;
  remove)  message="Remove the preview of ${branch}" ;;
  prune)   message="Remove the previews without an open pull request" ;;
esac

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
work="$tmp/pages"

# A fresh copy of the Pages branch, or an empty one if the branch does not exist yet.
fresh_copy() {
  local status=0
  rm -rf "$work"
  git ls-remote --exit-code "$PAGES_REMOTE" "refs/heads/$PAGES_BRANCH" >/dev/null || status=$?
  case "$status" in
    0)
      git clone --quiet --depth 1 --single-branch --branch "$PAGES_BRANCH" "$PAGES_REMOTE" "$work"
      ;;
    2) # git's answer for "there is no such branch"; any other code is a real error
      git init --quiet "$work"
      git -C "$work" checkout --quiet --orphan "$PAGES_BRANCH"
      git -C "$work" remote add origin "$PAGES_REMOTE"
      ;;
    *) die "could not read $PAGES_BRANCH (git ls-remote ended with $status)" ;;
  esac
}

apply_change() {
  local d
  case "$mode" in
    publish)
      # Everything except the previews is replaced, so a deleted page disappears from the site.
      find "$work" -mindepth 1 -maxdepth 1 ! -name .git ! -name "$PREVIEW_DIR" -exec rm -rf {} +
      cp -R "$src"/. "$work"/
      ;;
    preview)
      rm -rf "${work:?}/$PREVIEW_DIR/$name"
      mkdir -p "$work/$PREVIEW_DIR/$name"
      cp -R "$src"/. "$work/$PREVIEW_DIR/$name"/
      ;;
    remove)
      rm -rf "${work:?}/$PREVIEW_DIR/$name"
      ;;
    prune)
      for d in "$work/$PREVIEW_DIR"/*/; do
        [[ "$keep" == *$'\n'"$(basename "$d")"$'\n'* ]] || rm -rf "$d"
      done
      ;;
  esac
  # Without this file GitHub Pages runs Jekyll, which drops some folders.
  : > "$work/.nojekyll"
  write_list
}

# branch/index.html: the list of the previews that exist now.
write_list() {
  local dir="$work/$PREVIEW_DIR" d names=()
  [ -d "$dir" ] || return 0
  rm -f "$dir/index.html"
  for d in "$dir"/*/; do
    [ -d "$d" ] && names+=("$(basename "$d")")
  done
  if [ ${#names[@]} -eq 0 ]; then
    rmdir "$dir"
    return 0
  fi
  {
    echo '<!doctype html>'
    echo '<html lang="en"><head><meta charset="utf-8">'
    echo '<meta name="robots" content="noindex, nofollow">'
    echo '<meta name="viewport" content="width=device-width, initial-scale=1">'
    echo '<title>Previews of branches</title>'
    echo '<style>body{font-family:system-ui,sans-serif;max-width:44rem;margin:3rem auto;padding:0 1rem;line-height:1.5}li{margin:.4rem 0}</style>'
    echo '</head><body>'
    echo '<h1>Previews of branches</h1>'
    echo '<p>Drafts from open pull requests. They are not the course site: <a href="../">the course site is here</a>.</p>'
    echo '<ul>'
    for d in "${names[@]}"; do
      echo "<li><a href=\"./$d/\">$d</a></li>"
    done
    echo '</ul>'
    echo '</body></html>'
  } > "$dir/index.html"
}

for attempt in $(seq 1 "$ATTEMPTS"); do
  fresh_copy
  if [ "$mode" = remove ] && [ ! -d "$work/$PREVIEW_DIR/$name" ]; then
    echo "deploy-pages: nothing to change: there is no preview of $branch"
    exit 0
  fi
  if [ "$mode" = prune ] && [ ! -d "$work/$PREVIEW_DIR" ]; then
    echo "deploy-pages: nothing to change: there are no previews"
    exit 0
  fi
  apply_change
  git -C "$work" add --all
  if git -C "$work" diff --cached --quiet; then
    echo "deploy-pages: nothing to change"
    exit 0
  fi
  git -C "$work" \
    -c user.name="github-actions[bot]" \
    -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
    commit --quiet -m "$message"
  if git -C "$work" push --quiet origin "HEAD:refs/heads/$PAGES_BRANCH"; then
    echo "deploy-pages: done: $message"
    exit 0
  fi
  echo "deploy-pages: the push was refused (attempt $attempt of $ATTEMPTS); another run was faster, trying again"
  sleep $(( (RANDOM % 4) + 1 ))
done

die "could not push to $PAGES_BRANCH after $ATTEMPTS attempts"
