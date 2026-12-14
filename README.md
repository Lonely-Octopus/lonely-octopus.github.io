# Lonely Octopus

This repository publishes [lonely-octopus.github.io](https://lonely-octopus.github.io/). The company website at [lonelyoctopus.com](https://lonelyoctopus.com/) is managed separately.

## What to edit

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Homepage text and link in `<main>`, search and sharing metadata in `<head>` |
| [site.css](site.css) | Layout, colors, and typography for the homepage and error page |
| [octopus.svg](octopus.svg) | Logo and browser icon |
| [404.html](404.html) | Page shown for missing URLs |
| [treat/](treat/) | [Octopus Cove](https://lonely-octopus.github.io/treat/), a standalone 3D scene |

## Make a change

- **On GitHub**, open a file, select the pencil icon, then **Commit changes**. Choose a new branch and open a pull request against `main`.
- **Locally**, create a branch from the latest `main`. Open `index.html` in a browser and refresh after edits. No install or build is needed. Commit, push your branch, and open a pull request.

Check narrow and wide screens, tab to the link, and verify its destination. Keep the homepage focused on the name, logo, and link. Keep the search and social descriptions in sync.

### Previewing Octopus Cove

Serve the repository root with a local HTTP server and open `/treat/`. The game uses JavaScript modules, so opening its HTML file directly won’t work. Edit `cove.js` for controls and placement, `reef.js` for scenery, and `friends.js` and `treasures.js` for models. Three.js and Fredoka ship with their licenses in `treat/vendor/`.

## Publish and verify

Merging into `main` publishes the repository root automatically. Check the latest Pages run in [Actions](https://github.com/Lonely-Octopus/lonely-octopus.github.io/actions), then open the live site. [Publishing can take up to 10 minutes](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). If a change breaks the site, revert the merged pull request and merge the revert.

## Updating the logo

After changing `octopus.svg`, run `sh _tools/branding.sh` from the repository root with ImageMagick 7 and either librsvg (`rsvg-convert`) or Node.js with `sharp`. The script defaults to Arial Bold on macOS. Set `FONT` to a bold font file on other systems. Review and commit `favicon.ico`, `apple-touch-icon.png`, and [social.png](social.png) alongside the SVG.
