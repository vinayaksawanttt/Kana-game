# -*- coding: utf-8 -*-
"""
Transcribed & structured Genki I (Lessons 1–12) Reading Comprehension sections
extracted from the Reading & Writing spreads (excluding Kanji-only drills).
"""

GENKI1_READINGS = {
    1: {
        "title": "Reading Practice: Self-Introductions",
        "titleReading": "じこしょうかい",
        "format": "article",
        "readingPoints": [
            "Focus on identifying each speaker's name, occupation or student year, and academic major.",
            "Compare the five short self-introductions with Aoi Maekawa's model passage before writing your own.",
        ],
        "warmupQuestions": [
            "日本語で自分の名前、仕事や学年、専攻をどう言いますか。",
        ],
        "vocabWordBank": [],
        "vocabChecks": [],
        "paragraphs": [
            {
                "ja": "【読み物1：五人の自己紹介】 (1) たなか まいです。かいしゃいんです。",
                "en": "(1) I am Mai Tanaka. I am an office worker.",
                "format": "article",
            },
            {
                "ja": "(2) はらだ りょうです。だいがくせいです。せんこうは れきしです。",
                "en": "(2) I am Ryo Harada. I am a college student. My major is history.",
                "format": "article",
            },
            {
                "ja": "(3) かとう ゆうとです。だいがくいんせいです。せんこうは けいざいです。",
                "en": "(3) I am Yuto Kato. I am a graduate student. My major is economics.",
                "format": "article",
            },
            {
                "ja": "(4) わたしの なまえは きたの ひろみです。こうこうの さんねんせいです。",
                "en": "(4) My name is Hiromi Kitano. I am a third-year high school student.",
                "format": "article",
            },
            {
                "ja": "(5) やまだ まことです。だいがくせいです。せんこうは にほんごです。",
                "en": "(5) I am Makoto Yamada. I am a college student. My major is Japanese.",
                "format": "article",
            },
            {
                "ja": "【読み物2：あおいの自己紹介（モデル文）】 はじめまして、まえかわ あおいです。にほんじんです。だいがくの いちねんせいです。せんこうは えいごです。よろしくおねがいします。",
                "en": "Model Self-Introduction: Nice to meet you, I am Aoi Maekawa. I am Japanese. I am a first-year college student. My major is English. Nice to meet you.",
                "format": "article",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 1 (II–III)",
        "comprehensionQuestions": [
            {
                "id": "genki1-l1-rq-1",
                "type": "mcq",
                "prompt": "Who is an office worker (かいしゃいん)?",
                "options": ["たなか まい", "はらだ りょう", "かとう ゆうと", "きたの ひろみ"],
                "answer": "たなか まい",
            },
            {
                "id": "genki1-l1-rq-2",
                "type": "mcq",
                "prompt": "Whose major is Japanese (にほんご)?",
                "options": ["やまだ まこと", "はらだ りょう", "かとう ゆうと", "まえかわ あおい"],
                "answer": "やまだ まこと",
            },
            {
                "id": "genki1-l1-rq-3",
                "type": "mcq",
                "prompt": "Who is a high school student (こうこうせい)?",
                "options": ["きたの ひろみ", "たなか まい", "まえかわ あおい", "かとう ゆうと"],
                "answer": "きたの ひろみ",
            },
            {
                "id": "genki1-l1-rq-4",
                "type": "mcq",
                "prompt": "What is Harada's major?",
                "options": ["れきし (History)", "けいざい (Economics)", "にほんご (Japanese)", "えいご (English)"],
                "answer": "れきし (History)",
            },
        ],
        "challengePrompts": [
            "Write your own self-introduction in Japanese using Aoi's passage (Reading 2) as a model: greeting, name, nationality/status, year or job, major, and closing.",
        ],
    },
    2: {
        "title": "Reading Practice: Mary's Belongings",
        "titleReading": "メアリーさんのもちもの",
        "format": "article",
        "readingPoints": [
            "Pay attention to demonstratives (これ), negation (〜じゃないです), and possessive noun modifiers (〜の〜).",
            "Distinguish what belongs to Mary versus Cathy, Michel, and Jackson.",
        ],
        "warmupQuestions": [
            "あなたのかばんの中に何が入っていますか。それはどこのものですか。",
        ],
        "vocabWordBank": [],
        "vocabChecks": [],
        "paragraphs": [
            {
                "ja": "1. これは わたしの ぼうしじゃないです。キャシーさんの ぼうしです。ニューヨークヤンキースの ぼうしです。",
                "en": "1. This is not my hat. It is Cathy's hat. It is a New York Yankees hat.",
                "format": "article",
            },
            {
                "ja": "2. これは わたしの じてんしゃです。オーストラリアの じてんしゃです。たかいです。",
                "en": "2. This is my bicycle. It is an Australian bicycle. It is expensive.",
                "format": "article",
            },
            {
                "ja": "3. これは ミシェルさんの ほんです。スペインごの ほんじゃないです。フランスごの ほんです。",
                "en": "3. This is Michel's book. It is not a Spanish book. It is a French book.",
                "format": "article",
            },
            {
                "ja": "4. これは ジャクソンさんの くつです。イタリアの くつじゃないです。アメリカの くつです。",
                "en": "4. These are Jackson's shoes. They are not Italian shoes. They are American shoes.",
                "format": "article",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 2 (II)",
        "comprehensionQuestions": [
            {
                "id": "genki1-l2-rq-1",
                "type": "mcq",
                "prompt": "Which hat did Mary write about in description 1?",
                "options": [
                    "Cathy's New York Yankees cap",
                    "A TOKYO souvenir cap",
                ],
                "answer": "Cathy's New York Yankees cap",
            },
            {
                "id": "genki1-l2-rq-2",
                "type": "mcq",
                "prompt": "Which bicycle did Mary write about in description 2?",
                "options": [
                    "An expensive ¥50,000 road bicycle from Australia",
                    "An inexpensive ¥8,000 basket bicycle",
                ],
                "answer": "An expensive ¥50,000 road bicycle from Australia",
            },
            {
                "id": "genki1-l2-rq-3",
                "type": "mcq",
                "prompt": "Which book did Mary write about in description 3?",
                "options": [
                    "Michel's French book",
                    "A Spanish textbook",
                ],
                "answer": "Michel's French book",
            },
            {
                "id": "genki1-l2-rq-4",
                "type": "mcq",
                "prompt": "Which shoes did Mary write about in description 4?",
                "options": [
                    "Jackson's American Nike sneakers",
                    "Italian high heels",
                ],
                "answer": "Jackson's American Nike sneakers",
            },
        ],
        "challengePrompts": [
            "Make your own name tag in Japanese katakana or kanji (remembering Japanese order is surname-first, while foreign names in katakana use '・' between first and last names).",
        ],
    },
    3: {
        "title": "まいにちのせいかつ",
        "titleReading": "Daily Life",
        "format": "article",
        "readingPoints": [
            "Track time expressions (〜時に, 〜ごろ) and location particles (うちで, だいがくへ, としょかんで) to map out the student's full day.",
        ],
        "warmupQuestions": [
            "あなたはまいにち何時ごろ起きますか。何時に学校や仕事へ行きますか。",
        ],
        "vocabWordBank": [],
        "vocabChecks": [],
        "paragraphs": [
            {
                "ja": "わたしはまいにち七時におきます。うちであさごはんをたべます。八時にだいがくへいきます。九時ににほんごをべんきょうします。十二時半にだいがくでひるごはんをたべます。ときどきコーヒーをのみます。四時にとしょかんでほんをよみます。六時ごろうちへかえります。十時にテレビをみます。十二時ごろねます。",
                "en": "Every day I wake up at 7:00. I eat breakfast at home. At 8:00 I go to the university. At 9:00 I study Japanese. At 12:30 I eat lunch at the university. Sometimes I drink coffee. At 4:00 I read books at the library. Around 6:00 I go back home. At 10:00 I watch TV. Around 12:00 I go to bed.",
                "format": "article",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 3 (II)",
        "comprehensionQuestions": [
            {
                "id": "genki1-l3-rq-1",
                "type": "open",
                "prompt": "Complete the student's daily schedule for 7:00, ( ? ) go to university, 9:00, and ( ? ) eat lunch.",
                "answer": "7:00 get up & eat breakfast / 8:00 go to the university / 9:00 study Japanese / 12:30 eat lunch (and sometimes drink coffee).",
            },
            {
                "id": "genki1-l3-rq-2",
                "type": "open",
                "prompt": "Complete the afternoon & evening schedule for 4:00, 6:00, ( ? ) watch TV, and ( ? ).",
                "answer": "4:00 read books at the library / ~6:00 return home / 10:00 watch TV / ~12:00 go to sleep.",
            },
        ],
        "challengePrompts": [
            "Write a short paragraph in Japanese about your own daily routine using this passage as a model.",
        ],
    },
    4: {
        "title": "メアリーさんのしゅうまつ",
        "titleReading": "Mary's Weekend",
        "format": "article",
        "readingPoints": [
            "Notice the time sequence across Friday (金曜日), Saturday (土曜日), and Sunday (日曜日), as well as past-tense verbs (〜ました).",
        ],
        "warmupQuestions": [
            "先週の週末、どこへ行きましたか。何をしましたか。",
        ],
        "vocabWordBank": [
            "ア. みせ",
            "イ. おまんじゅう",
            "ウ. おそく",
        ],
        "vocabChecks": [
            {"id": "genki1-l4-vc-1", "prompt": "たいてい11時に起きますから、かなり（　）おきました。 (late)", "answer": "おそく"},
            {"id": "genki1-l4-vc-2", "prompt": "お寺の近くにいろいろな（　）がありました。 (shops; stores)", "answer": "みせ"},
            {"id": "genki1-l4-vc-3", "prompt": "みせであまい（　）をかいました。 (sweet bun)", "answer": "おまんじゅう"},
        ],
        "paragraphs": [
            {
                "ja": "金曜日に日本人のともだちとこうえんにいきました。こうえんでともだちとはなしました。それから、レストランへいきました。たくさんたべました。",
                "en": "On Friday, I went to a park with a Japanese friend. We talked at the park. Then, we went to a restaurant and ate a lot.",
                "format": "article",
            },
            {
                "ja": "土曜日は一人でおてらへいきました。たくさんみせがありました。みせでおまんじゅうをかいました。",
                "en": "On Saturday, I went to a temple by myself. There were many shops there. I bought sweet buns at a shop.",
                "format": "article",
            },
            {
                "ja": "日曜日はおそくおきました。おかあさんもおそくおきました。わたしはあさ、ざっしをよみました。それから、おかあさんとひるごはんをたべました。ごごは日本語をべんきょうしました。レポートもかきました。",
                "en": "On Sunday, I woke up late. My host mother also woke up late. In the morning I read a magazine. Then, I ate lunch with my host mother. In the afternoon I studied Japanese and also wrote a report.",
                "format": "article",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 4 (III)",
        "comprehensionQuestions": [
            {
                "id": "genki1-l4-rq-1",
                "type": "mcq",
                "prompt": "Put Mary's weekend activities in chronological order: (a) studied Japanese, (b) went to a restaurant, (c) went to a park, (d) bought sweet buns, (e) read a magazine.",
                "options": [
                    "(c) → (b) → (d) → (e) → (a)",
                    "(b) → (c) → (d) → (a) → (e)",
                    "(c) → (d) → (b) → (e) → (a)",
                    "(d) → (c) → (b) → (a) → (e)",
                ],
                "answer": "(c) → (b) → (d) → (e) → (a)",
            },
        ],
        "challengePrompts": [
            "A. Write a short memo to someone in your household saying when you will return and whether you will eat dinner at home.",
            "B. Write about your own weekend in Japanese using Mary's passage as a model.",
        ],
    },
    5: {
        "title": "たのしいりょこう",
        "titleReading": "Enjoyable Trips (SNS Post & Postcard)",
        "format": "tweet",
        "readingPoints": [
            "Compare two real-world formats: Moe Yamada's casual SNS travel post from Vienna and Robert Smith's polite vertical postcard from Okinawa to his former host mother (using 〜さま and では、お元気で).",
        ],
        "warmupQuestions": [
            "旅行した時、SNSに写真を投稿したり、友だちや家族にはがきを書いたりしますか。",
        ],
        "vocabWordBank": [
            "ア. おしろ",
            "イ. よる",
            "ウ. 〜さま",
            "エ. 男の人",
            "オ. メキシコ",
            "カ. 女の人",
            "キ. 山",
            "ク. たいへん(な)",
        ],
        "vocabChecks": [
            {"id": "genki1-l5-vc-1", "prompt": "きのう古い（　）を見ました。 (castle)", "answer": "おしろ"},
            {"id": "genki1-l5-vc-2", "prompt": "（　）はクラシックのコンサートに行きました。 (night)", "answer": "よる"},
            {"id": "genki1-l5-vc-3", "prompt": "はがきに「川中かおり（　）」と書きます。 (Mr./Ms. in letters)", "answer": "〜さま"},
            {"id": "genki1-l5-vc-4", "prompt": "（　）にのぼるのはたいへんでしたが、きれいでした。 (mountain)", "answer": "山"},
        ],
        "paragraphs": [
            {
                "ja": "【読み物1：山田もえのSNS投稿 (1月6日 17:35)】 今、ウィーンにいます。ここはちょっとさむいです。ウィーンはとてもきれいなまちです。",
                "en": "Moe Yamada's Post (Jan 6, 17:35): Right now I am in Vienna. It is a little cold here. Vienna is a very pretty town.",
                "format": "tweet",
            },
            {
                "ja": "きのうはおしろを見ました。ふるかったですが、とてもきれいでした。たくさんしゃしんをとりました。よるはクラシックのコンサートに行きました。よかったです。",
                "en": "Yesterday I saw a castle. It was old, but very beautiful. I took lots of pictures. At night I went to a classical concert. It was great.",
                "format": "tweet",
            },
            {
                "ja": "ウィーンにはカフェがたくさんあります。まいにちカフェでコーヒーを飲みます。ケーキも食べます。すごくおいしいです。",
                "en": "There are many cafes in Vienna. Every day I drink coffee at a cafe and eat cake too. It's super delicious.",
                "format": "tweet",
            },
            {
                "ja": "【読み物2：ロバートの沖縄からのはがき】 〒329-2005 さくら市今中3-1-407 川中かおりさま\n\nおかあさん、お元気ですか。今、私はおきなわにいます。ここはあついですが、いい天気です。きのうはともだちといっしょにうみでおよぎました。",
                "en": "Robert's Postcard (to Kaori Kawanaka): Dear Mother, how are you? I am in Okinawa now. It's hot here, but the weather is nice. Yesterday I swam in the ocean with friends.",
                "format": "letter",
            },
            {
                "ja": "今日は日本の男の人とメキシコの女の人と山に行きました。たいへんでしたが、とてもきれいでした。まいにちたのしいです。おきなわの食べものもだいすきです。では、お元気で。 九月九日 ロバート・スミス",
                "en": "Today I went to the mountains with a Japanese man and a Mexican woman. It was tough, but very beautiful. Every day is fun. I love Okinawan food too. Well then, take care. September 9 — Robert Smith",
                "format": "letter",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 5 (II-B & II-C)",
        "comprehensionQuestions": [
            {"id": "genki1-l5-rq-1", "type": "true-false", "prompt": "[SNS投稿] もえさんはウィーンで古いおしろを見ました。", "answer": "○"},
            {"id": "genki1-l5-rq-2", "type": "true-false", "prompt": "[SNS投稿] もえさんはバレエを見に行きました。", "answer": "×"},
            {"id": "genki1-l5-rq-3", "type": "true-false", "prompt": "[SNS投稿] もえさんはたくさんしゃしんをとりました。", "answer": "○"},
            {"id": "genki1-l5-rq-4", "type": "true-false", "prompt": "[SNS投稿] もえさんはカフェでビールを飲みます。", "answer": "×"},
            {"id": "genki1-l5-rq-5", "type": "true-false", "prompt": "[SNS投稿] もえさんはおいしいケーキを食べます。", "answer": "○"},
            {"id": "genki1-l5-rq-6", "type": "true-false", "prompt": "[SNS投稿] もえさんはマクドナルドで食べました。", "answer": "×"},
            {"id": "genki1-l5-rq-7", "type": "open", "prompt": "[はがき] ロバートさんは今どこにいますか。どんな天気ですか。", "answer": "おきなわにいます。あついですが、いい天気です。"},
            {"id": "genki1-l5-rq-8", "type": "open", "prompt": "[はがき] きのうはなにをしましたか。", "answer": "ともだちといっしょにうみでおよぎました。"},
            {"id": "genki1-l5-rq-9", "type": "open", "prompt": "[はがき] 今日はなにをしましたか。だれとしましたか。", "answer": "日本の男の人とメキシコの女の人といっしょに山に行きました。"},
        ],
        "challengePrompts": [
            "Write a short postcard to a friend or former host family describing where you are traveling, the weather, and what you did yesterday and today.",
        ],
    },
    6: {
        "title": "でんごんばん & 私のすきなレストラン",
        "titleReading": "Bulletin Board & My Favorite Restaurant",
        "format": "notice",
        "readingPoints": [
            "Practice scanning real-world community notices (dates, phone numbers, emails, prices, meeting locations) before reading Naomi's descriptive review of Mangiare.",
        ],
        "warmupQuestions": [
            "学校や町の掲示板（けいじばん）で、どんなお知らせをよく見ますか。",
            "あなたの好きなレストランはどんな店ですか。",
        ],
        "vocabWordBank": [
            "ア. イタリア",
            "イ. りょうり",
            "ウ. シェフ",
            "エ. ワイン",
            "オ. ピザ",
            "カ. いつも",
            "キ. みなさん",
        ],
        "vocabChecks": [
            {"id": "genki1-l6-vc-1", "prompt": "マンジャーレは（　）りょうりのレストランです。 (Italy)", "answer": "イタリア"},
            {"id": "genki1-l6-vc-2", "prompt": "アントニオさんはおもしろい（　）です。 (chef)", "answer": "シェフ"},
            {"id": "genki1-l6-vc-3", "prompt": "ここの（　）は安くておいしいです。 (cooking; dish)", "answer": "りょうり"},
            {"id": "genki1-l6-vc-4", "prompt": "レストランでおいしい（　）を飲みます。 (wine)", "answer": "ワイン"},
        ],
        "paragraphs": [
            {
                "ja": "【読み物1：でんごんばん（掲示板）】\n■ ホームステイ プログラム：東北のまちでホームステイをしませんか。十二月二十八日(日)〜一月三日(土)。きれいな山と川の近くです。",
                "en": "Homestay Program: How about doing a homestay in a Tohoku town? Sun, Dec 28 – Sat, Jan 3. Near beautiful mountains and a river.",
                "format": "notice",
            },
            {
                "ja": "■ えいごをおしえてください：日本人の大学生です。misakit@genkinihongo.com　みさき\n■ セール！！ じてんしゃ ¥8,000：あたらしいです。でんわしてください。（よる7時〜11時）山田 597-1651",
                "en": "Please teach me English (Japanese college student Misaki: misakit@genkinihongo.com). / Bicycle Sale ¥8,000 (like new; call Yamada 597-1651 between 7–11 PM).",
                "format": "notice",
            },
            {
                "ja": "■ ハロウィーン パーティー：ところ：山下先生のうち ／ じかん：6時〜 ／ ともだちをつれてきてもいいですよ！飲みものをもってきてください。",
                "en": "Halloween Party: Place: Prof. Yamashita's house / Time: from 6:00 / You may bring friends! Please bring drinks.",
                "format": "notice",
            },
            {
                "ja": "■ イタリアンレストラン マンジャーレ：ランチ 1,200円（Aセット：サラダ・コーヒー／Bセット：パン・コーヒー）\n■ ギターコンサート：11月12日(金) 6:30〜 ／ 西コンサートホール（西駅3出口を出て左へ3分）",
                "en": "Italian Restaurant Mangiare: Lunch ¥1,200 (Set A/B). / Guitar Concert: Fri, Nov 12 from 6:30 at West Concert Hall (3 min left out of West Station Exit 3).",
                "format": "notice",
            },
            {
                "ja": "【読み物2：私のすきなレストラン】 私のすきなレストランは、イタリアりょうりのマンジャーレです。えきの南口を出て、右へ五分ぐらいです。ちいさいレストランです。シェフはイタリア人のアントニオさんです。アントニオさんはとてもおもしろい人です。",
                "en": "My favorite restaurant is the Italian restaurant Mangiare. Go out the station's South Exit and it is about 5 minutes to the right. It is a small restaurant. The chef is Antonio, an Italian man, who is very interesting.",
                "format": "article",
            },
            {
                "ja": "アントニオさんのりょうりはとてもおいしいです。私はよくマンジャーレに行きます。マンジャーレでワインを飲んで、ピザを食べます。アイスクリームもおいしいです。ここでいつもたくさん食べます。りょうりはやすいですから。外国人もたくさんきます。みなさんもきてください。",
                "en": "Antonio's cooking is delicious. I often go to Mangiare, drink wine, and eat pizza. The ice cream is great too. I always eat a lot here because the food is cheap. Many foreigners also come. Please come visit!",
                "format": "article",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 6 (II & III)",
        "comprehensionQuestions": [
            {"id": "genki1-l6-rq-1", "type": "open", "prompt": "[掲示板] If you want to buy a bicycle, who should you contact and when?", "answer": "Contact Yamada at 597-1651 between 7:00 PM and 11:00 PM (よる7時〜11時)."},
            {"id": "genki1-l6-rq-2", "type": "open", "prompt": "[掲示板] Where will the Halloween party be held, and what should you bring?", "answer": "At Prof. Yamashita's house (山下先生のうち) starting at 6:00; bring drinks (飲みもの). You can also bring friends."},
            {"id": "genki1-l6-rq-3", "type": "open", "prompt": "[掲示板] How do you get to West Concert Hall?", "answer": "Go out West Station Exit 3 (西駅3出口) and turn left for 3 minutes."},
            {"id": "genki1-l6-rq-4", "type": "open", "prompt": "[掲示板] What can you do during winter break (Dec 28 – Jan 3)?", "answer": "Join a homestay program in a town in Tohoku near mountains and a river."},
            {"id": "genki1-l6-rq-5", "type": "mcq", "prompt": "[レストラン] Which items does Naomi order at Mangiare? (Choose all matching menu items mentioned)", "options": ["ピザ・ワイン・アイスクリーム", "パスタ・ビール・ステーキ"], "answer": "ピザ・ワイン・アイスクリーム"},
            {"id": "genki1-l6-rq-6", "type": "mcq", "prompt": "[レストラン] マンジャーレはどんなレストランですか。", "options": ["大きい", "ちいさい"], "answer": "ちいさい"},
            {"id": "genki1-l6-rq-7", "type": "mcq", "prompt": "[レストラン] マンジャーレの値段はどうですか。", "options": ["たかい", "やすい"], "answer": "やすい"},
            {"id": "genki1-l6-rq-8", "type": "mcq", "prompt": "[レストラン] アントニオさんはどんな人ですか。", "options": ["おもしろい人", "つまらない人"], "answer": "おもしろい人"},
            {"id": "genki1-l6-rq-9", "type": "mcq", "prompt": "[レストラン] マンジャーレに外国人がきますか。", "options": ["きます。", "きません。"], "answer": "きます。"},
        ],
        "challengePrompts": [
            "A. Write a party flyer (event type, time, place, what to bring, directions).",
            "B. Write about your favorite restaurant: its name, how to get there, the staff/atmosphere, and what you recommend.",
        ],
    },
    7: {
        "title": "メアリーさんのてがみ",
        "titleReading": "Mary's Letter to Prof. Nishikawa",
        "format": "letter",
        "readingPoints": [
            "Notice traditional Japanese letter structure: opening greeting to the recipient (西川京子先生へ), weather & current situation, family descriptions using 〜ている, and closing date & signature.",
        ],
        "warmupQuestions": [
            "あなたは日本の友だちや先生に手紙を書いたことがありますか。",
        ],
        "vocabWordBank": [
            "ア. すこし",
            "イ. みんな",
            "ウ. じゅく",
            "エ. 文学",
            "オ. とる",
            "カ. たのしみにする",
            "キ. からだに気をつける",
        ],
        "vocabChecks": [
            {"id": "genki1-l7-vc-1", "prompt": "日本の高校生は学校から帰ってすぐ（　）へ行きます。 (cram school)", "answer": "じゅく"},
            {"id": "genki1-l7-vc-2", "prompt": "今、日本語と日本（　）のクラスをとっています。 (literature)", "answer": "文学"},
            {"id": "genki1-l7-vc-3", "prompt": "日本は（　）さむいです。 (a little)", "answer": "すこし"},
            {"id": "genki1-l7-vc-4", "prompt": "お会いできるのを（　）しています。 (look forward to)", "answer": "たのしみにする"},
        ],
        "paragraphs": [
            {
                "ja": "西川京子先生へ\n\n西川先生、お元気ですか。アリゾナはあついですか。日本はすこしさむいです。今、私は日本のかぞくと大学のちかくにすんでいます。ここは小さくて、しずかなまちです。",
                "en": "Dear Professor Kyoko Nishikawa, how are you? Is Arizona hot? Japan is a little cold. Right now I am living with a Japanese family near my university. It is a small, quiet town.",
                "format": "letter",
            },
            {
                "ja": "私のかぞくは四人です。みんなとてもしんせつで、たのしいです。お父さんはコンピューターの会社ではたらいています。いそがしくて、毎日おそく帰ります。お母さんはとてもおもしろい人です。いっしょによくはなします。いもうとは高校生です。らいねん大学ですから、よくべんきょうします。毎日学校から帰って、すぐじゅくへ行きます。日本の高校生はたいへんですね。",
                "en": "There are four people in my host family. Everyone is very kind and fun. My host father works at a computer company, is busy, and comes home late every day. My host mother is very entertaining and we talk together often. My host sister is a high school student; because college is next year, she studies hard and goes straight to cram school after school every day.",
                "format": "letter",
            },
            {
                "ja": "おにいさんは東京の大学に行っていますから、あまり会いません。私は今、日本語と日本文学のクラスをとっています。テニスサークルにも入っています。とてもおもしろいです。西川先生はいつ日本に帰りますか。日本で会いましょう。たのしみにしています。からだに気をつけてください。\n\n十一月三日\nメアリー・ハート",
                "en": "My host brother attends a university in Tokyo, so I don't see him often. Right now I'm taking Japanese and Japanese literature classes, and I joined a tennis club too—it's very fun. When will you return to Japan? Let's meet in Japan. I look forward to it. Please take care of yourself. — Nov 3, Mary Hart",
                "format": "letter",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 7 (II)",
        "comprehensionQuestions": [
            {"id": "genki1-l7-rq-1", "type": "open", "prompt": "メアリーさんの手紙から次のトピックについて日本語でまとめましょう：(1) Japan / (2) Her town / (3) Father", "answer": "日本は少し寒い。町は小さくて静かだ。ホストファミリーのお父さんはコンピューターの会社で働いていて、毎日遅く帰る。"},
            {"id": "genki1-l7-rq-2", "type": "open", "prompt": "次のトピックについてまとめましょう：(4) Mother / (5) Sister / (6) Brother / (7) School", "answer": "お母さんはおもしろくてよく一緒に話す。妹は高校生で毎日塾に行く。お兄さんは東京の大学に行っていてあまり会わない。学校では日本語と日本文学を取り、テニスサークルに入っている。"},
        ],
        "challengePrompts": [
            "Write a letter to a Japanese friend or teacher describing Japan/your country, your town, your family, and your friends.",
        ],
    },
    8: {
        "title": "日本の会社員",
        "titleReading": "Japanese Office Workers (Survey & Report)",
        "format": "survey",
        "readingPoints": [
            "See how survey questions translate into structured quantitative findings using quotation patterns (〜と言っていました) and summary opinions (〜と思いました).",
        ],
        "warmupQuestions": [
            "1. あなたは仕事やアルバイトのストレスがありますか。",
            "2. 休みの日はたいてい何をしますか。",
        ],
        "vocabWordBank": [
            "ア. アンケート",
            "イ. ストレス",
            "ウ. 残業",
            "エ. 疲れている",
            "オ. この間",
            "カ. 話",
            "キ. まず",
            "ク. 答える",
            "ケ. 次に",
            "コ. 最後に",
        ],
        "vocabChecks": [
            {"id": "genki1-l8-vc-1", "prompt": "会社員十人に（　）を作って質問しました。 (questionnaire)", "answer": "アンケート"},
            {"id": "genki1-l8-vc-2", "prompt": "仕事が大変で（　）があります。 (stress)", "answer": "ストレス"},
            {"id": "genki1-l8-vc-3", "prompt": "夜おそくまで会社で（　）をします。 (overtime work)", "answer": "残業"},
            {"id": "genki1-l8-vc-4", "prompt": "みんな（　）と思います。 (be tired)", "answer": "疲れている"},
        ],
        "paragraphs": [
            {
                "ja": "【読み物1：アンケート用紙】 1. 仕事のストレスがありますか。（□はい □いいえ）\n2. よく残業をしますか。（□よくする □ときどきする □ぜんぜんしない）\n3. 仕事の後、何をしますか。\n4. 休みはたいてい何をしますか。",
                "en": "Survey Questionnaire: 1. Do you have work stress? (Yes/No) / 2. Do you often work overtime? (Often / Sometimes / Never) / 3. What do you do after work? / 4. What do you usually do on your days off?",
                "format": "survey",
            },
            {
                "ja": "【読み物2：レポート「日本の会社員」（ウデイ・クマール）】 私は電車で毎日会社員を見ます。みんなとても疲れていると思います。この間、新聞で「日本の会社員とストレス」の話を読みました。私はアンケートを作って、会社員十人に聞きました。",
                "en": "Report: Japanese Office Workers (Uday Kumar) — I see office workers on the train every day. I think they all look very tired. Recently I read a newspaper story about Japanese office workers and stress, so I made a questionnaire and surveyed ten office workers.",
                "format": "survey",
            },
            {
                "ja": "まず、「仕事のストレスがありますか」と聞きました。七人は「はい」と答えました。「仕事が大変で、休みがあまりない」と言っていました。次に、「よく残業をしますか」と聞きました。三人は「よく残業をする」と言っていました。四人は「ときどき残業をする」と言っていました。次に「仕事の後、何をしますか」と聞きました。五人は「何もしない。すぐ家に帰る」と言っていました。二人は「お酒を飲みに行く」と言っていました。最後に「休みはたいてい何をしますか」と聞きました。六人は「疲れているから、家にいる」と言っていました。",
                "en": "First, I asked about stress: 7 said yes, saying work is tough with few days off. Next, on overtime: 3 work overtime often and 4 sometimes. After work: 5 go straight home without doing anything, and 2 go out drinking. On days off: 6 stay home because they are tired.",
                "format": "survey",
            },
            {
                "ja": "日本の会社員はたくさん仕事をして、ストレスもあります。だから、休みもあまり出かけません。アンケートをして、日本の会社員はとても大変だと思いました。",
                "en": "Japanese office workers work a lot and have stress, so they rarely go out on days off. After conducting the survey, I felt that being a Japanese office worker is very demanding.",
                "format": "survey",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 8 (II)",
        "comprehensionQuestions": [
            {"id": "genki1-l8-rq-1", "type": "open", "prompt": "ウデイさんは新聞で何の話を読みましたか。", "answer": "「日本の会社員とストレス」の話です。"},
            {"id": "genki1-l8-rq-2", "type": "open", "prompt": "ウデイさんはだれにアンケートをしましたか。", "answer": "日本の会社員十人にしました。"},
            {"id": "genki1-l8-rq-3", "type": "open", "prompt": "アンケートでそれぞれ何人いましたか？ (a) 仕事のストレスがある / (b) よく残業をする / (c) ときどき残業をする / (d) 仕事の後、お酒を飲む / (e) 休みの日は出かけない", "answer": "(a) 7人 / (b) 3人 / (c) 4人 / (d) 2人 / (e) 6人"},
            {"id": "genki1-l8-rq-4", "type": "open", "prompt": "アンケートの後、ウデイさんはどう思いましたか。", "answer": "日本の会社員はとても大変だと思いました。"},
        ],
        "challengePrompts": [
            "Make a short questionnaire of your own, interview several people, and write a summary report of the numbers and answers.",
        ],
    },
    9: {
        "title": "ソラさんの日記 & お礼のメール",
        "titleReading": "Sora's Diary & Thank-You Email",
        "format": "story",
        "readingPoints": [
            "Contrast casual journal writing in plain short-form past tense (〜だった, 〜した) with polite formal thank-you email etiquette (〜さま, 〜ありがとうございました).",
            "Useful email closing phrases: いろいろおせわになりました / 体に気をつけてください / お会いできるのを楽しみにしています。",
        ],
        "warmupQuestions": [
            "ホームステイや友だちの家に遊びに行ったあと、お礼のメールを送ったことがありますか。",
        ],
        "vocabWordBank": [
            "ア. 日記",
            "イ. 午前中",
            "ウ. 昼",
            "エ. ホストファミリー",
            "オ. ごちそう",
            "カ. いろいろ(な)",
            "キ. 話をする",
            "ク. そして",
            "ケ. 着物",
            "コ. りょう",
            "サ. あんないする",
        ],
        "vocabChecks": [
            {"id": "genki1-l9-vc-1", "prompt": "毎日その日のことを（　）に書きます。 (diary)", "answer": "日記"},
            {"id": "genki1-l9-vc-2", "prompt": "メアリーのお母さんがおいしい（　）を作りました。 (excellent food)", "answer": "ごちそう"},
            {"id": "genki1-l9-vc-3", "prompt": "ソラさんはお礼にきれいな（　）をもらいました。 (kimono)", "answer": "着物"},
            {"id": "genki1-l9-vc-4", "prompt": "韓国にきたらソウルの町を（　）ます。 (show around)", "answer": "あんないする"},
        ],
        "paragraphs": [
            {
                "ja": "【読み物1：ソラさんの日記】 11月25日(土) 雨\n今日は朝から雨がふっていた。午前中は友だちにメールを書いて、一時間ぐらい音楽を聞いた。昼ごろメアリーの家へ行った。白くて、大きい家だった。メアリーのホストファミリーの山本さんに会った。お父さんはせが高くて、やせている人だった。",
                "en": "Sora's Diary (Sat, Nov 25 — Rain): It was raining from morning. In the morning I wrote emails to friends and listened to music for an hour. Around noon I went to Mary's house—a big white house. I met her host family, the Yamamotos. The father was tall and slim.",
                "format": "story",
            },
            {
                "ja": "家で晩ご飯を食べた。お母さんは「何もありませんが」と言っていたが、たくさんごちそうがあった。晩ご飯はとてもおいしかった。お母さんは料理がすごく上手だと思う。晩ご飯の後、いろいろな話をした。そして、きれいな着物をもらった。お母さんは少し古いと言っていたが、すごくきれいだ。メアリーのホストファミリーはとてもしんせつで楽しかった。",
                "en": "We had dinner at home. Even though the mother said 'it's nothing special,' there was a feast! Dinner was delicious—she's an amazing cook. Afterward we talked about many things, and I received a lovely kimono. They were so kind and it was wonderful.",
                "format": "story",
            },
            {
                "ja": "【読み物2：山本家へのお礼メール】 From：Sora Kim <sora@genkinihongo.com> ／ 宛先：yamamoto22@genkinihongo.com ／ 件名：ありがとうございました ／ 山本さま\nきのうはどうもありがとうございました。とてもたのしかったです。",
                "en": "Thank-You Email to the Yamamotos: Thank you so much for yesterday. I had a great time.",
                "format": "email",
            },
            {
                "ja": "りょうではあまり日本のりょうりを食べませんが、お母さんのりょうりはとてもおいしかったです。それから、きものをありがとうございました。とてもきれいなきものですね。かんこくにもあそびに来てください。私はソウルのおもしろいところを知っていますから、あんないします。 ／ ソラ・キム ／ sora@genkinihongo.com",
                "en": "I don't often eat Japanese food at the dorm, so the mother's cooking was delicious. Also, thank you for the kimono—it is beautiful! Please come visit Korea; I know fun places in Seoul and will show you around. — Sora Kim",
                "format": "email",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 9 (II & III)",
        "comprehensionQuestions": [
            {"id": "genki1-l9-rq-1", "type": "true-false", "prompt": "ソラさんは新しい着物をもらった。", "answer": "×"},
            {"id": "genki1-l9-rq-2", "type": "true-false", "prompt": "お父さんはせがひくくて、やせている。", "answer": "×"},
            {"id": "genki1-l9-rq-3", "type": "true-false", "prompt": "晩ご飯は何もなかった。", "answer": "×"},
            {"id": "genki1-l9-rq-4", "type": "true-false", "prompt": "ソラさんはお母さんの料理が好きだ。", "answer": "○"},
            {"id": "genki1-l9-rq-5", "type": "true-false", "prompt": "天気がよくなかった。", "answer": "○"},
            {"id": "genki1-l9-rq-6", "type": "true-false", "prompt": "メアリーさんのホストファミリーの名前は山田だ。", "answer": "×"},
            {"id": "genki1-l9-rq-7", "type": "open", "prompt": "Put Sora's day in order based on her diary: listening to music / arriving at the house & meeting the family / eating dinner / talking in the living room / receiving the kimono.", "answer": "1. Wrote emails & listened to music → 2. Met Yamamoto family at Mary's house → 3. Ate delicious dinner → 4. Talked after dinner → 5. Received a kimono."},
        ],
        "challengePrompts": [
            "Write a short diary entry about what you did yesterday.",
            "Write a thank-you email using expressions like いろいろおせわになりました and 体に気をつけてください.",
        ],
    },
    10: {
        "title": "かさじぞう",
        "titleReading": "Kasajizo (Japanese Folktale)",
        "format": "story",
        "readingPoints": [
            "Read a classic New Year's Eve folktale written in plain storytelling narrative style (〜ました / quotation marks 「…」).",
        ],
        "warmupQuestions": [
            "1. 日本ではお正月に何をすると思いますか。",
            "2. おじぞうさん（道ばたの石像）を知っていますか。",
            "3. おじいさんとおばあさんはどんな生活をしていたと思いますか。",
        ],
        "vocabWordBank": [
            "ア. むかしむかし",
            "イ. かさ",
            "ウ. お正月",
            "エ. 売る",
            "オ. 山道",
            "カ. じぞう",
            "キ. 雪",
            "ク. かぶせる",
            "ケ. 自分",
            "コ. いいこと",
            "サ. 声",
            "シ. 戸",
            "ス. びっくりする",
            "セ. しあわせ(な)",
        ],
        "vocabChecks": [
            {"id": "genki1-l10-vc-1", "prompt": "（　）、山の中におじいさんとおばあさんが住んでいました。 (once upon a time)", "answer": "むかしむかし"},
            {"id": "genki1-l10-vc-2", "prompt": "雪がふっていたので、おじぞうさんに自分の（　）をかぶせました。 (bamboo hat)", "answer": "かさ"},
            {"id": "genki1-l10-vc-3", "prompt": "お正月の朝、二人はとても（　）でした。 (happy)", "answer": "しあわせ(な)"},
            {"id": "genki1-l10-vc-4", "prompt": "戸を開けると、六人のおじぞうさんが立っていて（　）。 (to be surprised)", "answer": "びっくりする"},
        ],
        "paragraphs": [
            {
                "ja": "むかしむかし、山の中におじいさんとおばあさんが住んでいました。おじいさんとおばあさんはうちでかさを作っていました。あしたはお正月です。新しい年がはじまります。でも、おじいさんとおばあさんはお金がなかったから、お正月のおもちもありませんでした。二人はかさを売って、おもちを買うつもりでした。",
                "en": "Once upon a time, an old man and old woman lived in the mountains making bamboo hats. Tomorrow was New Year's, yet they had no money and no New Year's rice cakes (mochi). They planned to sell hats to buy mochi.",
                "format": "story",
            },
            {
                "ja": "おじいさんはかさを持って、町に売りに行きました。でも、だれもかさを買いませんでした。おじいさんはかなしくなりました。おじいさんは長い山道を歩いて帰りました。雪がたくさんふっていました。",
                "en": "The old man went to town to sell the hats, but nobody bought any. Sad, he walked back along the long mountain road in heavy snow.",
                "format": "story",
            },
            {
                "ja": "「あっ！おじぞうさんだ！」 雪の中におじぞうさんが六つ立っていました。おじいさんは「おじぞうさん、さむくないですか。」と聞きました。おじぞうさんは何も言いませんでした。「どうぞかさを使ってください。」 おじいさんはおじぞうさんのあたまの上にかさをかぶせました。「一つ、二つ、三つ、四つ、五つ。」 かさは五つでした。一人のおじぞうさんはかさがありませんでした。おじいさんは自分のかさをとりました。「このかさは古いですが、どうぞ。」と言って、おじぞうさんにかぶせました。",
                "en": "'Ah, Jizo statues!' Six Jizo statues stood in the snow. Pitying them in the cold, he put his five hats on five of them, then took off his own old bamboo hat and placed it on the sixth.",
                "format": "story",
            },
            {
                "ja": "うちに帰って、おじいさんはおばあさんにおじぞうさんの話をしました。おばあさんは「おじいさん、いいことをしましたね。」と言いました。その夜おそく、おじいさんはだれかの声を聞きました。「おじいさん、おじいさん。」 おじいさんは戸を開けて、びっくりしました。六人のおじぞうさんが立っていました。おじぞうさんはお正月のおもちをたくさん持っていました。お正月の朝になりました。おじいさんとおばあさんはおもちをたくさん食べました。二人はとてもしあわせでした。",
                "en": "Back home, his wife praised his kind deed. Late that night a voice called outside the door; opening it, he saw the six Jizo statues who had brought heaps of New Year's mochi. On New Year's morning, the couple ate plenty of mochi and lived happily.",
                "format": "story",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 10 (II)",
        "comprehensionQuestions": [
            {"id": "genki1-l10-rq-1", "type": "true-false", "prompt": "おじいさんとおばあさんはお金持ちだった。", "answer": "×"},
            {"id": "genki1-l10-rq-2", "type": "true-false", "prompt": "だれもおじいさんのかさを買わなかった。", "answer": "○"},
            {"id": "genki1-l10-rq-3", "type": "true-false", "prompt": "おじいさんはおじぞうさんにかさを売った。", "answer": "×"},
            {"id": "genki1-l10-rq-4", "type": "true-false", "prompt": "雪の中でおじいさんはおじぞうさんを六つ見た。", "answer": "○"},
            {"id": "genki1-l10-rq-5", "type": "true-false", "prompt": "おじいさんは新しいかさを六つ持っていた。", "answer": "×"},
            {"id": "genki1-l10-rq-6", "type": "true-false", "prompt": "おばあさんはおじいさんの話を聞いて、かなしくなった。", "answer": "×"},
            {"id": "genki1-l10-rq-7", "type": "true-false", "prompt": "おじぞうさんはお金をたくさん持ってきた。", "answer": "×"},
            {"id": "genki1-l10-rq-8", "type": "true-false", "prompt": "おじいさんとおばあさんのお正月はとてもよかった。", "answer": "○"},
            {
                "id": "genki1-l10-rq-9",
                "type": "open",
                "prompt": "Put the 6 story events in order: waking to the knock at night / making hats together / finding the 6 Jizo statues / putting hats + own hat on them / returning & telling wife / eating New Year's mochi.",
                "answer": "1. うちでかさを作った → 2. 山道で六つのおじぞうさんを見た → 3. かさと自分のかさをかぶせた → 4. うちに帰っておばあさんに話した → 5. 夜、おじぞうさんがおもちを持ってきた → 6. お正月に二人でおもちを食べた。",
            },
        ],
        "challengePrompts": [
            "Choose a holiday (お正月, クリスマス, ハロウィーン, 誕生日, バレンタインデー, ラマダン, ハヌカー, ディーワーリー, etc.) and write what you do or did on that day.",
        ],
    },
    11: {
        "title": "友だち・メンバー募集",
        "titleReading": "Looking for Friends & Club Members",
        "format": "ad",
        "readingPoints": [
            "Scan personal ads by hobby and location, then study how Eva writes a polite first message using 〜んです and たいと思っています.",
        ],
        "warmupQuestions": [
            "1. あなたは友だちやメンバーを募集したことがありますか。",
            "2. 友だちやメンバーを募集している人に、メールや手紙を書いたことがありますか。",
        ],
        "vocabWordBank": [
            "ア. 〜募集",
            "イ. ボランティア",
            "ウ. 近所",
            "エ. アウトドア",
            "オ. ホラー",
            "カ. 平日",
            "キ. バンド",
            "ク. 明るい",
            "ケ. 文化",
            "コ. これから",
            "サ. こと",
            "シ. お返事",
        ],
        "vocabChecks": [
            {"id": "genki1-l11-vc-1", "prompt": "友だち・メンバー（　） (looking for / recruiting)", "answer": "〜募集"},
            {"id": "genki1-l11-vc-2", "prompt": "週末はバイトがあるから、いつも（　）に映画を見ます。 (weekday)", "answer": "平日"},
            {"id": "genki1-l11-vc-3", "prompt": "ロックが好きな（　）女の子です。 (cheerful)", "answer": "明るい"},
            {"id": "genki1-l11-vc-4", "prompt": "よかったら、（　）ください。 (reply)", "answer": "お返事"},
        ],
        "paragraphs": [
            {
                "ja": "【読み物1：友だち・メンバー募集掲示板】 ■ いっしょにボランティアをしませんか（ひろクン）\nつくば市のボランティアサークルです。週末に近所の病院でボランティアをしています。子どもに勉強を教えたり、いっしょに歌を歌ったりしています。子どもが大好きな人、ボランティアを始めませんか。",
                "en": "Let's volunteer together! (Hiro-kun) — Volunteer circle in Tsukuba City helping at a neighborhood hospital on weekends, tutoring children and singing songs together.",
                "format": "ad",
            },
            {
                "ja": "■ アウトドアが好きな人（ゆう）\n会社員です。川口市に住んでいます。アウトドアが好きで、休みの日には車で近くの山や川に行きます。将来は外国の山に登りたいと思っています。山に登るのが好きな人、メールください。",
                "en": "People who love the outdoors (Yu) — Office worker in Kawaguchi City. Drives to nearby mountains/rivers on days off and hopes to climb mountains abroad someday.",
                "format": "ad",
            },
            {
                "ja": "■ 映画について話しませんか？（貞子）\n22歳の大学生です。ホラー映画が大好きです。週末はバイトがあるから、いつも平日に一人で映画を見に行きます。いっしょに映画を見て、話しませんか？将来はホラー映画を作りたいです。",
                "en": "Want to talk about movies? (Sadako) — 22yo university student who loves horror films. Works weekends, so always sees movies on weekdays alone; dreams of directing horror movies.",
                "format": "ad",
            },
            {
                "ja": "■ いっしょにバンドをやりませんか（カオリン）\nロックが好きな明るい女の子です。ギターをひくのが好きで、将来は歌手になりたいと思っています。私といっしょにバンドをやりませんか。それからコンサートもいっしょに行きましょう！",
                "en": "Let's start a band together! (Kaorin) — Cheerful rock-loving girl who plays guitar and dreams of becoming a singer.",
                "format": "ad",
            },
            {
                "ja": "【読み物2：エバさんからゆうさんへのメッセージ】 From：エバ ／ 宛先：ゆうさん ／ 件名：アウトドアが好きです ／ はじめまして。\n私はメキシコ人の留学生です。一月に日本に来ました。今、日本語や日本文化を勉強しています。",
                "en": "Eva's Message to Yu: Nice to meet you. I am an exchange student from Mexico who arrived in January and am studying Japanese language and culture.",
                "format": "email",
            },
            {
                "ja": "私もアウトドアが大好きで、山に登ったり、つりをしたりするのが好きです。旅行も好きです。日本では、まだあまり旅行していませんが、これからいろいろな所に行くつもりです。古いお寺や神社を見たいと思っています。日本の有名なお祭りも見たいです。日本人の友だちをたくさん作って、日本語でいろいろなことを話したいと思っています。よかったら、お返事ください。 ／ エバ",
                "en": "I love the outdoors—hiking, fishing, and traveling. I plan to visit old temples, shrines, and famous festivals in Japan, and make many Japanese friends to talk with. Please reply if you'd like! — Eva",
                "format": "email",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 11 (II)",
        "comprehensionQuestions": [
            {"id": "genki1-l11-rq-1", "type": "mcq", "prompt": "[C-1] The person who likes movies:", "options": ["貞子", "ひろクン", "ゆう", "カオリン"], "answer": "貞子"},
            {"id": "genki1-l11-rq-2", "type": "mcq", "prompt": "[C-2] The person who likes children:", "options": ["ひろクン", "ゆう", "貞子", "カオリン"], "answer": "ひろクン"},
            {"id": "genki1-l11-rq-3", "type": "mcq", "prompt": "[C-3] The person who works for a company:", "options": ["ゆう", "ひろクン", "貞子", "カオリン"], "answer": "ゆう"},
            {"id": "genki1-l11-rq-4", "type": "mcq", "prompt": "[C-4] The person who wants to go to a concert:", "options": ["カオリン", "ひろクン", "ゆう", "貞子"], "answer": "カオリン"},
            {"id": "genki1-l11-rq-5", "type": "mcq", "prompt": "[C-5] The person who likes outdoor activities:", "options": ["ゆう", "ひろクン", "貞子", "カオリン"], "answer": "ゆう"},
            {"id": "genki1-l11-rq-6", "type": "open", "prompt": "[D] 1. ひろクンは病院で何をしていますか。 / 2. ゆうは車を運転しますか。 / 3. 貞子はどんな映画が好きですか。 / 4. カオリンは何になりたいと思っていますか。", "answer": "1. 子どもに勉強を教えたり、いっしょに歌を歌ったりしています。 / 2. はい、運転します。 / 3. ホラー映画が好きです。 / 4. 歌手になりたいと思っています。"},
            {"id": "genki1-l11-rq-7", "type": "open", "prompt": "[E エバのメッセージ] 1. エバさんはいつ日本に来ましたか。 / 2. 何をするのが好きですか。 / 3. 日本でどこに行きたいと思っていますか。", "answer": "1. 一月に来ました。 / 2. 山に登ったり、つりをしたり、旅行したりするのが好きです。 / 3. 古いお寺や神社、有名なお祭りを見たいと思っています。"},
        ],
        "challengePrompts": [
            "Write a friend/member recruitment post with a catchy title, or write a response message to one of the four posts above.",
        ],
    },
    12: {
        "title": "七夕",
        "titleReading": "たなばた (The Star Festival)",
        "format": "story",
        "readingPoints": [
            "Follow how cultural traditions connect to classic legends, noting obligation patterns (〜なければいけません) and quotation wishes on tanzaku strips.",
        ],
        "warmupQuestions": [
            "七夕（たなばた）の日や、たんざくに書く願い事について知っていますか。",
        ],
        "vocabWordBank": [
            "ア. 天",
            "イ. 神さま",
            "ウ. 娘",
            "エ. まじめ(な)",
            "オ. はたを織る",
            "カ. 天の川",
            "キ. 畑",
            "ク. 怒る",
            "ケ. 泣く",
            "コ. かわいそう(な)",
            "サ. 一年に一度",
            "シ. 願い",
            "ス. かなう",
            "セ. たんざく",
        ],
        "vocabChecks": [
            {"id": "genki1-l12-vc-1", "prompt": "おりひめはとても（　）で、毎日、朝早く起きてはたを織っていました。 (diligent)", "answer": "まじめ(な)"},
            {"id": "genki1-l12-vc-2", "prompt": "おりひめとひこぼしは（　）をへだてて、一年に一度だけ会えます。 (the Milky Way)", "answer": "天の川"},
            {"id": "genki1-l12-vc-3", "prompt": "神さまは二人が全然働かないのでとても（　）。 (get angry)", "answer": "怒る"},
            {"id": "genki1-l12-vc-4", "prompt": "赤や青の（　）に願いを書きます。 (fancy paper strip)", "answer": "たんざく"},
        ],
        "paragraphs": [
            {
                "ja": "七月七日は七夕です。これは七夕の話です。\n昔々、天に神さまが住んでいました。娘が一人いて、名前はおりひめでした。おりひめはとてもまじめで、毎日、朝早く起きてはたを織っていました。",
                "en": "July 7 is Tanabata. This is the story of Tanabata. Long ago a god lived in heaven with his daughter Orihime, who was diligent and woke early every morning to weave.",
                "format": "story",
            },
            {
                "ja": "ある日、神さまは思いました。「おりひめはもう大人だ。結婚したほうがいい。」 神さまはまじめな男の人を見つけました。天の川の向こうに住んでいる人で、名前はひこぼしでした。ひこぼしは牛を使って、畑で働いていました。",
                "en": "One day he decided Orihime should marry and found a diligent man named Hikoboshi across the Milky Way, who farmed using cattle.",
                "format": "story",
            },
            {
                "ja": "おりひめとひこぼしは結婚しました。二人はとても好きになりました。いつもいっしょにいて、ぜんぜん働きませんでした。神さまは怒りました。でも二人は仕事をしませんでした。神さまはとても怒って、おりひめを家に連れて帰りました。二人は別れなければいけませんでした。おりひめはひこぼしに会いたくて、毎日泣いていました。",
                "en": "They married and grew so fond of each other that they stopped working altogether. Furious, the god separated them and brought Orihime home; longing for Hikoboshi, she cried every day.",
                "format": "story",
            },
            {
                "ja": "神さまは二人がかわいそうだと思って、言いました。「おりひめ、ひこぼし、あなたたちは一年に一度だけ会ってもいい。それは七月七日の夜だ。おりひめ、あなたはその日、天の川の向こうに行ってもいい。でも、朝までに帰らなければいけない。」\n一年に一度、七夕の夜におりひめとひこぼしは会います。二人の願いはかなうのです。",
                "en": "Taking pity on them, he allowed them to meet once a year on the night of July 7 across the Milky Way, returning before dawn. Once a year on Tanabata night, their wish comes true.",
                "format": "story",
            },
            {
                "ja": "この日、私たちは赤や青などいろいろな色のたんざくに願いを書きます。七夕の日の願いはかなうと人々は言います。ある子供は「いい成績を取りたい」と書きます。ある人は「すてきな人に会いたい」と書きます。あなたは七夕の日にどんな願いを書きますか。",
                "en": "On this day people write wishes on colorful paper strips (tanzaku)—students wish for good grades, others wish to meet someone wonderful. What wish would you write?",
                "format": "story",
            },
        ],
        "sourceCredit": "GENKI I (3rd ed.) Reading & Writing — Lesson 12 (II)",
        "comprehensionQuestions": [
            {"id": "genki1-l12-rq-1", "type": "open", "prompt": "おりひめはどんな人ですか。", "answer": "とてもまじめで、毎日朝早く起きてはたを織っていた人です。"},
            {"id": "genki1-l12-rq-2", "type": "open", "prompt": "ひこぼしはどんな人ですか。", "answer": "天の川の向こうに住んでいて、牛を使って畑で働いていたまじめな人です。"},
            {"id": "genki1-l12-rq-3", "type": "open", "prompt": "どうして神さまは怒りましたか。", "answer": "おりひめとひこぼしが結婚してから、いつもいっしょにいてぜんぜん働かなかったからです。"},
            {"id": "genki1-l12-rq-4", "type": "open", "prompt": "七月七日におりひめは何をしますか。", "answer": "天の川の向こうに行って、ひこぼしに会います（そして朝までに帰ります）。"},
            {"id": "genki1-l12-rq-5", "type": "open", "prompt": "どうして私たちは七夕の日にたんざくに願いを書きますか。", "answer": "七夕の日の願いはかなうと言われているからです。"},
        ],
        "challengePrompts": [
            "Write five personal wishes you would put on Tanabata tanzaku strips in Japanese.",
        ],
    },
}
