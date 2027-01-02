#!/usr/bin/env bash
# Checks what this public repository publishes: the files, and the commits
# the push mirror copies to GitHub. Fails if
#   - a tracked file contains a private-range IPv4 address;
#   - a tracked file, or a commit's author, committer or message, matches the
#     denylist;
#   - a commit carries an email address outside the public ones below.
# The denylist (DENYLIST) and its allowlist (ALLOWLIST) come from Actions
# secrets: one Perl-compatible regular expression per line, matched without
# regard to case. A line passes only if it stops matching the denylist once
# allowlisted text is removed from it. Output names files, lines and commits,
# never the matched text, so the lists stay out of the logs.
#
# Usage: scripts/check-public.sh [RANGE]
# RANGE is the commits to check (base..head); without it, only the files are
# checked. Fix the content, never the check.
set -euo pipefail

range=${1:-}
status=0

# Email addresses a commit may carry: Tyler's and the agent's on the site's
# domain, Gitea's identity for the merges it signs, the site's CI, and the
# attribution trailer Claude Code adds.
public_email='^([a-z0-9._-]+@mcgeorge\.us|gitea@noreply\.mcgeorge\.us|ci@noreply\.mcgeorge\.us|noreply@anthropic\.com)$'

# Private IPv4 ranges (RFC 1918). Examples belong in the documentation ranges.
private='(^|[^0-9.])(10\.[0-9]{1,3}|172\.(1[6-9]|2[0-9]|3[01])|192\.168)\.[0-9]{1,3}\.[0-9]{1,3}([^0-9]|$)'
if git ls-files -z | xargs -0 grep -nIE "$private" --; then
  echo "error: private-range IPv4 address found; use 192.0.2.0/24, 198.51.100.0/24 or 203.0.113.0/24" >&2
  status=1
fi

if [ -z "${DENYLIST:-}" ]; then
  echo "error: the SITE_CONTENT_DENYLIST secret is not set, so the denylist scan cannot run" >&2
  exit 1
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
printf '%s\n' "$DENYLIST" > "$work/deny"
printf '%s\n' "${ALLOWLIST:-}" > "$work/allow"

# Reads "name:where:text" on standard input and prints "name:where" for each
# line that still matches the denylist after allowlisted text is removed.
scan() {
  perl -e '
    sub load {
      my ($file, $list) = @_;
      open my $h, "<", $file or die "error: cannot read the $list\n";
      my (@re, $n);
      while (my $p = <$h>) {
        $n++;
        chomp $p;
        # Pasted lists can carry Windows line endings or stray spaces.
        $p =~ s/\r$//;
        $p =~ s/^\s+|\s+$//g;
        next unless length $p;
        my $re = eval { qr/$p/i };
        die "error: $list line $n is not a valid regular expression\n" unless $re;
        push @re, $re;
      }
      return @re;
    }
    my @deny  = load($ARGV[0], "denylist");
    my @allow = load($ARGV[1], "allowlist");
    while (my $line = <STDIN>) {
      chomp $line;
      my ($name, $where, $text) = split /:/, $line, 3;
      $text //= "";
      $text =~ s/$_//g for @allow;
      for my $re (@deny) {
        if ($text =~ $re) { print "$name:$where\n"; last }
      }
    }
  ' "$work/deny" "$work/allow"
}

hits=$(git grep -nI --no-color -e '' | scan)
if [ -n "$hits" ]; then
  echo "$hits"
  echo "error: denylisted text found at the file lines above" >&2
  status=1
fi

[ -n "$range" ] || exit "$status"

for c in $(git rev-list "$range"); do
  short=${c::10}
  # Identity fields first, then the message, one line each.
  {
    git log -1 --format='author:%an <%ae>%ncommitter:%cn <%ce>' "$c"
    git log -1 --format=%B "$c" | awk '{ print "message line " NR ":" $0 }'
  } | sed "s/^/$short:/" > "$work/commit"

  hits=$(scan < "$work/commit")
  if [ -n "$hits" ]; then
    echo "$hits"
    echo "error: commit $short has denylisted text in the fields above" >&2
    status=1
  fi

  # Every email address in the commit, identities and trailers alike.
  bad=$(cut -d: -f3- "$work/commit" | grep -oiE '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]+' |
    tr 'A-Z' 'a-z' | sort -u | grep -cvE "$public_email" || true)
  if [ "$bad" -gt 0 ]; then
    echo "error: commit $short carries $bad email address(es) that aren't public ones" >&2
    status=1
  fi
done

exit "$status"
