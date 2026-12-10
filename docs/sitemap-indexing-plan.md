# Sitemap and indexing plan (December 2026)

Nothing has been submitted to Google. The sitemap has not been resubmitted and no URL has been sent for indexing. Both need the owner's authorization and happen only after this branch is deployed.

## What changed in public/sitemap.xml

The sitemap went from 147 to 158 URLs. It is valid XML and keeps the two video entries.

Added (all self-canonical, indexable, and served as real HTML since this branch):

| URL | Why it was missing | Search Console status on 10 Dec |
|---|---|---|
| /blog | Blog pages were prerendered but never listed | Discovered – not indexed |
| /blog/b1, /blog/b3, /blog/b4, /blog/b5 | Same | b1, b3 indexed; b4, b5 discovered – not indexed |
| /tourism | Until this branch it returned the homepage HTML with the homepage canonical | Discovered – not indexed |
| /academy | Same. Google chose the homepage as canonical ("Alternative page with proper canonical tag") | Excluded as alternate |
| /academy/c1 … /academy/c4 | Same | c1, c2 discovered |

There is no /blog/b2. The post does not exist in `constants.tsx`.

**lastmod is now taken from the git history.**
- Static pages: the date of the last commit that changed the page file.
- Homepage: the later of `index.html` and the homepage prerender script.
- Blog posts: the last commit that changed that post's block in `constants.tsx`.
- /tourism, /academy and the course pages: 2026-12-10, when their static HTML was created.

Before this change, 144 entries carried the same bulk date (2026-12-09). The real last change for all of them is 2026-12-10, from the Phase 3/4 commits that touched every page.

**New build check: `scripts/check-sitemap.mjs`.** It runs as the last build step. The build fails if any listed URL:
- has no file (vercel.json rewrites are followed);
- does not have itself as canonical;
- is noindex;
- has a malformed or duplicate entry.

It also prints indexable pages that are missing from the sitemap. After this change there are none.

**Blog structured data fixed.** Blog pages had inherited the homepage's BreadcrumbList (Home › Dental Implants Kosovo › Dental Tourism Peja › Medident Academy) and its academy schema.
- They now carry their own breadcrumb: Medident › Blog › post.
- Posts no longer repeat the homepage "Blog" block.
- The /blog description said "25 vite histori". It now says "historia e klinikës që nga viti 1999", matching `data/business-facts.json`.

## Owner steps after deployment (in this order)

1. **Search Console → Sitemaps:** resubmit `https://medident-ks.com/sitemap.xml`. Expect 158 discovered URLs.
2. **URL Inspection → Test live URL** for /tourism and /academy. Both should now show their own canonical, not the homepage. If they do, click **Request indexing** for each.
3. **Request indexing**, one URL at a time. Search Console allows only a handful per day, so spread these over two or three days:

| Priority | URL | Status on 10 Dec | Reason |
|---|---|---|---|
| 1 | /dr-lendita-islami-nallbani.html | Discovered – not indexed | Main author/expert page; the medical review work points to it |
| 2 | /graft-kockor-sinus-lift.html | Discovered – not indexed | Treatment page; now has a clinic photo |
| 3 | /zubar-kosovo-sandzak.html | Unknown to Google | Hub for the Sandžak city pages |
| 4 | /zahnimplantate-kosovo.html | Discovered – not indexed | Main German implant page |
| 5 | /dental-tourism.html | Discovered – not indexed | English tourism hub |
| 6 | /tourism and /academy | Canonical was the homepage | Only if step 2 shows the fix live |

4. **Do not request indexing for the 13 unindexed city pages** (see `docs/city-pages-quality-audit.md`). They are re-assessed in mid-January 2027.
5. **Check again around 10 January 2027:** the Pages report (indexed count, "Discovered" count) and whether /academy has left "Alternative page with proper canonical tag".
