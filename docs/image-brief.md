# Hero image brief

Every inner page carries a full-bleed photograph behind its heading. The file is chosen
from the heading itself — see [`frontend/lib/heroImages.ts`](../frontend/lib/heroImages.ts) —
so a new CMS section picks up a sensible image without a code change.

## What is live today

`frontend/public/images/hero/*.jpg` currently holds **stills cut from the company's own
photography**. They are honest and they are relevant, but most are internal snapshots, not
commissioned work: phone framing, mixed white balance, one with a camera date stamp. They
are placeholders. Replacing a file in that folder — same name, same shape — is the whole
job; nothing in the code needs touching.

## Specification for replacements

| | |
|---|---|
| Aspect ratio | **2.2 : 1** (e.g. 2200 × 1000). The hero crops to the centre, so keep the subject off the extreme edges. |
| Minimum width | 1600 px; 2200 px preferred for large screens |
| Format | JPEG, quality 80–85, **under 300 KB** — these load on first paint |
| Exposure | Shoot or grade so the **lower third is the darker part of the frame**: the heading sits there over a navy scrim. A blown-out sky at the bottom will wash out the type. |
| Never | baked-in text, logos, watermarks, date stamps, or a face large enough to need a consent form |

House palette for any graded or generated work: deep navy `#0c1428`, steel grey `#5c6673`,
orange accent `#f26a12`.

## One prompt per page

Each block below is written to be pasted straight into an image generator. The shared
preamble applies to all of them:

> Photoreal corporate photography for a ferrochrome producer in Odisha, India. Wide
> cinematic 2.2:1 frame. Natural light, restrained colour, deep navy shadows and a warm
> industrial orange where heat is present. No text, no logos, no watermarks. The lower
> third of the frame reads darker than the top.

| File | Pages it serves | Prompt |
|---|---|---|
| `mining.jpg` | Chrome ore mines, mining operations | A hydraulic excavator loading dark chromite ore into a haul truck at an open-cast mine, red laterite benches stepping up behind, two engineers in white and orange hard hats in the mid-ground, morning haze. |
| `beneficiation.jpg` | Beneficiation, ore concentration | Chromite concentrate moving on a wet spiral separator in a beneficiation plant, water sheeting over dark mineral sand, steel structure receding into the depth of the frame. |
| `operations.jpg` | Plant, furnaces, smelting, manufacturing process | Molten ferrochrome tapping from a submerged arc furnace into a ladle, a brilliant orange stream against a near-black shed interior, sparks arcing, the furnace platform silhouetted. |
| `products.jpg` | Products, ferrochrome, charge chrome, grades | A close macro of crushed high-carbon ferrochrome lumps, silver-grey metallic fracture faces catching a low raking light, shallow depth of field, cool neutral grade. |
| `quality.jpg` | Quality assurance, laboratory, testing | A metallurgist at an optical emission spectrometer in a clean laboratory, sample discs laid out on the bench, instrument screens glowing, white coat, calm cool light. |
| `sustainability.jpg` | Sustainability, environment, CSR, safety | A plantation belt of young trees along the boundary of an industrial plant, water-sprinkler mist catching the light, the works visible but soft in the background, green dominant. |
| `investors.jpg` | Investors, shareholders, financials, governance | A modern boardroom at dusk, long table, chairs angled, a city-edge industrial skyline through full-height glass, no people, warm interior light against cool exterior. |
| `careers.jpg` | Careers, current openings, recruitment | Three young engineers in high-visibility vests and hard hats walking together through a plant corridor towards the camera, mid-stride, confident, late afternoon light. |
| `suppliers.jpg` | Vendors, suppliers, procurement, tenders | A line of covered trucks at a plant weighbridge and gate, a supervisor with a tablet checking a consignment, long shadows, orderly logistics. |
| `contact.jpg` | Contact, locations, enquiry, feedback | The corporate office reception of a metals company, brushed-steel wall, a single reception desk, daylight from the left, uncluttered and institutional. |
| `media.jpg` | News, media, press, events, gallery | A press briefing at an industrial site, a speaker at a lectern seen from behind the audience's shoulders, shallow depth, no readable text on the backdrop. |
| `about.jpg` | About, board, directors, vision, history, awards | An aerial three-quarter view of a ferrochrome works at golden hour, furnace stacks, conveyor galleries and stockyards legible, surrounding green belt and a river beyond. |
| `customers.jpg` | Customers, clients, testimonials | A coil of mirror-finish stainless steel in a warehouse, the strip catching a cool specular highlight along its edge, dark surroundings — the end use of the alloy. |
| `default.jpg` | Any heading that matches nothing else | The main gate and signage frontage of a large metals plant, blue-clad structures and stacks behind, clean sky, shot wide and straight on. |

## Adding a new one

1. Drop `yourkey.jpg` into `frontend/public/images/hero/`.
2. Add `"yourkey"` to `HERO_KEYS` and a `[/regex/i, "yourkey"]` row to `BY_KEYWORD` in
   `frontend/lib/heroImages.ts`. Rows are matched **in order** — put the specific keyword
   above the general one.
3. Add a row to the table above.

## Feature blocks

Editors build feature blocks in the admin as an emoji tile beside an `<h3>`. At render
time [`frontend/lib/html.ts`](../frontend/lib/html.ts) rebuilds them:

- **A grid of them** (Profile, Technology Adoption, the lower half of Business Activities)
  becomes a run of **full-width rows that alternate** — picture left and words right, then
  the other way about — with a numbered eyebrow, a large heading over an orange rule, and
  a fade as each row scrolls in. This is the layout the corporate sites in `ref_images`
  use.
- **A tile outside a grid** — the numbered steps of the value-chain strip on Business
  Activities, which is a shape worth keeping — just swaps its emoji for a 16:9 band.

Both are deliberately narrow matches: every child of a grid must parse as one of these
cards, so the stat tiles (no heading) and every other editor table are left alone.

Two extra keys exist for these blocks: `technology.jpg` (a control room) and `team.jpg`
(people on site).

**Which picture each block gets.** A heading's rule names its images best-first. The page
hero has first claim, then blocks are filled top to bottom. The same photograph may come
round again further down a page — a repeat of the right one beats an unrelated stand-in —
but never within three of itself, so no two blocks near each other share a picture.

| File | Prompt |
|---|---|
| `technology.jpg` | A plant control room at night, operators facing a wall of SCADA screens showing furnace trends, screen glow on their faces, the room otherwise dark. |
| `team.jpg` | A pre-shift safety briefing on a plant apron, a supervisor addressing a semicircle of workers in hard hats and high-visibility vests, early morning light. |
