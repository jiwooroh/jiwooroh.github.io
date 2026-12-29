"""Write data/plugin-stats.json: Obsidian download counts for my plugins, and whether each one earns a chip.

A plugin shows its download count when either
  1. it has a lot of downloads overall (>= MIN_TOTAL), or
  2. it is gaining them quickly for its age (>= MIN_PER_DAY downloads per day since its first release).
Run daily by .github/workflows/plugin-stats.yml.
"""
import json, os, sys, urllib.request
from datetime import datetime, timezone

PLUGINS = {                      # Obsidian plugin id -> GitHub repo
    'extended-base': 'jiwooroh/extended-base',
    'typefold': 'jiwooroh/obsidian-typefold',
    'multi-ai-assistant': 'jiwooroh/multi-ai-assistant',
    'notion-selection-toolbar': 'jiwooroh/notion-selection-toolbar',
    'notion-style-comments': 'jiwooroh/notion-document-comments',
}
MIN_TOTAL, MIN_PER_DAY, MIN_AGE_DAYS = 1000, 15, 3
STATS = 'https://raw.githubusercontent.com/obsidianmd/obsidian-releases/HEAD/community-plugin-stats.json'
OUT = os.path.join(os.path.dirname(__file__), '..', 'data', 'plugin-stats.json')


def get(url, api=False):
    req = urllib.request.Request(url, headers={'User-Agent': 'plugin-stats-script'})
    if api and os.environ.get('GITHUB_TOKEN'):
        req.add_header('Authorization', 'Bearer ' + os.environ['GITHUB_TOKEN'])
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def first_release(repo, old):
    try:
        rel = get(f'https://api.github.com/repos/{repo}/releases?per_page=100', api=True)
        dates = [r['published_at'] for r in rel if r.get('published_at')]
        return min(dates)[:10] if dates else old
    except Exception as e:                      # keep the last known date if the API is unavailable
        print('releases failed for', repo, e, file=sys.stderr)
        return old


def main():
    prev = {}
    if os.path.exists(OUT):
        prev = json.load(open(OUT)).get('plugins', {})
    stats = get(STATS)
    today = datetime.now(timezone.utc).date()
    out = {}
    for pid, repo in PLUGINS.items():
        dl = (stats.get(pid) or {}).get('downloads')
        first = first_release(repo, (prev.get(pid) or {}).get('first_release'))
        age = (today - datetime.fromisoformat(first).date()).days if first else None
        per_day = round(dl / max(age, 1), 1) if dl is not None and age is not None else None
        show = dl is not None and (dl >= MIN_TOTAL or (per_day is not None and age >= MIN_AGE_DAYS and per_day >= MIN_PER_DAY))
        out[pid] = {'downloads': dl, 'first_release': first, 'per_day': per_day, 'show': bool(show)}
    data = {'updated': today.isoformat(), 'rule': f'>= {MIN_TOTAL} downloads, or >= {MIN_PER_DAY}/day since first release', 'plugins': out}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w') as f:
        json.dump(data, f, indent=2)
        f.write('\n')
    print(json.dumps(data, indent=2))


if __name__ == '__main__':
    main()
