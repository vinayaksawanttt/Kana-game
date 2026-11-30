# QUARTET II (`quartet-2`) — Character Avatar & Dialogue Background Prompts

---

## Part 1: Character Avatars (`2` New Roles; `7` Returning Cast Reused)

> **Returning QUARTET I Cast (already wired in `public/images/characters/`):**
> - `ジョージ` (`George`) -> `george-taylor`
> - `研` (`Ken`) -> `ken-honda`
> - `メイリン` (`Meiling`) -> `meiling`
> - `絵理` (`Eri`) -> `eri`
> - `グエン` (`Nguyen`) -> `nguyen`
> - `サラ` (`Sarah`) -> `sarah`
> - `中村先生` (`Prof. Nakamura`) -> `prof-nakamura`

> **Usage Note**: Generate each new character's **Neutral** portrait first on a pure solid `#FFFFFF` background, then generate/edit the **Talking** variant from it. Place PNGs in `src/data/tmp/` and convert to transparent `512×512` `.webp` under `public/images/characters/<slug>/{neutral,talking}.webp`.

**Shared Style Prefix (prepend to every character prompt):**
`Clean modern Japanese anime / visual novel bust-up character portrait, crisp cel-shaded linework, soft warm studio lighting, facing forward with slight 3/4 turn, chest-up framing, centered, pure solid #FFFFFF white background, no text, no watermark, no drop shadow.`

### New Roles in QUARTET II

1. **`ryokan-staff` (`スタッフ` — Traditional Japanese Ryokan Hospitality Staff, ~30–35yo Female, L8)**
   - **Neutral**: `[Style Prefix] Polite Japanese female ryokan front-desk staff in her early 30s, neat low chignon hair bun, gentle hospitable closed-mouth smile, wearing a soft indigo-and-cream traditional kimono with neat white collar and obi.`
   - **Talking**: `Same character, identical pose, lighting, and kimono on pure white #FFFFFF background, mouth slightly open speaking courteously and attentively.`

2. **`scholarship-interviewer` (`面接官` — University Scholarship Foundation Interviewer, ~48yo Male, L10)**
   *(Note: Currently falls back to `interviewer` in `characterAvatars.ts`; generate this if you want dedicated QUARTET II art.)*
   - **Neutral**: `[Style Prefix] Dignified Japanese scholarship committee interviewer in his late 40s, neatly parted dark hair with subtle gray temples, silver-rimmed half-glasses, attentive composed closed-mouth expression, wearing a navy tailored suit, white shirt, and burgundy patterned tie.`
   - **Talking**: `Same character, identical pose, lighting, and suit on pure white #FFFFFF background, mouth slightly open asking a formal interview question.`

---

## Part 2: Dialogue Background Prompts (`4` Optional New Scenes + Reuse Map)

> **Current Immediate Reuse Mapping (all 12 scenes already have live WebP backgrounds):**
> - L7-I (`【食堂で】`) -> `20-student-lounge` (or generate `92-club-meeting-room` / use `89-university-cafeteria-lunch`)
> - L7-II (`【国際交流サークル・ディスカッション】`) -> `83-university-seminar-room` (or `92-club-meeting-room`)
> - L8-I (`【旅館での忘れ物・電話】`) -> `85-university-dorm-room` (or `93-ryokan-reception-desk`)
> - L8-II, L11-I, L11-II (`【日本語のクラス】`) -> `02-university-classroom`
> - L9-I, L9-II (`【アルバイト先で】`) -> `25-neighborhood-cafe` (or `94-part-time-workplace-counter`)
> - L10-I (`【奨学金の面接】`) -> `84-job-interview-room`
> - L10-II (`【学生会のミーティング】`) -> `83-university-seminar-room` (or `95-student-council-room`)
> - L12-I (`【中村先生のオフィス】`) -> `86-professor-office-desk`
> - L12-II (`【ディベート大会】`) -> `02-university-classroom` (or `96-classroom-debate-podium`)

**Shared Style Prefix (prepend to every background prompt):**
`Clean modern Japanese anime / visual novel background art, 16:9 widescreen, rich atmospheric lighting, detailed interior architecture, no characters, no people, no text, no watermark.`

1. **`92-club-meeting-room` (L7-II: `国際交流イベントの企画`)**
   `[Style Prefix] Bright Japanese university student club activity room, pushed-together folding tables with markers, event flyers, and colorful poster board, cork bulletin board pinned with campus event photos on the wall, warm afternoon sunlight through tall windows.`

2. **`93-ryokan-reception-desk` (L8-I: `旅館での忘れ物`)**
   `[Style Prefix] Serene traditional Japanese ryokan front reception hall during daytime, polished cypress wood counter with a neat guest register and telephone, shoji paper screens, tatami mat alcove with ikebana flower arrangement, calm warm hospitality atmosphere.`

3. **`94-part-time-workplace-counter` (L9-I & L9-II: `バイト先で`)**
   `[Style Prefix] Cozy Japanese university neighborhood bakery-cafe service counter and back prep corner in soft daylight, pastry display case, espresso machine, neatly hung cloth aprons, warm wooden interior.`

4. **`95-student-council-room` (L10-II: `学生会のミーティング`)**
   `[Style Prefix] Clean Japanese university student council conference room, presentation projector screen showing simple blank bar-chart graphic shapes (no text), long light-wood table with notebooks, sunlit campus view outside.`
