# Indigo

Indigo is a branding agency. The slogan is **Moving forward with indigo**. In Myanmar the line is **Indigo နှင့်အတူ ရှေ့သို့**. The name Indigo stays in Latin.

The site speaks English at `/en` and Myanmar at `/my`. `/` goes to `/en`. The switch in the top right keeps the same page. A sentence is never mixed. Every string exists in [content/en.ts](content/en.ts) and [content/my.ts](content/my.ts) under the same keys. Myanmar uses Noto Sans Myanmar, a larger body size, and a looser line height, with no letter-spacing. Latin uses one grotesque.

## Who is reading

Visitors are founders and brand leads. The logo, the words, the pack, and the posts are not saying the same thing, so the next person stops.

| Page | Why they are here | What they are shown | The action |
| --- | --- | --- | --- |
| Home | Is this for me, in one screen? | The slogan, the problem, nine services, three studies, three steps | Start a project |
| Work | Does a real problem here match mine? | Five studies, one line each, no filters | Open a study |
| Case study | Did they solve a problem like mine? | Situation, decision, what changed | Start a project |
| About | Who is Indigo, and are they open? | The slogan in practice, the nine services as one offer | Start a project |
| Contact | I am ready. | Name, email, what they need understood, timing | Start a project |

The button always says **Start a project** / **ပရောဂျက်စတင်ရန်**. Nothing else asks for a different action.

## Services

Logo design stays inside **Logo and brand collateral**. It is not a second item. Social media design is the artwork. Social media campaigns are the run. Both stay.

1. Logo and brand collateral
2. Content marketing
3. Brand marketing
4. Visual design and copywriting
5. Social media campaigns
6. Printing design
7. Social media design
8. Packaging design
9. Event visual design

Each line on the home page names the reader's problem. None of them has its own button.

## Hero

Desktop scan, Z across the bar and F down the left column.

- Top left: Indigo, home.
- Top right: Work, About, Contact, then EN and မြန်မာ.
- Left, in this order: "Branding agency", the slogan as the only headline, one sentence on the reader's problem, the filled button, the text link "See the work".
- Right: one still. It does not cover the headline.

On a phone the still drops under the button. The menu holds the same four destinations.

## Motion

- Load: eyebrow, headline, line, button, then the still. The headline is text.
- Buttons: the action is filled with the accent. Hover brightens it. Press scales down slightly. Focus is an accent ring. The contact button shows Sending, then success or a field error.
- Scroll: after the hero, the bar picks up the ground. Each later section enters once. On a wide screen, a work row reveals its still on hover. On a phone the still is already visible.
- `prefers-reduced-motion`: no movement. Content is there immediately.

No carousel. No scroll-jacking.

## Color

Temporary, until four confirmed colors replace them. Edit the four variables at the top of [app/globals.css](app/globals.css).

- `--neutral-canvas` — 60%, page ground. Now `#F4F1EB`.
- `--neutral-ink` — 30%, text, bar, cards. Now `#1C1B19`.
- `--primary` — wordmark and one statement band. Now `#2F3A8C`.
- `--accent` — the button and the focus ring only. Now `#E24A1B`.

## Studies

Samples, marked on the page. Home shows the first three. Work lists all five. Replace the objects in both content files. Keep the slugs if you want old links, or change them in both languages together.

1. Three Marks — logo and brand collateral. The brand looked like three companies.
2. Unnamed Product — content marketing and brand marketing. People could not explain the product.
3. Two Languages — social campaigns, social design, visual design and copywriting. English and Myanmar had to carry one promise.
4. On the Shelf — packaging. The product disappeared on the shelf.
5. Across the Room — event visuals and printing. The room and the print had to match.

## Contact

The form confirms on screen. It does not send mail. Until a studio address is set, the page gives `hello@indigo.example`. Posts to `/api/contact` are refused when `Sec-Fetch-Site` is present and is not `same-origin` or `none`.

## Copy deck

Rendered copy lives in the two content modules. The slogan and the call to action are fixed below so a later edit does not drift.

English slogan: Moving forward with indigo

Myanmar slogan: Indigo နှင့်အတူ ရှေ့သို့

English action: Start a project

Myanmar action: ပရောဂျက်စတင်ရန်

English hero line: When the logo, the words, the pack, and the posts disagree, the next person stops. Indigo makes them move together.

Myanmar hero line: လိုဂို၊ စာသား၊ ထုပ်ပိုးမှုနှင့် ပို့စ်တို့ မတူညီရင် နောက်တစ်ယောက် ရပ်သွားသည်။ Indigo က အဲဒီအရာတွေကို အတူတူ ရွေ့အောင် လုပ်သည်။
