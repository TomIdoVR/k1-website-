"""Shared plumbing for running `claude -p` unattended (director run, analyst evals).

Auth: the CLI's interactive OAuth session expires and cannot refresh without a person, which is
how every headless job on this Mac started failing around 2026-11-05 ("OAuth session expired and
could not be refreshed") without anyone noticing. Unattended runs therefore use a long-lived
token from `claude setup-token`, kept in the login Keychain and read at run time:

    claude setup-token                       # prints a token (Omer runs this)
    security add-generic-password -U -a "$USER" -s kabatone-claude-headless -w
                                             # paste it at the prompt (stays out of shell history)

If the Keychain item is missing, the CLI's own login is tried. `auth_ok()` is checked before any
real work so a dead login is reported loudly instead of producing an empty run.
"""
import os
import shutil
import subprocess

CLAUDE = shutil.which('claude') or '/opt/homebrew/bin/claude'
KEYCHAIN_SERVICE = 'kabatone-claude-headless'


def env():
    e = {k: v for k, v in os.environ.items() if k != 'CLAUDECODE'}
    e['PATH'] = '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:' + e.get('PATH', '')
    if not e.get('CLAUDE_CODE_OAUTH_TOKEN'):
        r = subprocess.run(['security', 'find-generic-password', '-s', KEYCHAIN_SERVICE, '-w'],
                           capture_output=True, text=True)
        if r.returncode == 0 and r.stdout.strip():
            e['CLAUDE_CODE_OAUTH_TOKEN'] = r.stdout.strip()
    return e


def auth_ok(timeout=120):
    """(ok, message). One tiny call; distinguishes a dead login from everything else."""
    try:
        r = subprocess.run([CLAUDE, '-p', 'Reply with the single word ok.', '--model',
                            'claude-haiku-5-5', '--no-session-persistence'],
                           capture_output=True, text=True, timeout=timeout, env=env(), cwd='/tmp')
    except subprocess.TimeoutExpired:
        return False, 'claude -p timed out on a one-word reply'
    out = (r.stdout + r.stderr).strip()
    if r.returncode == 0 and 'ok' in out.lower():
        return True, 'ok'
    return False, out[-300:] or f'exit {r.returncode}'
