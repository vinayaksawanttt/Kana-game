# Minna no Nihongo IV (`mnn-4`) — Character Avatar & Dialogue Background Prompts

---

## Part 1: New Character Avatar Prompts (15 Roles — Neutral + Talking Pairs)

> **Usage Note**: Generate each character's **Neutral** portrait first, then generate/edit the **Talking** variant from it (mouth slightly open in natural speech, subtle expressive eyebrow/eye shift, identical pose, outfit, hair, and framing).
> Keep a **pure solid white (`#FFFFFF`) background** with clean edges and no drop shadows so `npx tsx scripts/fix-avatar-transparency.ts` produces crisp transparent RGBA `.webp` cutouts under `public/images/characters/<slug>/{neutral,talking}.webp`.

**Shared Style Prefix (prepend to every character prompt):**
`Clean modern Japanese anime / visual novel bust-up character portrait, crisp cel-shaded linework, soft warm studio lighting, facing forward with slight 3/4 turn, chest-up framing, centered, pure solid #FFFFFF white background, no text, no watermark, no drop shadow.`

### A. 7 New Main Cast (`登場人物`)

1. **`ilwan` (`イルワン` — Turkey, Head of Osman Carpets, ~35–40yo Male)**
   - **Neutral**: `[Style Prefix] Handsome Turkish businessman in his late 30s, wavy dark brown hair, neat thick mustache and short beard, warm friendly smile with closed mouth, wearing a crisp navy blazer over an open-collar light blue dress shirt.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open mid-sentence with a warm welcoming expression.`

2. **`jean` (`ジャン` — France, Sakura Univ. Student, ~21yo Male)**
   - **Neutral**: `[Style Prefix] Young French male university student in his early 20s, short swept dark brown hair, bright inquisitive eyes, relaxed gentle smile with closed mouth, wearing a heather gray knit sweater over a white collared shirt.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth open naturally as if enthusiastically explaining a story.`

3. **`ogawa-student` (`小川` — Japan, Sakura Univ. Student, ~21yo Male)**
   - **Neutral**: `[Style Prefix] Young Japanese male university student in his early 20s, tousled short black hair, friendly approachable expression with closed mouth, wearing a casual olive overshirt over a white crew-neck tee.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open in casual conversation, slightly raised eyebrows.`

4. **`yamaguchi` (`山口` — Japan, Sakura Univ. Student, ~21yo Female)**
   - **Neutral**: `[Style Prefix] Young Japanese female university student in her early 20s, long dark wavy hair loosely tied to one side over her shoulder, composed intelligent smile with closed mouth, wearing a cream cardigan over a neat blouse.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open mid-speech as an articulate MC/seminar speaker.`

5. **`zhang` (`張` — China, Sakura Univ. Student, ~21yo Female)**
   - **Neutral**: `[Style Prefix] Young Chinese female university student in her early 20s, neat chin-length straight black bob with bangs, calm earnest expression with closed mouth, wearing a soft sage-green knit top.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open speaking thoughtfully.`

6. **`yuta` (`優太` — Japan, Ikeda & Miranda's Son, ~6–8yo Boy)**
   - **Neutral**: `[Style Prefix] Cheerful Japanese young boy around 7 years old, short tousled dark hair, bright big eyes, innocent happy closed-mouth smile, wearing a striped navy-and-white long-sleeve t-shirt.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth open excitedly as if telling a fun story.`

7. **`miranda` (`ミランダ` — Mexico, Ikeda's Wife, ~34yo Female)**
   - **Neutral**: `[Style Prefix] Warm Mexican woman in her mid-30s, long dark wavy hair parted in the center, small gold drop earrings, gentle hospitable smile with closed mouth, wearing a terracotta-rose blouse with a soft apron.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open in warm welcoming speech.`

### B. 8 New Side Roles (`話・聞く` Lessons 16, 19, 20, 24)

8. **`aoki` (`青木` — Japan, Fuji Univ. Student, ~20yo Male, L16)**
   - **Neutral**: `[Style Prefix] Young Japanese male college student around 20, short dark hair, slightly sheepish tired expression with closed mouth, wearing a casual denim jacket over a gray hoodie.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open mid-explanation.`

9. **`minami` (`南` — Japan, Drama Club President, ~22yo Male, L19)**
   - **Neutral**: `[Style Prefix] Confident Japanese male university senior around 22, neat medium-short dark hair, dignified calm smile with closed mouth, wearing a dark charcoal turtleneck under a casual jacket.`
   - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open delivering a formal club welcome.`

10. **`furuta` (`古田` — Japan, 7th-Year Drama Senior, ~25yo Male, L19)**
    - **Neutral**: `[Style Prefix] Laid-back Japanese 7th-year university senior around 25, slightly messy medium-length hair, thin-rimmed glasses, wry experienced half-smile with closed mouth, wearing a dark utility vest over a flannel shirt.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open giving candid advice.`

11. **`mayolan` (`マヨラン` — Engineering Student / Robocon Winner, ~20yo Male, L19)**
    - **Neutral**: `[Style Prefix] Enthusiastic international male engineering student around 20, dark brown skin, short curly black hair, bright earnest smile with closed mouth, wearing a blue zip-up tech hoodie over a t-shirt.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth open eagerly sharing his robot-building story.`

12. **`matsushita` (`松下` — Economics Student / Ex-Baseball Benchwarmer, ~20yo Male, L19)**
    - **Neutral**: `[Style Prefix] Sincere Japanese male college freshman around 19, short cropped black hair, humble gentle smile with closed mouth, wearing a navy varsity-style jacket over a white tee.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open speaking modestly.`

13. **`anne` (`アンヌ` — Medicine Student / Rakugo Club, ~20yo Female, L19)**
    - **Neutral**: `[Style Prefix] Bright European female medical student around 20, shoulder-length blonde hair, playful witty closed-mouth smile, wearing a soft burgundy knit sweater with a white collar.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open telling a lighthearted joke.`

14. **`gagamaru` (`臥牙丸` — Georgia, Sumo Wrestler, ~24yo Male, L20)**
    - **Neutral**: `[Style Prefix] Large, kind-faced Georgian sumo wrestler in his mid-20s, broad shoulders, hair tied in a traditional sumo chonmage topknot, gentle humble smile with closed mouth, wearing a traditional dark indigo yukata.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open speaking warmly during an interview.`

15. **`interviewer` (`面接担当者` — Japan, Food Manufacturer Interviewer, ~45yo Male, L24)**
    - **Neutral**: `[Style Prefix] Poised Japanese corporate interviewer in his mid-40s, neatly parted black hair with subtle silver at the temples, rectangular glasses, attentive composed closed-mouth expression, wearing a dark charcoal business suit and muted blue tie.`
    - **Talking**: `Same character, identical pose, lighting, and outfit on pure white #FFFFFF background, mouth slightly open asking a polite interview question.`

---

## Part 2: New Dialogue Background Prompts (7 New Scenes; 5 Existing Reused)

> **Usage Note**: Save raw PNGs to `src/data/tmp/backgrounds/` with the numbered slug below, then convert to WebP into `public/images/books/backgrounds/`.
> **Reused Existing Scenes**:
> - L13 (`山田さん宅で`) -> `yamada-living-room-day`
> - L14 (`コーヒーショップで`) -> `25-neighborhood-cafe`
> - L15 (`取引先とのパーティーで`) -> `company-buffet-party`
> - L16 (`富士大学の教室で`) -> `02-university-classroom`
> - L23 (`スピーチコンテストで`) -> `71-speech-contest-auditorium`

**Shared Style Prefix (prepend to every background prompt):**
`Clean modern Japanese anime / visual novel background art, 16:9 widescreen, rich atmospheric lighting, detailed interior architecture, no characters, no people, no text, no watermark.`

1. **`78-ikeda-living-room` (L17: `【池田家のリビングルーム】`)**
   `[Style Prefix] Warm sunlit Japanese family living room in late winter afternoon, cozy wooden dining table with tea cups and a small wrapped gift box, a colorful children's hand-drawn Setsubun oni demon mask and soccer ball resting near a bookshelf, sliding glass door with soft garden light, inviting lived-in atmosphere.`

2. **`79-watt-dining-kitchen` (L18: `【ワット家のダイニングキッチンで】`)**
   `[Style Prefix] Lived-in Japanese-Western apartment dining kitchen in the evening, warm pendant light over a wooden dining table, stacked ceramic plates and bowls in an open cupboard, a neat stack of hardcover books on a side chair, a bottle of red wine and two wine glasses on the counter, cozy domestic ambiance.`

3. **`80-drama-club-welcome-party` (L19: `【大学演劇部 入部歓迎会】`)**
   `[Style Prefix] Japanese university drama club rehearsal room set up for a welcome party, folding tables with snacks and paper cups, theatrical stage props, painted flats, and costume racks neatly along the walls, warm overhead fluorescent and spotlight glow, lively college club atmosphere.`

4. **`81-sumo-stable-interview` (L20: `【相撲部屋で】`)**
   `[Style Prefix] Authentic traditional Japanese sumo stable (sumo-beya) interior during daytime, packed earthen dohyo training ring with straw bales in the midground, wooden pillars, framed calligraphy scroll on the wall, and a quiet tatami seating corner with low table in the foreground, natural light through high windows.`

5. **`82-city-seminar-presentation` (L21: `【市の講座で、グラフを見せながら】`)**
   `[Style Prefix] Bright Japanese municipal community center seminar room, presenter podium at the front beside a large projection screen displaying clean line and bar charts, neat rows of empty conference chairs facing forward, soft daytime window light.`

6. **`83-university-seminar-room` (L22: `【さくら大学 ゼミでのディスカッション】`)**
   `[Style Prefix] Japanese university seminar room (zemi-shitsu) in the afternoon, large rectangular wooden discussion table surrounded by chairs, whiteboard on the wall, bookshelves filled with academic journals, large windows overlooking green campus trees.`

	7. **`84-job-interview-room` (L24: `【就職の面接会場で】`)**
	   `[Style Prefix] Clean modern Japanese corporate conference and job interview room, polished long light-wood table with neatly arranged chairs and a glass of water, subtle frosted glass partition and city skyline softly visible through blinds, calm professional daylight.`
