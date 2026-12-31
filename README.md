# Film Night for Jellyfin

A calm, artwork-first look for Jellyfin that feels the same on the TV, on a computer and on a phone. Made in the UK, for UK households: BBFC-style age ratings and "Series 1", not "Season 1".

> **This is my personal setup.** I'm sharing it so anyone can use it, copy it or change it as they wish, but it isn't an actively maintained project. I'll update it for new versions of Jellyfin as and when I update my own server, so please don't rely on fixes, support or a timetable.

**On the TV and computer**

![Home, a film, a show, and the details further down a film page](screenshots/tv.png)

**Browsing: Home rows, the library, genres and search**

![Home rows, film library, genres and search with requests](screenshots/browse.png)

**Further down: cast, series, episodes and actors**

![Cast, a show page, an episode list and an actor page](screenshots/details.png)

**On a phone**

![Home, a film, a show and an actor on a phone](screenshots/phone.png)

**Phone: Home rows, the library, and further down film, actor and search pages**

![Home rows, film library, cast, an actor and search on a phone](screenshots/phone-more.png)

## What you get

- **TV:** predictable remote control navigation, a banner that never jumps, details below the fold, no flashing or settling as pages load.
- **Computer:** the TV layout by itself, plus a top bar and row arrows for the mouse. Choose Desktop under Settings > Display to opt out.
- **Phone and foldables:** full-bleed artwork, a banner you can swipe, series buttons, big episode rows, proper actor pages, menus that slide up from the bottom.
- **Requests:** if you use Seerr through Jellyfin Enhanced, request pages match, quality is one tap, and a request can be undone for 7 seconds.
- **Actor pages:** "Also appeared in" shows what else someone has been in.

## Install

You need **Jellyfin 12.4 or newer** and an API key (Dashboard > API Keys).

```bash
git clone https://github.com/Parellius-Indiespring/jellyfin-film-night.git film-night
cd film-night
python3 install.py --url http://YOUR-SERVER:8096
```

The installer adds the plugins below if you don't have them, restarts Jellyfin once if it needs to, saves your current settings to a `backup-…` folder, then applies the theme. It keeps any custom CSS and scripts you already have. Add `--check` to see what it would do first, or `--uninstall` to take the theme off again. Run it again after a `git pull` to update.

**By hand:** install the plugins, paste `theme.css` into Dashboard > Branding > Custom CSS, and add `theme.js` as a script in JavaScript Injector.

Then hard-refresh your browser, and close and reopen Jellyfin on TVs.

### Plugins it uses

[File Transformation, Plugin Pages, Media Bar and Home Screen Sections](https://www.iamparadox.dev/jellyfin/plugins/manifest.json) by IAmParadox27 (Media Bar with M0RPH3US), and [JavaScript Injector and Jellyfin Enhanced](https://github.com/n00bcodr) by n00bcodr. ElegantFin is loaded from jsDelivr.

### Optional helper

`optional/` has a tiny nginx container that adds posters to "Also appeared in" (from TMDB, using your own free token) and a storage bar on the profile page. Copy `tmdb.conf.example` to `tmdb.conf`, set your media path in `docker-compose.yml`, start it, then put its address in `HELPER` near the top of `theme.js` and run the installer again. It has no login, so keep it on your home network. Without it, actor pages use text tiles from Wikidata.

## Android TV, Fire TV, Apple TV, Roku and Samsung

Most apps on these devices ignore custom styling, so there is a companion theme for [Moonfin](https://github.com/Moonfin-Client), a free, open-source set of Jellyfin apps: [`moonfin/film_night.theme.json`](moonfin/film_night.theme.json). It has the same colours, a tall artwork banner, the logo over the picture, and the details further down the page.

You need Moonfin 3.2 or newer. Upload the file on the Moonbase plugin's page in your Jellyfin dashboard, pick Film Night in the app, and say yes when it offers the theme's layout. It's a close relative, not a copy: the rating badges, undo button and animations are only in the web version.

![Film Night in Moonfin on a TV and computer](screenshots/moonfin.png)

![Film Night in Moonfin on a phone](screenshots/moonfin-phone.png)

*Pictures show Moonfin's own sample library, with open films from Blender Studio and others.*

**Early version:** it passes Moonfin's theme checker and has been tried in Moonfin 3.2's own preview at TV, computer and phone sizes, but not on a real device yet. Moonfin still says "Season" rather than "Series"; a theme can't change its wording.

## Good to know

- Works where Jellyfin uses the web interface: browsers, LG webOS, and the Jellyfin phone apps. It can't restyle native apps such as Jellyfin for Android TV or Swiftfin; see the Moonfin version above.
- Tested on Jellyfin 12.4 with an LG G6 and in Chromium at phone, foldable, computer and TV sizes. Not tested on iPhones, Samsung TVs or older versions.
- Actor pages send the actor's IMDb number to Wikidata when the helper isn't used. Nothing about you or your library is sent.
- The rating symbols are the BBFC's trademarks, used here only to show a title's rating. This project isn't connected to the BBFC, Jellyfin or any plugin author.

## Thanks

Built on [ElegantFin](https://github.com/lscambo13/ElegantFin) by lscambo13, and the plugins above. Much of the code was written with Claude.

Licence: GPL-2.0-or-later.
