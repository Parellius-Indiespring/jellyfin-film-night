# Film Night for Jellyfin

A calm, artwork-first look for Jellyfin, with consistency and polish across TV, computer and phone. Made in the UK, for UK households: BBFC-style age ratings and "Series 1", not "Season 1".

> **This is my personal setup.** I'm sharing it so anyone can use it, copy it or change it as they wish, but it isn't an actively maintained project. I'll update it for new versions of Jellyfin as and when I update my own server, so please don't rely on fixes, support or a timetable.

**On the TV and computer**

![Home, a film, a show, and the details further down a film page](screenshots/tv.png)

**Browsing: Home rows, the library, genres and search**

![Home rows, film library, genres and search with requests](screenshots/browse.png)

**Further down: cast, series, episodes and actors**

![Cast, the episodes of a single-series show, an actor page, and a show with several series](screenshots/details.png)

**Show pages**

![A show page on the TV and on a phone, with series buttons and episodes together](screenshots/show.png)

**Episode pages**

![Three episode pages, and the details further down](screenshots/episode.png)

**Player controls and pause screen**

![Player controls and the pause screen for a film and an episode](screenshots/player.png)

**On a phone**

![Home, a film, a show and an actor on a phone](screenshots/phone.png)

**Phone: Home rows, the library, and further down film, actor and search pages**

![Home rows, film library, cast, an actor and search on a phone](screenshots/phone-more.png)

## What you get

- **TV:** predictable remote control navigation, a banner that never jumps, details below the fold, no flashing or settling as pages load.
- **Computer:** the TV layout by itself, plus a top bar and row arrows for the mouse. Choose Desktop under Settings > Display to opt out.
- **Phone and foldables:** full-bleed artwork, a banner you can swipe, series buttons, big episode rows, proper actor pages, menus that slide up from the bottom.
- **Show pages:** Play says which episode it will start. Series buttons and their episodes sit together, opening on your next one, so you can choose without leaving the page.
- **Episode pages:** the episode's own picture, title and description up front, so they don't look like the show page. You can see how far through you are and what comes next.
- **A tidy information line:** dates written out, UK age ratings on episodes too, and the language only when there's no English.
- **Player and pause screen:** the title logo and a clean set of controls while you watch. Pause for a moment and you get full-screen artwork, which episode it is and how long is left. The "Next episode" box matches too.
- **No surprise trailers:** the home banner only ever shows artwork.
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

[File Transformation, Plugin Pages, Media Bar and Home Screen Sections](https://www.iamparadox.dev/jellyfin/plugins/manifest.json) by IAmParadox27 (Media Bar is originally by [MakD](https://github.com/MakD/Jellyfin-Media-Bar)), and [JavaScript Injector and Jellyfin Enhanced](https://github.com/n00bcodr) by n00bcodr. ElegantFin is loaded from jsDelivr.

### Optional helper

`optional/` has a tiny nginx container that adds posters to "Also appeared in" (from TMDB, using your own free token) and a storage bar on the profile page. Copy `tmdb.conf.example` to `tmdb.conf`, set your media path in `docker-compose.yml`, start it, then put its address in `HELPER` near the top of `theme.js` and run the installer again. It has no login, so keep it on your home network. Without it, actor pages use text tiles from Wikidata.

## Good to know

- The pause screen comes from Jellyfin Enhanced, so it needs to be switched on there. You can also set how long to wait before it appears (I use 20 seconds).
- Works where Jellyfin uses the web interface: browsers, LG webOS, and the Jellyfin phone apps. It can't restyle native apps, so it won't show on Android TV, Fire TV, Apple TV or Roku.
- Tested on Jellyfin 12.4 with an LG G6 and in Chromium at phone, foldable, computer and TV sizes. Not tested on iPhones, Samsung TVs or older versions.
- Actor pages send the actor's IMDb number to Wikidata when the helper isn't used. Nothing about you or your library is sent.
- Shows missing a Rotten Tomatoes score? Jellyfin Enhanced can fill them in from MDBList with your own free key (Display > MDBList Ratings). Give its two MDBList tasks a nightly schedule so new titles are covered too.
- If a title is missing its UK rating, set it in Jellyfin's metadata editor. A plain U, 12, 12A, 15 or 18 gets its badge automatically.
- The rating symbols are the BBFC's trademarks, used here only to show a title's rating. This project isn't connected to the BBFC, Jellyfin or any plugin author.

## Thanks

Built on [ElegantFin](https://github.com/lscambo13/ElegantFin) by lscambo13, and the plugins above. Much of the code was written with Claude.

Licence: GPL-2.0-or-later.
