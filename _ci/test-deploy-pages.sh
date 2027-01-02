#!/usr/bin/env bash
# Tests of deploy-pages.sh. A local repository in a temporary folder plays the role of GitHub;
# nothing outside that folder is touched.
#
#   bash _ci/test-deploy-pages.sh
set -uo pipefail
S="$(cd "$(dirname "$0")" && pwd)/deploy-pages.sh"
T=$(mktemp -d); fails=0
ok()   { echo "  ok   $*"; }
bad()  { echo "  FAIL $*"; fails=$((fails+1)); }
check(){ if eval "$2"; then ok "$1"; else bad "$1"; fi; }
git init -q --bare "$T/remote.git"
export PAGES_REMOTE="file://$T/remote.git"
site(){ rm -rf "$T/$1"; mkdir -p "$T/$1/sub" "$T/$1/site_libs/_x"; echo "$2" > "$T/$1/index.html"; echo "$2 sub" > "$T/$1/sub/page.html"; echo lib > "$T/$1/site_libs/_x/a.js"; }
view(){ rm -rf "$T/view"; git clone -q --branch gh-pages "$T/remote.git" "$T/view" 2>/dev/null; }

echo "1. slug"
check "track/untyped-lambda-calculus" '[ "$(bash "$S" slug track/untyped-lambda-calculus)" = track-untyped-lambda-calculus ]'
check "fix/a b//c#1"                  '[ "$(bash "$S" slug "fix/a b//c#1")" = fix-a-b-c-1 ]'
check "../../etc gives no dots path"  '[ "$(bash "$S" slug "../../etc")" = etc ]'
check "empty name is refused"         '! bash "$S" slug "///" 2>/dev/null'

echo "2. first publish: the branch does not exist yet"
out=$(bash "$S" remove fix/typo)
check "remove before the first publish does nothing" 'echo "$out" | grep -q "nothing to change" && ! git -C "$T/remote.git" rev-parse -q --verify gh-pages >/dev/null'
site main1 "main v1"; echo old > "$T/main1/old-page.html"
bash "$S" publish "$T/main1" >/dev/null; view
check "index at the root"   '[ "$(cat $T/view/index.html)" = "main v1" ]'
check ".nojekyll exists"    '[ -f $T/view/.nojekyll ]'
check "nested files copied" '[ -f $T/view/site_libs/_x/a.js ] && [ -f $T/view/sub/page.html ]'
check "no branch/ folder"   '[ ! -e $T/view/branch ]'

echo "3. preview of a branch"
site pr1 "pr1 v1"
SOURCE_SHA=abcdef1234567 GITHUB_SHA=0000000000000 bash "$S" preview "$T/pr1" track/untyped-lambda-calculus >/dev/null; view
check "commit message names the built commit" 'git -C $T/view log -1 --format=%s | grep -q "at abcdef1$"'
check "preview in branch/<name>/" '[ "$(cat $T/view/branch/track-untyped-lambda-calculus/index.html)" = "pr1 v1" ]'
check "root untouched"            '[ "$(cat $T/view/index.html)" = "main v1" ] && [ -f $T/view/old-page.html ]'
check "list page names it"        'grep -q "./track-untyped-lambda-calculus/" $T/view/branch/index.html'
check "list page is noindex"      'grep -q noindex $T/view/branch/index.html'

echo "4. second preview, and an update of the first with a page removed"
site pr2 "pr2 v1"; bash "$S" preview "$T/pr2" fix/typo >/dev/null
site pr1 "pr1 v2"; rm "$T/pr1/sub/page.html"
bash "$S" preview "$T/pr1" track/untyped-lambda-calculus >/dev/null; view
check "first preview updated"       '[ "$(cat $T/view/branch/track-untyped-lambda-calculus/index.html)" = "pr1 v2" ]'
check "removed page is gone"        '[ ! -e $T/view/branch/track-untyped-lambda-calculus/sub/page.html ]'
check "second preview exists"       '[ "$(cat $T/view/branch/fix-typo/index.html)" = "pr2 v1" ]'
check "list has both"               '[ "$(grep -c "<li>" $T/view/branch/index.html)" = 2 ]'

echo "5. publish main again: stale page removed, previews kept"
site main2 "main v2"
bash "$S" publish "$T/main2" >/dev/null; view
check "root updated"        '[ "$(cat $T/view/index.html)" = "main v2" ]'
check "stale page removed"  '[ ! -e $T/view/old-page.html ]'
check "previews kept"       '[ -f $T/view/branch/fix-typo/index.html ] && [ -f $T/view/branch/track-untyped-lambda-calculus/index.html ]'

echo "6. same content again makes no commit"
n1=$(git -C "$T/remote.git" rev-list --count gh-pages)
out=$(bash "$S" publish "$T/main2"); n2=$(git -C "$T/remote.git" rev-list --count gh-pages)
check "no new commit"       '[ "$n1" = "$n2" ] && echo "$out" | grep -q "nothing to change"'

echo "7. remove"
bash "$S" remove fix/typo >/dev/null; view
check "folder removed"      '[ ! -e $T/view/branch/fix-typo ]'
check "other preview kept"  '[ -f $T/view/branch/track-untyped-lambda-calculus/index.html ]'
check "list has one"        '[ "$(grep -c "<li>" $T/view/branch/index.html)" = 1 ]'
out=$(bash "$S" remove fix/typo)
check "removing twice is harmless" 'echo "$out" | grep -q "nothing to change"'
bash "$S" remove track/untyped-lambda-calculus >/dev/null; view
check "last preview removed: no branch/ at all" '[ ! -e $T/view/branch ]'
check "root still there"    '[ "$(cat $T/view/index.html)" = "main v2" ]'

out=$(bash "$S" prune </dev/null)
check "prune without previews does nothing" 'echo "$out" | grep -q "nothing to change"'
for b in a/one a/one-more b/two; do site p "$b"; bash "$S" preview "$T/p" "$b" >/dev/null; done
printf 'a/one\nnot/published\n' | bash "$S" prune >/dev/null; view
check "prune keeps only the named branches" '[ "$(ls $T/view/branch | tr "\n" " ")" = "a-one index.html " ]'
check "prune updates the list"     '[ "$(grep -c "<li>" $T/view/branch/index.html)" = 1 ]'
check "prune leaves main alone"    '[ "$(cat $T/view/index.html)" = "main v2" ]'
echo a/one | bash "$S" prune > "$T/out"
check "pruning twice is harmless"  'grep -q "nothing to change" $T/out'
echo "" | bash "$S" prune >/dev/null; view
check "prune with no open pull request removes all" '[ ! -e $T/view/branch ] && [ -f $T/view/index.html ]'

echo "8. refusals"
site bad "x"; mkdir "$T/bad/branch"
check "site with top-level branch/ refused" '! bash "$S" publish "$T/bad" 2>/dev/null'
mkdir "$T/empty"
check "folder without index.html refused"   '! bash "$S" publish "$T/empty" 2>/dev/null'
check "no remote and no token refused"      '! env -u PAGES_REMOTE -u GITHUB_TOKEN bash "$S" remove x 2>/dev/null'
check "remove fails if the remote cannot be read" '! PAGES_REMOTE="file://$T/no-such.git" bash "$S" remove fix/typo >/dev/null 2>&1'

echo "9. six writers at the same time (five previews and main)"
pids=()
for i in 1 2 3 4 5; do site "par$i" "par $i"; bash "$S" preview "$T/par$i" "par/$i" >"$T/log$i" 2>&1 & pids+=($!); done
site main3 "main v3"; bash "$S" publish "$T/main3" >"$T/log0" 2>&1 & pids+=($!)
st=0; for p in "${pids[@]}"; do wait "$p" || st=1; done; view
check "all six finished without error" '[ $st = 0 ]'
check "all five previews present"      '[ "$(ls $T/view/branch | grep -c "^par-")" = 5 ]'
check "each has its own content"       '[ "$(cat $T/view/branch/par-3/index.html)" = "par 3" ]'
check "main published too"             '[ "$(cat $T/view/index.html)" = "main v3" ]'
check "list has five"                  '[ "$(grep -c "<li>" $T/view/branch/index.html)" = 5 ]'
echo "   retries seen: $(cat $T/log* | grep -c "push was refused")"
echo "   history: $(git -C $T/remote.git rev-list --count gh-pages) commits; last: $(git -C $T/remote.git log -1 --format='%an | %s' gh-pages)"
rm -rf "$T"
echo; [ $fails = 0 ] && echo "ALL PASSED" || echo "$fails FAILED"; exit $fails
