# Contribution ideas for pdf-lib

Working notes for small fixes to offer to [cantoo-scribe/pdf-lib](https://github.com/cantoo-scribe/pdf-lib).
This branch holds notes only and is never merged.

Checked against upstream `89a452c0` (29 December 2026) with `repro.cjs`. Run it again before starting: an
idea may have been fixed since.

## Sent

- A catalog without `/Type`: branch `recover-catalog-without-type`, pull request 211.

## Next

The next one waits for an answer to the question in pull request 211: small pull requests, or an issue first?

1. **Accept a header without a full version, and a `startxref` without a number.** `%PDF-` and `%PDF-1` stop the
   parse, and so does `startxref` followed directly by `%%EOF`. See `parseHeader` and `maybeParseTrailer` in
   `src/core/parser/PDFParser.ts`. Small.

## Later

2. **Wrong or looping `/Parent` links.** A number as `/Parent` throws, and a page tree root that names itself as
   its parent overflows the stack. See `ascend` in `src/core/structures/PDFPageLeaf.ts`. Small.
3. **A catalog that lost its `/Pages`.** When exactly one page tree root survives, it can be used. Extends
   `maybeRecoverRoot`. Small to medium.
4. **PNG and TIFF predictors in FlateDecode.** `decodeStream` in `src/core/streams/decode.ts` ignores
   `/DecodeParms`, so predicted data comes out undecoded. Small to medium.
5. **`copyPages` also copies pages that were not selected** when a link on a selected page points to them. The
   result shows one page but still holds the other. This changes behaviour, so open an issue first. Medium.
6. **Error classes have no `name`.** Every error reports as `Error`, which is hard to read in minified builds.
   Very small.

## Also useful

- Test and comment on pull request 158 (faster cross-reference stream inserts on large saves).

## Run the checks

From a checkout of `master`, after `yarn install` and `yarn build:packages`:

```bash
npx esbuild src/index.ts --bundle --platform=node --format=cjs --outfile=/tmp/pdf-lib.cjs
```

Then, from this branch:

```bash
node repro.cjs /tmp/pdf-lib.cjs
```
