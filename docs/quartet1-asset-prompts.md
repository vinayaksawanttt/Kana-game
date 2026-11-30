# QUARTET I (`quartet-1`) — Character Avatar & Dialogue Background Prompts

---

## Part 1: Character Avatar Prompts (11 Roles — Neutral + Talking Pairs)

> **Usage Note**: Generate each character's **Neutral** portrait first, then generate/edit the **Talking** variant from it (mouth slightly open in natural speech, subtle expressive eye/eyebrow shift, identical pose, outfit, hair, and framing).
> Keep a **pure solid white (`#FFFFFF`) background** with clean edges and no drop shadows so `npx tsx scripts/fix-avatar-transparency.ts` produces crisp transparent RGBA `.webp` cutouts under `public/images/characters/<slug>/{neutral,talking}.webp`.
> **Optional Reuse**: Generic role avatars already exist for `caretaker`, `train-station-attendant`, and `passing-stranger` in `public/images/characters/`, but generating the Quartet-specific variants below gives a cohesive college-drama visual style.

**Shared Style Prefix (prepend to every character prompt):**
`Clean modern Japanese anime / visual novel bust-up character portrait, crisp cel-shaded linework, soft warm studio lighting, facing forward with slight 3/4 turn, chest-up framing, centered, pure solid #FFFFFF white background, no text, no watermark, no drop shadow.`

### A. Main Recurring Cast

1. **`george` (`ジョージ` — George Taylor, USA [Seattle], ~20yo Male Exchange Student — L1, L3, L4, L5, L6)**
   - **Neutral**: `[Style Prefix] Friendly American male college exchange student around 20, light brown wavy hair, warm hazel-blue eyes, approachable open-hearted closed-mouth smile, wearing a casual navy zip-up hoodie over a white crew-neck t-shirt.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open mid-sentence with an animated, cheerful conversational expression.`

2. **`ken` (`研` — Ken Honda, Japan, ~20yo Male Junior & George's Dorm Roommate — L1, L6)**
   - **Neutral**: `[Style Prefix] Easygoing Japanese male university junior around 20, slightly tousled medium-short dark hair, relaxed friendly closed-mouth grin, wearing a muted olive casual overshirt over a heather gray tee.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open speaking casually with a laid-back smile.`

3. **`meiling` (`メイリン` — Wang Meiling, ~20yo Female International Student — L1, L2, L3, L4)**
   - **Neutral**: `[Style Prefix] Bright East Asian female university student around 20, shoulder-length straight dark brown hair tucked behind one ear with subtle side bangs, warm intelligent closed-mouth smile, wearing a soft cream knit cardigan over a pastel blouse.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open speaking politely and clearly.`

4. **`eri` (`絵理` — Eri, Japan, ~20yo Female University Student — L3, L5)**
   - **Neutral**: `[Style Prefix] Cheerful Japanese female university student around 20, dark brown hair tied in a neat half-up style, lively bright eyes, friendly closed-mouth smile, wearing a dusty-rose casual sweater.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth open naturally in upbeat friendly conversation.`

5. **`nguyen` (`グエン` / `グエン・ヴァン・タン` — Nguyen Van Tan, Vietnam, ~23yo Male Graduate Student — L4, L6)**
   - **Neutral**: `[Style Prefix] Thoughtful Vietnamese male graduate student around 23, neat short black hair, thin-rimmed rectangular glasses, calm kind closed-mouth smile, wearing a dark slate collared button-down shirt.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open giving helpful, steady advice.`

6. **`sarah` (`サラ` — Sarah, ~20yo Female International Student — L4)**
   - **Neutral**: `[Style Prefix] Curious Western female university student around 20, warm golden-blonde hair in a loose ponytail, bright expressive eyes, enthusiastic closed-mouth smile, wearing a casual denim jacket over a striped top.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open asking an eager question.`

### B. Supporting Roles

7. **`prof-nakamura` (`中村先生` — Prof. Nakamura, Japan, ~50yo Male University Professor — L2)**
   - **Neutral**: `[Style Prefix] Dignified Japanese male university professor in his early 50s, neatly combed salt-and-pepper hair, round-frame glasses, warm encouraging closed-mouth smile, wearing a charcoal tweed blazer over a light blue shirt and tie.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open speaking gently and warmly.`

8. **`izakaya-staff` (`店員` — Izakaya "Hanabi" Server, Japan, ~25yo Male — L3)**
   - **Neutral**: `[Style Prefix] Energetic young Japanese izakaya staff member in his mid-20s, short black hair with a dark headband/tenugui, welcoming closed-mouth smile, wearing a dark indigo traditional samue-style restaurant uniform and apron.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth open cheerfully greeting customers.`

9. **`station-attendant` (`駅員` — Train Station Attendant, Japan, ~32yo Male — L5)**
   - **Neutral**: `[Style Prefix] Polite Japanese train station attendant in his early 30s, neat short black hair, crisp navy railway uniform jacket with peaked cap, white collared shirt and tie, helpful composed closed-mouth expression.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open giving clear directions.`

10. **`passerby` (`通行人` — Pedestrian, Japan, ~35yo Female — L5)**
    - **Neutral**: `[Style Prefix] Friendly Japanese woman in her mid-30s out shopping, neat chin-length dark brown bob, gentle polite closed-mouth smile, wearing a beige trench-style spring coat over a soft blouse.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open politely pointing out directions.`

11. **`dorm-caretaker` (`管理人` — Dormitory Caretaker, Japan, ~58yo Male — L6)**
    - **Neutral**: `[Style Prefix] Strict yet kind-hearted older Japanese dormitory caretaker in his late 50s, short graying hair, subtle brow furrow with a conscientious closed-mouth expression, wearing a navy work zip jacket over a collared polo shirt.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open firmly explaining dorm rules.`

---

## Part 2: Dialogue Background Prompts (7 New Scenes + Reuse Map)

> **Usage Note**: Save raw PNGs to `src/data/tmp/backgrounds/` with the numbered slug below, then convert to WebP into `public/images/books/backgrounds/`.
> **Existing Scenes That Can Be Reused**:
> - L1-II (`授業の前に` — before class) & L2-I / L2-II (`授業の後` — after class) -> `02-university-classroom` (or generate `86-professor-office-desk` below for L2)

**Shared Style Prefix (prepend to every background prompt):**
`Clean modern Japanese anime / visual novel background art, 16:9 widescreen, rich atmospheric lighting, detailed interior or street architecture, no characters, no people, no text, no watermark.`

1. **`85-university-dorm-room` (L1-I: `【寮で】`, L3-I: phone call, L6-I: `【寮で】`)**
   `[Style Prefix] Cozy Japanese university dormitory twin room in soft afternoon daylight, two neat wooden desks with books and laptops, twin beds along opposite walls, a small bag of Seattle coffee beans and two mugs on a low table, large window with sheer curtains, warm lived-in student atmosphere.`

2. **`86-professor-office-desk` (L2-I & L2-II: `【先生とのやりとり】` — optional alternative to `02-university-classroom`)**
   `[Style Prefix] Quiet Japanese university professor's office after class, warm late-afternoon sunlight through venetian blinds, tall bookshelves packed with Japanese linguistics volumes, tidy wooden desk with folders and a ceramic teacup, calm academic atmosphere.`

3. **`87-izakaya-hanabi-interior` (L3-II: `【居酒屋「花火」で】`)**
   `[Style Prefix] Warm lively traditional Japanese izakaya interior in the evening, glowing paper lanterns, dark wood booth tables set with small ceramic plates, menus, chopsticks, and glasses of oolong tea and beverages, wooden counter and noren curtains in the background, inviting golden lighting.`

4. **`88-campus-lounge-corner` (L4-I: `【大学のラウンジで】`)**
   `[Style Prefix] Bright modern Japanese university student lounge in the afternoon, comfortable cushioned bench seating and round wooden tables, large glass windows overlooking green campus trees, subtle bulletin board in the background, relaxed conversational setting.`

5. **`89-university-cafeteria-lunch` (L4-II & L5-I: `【昼休みに】`)**
   `[Style Prefix] Sunny Japanese university cafeteria during lunch break, clean light-wood tables and chairs, warm midday sunlight streaming through wide windows, food tray service counter softly blurred in the background, cheerful campus atmosphere.`

6. **`90-station-north-gate` (L5-II: `【駅の北口改札で】`)**
   `[Style Prefix] Clean Japanese commuter train station North Exit ticket gate area during daytime, sleek automated ticket gates, directional ceiling signboards (blank/no legible text), tiled station concourse leading toward a bright city street exit, crisp daytime lighting.`

7. **`91-dorm-garbage-collection-site` (L6-II: `【寮のゴミ捨て場で】`)**
   `[Style Prefix] Neat outdoor garbage and recycling sorting enclosure beside a Japanese university dormitory building in crisp morning sunlight, clean concrete alcove with color-coded recycling bins (burnable, non-burnable, PET bottles, cans), tidy paved walkway and green hedges.`
