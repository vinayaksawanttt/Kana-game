# Textbook Dialogue Background Audit & Generation Prompts

Analyzed with **Gemini 3.5 Flash** across all **264 non-Genki scenes** (`mnn-1`, `mnn-2`, `mnn-3`, `mnn-4`, `quartet-1`, `quartet-2`). Genki I & II (`60` scenes) were left untouched.

## Summary

- **Total scenes audited**: 264
- **Already matched current existing background**: 167
- **Remapped to a better existing asset in `public/images/books/backgrounds/`**: 91
- **Scenes needing new background artwork**: 6 scenes -> consolidated into **4** new background images (`96`–`99`, with best-fit temporary fallbacks active until generated)

---

## Part 1: New Background Prompts to Generate

> Generate 16:9 PNG/WebP artwork using these prompts, save raw files as `src/data/tmp/backgrounds/<slug>.png` (or `.webp`), convert to `1280x720` WebP under `public/images/books/backgrounds/<slug>.webp`, and update those keys in `src/features/books/engine/dialogueBackgrounds.ts`.

### 1. `96-department-store-merchandise-counter.webp` — Department Store Merchandise Counter (デパートの商品カウンター)
- **Covers (2 scenes)**: `mnn-1:l3-scene-iv`, `mnn-1:l8-scene-iii`

```text
Clean modern Japanese anime / visual novel background art, 16:9 widescreen, rich atmospheric lighting, detailed architecture, no characters, no people, no text, no watermark. A sleek department store merchandise sales counter with glass display cases showcasing watches, handbags, leather shoes, and folded dress shirts, polished wood and chrome trim, warm boutique track lighting, and a clean checkout register.
```

### 2. `97-hotel-guest-room.webp` — Hotel Guest Room (ホテルの客室)
- **Covers (1 scene)**: `mnn-2:l39-scene-iv`

```text
Clean modern Japanese anime / visual novel background art, 16:9 widescreen, rich atmospheric lighting, detailed architecture, no characters, no people, no text, no watermark. A tidy Japanese business hotel guest room featuring a neatly made single bed, a compact wooden desk with a small TV and telephone, a bedside lamp casting warm ambient light, a clean window with sheer curtains, and subtle interior decor.
```

### 3. `98-hardware-store-interior.webp` — Hardware Store Interior (金物店・生活雑貨売り場の店内)
- **Covers (1 scene)**: `mnn-2:l42-scene-iii`

```text
Clean modern Japanese anime / visual novel background art, 16:9 widescreen, rich atmospheric lighting, detailed architecture, no characters, no people, no text, no watermark. Inside a well-organized neighborhood hardware and household goods store aisle, metal shelving stocked with neatly arranged kitchen utensils, tools, and daily utility items, bright fluorescent ceiling lighting, and clean aisle floors.
```

### 4. `99-clinic-reception-counter.webp` — Medical & Dental Clinic Reception Counter (病院・歯科の受付カウンター)
- **Covers (2 scenes)**: `mnn-1:l17-scene-iv`, `mnn-3:l1-scene-iii`

```text
Clean modern Japanese anime / visual novel background art, 16:9 widescreen, rich atmospheric lighting, detailed architecture, no characters, no people, no text, no watermark. Bright modern Japanese medical and dental clinic reception lobby during daytime, light-wood service counter with acrylic partition and card tray, tidy cushioned waiting chairs, framed health posters and small potted plant, soft clean clinical lighting.
```

---

## Part 2: Remapped Scenes Using Existing Assets

| Book / Scene | Setting / Title | Previous BG | Updated Existing BG | Reason |
|---|---|---|---|---|
| `mnn-1:l4-scene-ii` | 練習C-1 — Asking about opening hours and regular c | `art-museum-plaza` | `public-library-counter` | public-library-counter directly matches the indoor service counter setting described across the dialogue exchanges. |
| `mnn-1:l5-scene-ii` | 練習C-1 — Discussing Sunday plans to visit Osaka C | `osaka-castle-sakura` | `office-breakroom-lounge` | The speakers are physically together at work chatting about future Sunday plans rather than standing at Osaka Castle. |
| `mnn-1:l6-scene-ii` | 練習C-1 — Sharing what each person did on Sunday u | `osaka-castle-sakura` | `20-student-lounge` | Student lounge fits casual classmate conversation about weekend activities much better than an Osaka Castle visual. |
| `mnn-1:l6-scene-iii` | 練習C-2 — Talking about where one usually and occa | `teishoku-lunch-cashier` | `office-breakroom-lounge` | Office breakroom or lounge fits everyday chatting about where to buy groceries and lunch. |
| `mnn-1:l6-scene-iv` | 練習C-3 — Inviting a friend to play tennis, have l | `osaka-castle-sakura` | `20-student-lounge` | Student lounge provides a natural setting for classmates inviting each other to play tennis or watch movies. |
| `mnn-1:l7-scene-ii` | 練習C-1 — Asking what everyday stationery items ar | `yamada-living-room-day` | `02-university-classroom` | A university classroom is the ideal setting for naming everyday stationery items like scissors and staplers. |
| `mnn-1:l7-scene-iv` | 練習C-3 — Asking if someone has already watched a  | `yamada-living-room-day` | `20-student-lounge` | Student lounge is a natural environment for classmates checking on homework and movie plans. |
| `mnn-1:l9-scene-i` | 会話「残念ですが」 [CD32] — Mike Miller phones Izumi Kimu | `concert-hall-lobby` | `imc-office-day` | imc-office-day or apartment interiors fit phone conversations better than a concert hall lobby since they are not at the concert yet. |
| `mnn-1:l9-scene-ii` | 練習C-1 — Asking about someone's favorite food, sp | `concert-hall-lobby` | `office-breakroom-lounge` | office-breakroom-lounge matches a casual workplace conversation between colleagues. |
| `mnn-1:l9-scene-iv` | 練習C-3 — Inviting a friend after receiving event  | `concert-hall-lobby` | `office-breakroom-lounge` | office-breakroom-lounge fits casual dialogue between colleagues or acquaintances. |
| `mnn-1:l10-scene-ii` | 練習C-1 — Asking passersby whether there is a bank | `japanese-bank-atm` | `07-downtown-street` | 07-downtown-street is the correct outdoor setting for asking strangers on the street for directions. |
| `mnn-1:l11-scene-ii` | 練習C-1 — Ordering multiple sandwiches, curries, o | `apartment-hallway-genkan` | `25-neighborhood-cafe` | 25-neighborhood-cafe provides a proper cafe setting for ordering sandwiches and ice cream rather than an apartment hallway. |
| `mnn-1:l11-scene-iii` | 練習C-2 — Talking about the number of people in on | `japan-post-office` | `office-breakroom-lounge` | office-breakroom-lounge serves as a natural conversational backdrop for discussing family background instead of a post office. |
| `mnn-1:l11-scene-iv` | 練習C-3 — Discussing an August trip home to Kagosh | `japan-post-office` | `office-breakroom-lounge` | office-breakroom-lounge is a fitting location for coworkers chatting about upcoming holiday travel to Kagoshima. |
| `mnn-1:l12-scene-ii` | 練習C-1 — Sharing past impressions of trying sushi | `kyoto-gion-matsuri` | `office-breakroom-lounge` | office-breakroom-lounge fits a conversation sharing cultural activity impressions much better than a crowded festival street. |
| `mnn-1:l12-scene-iii` | 練習C-2 — Offering a guest tea or drinks and askin | `kyoto-gion-matsuri` | `yamada-living-room-day` | yamada-living-room-day directly matches Tomoko Yamada entertaining visitors at home and serving drinks. |
| `mnn-1:l12-scene-iv` | 練習C-3 — Asking for recommendations on the best s | `kyoto-gion-matsuri` | `office-breakroom-lounge` | office-breakroom-lounge is ideal for a discussion recommending travel destinations to friends. |
| `mnn-1:l13-scene-i` | 会話「別々にお願いします」 [CD46] — Ichiro Yamada and Mike Mi | `office-breakroom-lounge` | `teishoku-lunch-cashier` | teishoku-lunch-cashier matches ordering Japanese set meals and settling the bill separately with the cashier. |
| `mnn-1:l13-scene-ii` | 練習C-1 — A reporter from Ohayo TV interviews peop | `osaka-castle-sakura` | `07-downtown-street` | 07-downtown-street accurately represents an outdoor street location for a TV news crew conducting public interviews. |
| `mnn-1:l13-scene-iii` | 練習C-2 — Expressing thirst, hunger, or fatigue an | `teishoku-lunch-cashier` | `25-neighborhood-cafe` | A neighborhood café or street corner matches stopping for a drink when thirsty or tired. |
| `mnn-1:l14-scene-i` | 会話「みどり町までお願いします」 [CD49] — Karina gives direction | `teishoku-lunch-cashier` | `japanese-taxi-interior` | The dialogue explicitly happens inside a taxi with Karina giving directions and paying the driver. |
| `mnn-1:l14-scene-ii` | 練習C-1 — Making everyday requests to lend a ballp | `teishoku-lunch-cashier` | `office-breakroom-lounge` | Office breakroom or lounge matches colleagues or friends asking for small favors like borrowing pens. |
| `mnn-1:l14-scene-iii` | 練習C-2 — Noticing someone's situation and offerin | `teishoku-lunch-cashier` | `07-downtown-street` | A downtown street or transit area fits offering help with heavy luggage or calling a taxi in the rain. |
| `mnn-1:l14-scene-iv` | 練習C-3 — Looking for Mr. Miller before the tour b | `teishoku-lunch-cashier` | `05-campus-courtyard` | An outdoor courtyard or plaza fits a tour group waiting and checking on members taking photos or buying souvenirs. |
| `mnn-1:l15-scene-i` | 会話「ご家族は？」 [CD53] — After watching a movie togeth | `public-library-counter` | `05-campus-courtyard` | A pleasant outdoor campus courtyard or pathway fits a post-movie conversation about family. |
| `mnn-1:l15-scene-ii` | 練習C-1 — Asking permission to take free catalogs, | `public-library-counter` | `28-travel-info-office` | A travel info office or reception counter is the correct setting for asking to take catalogs, maps, and timetables. |
| `mnn-1:l15-scene-iii` | 練習C-2 — Asking whether someone knows a good dent | `public-library-counter` | `20-student-lounge` | Student lounge fits peers asking each other for recommendations like good dentists or city hall phone numbers. |
| `mnn-1:l15-scene-iv` | 練習C-3 — Guests on the program Minna no Interview | `public-library-counter` | `63-tv-studio-interview-set` | The script explicitly features a TV interview program ('Minna no Interview') hosted on a studio set. |
| `mnn-1:l16-scene-ii` | 練習C-1 — Describing a sequence of three activitie | `japanese-bank-atm` | `office-breakroom-lounge` | Office breakroom is ideal for colleagues recounting a sequence of activities done during a day trip. |
| `mnn-1:l17-scene-i` | 会話「どうしましたか」 [CD60] — Tadashi Matsumoto visits a  | `real-estate-office` | `21-hospital-clinic-room` | Hospital clinic room is the exact correct setting for a medical consultation. |
| `mnn-1:l17-scene-ii` | 練習C-1 — Doctors and dentists give post-treatment | `real-estate-office` | `21-hospital-clinic-room` | Hospital clinic room correctly depicts the medical/dental treatment follow-up setting. |
| `mnn-1:l17-scene-iii` | 練習C-2 — Declining an invitation to lunch, an art | `real-estate-office` | `office-breakroom-lounge` | Office breakroom or lounge fits casual workplace interactions when making or declining plans. |
| `mnn-1:l17-scene-iv` | 練習C-3 — Explaining what someone needs to do and  | `real-estate-office` | `public-library-counter` | Public library counter serves as a close structural substitute for a clinic reception counter. |
| `mnn-1:l18-scene-ii` | 練習C-1 — Asking restaurant staff whether one can  | `office-breakroom-lounge` | `04-tonkatsu-restaurant` | Tonkatsu restaurant provides an authentic dining establishment backdrop for restaurant rule inquiries. |
| `mnn-1:l18-scene-iv` | 練習C-3 — Offering to copy materials, send a repor | `office-breakroom-lounge` | `imc-office-day` | IMC office day provides the correct professional workplace environment for handling office documents. |
| `mnn-1:l19-scene-i` | 会話「ダイエットはあしたからします」 [CD66] — At a party, Yoshiko  | `teishoku-lunch-cashier` | `company-buffet-party` | Company buffet party correctly matches the party setting where guests are discussing food and diets. |
| `mnn-1:l19-scene-ii` | 練習C-1 — Asking friends whether they have ever cl | `teishoku-lunch-cashier` | `office-breakroom-lounge` | Office breakroom-lounge fits casual conversational exchanges among coworkers. |
| `mnn-1:l19-scene-iv` | 練習C-3 — Commenting on seasonal changes in the we | `teishoku-lunch-cashier` | `04-tonkatsu-restaurant` | Tonkatsu restaurant serves as a pleasant indoor gathering spot for casual seasonal chatter. |
| `mnn-1:l20-scene-i` | 会話「いっしょに行かない？」 [CD69] — Kobayashi asks Thawaphon | `office-breakroom-lounge` | `20-student-lounge` | Student lounge is the ideal casual setting for student friends chatting about holiday plans. |
| `mnn-1:l20-scene-ii` | 練習C-1 — Sharing a first-time cultural or culinar | `office-breakroom-lounge` | `20-student-lounge` | Student lounge fits young adults sharing casual stories and experiences. |
| `mnn-1:l20-scene-iii` | 練習C-2 — Asking a friend casually if they like co | `office-breakroom-lounge` | `20-student-lounge` | Student lounge fits casual peer invitations and friendly chats. |
| `mnn-1:l20-scene-iv` | 練習C-3 — Asking a friend casually if they know so | `office-breakroom-lounge` | `20-student-lounge` | Student lounge matches friendly peer assistance and casual study discussions. |
| `mnn-1:l21-scene-i` | 会話「わたしもそう思います」 [CD72] — Tadashi Matsumoto runs i | `summer-hanabi-riverside` | `07-downtown-street` | Downtown street perfectly captures bumping into someone unexpectedly while out and heading for a beer. |
| `mnn-1:l21-scene-ii` | 練習C-1 — Exchanging opinions about the internet,  | `summer-hanabi-riverside` | `office-breakroom-lounge` | Office breakroom-lounge is fitting for colleagues discussing current events and opinions. |
| `mnn-1:l21-scene-iii` | 練習C-2 — Asking what a public announcement just s | `summer-hanabi-riverside` | `art-museum-plaza` | Art museum plaza provides a suitable open-air public venue backdrop for hearing park announcements. |
| `mnn-1:l22-scene-ii` | 練習C-1 — Identifying people at a gathering or off | `real-estate-office` | `imc-office-day` | The characters work at IMC discussing colleagues in the office, making an office background appropriate. |
| `mnn-1:l22-scene-iii` | 練習C-2 — Asking where specific documents or catal | `apartment-hallway-genkan` | `imc-office-day` | The conversation revolves around office catalogs, copied materials, and reports on desks. |
| `mnn-1:l22-scene-iv` | 練習C-3 — Congratulating someone on Coming-of-Age  | `real-estate-office` | `office-breakroom-lounge` | Coworkers celebrating a milestone and chatting about job and life goals fits a social office or lounge space. |
| `mnn-1:l23-scene-ii` | 練習C-1 — Asking a Japanese colleague what kind of | `public-library-counter` | `office-breakroom-lounge` | The casual conversation between coworkers about gifting customs fits a relaxed office lounge setting. |
| `mnn-1:l23-scene-iv` | 練習C-3 — Asking for directions to a nearby bank,  | `public-library-counter` | `07-downtown-street` | Asking strangers on the street for directions to nearby local shops and banks requires a street background. |
| `mnn-1:l24-scene-i` | 会話「手伝いに行きましょうか」 [CD82] — Karina offers to help W | `japanese-taxi-interior` | `yamada-living-room-day` | Planning a moving day and bento lunch fits a casual indoor residential living space. |
| `mnn-1:l24-scene-ii` | 練習C-1 — Complimenting a personal item and hearin | `japanese-taxi-interior` | `office-breakroom-lounge` | Coworkers chatting casually about gifts received from family members fits a relaxed office lounge or break area. |
| `mnn-1:l24-scene-iv` | 練習C-3 — Asking about a homestay experience and d | `japanese-taxi-interior` | `office-breakroom-lounge` | Sharing personal homestay memories and host family stories fits a casual breakroom setting. |
| `mnn-1:l25-scene-i` | 会話「いろいろお世話になりました」 [CD85] — At Miller's farewell  | `japanese-taxi-interior` | `company-buffet-party` | The scene is explicitly a farewell party for a departing colleague being transferred. |
| `mnn-2:l27-scene-iii` |  | `office-breakroom-lounge` | `02-university-classroom` | The scene takes place during a presentation and class lecture in a room with students and an instructor. |
| `mnn-2:l28-scene-i` |  | `08-host-family-evening` | `imc-office-day` | An office environment is the natural setting for colleagues discussing business trips, work, and study. |
| `mnn-2:l29-scene-ii` |  | `30-station-ticket-gate` | `imc-office-day` | An office environment fits everyday polite interactions between colleagues. |
| `mnn-2:l29-scene-iii` |  | `22-john-apartment-day` | `imc-office-day` | Borrowing an office hole punch naturally takes place in an office setting. |
| `mnn-2:l29-scene-iv` |  | `30-station-ticket-gate` | `07-downtown-street` | Discussing lost property and heading to a police box fits a street or neighborhood outdoor setting. |
| `mnn-2:l30-scene-ii` |  | `22-john-apartment-day` | `apartment-hallway-genkan` | Notices and posters are typically displayed in hallways, entryways, or bulletin board areas. |
| `mnn-2:l30-scene-iv` |  | `61-suzuki-woodshop-room` | `office-breakroom-lounge` | Taking plates and cups to the kitchen/breakroom area fits a kitchen or lounge environment. |
| `mnn-2:l32-scene-iv` |  | `21-hospital-clinic-room` | `office-breakroom-lounge` | Colleagues sharing travel tips about Kyoto fits an office breakroom or lounge setting. |
| `mnn-2:l34-scene-ii` |  | `62-japanese-tea-ceremony-room` | `79-watt-dining-kitchen` | The current background is a tea ceremony room, but the characters are discussing making curry, making a dining/kitchen setting much more appropriate. |
| `mnn-2:l34-scene-iv` |  | `62-japanese-tea-ceremony-room` | `yamada-living-room-day` | The characters are relaxing at home on a day off; a cozy living room background fits better than a tea ceremony room. |
| `mnn-2:l37-scene-iii` |  | `art-museum-plaza` | `32-airport-arrivals` | The conversation specifically mentions baggage mix-ups at the airport, making the airport arrivals background much more fitting than an art museum plaza. |
| `mnn-2:l38-scene-iii` |  | `office-breakroom-lounge` | `imc-office-day` | An office environment is the correct physical setting for colleagues leaving work and discussing desk keys. |
| `mnn-2:l41-scene-iv` |  | `67-wedding-reception-banquet` | `apartment-hallway-genkan` | An apartment hallway/genkan is the correct location for a resident talking to the building caretaker. |
| `mnn-2:l42-scene-i` |  | `68-power-electric-lobby-dusk` | `imc-office-day` | An office environment is the correct physical setting for colleagues talking about bonuses and savings. |
| `mnn-2:l42-scene-ii` |  | `68-power-electric-lobby-dusk` | `imc-office-day` | An office setting fits general discussion regarding study and career goals. |
| `mnn-2:l42-scene-iv` |  | `68-power-electric-lobby-dusk` | `imc-office-day` | An office or public lounge setting fits general conversation about Tokyo apartment rent. |
| `mnn-2:l43-scene-i` |  | `68-power-electric-lobby-dusk` | `imc-office-day` | The colleagues are looking at sports day photos inside the office. |
| `mnn-2:l43-scene-ii` |  | `office-breakroom-lounge` | `imc-office-day` | An office workplace setting fits coworkers noticing a loose button on a coat. |
| `mnn-2:l43-scene-iv` |  | `68-power-electric-lobby-dusk` | `apartment-hallway-genkan` | An apartment hallway or genkan is ideal when stepping out to go to the convenience store. |
| `mnn-2:l44-scene-ii` |  | `69-japanese-hair-salon` | `office-breakroom-lounge` | An office breakroom or lounge is much more fitting for colleagues chatting informally than a hair salon. |
| `mnn-2:l44-scene-iii` |  | `04-tonkatsu-restaurant` | `22-john-apartment-day` | An apartment living room is the natural setting for discussing furniture such as tables or bookshelves. |
| `mnn-2:l44-scene-iv` |  | `69-japanese-hair-salon` | `imc-office-day` | An office or study desk is ideal for a conversation about diagrams, lines, and computer software adjustments. |
| `mnn-2:l45-scene-ii` |  | `70-marathon-park-start-line` | `imc-office-day` | An office setting is appropriate for discussing camp schedules and planning logistics. |
| `mnn-2:l45-scene-iii` |  | `28-travel-info-office` | `07-downtown-street` | A downtown street or transit area fits naturally when discussing weather gear like umbrellas. |
| `mnn-2:l45-scene-iv` |  | `70-marathon-park-start-line` | `office-breakroom-lounge` | An office breakroom is the ideal casual spot for coworkers gossiping or discussing personal news. |
| `mnn-2:l46-scene-ii` |  | `22-john-apartment-day` | `imc-office-day` | The dialogue specifically mentions an impending meeting, making the office workspace the ideal backdrop. |
| `mnn-2:l46-scene-iii` |  | `30-station-ticket-gate` | `12-campus-corridor` | A campus corridor or student lounge fits a conversation between university students much better than a ticket gate. |
| `mnn-2:l47-scene-iv` |  | `68-power-electric-lobby-dusk` | `07-downtown-street` | A downtown street or public outdoor area fits street-side crowd gatherings and karaoke contests. |
| `mnn-2:l48-scene-iv` |  | `imc-office-day` | `29-professor-office` | A professor's office or school staff room is the correct physical setting for student-teacher consultations. |
| `mnn-2:l49-scene-iv` |  | `66-elementary-school-classroom` | `21-hospital-clinic-room` | Hospital clinic room slug properly matches the medical setting instead of an elementary classroom. |
| `mnn-2:l50-scene-iv` |  | `71-speech-contest-auditorium` | `office-breakroom-lounge` | Office breakroom lounge fits a casual workplace conversation much better than an auditorium. |
| `mnn-3:l1-scene-iii` | 話す・聞く 練習 5.2 — Persisting politely after a sligh | `25-neighborhood-cafe` | `75-supermarket-service-counter` | Neighborhood cafe is incorrect for a dentist's reception desk; service counter is a closer temporary match. |
| `mnn-3:l3-scene-i` | 話す・聞く「遅れそうなんです」 (CD10) [午後12時40分ごろ 電話で] — Lee ca | `73-commuter-station-platform` | `29-professor-office` | Professor office or lab is the correct location for Professor Mori's research lab rather than a train platform. |
| `mnn-3:l3-scene-ii` | 話す・聞く 練習 5.1 — Apologizing sincerely when you ha | `29-professor-office` | `yamada-living-room-day` | Yamada living room matches a home visit context much better than a professor's office. |
| `mnn-3:l3-scene-iii` | 話す・聞く 練習 5.2 — Asking permission politely to use | `73-commuter-station-platform` | `29-professor-office` | Professor office / research lab is the correct physical setting rather than a commuter train platform. |
| `mnn-3:l5-scene-ii` | 話す・聞く「どう行ったらいいでしょうか」 (CD18 駅を出たところで) [午前10時ごろ] — | `74-brazil-air-office` | `07-downtown-street` | Downtown street or station plaza fits an outdoor street directions conversation much better than an office. |
| `mnn-3:l7-scene-ii` | 話す・聞く「遠慮させてください」 (CD27 会話2) [昼休み 大学の食堂で] — Upper | `25-neighborhood-cafe` | `20-student-lounge` | The dialogue occurs in a university cafeteria/student lounge rather than a neighborhood café. |
| `mnn-3:l11-scene-ii` | 話す・聞く 練習 5 — Suggesting practical solutions and  | `yamada-living-room-day` | `office-breakroom-lounge` | The dialogue between colleagues discussing sleep tips and party ideas fits an office breakroom better than a living room. |
| `quartet-2:l11-scene-i` | 【会話1: 難しいお願い — 発表の担当（フォーマルな会話）】授業後、ワン・メイリン（メ：）が中 | `02-university-classroom` | `29-professor-office` | This is an office consultation with a professor, so 29-professor-office is much more fitting than a general university classroom. |

---

## Part 3: Scenes Needing New Artwork (Temporary Fallback Applied)

| Book / Scene | Target New Slug | Temporary Fallback BG | Physical Setting |
|---|---|---|---|
| `mnn-1:l3-scene-iv` | `96-department-store-merchandise-counter` | `department-store-wine` (was `department-store-wine`) | A department store sales counter where customers inquire about product origins a |
| `mnn-2:l39-scene-iv` | `97-hotel-guest-room` | `19-hokkaido-hotel-lobby` (was `imc-office-day`) | Hotel guest room talking to the front desk about a hot water issue. |
| `mnn-2:l42-scene-iii` | `98-hardware-store-interior` | `35-electronics-store` (was `office-breakroom-lounge`) | Inside a hardware store or supermarket aisle looking for a can opener. |
