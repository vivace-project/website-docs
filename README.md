# Vivace documentation site

The source of [docs.vivace-project.org](https://docs.vivace-project.org/): the documentation of every Vivace
package, for every release and for the development version, as static HTML on GitHub Pages. It uses the Hugo theme
of [vivace-project/website](https://github.com/vivace-project/website), so both sites look the same, light and dark.

The documentation itself lives in the repositories of the packages, in reStructuredText below `doc/`. Changes to it
go there; this repository only builds the site.

## How it works

1. `bin/render` reads `docs.yaml`, mirrors the git repository of each package into `var/git/` and renders the
   documentation of every version with [Symfony's docs-builder](https://github.com/symfony-tools/docs-builder) into
   `var/render/<package>/<version>/`. The versions are the branch `main` ("latest"), maintenance branches (`1.x`,
   `2.0`) and release tags (`v1.2.0` becomes "1.2.0"); the newest release is "stable". A version is rendered again
   only when its commit changed, so a release is rendered once. The errors of the docs-builder, such as an unknown
   directive or a reference to a page that does not exist, are printed below each version. Errors in `main` or a
   maintenance branch fail the build after everything was rendered, so the site is never published from
   documentation that lost content; they are fixed in the package. A release cannot change any more: its errors are
   only printed. `CHANGELOG.md` at the root of a repository on `main` becomes a page as well
   (`var/render/<package>/changelog.json`), from Markdown with [league/commonmark](https://commonmark.thephpleague.com/).
2. `bin/assemble` turns the rendered pages into Hugo content (`content/`) and writes `data/docs.json` with all
   packages, versions and pages. The changelog of `main` is the last page of every version, in the group "Releases":
   it only grows, and a correction after a release is made on `main`.
3. Hugo builds every page of every version on each run, so the package and version menus of an old release also
   list the versions released after it, and they work without JavaScript. Pagefind adds the search index.

`bin/build` runs the three steps. All fourteen packages with two versions each (338 pages) render in about ten seconds
from scratch; a build in which nothing changed takes a second or two.

URLs: `/<package>/<version>/<page>.html`, `/<package>/stable/<page>.html` for the newest release (for latest before
the first release with documentation, so links to it work from the start) and `/<package>/` for the default version
(stable, or latest before the first release). Pages of a version other than stable show a banner that leads to the
current release and name it as their canonical page.

## Publishing

The workflow `.github/workflows/ci.yml` builds the site and deploys it to GitHub Pages: on every push to `main`,
when a package asks for it (a `repository_dispatch` with the type `docs`, sent after a push or a tag), every night
and by hand. A pull request only builds. `var/git/` and `var/render/` are kept in the Actions cache, so a run renders
only what changed. A run that fails, for example on errors in the documentation of a branch, deploys nothing: the
site stays as it was until the next run succeeds.

A package triggers a build with a token that may dispatch to this repository:

```bash
gh api repos/vivace-project/website-docs/dispatches -f event_type=docs
```

## Building locally

PHP 8.4 with Composer, Hugo 0.146 or newer (standard edition), Node.js for Pagefind (`npx`), git, and
vivace-project/website next to this repository (`../website`).

```bash
composer install
BASE_URL=http://127.0.0.1:8000/ bin/build
php -S 127.0.0.1:8000 -t public
```

Without `BASE_URL`, the site is built for `https://docs.vivace-project.org/`; `HUGO=/path/to/hugo` selects another
Hugo binary. To preview documentation that is not pushed yet, `docs.local.yaml` (not committed) replaces the
source of a package with another repository, for example a local clone:

```yaml
sources:
  audit-bundle: ../audit-bundle
```

## Where things live

| Path | Content |
|---|---|
| `docs.yaml` | Packages, their groups, repositories and documentation paths |
| `bin/render`, `bin/assemble`, `bin/build` | The build steps |
| `hugo.toml` | Site settings and menus; the theme comes from `../website/themes` |
| `layouts/docs/page.html` | A documentation page: menus, page list, search, the page, its table of contents |
| `layouts/_partials/docs/` | Menus, page list, version banner, previous and next page |
| `layouts/home.html` | The start page with all packages |
| `layouts/_partials/head-extra.html` | The stylesheet and scripts of the site, through the theme's hook in `head.html` |
| `assets/css/docs.css` | Styles of the documentation (builder HTML, code, notes, menus, search) |
| `assets/js/docs.js` | Search, menus, copy buttons; the pages work without it |

## License

Released under the MIT License, see [LICENSE](LICENSE): Copyright (c) 2026 [Byteworks GmbH](https://byteworks.ch).
