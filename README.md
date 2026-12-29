# Contribution notes for pdf-lib

Working notes for fixes offered to [cantoo-scribe/pdf-lib](https://github.com/cantoo-scribe/pdf-lib).
This branch holds notes only and is never merged. **Read this first in every session, and update it at the end.**

Last updated: 29 December 2026. Branches are based on upstream `a4d9d1c`.

## Why we do this

[PDkef](https://github.com/shlomsh/pdkef) works around several problems in pdf-lib. Each fix that lands upstream
helps every app built on the library, and lets PDkef delete code. **Rank ideas by the workaround they remove**, not by
how easy they are.

## Rules for commits and pull requests

- No reference to AI anywhere: commits, pull requests, comments, code or notes. Commit as `shlomsh`.
- Base the branch on upstream `master`, not on the fork's `master`, which lags behind.
- Read `docs/CONTRIBUTING.md` and `docs/MAINTAINERSHIP.md#pull-requests`. Fill in every section of the template, one
  topic per pull request. Tick only what was really done.
- Pull requests upstream can only be opened from the `shlomsh` account itself. Prepare a pre-filled link; the tools that push to the fork get a 403 there.
- Pick the right kind of test: small in-memory unit tests, and an existing integration test in `apps/` (Node, Deno,
  web and React Native have their own copies) for what has to be seen. Do not slow the test suite down.
- Explain the real case in PDkef that led to the fix. Write warmly and briefly: "Bonjour François, ... Merci beaucoup".
- Never sound commercial. Call PDkef open source, not free, and link to its repository, not to the site.

## What we know about the maintainer

François Billioud (`Sharcoux`) answers fast, usually with one line, and tends to commit his own version and close the
pull request instead of merging. The fix still ships. He has not answered whether he prefers small pull requests or an
issue first, nor the personal note in 211.

## Sent

| Pull request | What | Result |
|---|---|---|
| 187 | Encrypt every string outside object streams | Fixed in `bb1a48d`, for 2.12.0 |
| 188 | Keep `/Info`, `/ID` and valid strings when unlocking | Fixed in `c2b3270`, for 2.12.0 |
| 211 | Open PDFs whose catalog has no `/Type` | Fixed in `ba2b69e`, for 2.12.0 |
| 212 | `copyPages` brings hidden pages along, branch `copy-pages-without-hidden-pages`, text in `PR-copy-pages.md`. PDkef replaces `copyPages` with `src/editor/adapters/pdf/keptPages.ts` because of this (PDK-258) | Open |

## Ready to send

2. **An incomplete header or `startxref`**, branch `header-startxref`. Removes `src/lib/pdf/pdfRepairs.ts`.
   Tested at `fb52a76`. Waits until 212 is merged or closed, because both add a line at the same place in `CHANGELOG.md`.
   Then update the branch to upstream `master` and test again. The draft text is in `PR-header-startxref.md`.

## Next, by the PDkef code they remove

3. **Wrong or looping `/Parent` links.** `ascend` in `src/core/structures/PDFPageLeaf.ts`. Removes `repairPageParents`.
4. **A catalog that lost its `/Pages`**, when exactly one page tree root survives. Extends `maybeRecoverRoot`. Removes
   `repairPageTree`.
5. **Error classes have no `name`**, so minified builds report `zo` or `fm`. Removes `nameErrorClasses` in `pdfLib.js`.
6. **Form fields in `copyPages`**: a copied widget still brings its siblings from other pages, values included, and the
   form itself is not carried over. Discuss in an issue first; this is most of what remains in `keptPages.ts`.
7. **`embedPdf` and `embedPages` bring hidden pages along too.** Pass an empty `Map` as the third argument of
   `PDFObjectCopier.for` in `embedPages`. Very small; offered in the `copyPages` pull request.
8. **PNG and TIFF predictors in FlateDecode** are ignored by `decodeStream`. No PDkef workaround known.

## When 2.12.0 is released: what to change in PDkef

- **Unlock breaks without a change.** `load(bytes, { password })` now keeps the document encrypted, so the "unlocked"
  copy still asks for the password. In `src/lib/pdf/openPdfDoc.ts`, call `doc.decrypt()` right after both loads that
  pass a `password`. Checked against upstream `108edb5`: every security test passes with those two lines.
- Three other tests need a new fixture or wording, because the catalog is compressed again: one in `pdfRepairs.test.ts`
  ("keeps the page-tree-recovered bytes") and two in `compressImages.test.js` ("untouched, without throwing").
- Delete `patches/@cantoo+pdf-lib+2.11.1.patch`: its fixes are upstream, and the checks above ran without it.
- Delete `repairCatalogType`.

## Run the checks

`repro.cjs` shows which ideas still reproduce. From a checkout of upstream `master`, after `yarn install` and
`yarn build:packages`:

```bash
npx esbuild src/index.ts --bundle --platform=node --format=cjs --outfile=/tmp/pdf-lib.cjs
```

Then, from this branch:

```bash
node repro.cjs /tmp/pdf-lib.cjs
```
