#!/usr/bin/env python3
"""Installs the theme and the plugins it needs on a Jellyfin 12.4+ server. Needs only Python 3.8+, on any computer that can reach Jellyfin.

  python3 install.py --url http://192.168.1.10:8096              install or update
  python3 install.py --url http://192.168.1.10:8096 --check      show what would change, and change nothing
  python3 install.py --url http://192.168.1.10:8096 --uninstall  take the theme off again (plugins stay)

It asks for a Jellyfin API key (Dashboard > API Keys), or reads it from the JELLYFIN_API_KEY environment variable.
Jellyfin restarts once if plugins were missing. Your current settings are saved to a backup folder first.
"""
import argparse, getpass, json, os, sys, time, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
NAME = 'Theme: phone, TV and web'
START, END = '/* >>> theme: do not edit between these lines */', '/* <<< theme */'
INJECTOR = 'f5a34f7b2e8a4e6aa7223a216a81b374'
SOURCES = [('IAmParadox27 plugins', 'https://www.iamparadox.dev/jellyfin/plugins/manifest.json'),
           ('n00bcodr plugins', 'https://raw.githubusercontent.com/n00bcodr/jellyfin-plugins/main/manifest.json')]
PLUGINS = [('File Transformation', '5e87cc92571a4d8d8d98d2d4147f9f90'), ('Plugin Pages', '5b6550faa0144f4c8a2c59a43680ac6d'),
           ('Media Bar', '08f615ea21074f0489cc091035f54448'), ('Home Screen Sections', 'b8298e012697407ab44daa8dc795e850'),
           ('JavaScript Injector', INJECTOR), ('Jellyfin Enhanced', 'f69e946a4b3c4e9a8f0a8d7c1b2c4d9b')]


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('--url', required=True, help='address of your Jellyfin server')
    a.add_argument('--check', action='store_true', help='only show what would change')
    a.add_argument('--uninstall', action='store_true', help='remove the theme')
    a.add_argument('--yes', action='store_true', help="don't ask before changing anything")
    o = a.parse_args()
    base = o.url.rstrip('/')
    key = os.environ.get('JELLYFIN_API_KEY') or getpass.getpass('Jellyfin API key (hidden as you type): ').strip()

    def call(method, path, body=None, timeout=60):
        q = urllib.request.Request(base + path, method=method, data=None if body is None else json.dumps(body).encode(),
                                   headers={'Content-Type': 'application/json', 'Authorization': 'MediaBrowser Token="%s"' % key})
        raw = urllib.request.urlopen(q, timeout=timeout).read()
        return json.loads(raw) if raw else None

    def plugins():
        return {p['Id'].replace('-', '').lower(): p for p in call('GET', '/Plugins')}

    def wait_until(test, seconds, what):
        end = time.time() + seconds
        while time.time() < end:
            try:
                r = test()
                if r:
                    return r
            except (urllib.error.URLError, OSError, ValueError):
                pass
            time.sleep(2)
        sys.exit('Gave up waiting for %s. Nothing of the theme was applied; run this again once Jellyfin is up.' % what)

    try:
        info = call('GET', '/System/Info')
    except urllib.error.HTTPError as e:
        sys.exit('Jellyfin refused the API key.' if e.code in (401, 403) else 'Jellyfin answered with error %s.' % e.code)
    except (urllib.error.URLError, OSError) as e:
        sys.exit('Could not reach %s: %s' % (base, e))
    version = tuple(int(x) for x in info['Version'].split('.')[:2])
    print('Found Jellyfin', info['Version'])
    if version < (12, 4) and not o.uninstall:
        sys.exit('This theme needs Jellyfin 12.4 or newer.')

    have = plugins()
    missing = [] if o.uninstall else [p for p in PLUGINS if p[1] not in have]
    print('Plugins to install:', ', '.join(n for n, _ in missing) or 'none')
    print('Then', 'remove' if o.uninstall else 'add', 'the theme CSS and script. Your own custom CSS and scripts are kept.')
    if o.check:
        return
    if not o.yes and input('Go ahead? [y/N] ').strip().lower() not in ('y', 'yes'):
        sys.exit('Nothing changed.')

    if missing:
        playing = [s for s in call('GET', '/Sessions') if s.get('NowPlayingItem')]
        if playing:
            sys.exit('Someone is watching something, and this needs a restart. Nothing changed; try again later.')
        repos = call('GET', '/Repositories') or []
        new = [{'Name': n, 'Url': u, 'Enabled': True} for n, u in SOURCES if u not in [r.get('Url') for r in repos]]
        if new:
            call('POST', '/Repositories', repos + new)
        listed = {p['guid'].replace('-', '').lower(): p for p in call('GET', '/Packages', timeout=120)}
        for name, guid in missing:
            if guid not in listed:
                sys.exit('%s is not offered for your Jellyfin version. Install it by hand, then run this again.' % name)
        for name, guid in missing:
            print('Installing', name)
            call('POST', '/Packages/Installed/%s?assemblyGuid=%s' % (urllib.parse.quote(listed[guid]['name']), guid))
        wait_until(lambda: all(g in plugins() for _, g in missing), 240, 'the plugins to download')
        print('Restarting Jellyfin')
        call('POST', '/System/Restart')
        time.sleep(6)
        wait_until(lambda: all(plugins().get(g, {}).get('Status') == 'Active' for _, g in missing), 240, 'Jellyfin to restart')

    brand = call('GET', '/System/Configuration/branding')
    script = call('GET', '/Plugins/%s/Configuration' % INJECTOR) if INJECTOR in plugins() else None
    folder = os.path.join(HERE, 'backup-' + time.strftime('%Y%m%d-%H%M%S'))
    stem, n = folder, 2
    while os.path.exists(folder):
        folder, n = '%s-%d' % (stem, n), n + 1
    os.makedirs(folder)
    for n, d in (('branding.json', brand), ('javascript-injector.json', script)):
        with open(os.path.join(folder, n), 'w', encoding='utf-8') as f:
            json.dump(d, f, indent=1)
    print('Backup saved in', folder)

    css = brand.get('CustomCss') or ''
    if START in css and END in css:
        css = css[:css.index(START)] + css[css.index(END) + len(END):]
    css = css.strip()
    if not o.uninstall:
        with open(os.path.join(HERE, 'theme.css'), encoding='utf-8') as f:
            css = START + '\n' + f.read().strip() + '\n' + END + ('\n' + css if css else '')
    brand['CustomCss'] = css
    call('POST', '/System/Configuration/branding', brand)

    if script is not None:
        entries = [e for e in script.get('CustomJavaScripts') or [] if e.get('Name') != NAME]
        if not o.uninstall:
            with open(os.path.join(HERE, 'theme.js'), encoding='utf-8') as f:
                entries.append({'Name': NAME, 'Script': f.read(), 'Src': '', 'Module': False, 'Enabled': True, 'RequiresAuthentication': False})
        script['CustomJavaScripts'] = entries
        call('POST', '/Plugins/%s/Configuration' % INJECTOR, script)

    ok = (START in (call('GET', '/System/Configuration/branding').get('CustomCss') or '')) != o.uninstall
    print(('Theme removed.' if o.uninstall else 'Theme installed.') + ' Reload Jellyfin in your browser, and close and reopen it on TVs.' if ok
          else 'Jellyfin did not keep the change. Your backup is in ' + folder)
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
