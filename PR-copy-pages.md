Bonjour François,

Thank you so much for the quick fixes, and for going further than I did in #211 by covering the page tree and the pages too. It was a lovely surprise to see it done the same day!

I'm Shlomi, and I work on [PDkef](https://github.com/shlomsh/pdkef), an open source project that I started to help my wife with her studies. So much of it stands on your library, and I'm truly grateful for the care you put into it. We solved a few problems in our own code along the way, and I would love to bring those fixes home, so that everyone who builds on pdf-lib can enjoy them. This is the one that mattered most to us.

## What?

`copyPages` now copies only the pages that were asked for. A direct link between two pages copied in the same call leads to the visible copy, and a link to a page that was left out does nothing.

## Why?

In PDkef, people split a PDF to share a single page. We found that the other pages that page linked to were still inside the new file: invisible, but with all their text and images. For someone sharing one page of a private document, that is a real surprise. We ended up replacing `copyPages` in our own code.

Copying the first page only:

| File | Before | After |
|---|---|---|
| `assets/pdfs/examples/copy_pages.pdf` | 451 page objects, 4,905 KB | 1 page object, 119 KB |
| US form I-9 | 3 page objects, 418 KB | 1 page object, 379 KB |
| US form 1040 | 3 page objects, 72 KB | 1 page object, 64 KB |

It also fixes links when all the pages are copied: they used to lead to a hidden second copy of the page.

## How?

`copyPages` reserves the new refs first and gives them to `PDFObjectCopier` through a new optional argument. A reference to a copied page leads to its copy, and a reference to any other page becomes `null`. A destination that lost its page is removed as a whole, because MuPDF opens the first page for `[null /Fit]`.

Without the new argument, `PDFObjectCopier` works as before.

## Testing?

- Five small unit tests, built in memory. They fail without the change, and the time the suite takes is the same.
- Integration test 7 now copies two linked pages, in its Node, Deno, web and React Native versions.
- I ran all the integration tests in Node, Deno and Chromium. I did not run React Native.
- I compared 86 PDFs before and after, including real government forms. 21 of them brought hidden pages along, and now none do. Every file that worked before still works.
- The links behave as described in pdf.js and MuPDF.

## New Dependencies?

No

## Screenshots

N/A

## Suggested Reading?

Yes. ISO 32000-1, 12.3.2 (Destinations) is the relevant section here.

## Anything Else?

Two related things that I left out, to keep this focused:

- `embedPdf` and `embedPages` bring hidden pages along in the same way. It looks like a very small follow-up.
- A copied form field still brings its widgets from other pages, though no longer the pages themselves.

I would be happy to do either one, if you like the direction. And please feel free to change anything here, or to take the idea and write it your own way. What matters to me is that it helps.

Merci beaucoup for everything you do for this library, and a very happy new year to you and your family!

Shlomi

## Checklist

- [x] I read [CONTRIBUTING.md](https://github.com/Hopding/pdf-lib/blob/master/docs/CONTRIBUTING.md).
- [x] I read [MAINTAINERSHIP.md#pull-requests](https://github.com/Hopding/pdf-lib/blob/master/docs/MAINTAINERSHIP.md#pull-requests).
- [x] I added/updated unit tests for my changes.
- [x] I added/updated integration tests for my changes.
- [x] I [ran the integration tests](https://github.com/Hopding/pdf-lib/blob/master/docs/CONTRIBUTING.md#running-the-integration-tests). (Node, Deno and web)
- [x] I tested my changes in Node, Deno, and the browser.
- [ ] I viewed documents produced with my changes in Adobe Acrobat, Foxit Reader, Firefox, and Chrome.
- [x] I added/updated doc comments for any new/modified public APIs.
- [x] My changes work for both **new** and **existing** PDF files.
- [x] I [ran the linter](https://github.com/Hopding/pdf-lib/blob/master/docs/CONTRIBUTING.md#running-the-linter) on my changes.
