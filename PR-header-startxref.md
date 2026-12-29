Bonjour François,

Here is a second, much smaller fix from [PDkef](https://github.com/shlomsh/pdkef), independent of #212. It is about opening files that are only slightly damaged.

## What?

`PDFDocument.load` now opens two kinds of PDFs that used to fail:

- the header has no full version (`%PDF-` or `%PDF-1`)
- `startxref` has no number after it

## Why?

Everything else in these files can be fine, with all the pages still there, but the parser stopped at the missing number. In PDkef we add the missing number to a copy of the file and try again. It would be nicer for everyone if the library simply opened it.

## How?

- A header without a version is read as 1.7. A lone `1` is also read as 1.7, and a lone `2` as 2.0.
- When `startxref` has no number, the trailers are read in file order. Incremental saves then link to the latest cross-reference section that was found.
- When the number is missing and an object follows, its object number is not mistaken for the offset.

## Testing?

- Ten new unit test cases, built in memory, fail without the change. The full unit suite passes.
- I compared 110 PDFs before and after. They all behave the same, and the saved files are identical.
- I then removed the version from 107 of them, and the `startxref` number from 105. None of these damaged copies opened before. Now they all do, with the right number of pages.
- I ran all the integration tests in Node and Deno. I did not run the web and React Native ones, since the change is only in the parser.

## New Dependencies?

No

## Screenshots

N/A

## Suggested Reading?

Yes. ISO 32000-1, 7.5.2 (File header) and 7.5.5 (File trailer) are the relevant sections here.

## Anything Else?

As always, please feel free to change anything, or to write it your own way.

Merci beaucoup!

Shlomi

## Checklist

- [x] I read [CONTRIBUTING.md](https://github.com/Hopding/pdf-lib/blob/master/docs/CONTRIBUTING.md).
- [x] I read [MAINTAINERSHIP.md#pull-requests](https://github.com/Hopding/pdf-lib/blob/master/docs/MAINTAINERSHIP.md#pull-requests).
- [x] I added/updated unit tests for my changes.
- [ ] I added/updated integration tests for my changes.
- [x] I [ran the integration tests](https://github.com/Hopding/pdf-lib/blob/master/docs/CONTRIBUTING.md#running-the-integration-tests). (Node and Deno)
- [ ] I tested my changes in Node, Deno, and the browser. (Node and Deno only)
- [ ] I viewed documents produced with my changes in Adobe Acrobat, Foxit Reader, Firefox, and Chrome.
- [x] I added/updated doc comments for any new/modified public APIs. (None changed)
- [x] My changes work for both **new** and **existing** PDF files.
- [x] I [ran the linter](https://github.com/Hopding/pdf-lib/blob/master/docs/CONTRIBUTING.md#running-the-linter) on my changes.
