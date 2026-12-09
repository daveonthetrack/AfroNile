# AfroNile SEO strategy

**Site:** afronile.live · **Brand:** AfroNile, "African Root. Global Grooves." · **Release:** THE NEW WAVE

**Goal:** organic visitors who become listeners, ticket buyers and shop customers.

**How to read this**

- There are **no search volumes, difficulty scores or rankings** in this document. Wherever a number matters, it says *verify in Google Search Console / Keyword Planner*.
- `[square brackets]` are placeholders for facts only you know: member names, track stories, show dates, venues.
- ⚠️ marks a fact I'm not fully sure of. Check it before publishing.
- Part B, at the end, lists what has already been built into the site's code.

---

## 1. Keyword map

There is **one main topic per page**, so no two pages compete. Branded searches go to the page that answers them best:

- Album searches go to `/music`.
- Single-song searches go to that song's own track page.
- Show searches go to `/tour`.
- Merch searches go to `/shop`.

| Page | Main topic | Related phrases (3–5) | Search intent |
|---|---|---|---|
| `/` (home) | AfroNile | AfroNile band · AfroNile music · "African Root Global Grooves" · AfroNile DC | Brand / navigate |
| `/music` | THE NEW WAVE album | THE NEW WAVE AfroNile · AfroNile album · AfroNile songs · new East African album · stream THE NEW WAVE | Listen |
| `/music/[track]` *(new, built)* | Each song title + AfroNile | "[song] AfroNile" · "[song] ft. [artist]" · "[song] meaning" · "[featured artist] new song" | Listen / learn |
| `/artist` | Who AfroNile is | AfroNile members · AfroNile story · East African artist project · AfroNile Washington DC | Learn |
| `/tour` | AfroNile live shows | AfroNile tour · AfroNile tickets · AfroNile concert DC · AfroNile Arlington · Habesha concert DC area | Find an event / buy |
| `/tickets` | *None. Leave out of search.* | This is the logged-in "My Tickets" page, already blocked in `robots.txt` and set to `noindex`. Ticket searches go to `/tour`. | n/a |
| `/shop` | AfroNile merch | THE NEW WAVE vinyl · AfroNile t-shirt · AfroNile merch · buy THE NEW WAVE digital album | Buy |
| `/news` | AfroNile news and stories | AfroNile news · AfroNile blog · THE NEW WAVE behind the scenes | Learn / browse |
| `/news/[slug]` | One article = one search (see §3) | Set per article | Learn / listen / event |
| `/live` | AfroNile live story room | AfroNile live · share your story AfroNile | Brand only (fans at shows). Don't target generic terms. |
| `/contact` | Book AfroNile | book AfroNile · Ethiopian band for wedding DC ⚠️ (only if you actually take weddings) · East African band booking · AfroNile press | Hire / contact |
| `/ethiopian-music` *(new pillar, built)* | Ethiopian music | Ethiopian music history · Ethio-jazz · qenet scales · Ethiopian instruments · new Ethiopian music | Learn |
| `/east-african-music` *(new pillar, built)* | East African music | East African music genres · Bongo Flava · Benga music · Taarab · East African Afrobeat | Learn |

**Gaps where a new page is needed**

1. **Track pages (`/music/[track]`)**: built. Every song now has its own URL, which is the biggest quick win for track and featured-artist searches.
2. **The two pillar pages**: built (see §2).
3. **One page per show (`/tour/[event]`)**: not built yet. Local searches like "Ethiopian concert Arlington [month]" are best won by a page with that city, venue and date in its title. For now, Event schema on `/tour` covers it. Build these once you have 2 or more real dates.
4. **A featured-artist block on each track page**: built as a credit line. Add a short bio of each guest when you have one: `[featured artist bio]`.
5. **An email sign-up page**: not an SEO page, but it turns organic visitors into fans you can reach again. The contact page already says it's "coming soon".

---

## 2. Pillar pages

### Pillar 1: Ethiopian Music: From Qenet to the New Wave

- **URL:** `/ethiopian-music`
- **Main topic:** Ethiopian music
- **Who it's for:** curious listeners, second-generation diaspora, Ethio-jazz fans

**H1:** Ethiopian Music: From Qenet to the New Wave

**Intro (no heading, 2–3 short paragraphs):** what makes Ethiopian music sound different (its own pentatonic modes, its own instruments, a famous recorded Golden Age), and the promise that by the end you'll know what to listen for. Add one line about who wrote it: AfroNile, an East African artist project.

**H2: What is qenet? The four Ethiopian scales**
- Must answer: what qenet (ቅኝት) means (the mode or tuning system), why there are four main modes, and that each is pentatonic (five notes).
- H3: **Tizita**: the mode of memory and longing, the best-known mode. It has major and minor forms.
- H3: **Bati**: named after the town of Bati in Wollo. It has major and minor forms.
- H3: **Ambassel**: named after the Ambassel mountain area in Wollo ⚠️ (check this naming).
- H3: **Anchihoye**: the most unusual-sounding of the four.
- Must answer: "can I hear it?" Name one well-known song per mode only if you're sure of it ⚠️. Mode attributions online often disagree, so have a musician confirm them.
- **AfroNile placement:** "Which qenet does THE NEW WAVE use?" Have one band member answer it for one or two tracks: `[track] is built on [mode]`. Embed that track's player and link to its track page.

**H2: The instruments**
- H3 **Krar**: a five- or six-string bowl lyre, the everyday instrument of the azmari (singer-musician).
- H3 **Masenqo**: a one-string bowed fiddle, also played by azmaris.
- H3 **Washint**: a bamboo flute.
- H3 **Kebero**: a hand drum used in church and in secular music.
- Optional H3 **Begena**: a large lyre for spiritual songs.
- Must answer: what each looks and sounds like, and where you'd hear it today.
- **AfroNile placement:** `[Does any instrument above appear on THE NEW WAVE? Name the track.]`

**H2: The Golden Age (late 1960s to mid-1970s)**
- Must answer: what happened in Addis Ababa's nightlife, the big voices and bands, and why it ended (the 1974 revolution and the Derg's curfew).
- Names to use: Tilahun Gessesse, Mahmoud Ahmed, Alemayehu Eshete, Hirut Bekele, Bizunesh Bekele, Getatchew Mekurya. Bands: Walias Band, Ibex Band, later the Roha Band.
- H3: **How the world heard it later.** The *Éthiopiques* CD series (Buda Musique, compiled by Francis Falceto, from the late 1990s).

**H2: Ethio-jazz**
- Must answer: what Ethio-jazz is (Ethiopian modes over jazz and Latin harmony and grooves), who started it (Mulatu Astatke), and where you've heard it (the film *Broken Flowers*, 2005).
- ⚠️ Mulatu is often called the first African student at Berklee. Check this before stating it.

**H2: Diaspora and the modern sound**
- Must answer: how the sound travelled with the diaspora. Washington DC grew into one of the largest Ethiopian communities outside Ethiopia; keep this as a general statement with no numbers.
- Names: Aster Aweke, Gigi (Ejigayehu Shibabaw), Hailu Mergia (Walias Band, later in the DC area). Then the next wave of producers mixing Ethiopian modes with Afrobeat, hip-hop and electronic music.
- H3: **Eritrean music alongside it**: guayla and Tigrinya song. Keep it short and link to Pillar 2.

**H2: Where AfroNile fits: THE NEW WAVE**
- Must answer: what AfroNile takes from the tradition and what it adds.
- **AfroNile placement:** embed the full-album player. List 3 tracks with one line each, linking to their track pages: Ye Desta Enba, Ayy Fikir, Nafqot. Add a "Get the vinyl" button to `/shop` and a "See it live" button to `/tour`.

**H2: Start listening (a short playlist)**
- 8–10 classic songs plus 2–3 AfroNile tracks. Use only songs you're certain of. `[playlist]`

**H2: FAQ** (questions are in §5)

**Schema:** `Article` (author: MusicGroup AfroNile), `FAQPage`, `BreadcrumbList`.

---

### Pillar 2: East African Music: Sounds of the Region

- **URL:** `/east-african-music`
- **Main topic:** East African music
- **Who it's for:** global Afrobeat listeners, diaspora from across the region

**H1:** East African Music: Sounds of the Region

**Intro:** East Africa is many musics, not one: Amharic and Tigrinya modes, Swahili coast song, Somali and Sudanese pop, Kenyan guitar music, Tanzanian rap. Explain how this guide is organised.

**H2: Ethiopia.** Qenet modes, Golden Age, Ethio-jazz, eskista. Keep it to 2 paragraphs and link to Pillar 1.

**H2: Eritrea.** Guayla dance music, krar and kebero, Tigrinya song. Name artists only where you're sure (for example Helen Meles ⚠️ check).

**H2: Somalia.** Somali pop of the 1970s–80s: Dur-Dur Band, Iftin Band, the Waaberi ensemble. Singers such as Maryam Mursal.

**H2: Sudan.** Mohammed Wardi, Sharhabil Ahmed, and Sudanese pop built on its own pentatonic sound.

**H2: Kenya**
- H3 **Benga**: Luo guitar music with fast, bright guitar lines (for example D.O. Misiani and Shirati Jazz).
- H3 **Genge**: Nairobi Sheng-language hip-hop from the early 2000s.
- H3 **Gengetone**: the late-2010s wave.

**H2: Tanzania**
- H3 **Taarab**: sung poetry from Zanzibar with Arabic and Indian influences (Siti binti Saad, Bi Kidude).
- H3 **Bongo Flava**: Tanzanian pop and hip-hop in Swahili.
- H3 **Singeli**: very fast Dar es Salaam street music.

**H2: Uganda.** Kadongo Kamu (one-guitar storytelling) and modern Afropop. The Nyege Nyege festival as a meeting point.

**H2: Where it meets Afrobeat today**
- Must answer: the difference between Afrobeat (Fela Kuti, 1970s Nigeria: long horn-driven grooves) and Afrobeats (today's West African pop). Then how East African artists mix both with their own scales and languages.
- **AfroNile placement:** "Fela's Love" (link to its track page) and "Africa Unite (ft. Mickey Hasset)". Embed the player. Add buttons to `/music` and `/shop`.

**H2: Start listening across the region:** one track per country plus AfroNile. `[playlist]`

**H2: FAQ**

**Schema:** `Article`, `FAQPage`, `BreadcrumbList`.

**Writing rule for both pillars:** one clear answer near the top of each section (that's what Google pulls into snippets), then the detail. Aim for about 1,500–2,500 words each. Write for fans; never repeat a phrase just to rank.

---

## 3. Twelve supporting articles for `/news`

Pillar key: **P1** = Ethiopian Music, **P2** = East African Music.

| # | Working title | Search it targets | Why people search it | Links up to | Buy / listen link |
|---|---|---|---|---|---|
| 1 | **THE NEW WAVE, Track by Track** *(own material)* | the new wave afronile · afronile album | Listen | P1 | `/music` + every track page, `/shop` (vinyl) |
| 2 | **Ye Desta Enba: Why We Wrote a Song Called "Tears of Joy"** *(own material)* | ye desta enba meaning · ye desta enba song | Learn, then listen | P1 | `/music/ye-desta-enba`, `/shop` |
| 3 | **What Does Chewata Mean? Inside Our Track with Befi Yad** *(own material)* | chewata meaning · chewata befi yad | Learn, then listen | P1 | `/music/chewata-ft-befi-yad` |
| 4 | **Fafqot with Ben: [what the word means] and How the Song Came Together** *(own material)* | fafqot meaning · fafqot afronile | Learn, then listen | P1 | `/music/fafqot-ft-ben` |
| 5 | **Making "Africa Unite" with Mickey Hasset** *(own material, behind the scenes)* | mickey hasset africa unite · mickey hasset new song | Listen | P2 | `/music/africa-unite-ft-mickey-hasset`, `/tour` |
| 6 | **What Is Ethio-Jazz? A Beginner's Guide** | what is ethio jazz · ethio jazz music | Learn | P1 | `/music` ("hear the new wave of it") |
| 7 | **The Tizita Scale Explained: Ethiopia's Song of Longing** | tizita meaning · tizita scale | Learn | P1 | `/music/nafqot-ft-liya` (a song about longing; check it actually uses Tizita ⚠️) |
| 8 | **Icons of Ethiopian Music: 10 Artists Every Fan Should Know** | best ethiopian singers of all time · ethiopian music legends | Learn / listen | P1 | `/music` |
| 9 | **The Habesha Party Playlist: Eskista to Guayla** | habesha music playlist · ethiopian wedding songs | Listen | P1 + P2 | `/music`, `/contact` (bookings) |
| 10 | **Ethiopian and Eritrean Events in the DMV: Your Guide** | ethiopian events dc · habesha events dmv | Find an event | P1 | `/tour` |
| 11 | **Eskista: How to Do the Ethiopian Shoulder Dance** | eskista · how to dance eskista | Learn | P1 | `/music/chewata-ft-befi-yad` or `[your most eskista-ready track]` |
| 12 | **Afrobeat vs Afrobeats: Where East Africa Fits** | afrobeat vs afrobeats · east african afrobeat | Learn | P2 | `/music/felas-love` |

**Notes**

- **#10 has to stay current.** List only events you can confirm, each with its source and date checked: `[event, venue, date, link]`. Update it every month, and always put AfroNile's next show at the top.
- **#2, #3 and #4:** only band members can tell the real stories. Each needs: the meaning in your words, where it was written or recorded, the featured artist's part, and one lyric line you're happy to quote.
- **Ideas for later posts:** the features Nafqot (Liya) and Zemanay (Nhatty Man), a Washint/Krar explainer, and a "Benga, Taarab, Bongo Flava starter pack".

---

## 4. Meta titles and descriptions

Lengths were counted by script, including spaces. Every title is 60 characters or fewer and every description 155 or fewer. **All of these are now live in the code.**

| Page | Meta title | Chars | Meta description | Chars |
|---|---|---|---|---|
| `/` | AfroNile \| East African Afrobeat & Ethio-Jazz Sound | 51 | African Root. Global Grooves. Stream THE NEW WAVE, catch AfroNile live in the DC area and shop the vinyl, tees and digital album. | 129 |
| `/music` | THE NEW WAVE by AfroNile \| Album & Tracklist | 44 | Stream THE NEW WAVE free: ten tracks of East African groove with Mickey Hasset, Befi Yad, Ben, Liya and Nhatty Man. Hear every song. | 132 |
| `/artist` | About AfroNile \| East African Roots, Global Grooves | 51 | Meet AfroNile, an East African artist project from the DC area. The story, the roots and the people behind the new album THE NEW WAVE. | 134 |
| `/tour` | AfroNile Tour Dates & Tickets \| Live in DC and Beyond | 53 | See AfroNile live. Dates, venues and tickets for THE NEW WAVE shows in Washington DC, Arlington and beyond. Come for the groove, stay for the night. | 148 |
| `/shop` | AfroNile Shop \| THE NEW WAVE Vinyl, Tees & Album | 48 | Official AfroNile merch: THE NEW WAVE on vinyl and as a digital album, plus tour tees. Wear the root, carry the groove. | 119 |
| `/ethiopian-music` | Ethiopian Music: From Qenet to the New Wave \| AfroNile | 54 | The four qenet scales, the krar and masenqo, the Golden Age and Ethio-jazz: a fan's guide to Ethiopian music, old and new, with songs to hear. | 142 |
| `/east-african-music` | East African Music: Sounds of the Region \| AfroNile | 51 | From Ethiopia and Eritrea to Kenya, Tanzania and Uganda: a guide to Benga, Taarab, Bongo Flava, Genge and how they meet Afrobeat today. | 135 |

**Track pages** are generated automatically:

- **Title:** "`[Song]` by AfroNile | THE NEW WAVE". The code drops the album suffix if the title would go over 60 characters.
- **Description:** "Listen to `[Song]` by AfroNile, featuring `[artist]`, from the album THE NEW WAVE. Stream it free and get the vinyl." The code trims it to 155 characters.

---

## 5. Long-tail keywords and "People Also Ask" questions

These are phrased the way people type or say them. **None has been checked for volume.** Check each one in Search Console (once you have impressions) or Keyword Planner, and look at the live Google results to see which questions actually appear.

**Home and `/artist`**
- who is afronile · afronile band members · afronile ethiopian or eritrean ⚠️ (answer honestly on `/artist`) · afronile washington dc · african root global grooves
- *Questions:* Who is in AfroNile? Where is AfroNile from? What kind of music does AfroNile play?

**`/music` and track pages**
- the new wave album afronile · afronile new album 2026 ⚠️ (use the real release year) · ye desta enba lyrics · ye desta enba meaning in english · chewata meaning amharic · nafqot meaning · fikir meaning · befi yad new song · nhatty man new song · mickey hasset new song · liya new song ethiopian
- *Questions:* What does "Ye Desta Enba" mean? *(Tears of joy.)* What does "Nafqot" mean? *(Longing; missing someone.)* What does "Chewata" mean? *(Play, fun, lively talk.)* Where can I stream THE NEW WAVE?
- **Lyrics:** "lyrics" searches are common for songs. Publish lyrics on track pages only if you own the rights and want them public. An English translation is a strong, original addition.

**`/tour`**
- ethiopian concert dc · habesha concert this weekend dmv · ethiopian music event arlington va · eritrean concert washington dc · east african party dc · afrobeat concert dc · things to do dc ethiopian
- *Questions:* Are there Ethiopian concerts in DC this weekend? Where can I hear live Ethiopian music in DC? How do I get AfroNile tickets?

**`/shop`**
- the new wave vinyl · ethiopian music vinyl · habesha t shirt · afronile merch · ethiopian gifts music lover
- *Questions:* Is THE NEW WAVE on vinyl? Do you ship internationally? *(Answer from your shipping page.)*

**`/ethiopian-music` (P1)**
- ethiopian music history · what is qenet · tizita meaning · tizita scale notes · bati scale · ambassel scale · anchihoye scale · krar instrument · masenqo · washint flute · kebero drum · golden age of ethiopian music · ethiopiques · new ethiopian music 2026 · habesha music · amharic music · ethiopian jazz
- *Questions:* What scale is Ethiopian music in? What does Tizita mean? What is a krar? What is Ethio-jazz? Who is the father of Ethio-jazz? What is the Golden Age of Ethiopian music? What is Habesha music?

**`/east-african-music` (P2)**
- east african music genres · what is bongo flava · benga music kenya · taarab music zanzibar · genge vs gengetone · somali music 70s · sudanese music · eritrean guayla · afrobeat vs afrobeats · east african afrobeat artists
- *Questions:* What music is popular in East Africa? What is Bongo Flava? What is Benga? What is the difference between Afrobeat and Afrobeats? What is guayla?

**`/news` (by article)**
- eskista dance · how to eskista · habesha wedding songs · ethiopian wedding playlist · guayla songs · ethio jazz playlist · best ethiopian songs of all time · ethiopian events dmv · habesha events this weekend

**Amharic and Tigrinya search terms (in Ge'ez script and in Latin letters)**
- ቅኝት (qenet / kignit) · ትዝታ (tizita / tezeta) · እስክስታ (eskista / iskista) · ጨዋታ (chewata) · ፍቅር (fikir / fiqir) · ናፍቆት (nafqot / nafkot / nafkoth) · የደስታ እንባ (ye desta enba) · ሐበሻ (habesha / abesha) · ጓይላ (guayla)
- **Spelling varies a lot** (tizita / tezeta, nafqot / nafkot). Pick one spelling for each heading and mention the others once in the body, so people who type either find you. Don't pack in every variant.

---

## 6. Internal linking rules

**Direction**
1. **Every article links up to its pillar**, once, in the first third of the text, with a descriptive anchor.
2. **Every pillar links down to every article** in its group: in the body where the topic comes up, plus a "Read more" list at the end.
3. **Every article and pillar links to at least one place to listen or buy:** `/music` or a track page, `/shop`, or `/tour`. *(Built: articles now end with a standard "Listen / Shop / Go deeper" block, so this rule is always met.)*
4. **Track pages link to:** the album (`/music`), the shop, and the pillar. *(Built.)*
5. **Tour and event pages link to:** the DMV events guide (#10), and the guide links back.

**Anchor text patterns.** Vary them. Never use the exact same keyword anchor on every page.

| Linking to | Good anchor patterns | Avoid |
|---|---|---|
| Pillar 1 | "our guide to Ethiopian music" · "the four qenet scales" · "the Golden Age of Ethiopian music" | "Ethiopian music Ethiopian music best" |
| Pillar 2 | "East African music, country by country" · "how East African music meets Afrobeat" | "click here" |
| Track page | the song title: "Ye Desta Enba" · "Chewata with Befi Yad" | "this song" |
| `/music` | "stream THE NEW WAVE" · "hear the full album" | "music" |
| `/shop` | "get THE NEW WAVE on vinyl" · "the tour tee" | "buy now" alone |
| `/tour` | "see AfroNile live in [city]" · "upcoming shows" | "tickets tickets" |

**How many links per page**

| Page type | Internal links in the body |
|---|---|
| Article (800–1,500 words) | 3–6: 1 to the pillar, 1–2 to track pages or `/music`, 1 to `/shop` or `/tour`, 1–2 to related articles |
| Pillar (1,500–2,500 words) | 15–25: every article in its group, 3–5 track pages, `/music`, `/shop`, `/tour`, the other pillar |
| Track page | 4–6: album, shop, pillar, 2–3 other tracks |
| Home | Already links to the main pages. Add one link to each pillar. |

Navigation and footer links don't count toward these numbers. Each link should point to a page that adds something.

---

## 7. Structured data plan

| Page | schema.org type(s) | Key fields | Status |
|---|---|---|---|
| All pages (layout) | `MusicGroup` + `WebSite` | name, url, logo/image, description, genre, `sameAs` (Spotify, Apple Music, YouTube, Instagram, TikTok) | **Built.** `sameAs` reads from the social links in `apps/web/src/modules/live/constants.ts` (Spotify, Instagram, Facebook, YouTube). Add Apple Music and TikTok there when you have them. |
| `/music` | `MusicAlbum` (byArtist → MusicGroup) with `track` → `MusicRecording` list | name, byArtist, datePublished, image (cover), numTracks, albumReleaseType, track[] (name, position, duration ISO-8601, url) | **Built** |
| `/music/[track]` | `MusicRecording` | name, byArtist, inAlbum, duration, position, url, contributor/featured artist | **Built** |
| `/tour` | `Event` for each upcoming show (`MusicEvent` subtype) | name, startDate (with time zone), location → `Place` (name, address), performer → MusicGroup, organizer, eventStatus, eventAttendanceMode, image, offers (price, priceCurrency USD, availability, url, validFrom) | **Built.** Prices and availability come from the ticket products. |
| `/shop` | `Product` for each item, with an `Offer` | name, image, sku, brand (AfroNile), offers (price, priceCurrency, availability), description | **Built** |
| Pillars | `Article` + `FAQPage` + `BreadcrumbList` | headline, author, publisher, datePublished, dateModified, image; FAQ question/answer pairs that match the visible FAQ word for word | **Built** |
| `/news/[slug]` | `Article` (or `NewsArticle` for announcements) + `BreadcrumbList` | headline, datePublished, author, publisher, image, mainEntityOfPage, description | **Built** |
| `/artist` | `ProfilePage` with mainEntity → `MusicGroup` | member[] → Person `[names and roles; add only what you want public]` | **Next.** Needs your member list. |

**Honest notes**

- Since 2023, Google only shows **FAQ rich results** for a small group of authoritative government and health sites. FAQPage markup is still valid and helps other search and AI tools understand the page, but don't expect FAQ dropdowns in Google.
- **Event rich results** need real data: a real venue address, a start time with time zone, and a working ticket URL. Fake or placeholder events can get the site penalised. *(The seed data in `packages/database/prisma/seed.ts` has demo events in Nairobi, Kampala, London and Paris. Make sure those are not in the live database.)*
- Test every page type in Google's **Rich Results Test** and the **Schema Markup Validator** after you deploy.

---

## 8. First 90 days

Quick wins first. The hardest general terms ("Ethiopian music", "East African music") come last, because they need the supporting articles and some links first.

**Weeks 1–2: groundwork (mostly done in Part B)**
- [x] New titles and descriptions on all main pages.
- [x] Track pages for all 10 songs, with MusicRecording schema.
- [x] Event schema on `/tour`, Product schema on `/shop`, MusicAlbum schema on `/music`.
- [x] The sitemap now includes the pillars, track pages and news posts.
- [ ] Deploy, then verify the site in **Google Search Console** and **Bing Webmaster Tools** and submit `sitemap.xml`.
- [ ] Check the live database: real shows only, no demo events or demo news posts (the seed has a post about ticketing infrastructure that shouldn't be public).
- [ ] Add any missing streaming and social profiles (Apple Music, TikTok, Bandcamp) to `SOCIAL_LINKS` in `apps/web/src/modules/live/constants.ts`. These feed `sameAs`, which helps Google connect AfroNile to its knowledge panel.

**Weeks 2–4: listings outside the site (local and branded)**
- [ ] **Spotify for Artists, Apple Music for Artists, YouTube Official Artist Channel.** Use the same name, photo and bio everywhere, and link back to afronile.live.
- [ ] **Bandsintown and Songkick** for every show. Google often picks up events from these listings ⚠️ (verify in Search Console after a few weeks). Also list each show where the DMV Habesha community already looks: `[community pages, Eventbrite, local venue calendars]`.
- [ ] **MusicBrainz and Discogs** entries for THE NEW WAVE, with accurate credits.
- [ ] A Google Business Profile is usually **not** allowed for a touring band with no public location, so skip it unless you run a venue or studio people visit.
- [ ] Publish article **#1 THE NEW WAVE, Track by Track**.

**Weeks 4–8: your own stories (easiest to rank for, because no one else has them)**
- [ ] Articles #2 Ye Desta Enba, #3 Chewata, #4 Fafqot, #5 Africa Unite: about one a week.
- [ ] Fill each track page's story field (`apps/web/src/lib/tracks.ts`) as each article goes live, and link the article and track page to each other.
- [ ] Article **#10, the DMV events guide.** Start it before your next local show and update it monthly.

**Weeks 8–11: culture content**
- [ ] Have a musician review Pillar 1 (**Ethiopian music**) and fix every ⚠️, then publish it.
- [ ] Articles #7 Tizita, #6 Ethio-jazz, #11 Eskista, #9 Habesha playlist.

**Weeks 11–13: region and review**
- [ ] Review and publish Pillar 2 (**East African music**), plus #12 Afrobeat vs Afrobeats and #8 Icons.
- [ ] In Search Console, find pages that get impressions but few clicks, and rewrite those titles and descriptions.
- [ ] Start earning links: diaspora media, DC culture blogs and event calendars, college and community radio, and the featured artists' own sites and socials (ask each to link to their track page) `[targets]`.

**Track every month:** clicks and impressions by page and by search (Search Console), plus clicks from organic visitors to `/music` play, `/shop` add-to-cart and `/tour` tickets. The site doesn't track these events yet. Add analytics events so you can see which content leads to sales.

---

## Part B: what was built in the code

All of this is in `apps/web/src`. **Nothing is committed or deployed yet.**

| Change | Files |
|---|---|
| The new titles and descriptions above, plus a helper that keeps titles to 60 characters or fewer | `lib/site.ts`, each `app/*/page.tsx` |
| JSON-LD helpers (MusicGroup, WebSite, album, recording, event, product, article, FAQ, breadcrumb) | `lib/structured-data.ts`, `components/shared/json-ld.tsx` |
| Track pages at `/music/[track]`, with a play button, credits, title meaning and an optional story | `app/music/[track]/page.tsx`, `app/music/[track]/track-play-button.tsx`, `lib/tracks.ts` |
| Song titles on `/music` now link to their track pages | `app/music/music-client.tsx` |
| The two pillar pages, with a contents list, FAQ and a "Listen / Shop / Tour" block | `app/ethiopian-music/page.tsx`, `app/east-african-music/page.tsx`, `components/shared/guide.tsx`, `components/shared/next-steps.tsx` |
| News articles get a real description (taken from the post body), Article schema and the listen/shop block | `app/news/[slug]/page.tsx` |
| The sitemap adds the pillars, track pages and published news posts. It still works if the database is down. | `app/sitemap.ts` |
| Footer links to both guides | `components/shared/site-footer.tsx` |
| Styles for the new pages | `app/site.css` (end of file) |
| Tests for track URLs, title and description lengths | `__tests__/seo.test.ts` |

**Before you deploy**
1. Read both pillar pages and fix every ⚠️ fact. Lines that need a check are marked `// VERIFY` in the code.
2. Fill in the `TODO` fields in `lib/tracks.ts`: the Fafqot and Zemanay meanings, and the stories.
