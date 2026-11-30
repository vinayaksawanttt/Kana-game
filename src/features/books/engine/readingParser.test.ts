import { describe, expect, it } from "vitest";
import {
  detectPassageGroups,
  extractEmailParts,
  isMcqSelectionCorrect,
  parseComprehensionQuestion,
  parseParagraphDecorations,
} from "./readingParser";

describe("readingParser", () => {
  it("parses circled-number inline MCQ options and matches answer text or symbol", () => {
    const parsed = parseComprehensionQuestion({
      id: "mnn3-l2-q1",
      type: "mcq",
      prompt:
        "この文章で筆者がいちばん言いたいのはどれですか。（①日本人は外来語と英語は同じだと思っている ②外来語はわかりにくいから使うのをやめたほうがいい ③日本語にないことばは外来語を使うのがいちばんいい ④外来語は必要だが、使いすぎに気をつけて、よく考えて使わなければならない）",
      answer: "④ 外来語は必要だが、使いすぎに気をつけて、よく考えて使わなければならない",
    });

    expect(parsed.effectiveType).toBe("mcq");
    expect(parsed.stem).toBe("この文章で筆者がいちばん言いたいのはどれですか。");
    expect(parsed.mcqOptions).toHaveLength(4);
    expect(parsed.mcqOptions[3].key).toBe("④");
    expect(isMcqSelectionCorrect(parsed.mcqOptions[3], "④ 外来語は必要だが、使いすぎに気をつけて、よく考えて使わなければならない")).toBe(true);
    expect(isMcqSelectionCorrect(parsed.mcqOptions[0], "④")).toBe(false);
  });

  it("parses slash-separated lettered inline MCQ options for MNN IV", () => {
    const parsed = parseComprehensionQuestion({
      id: "mnn4-l18-q1",
      type: "mcq",
      prompt:
        "「目をとめた」のは、どうしてですか。（a 意外な場所に置いてあったから / b 彼にとっては価値を感じるものだったから / c 20年以上使われている古いものだったから）",
      answer: "b",
    });

    expect(parsed.effectiveType).toBe("mcq");
    expect(parsed.mcqOptions).toHaveLength(3);
    expect(parsed.mcqOptions[1]).toEqual({
      key: "b",
      label: "彼にとっては価値を感じるものだったから",
      raw: "b 彼にとっては価値を感じるものだったから",
    });
    expect(isMcqSelectionCorrect(parsed.mcqOptions[1], "b")).toBe(true);
    expect(isMcqSelectionCorrect(parsed.mcqOptions[0], "b")).toBe(false);
  });

  it("extracts Quartet tag prefixes, keyword hint pills, and strategy quotes", () => {
    const q1 = parseComprehensionQuestion({
      id: "q1-l1-q1",
      type: "open",
      prompt:
        "[読み物1 読んだ後で] 宮崎監督についてわかったことを、次の単語を使って話しましょう：［アカデミー賞 / 環境問題 / 厳しい / 芸術的］",
      answer: "宮崎監督の…",
    });
    expect(q1.tag).toBe("読み物1 読んだ後で");
    expect(q1.tagKind).toBe("reading");
    expect(q1.keywords).toEqual(["アカデミー賞", "環境問題", "厳しい", "芸術的"]);
    expect(q1.stem).toBe("宮崎監督についてわかったことを、次の単語を使って話しましょう");

    const q2 = parseComprehensionQuestion({
      id: "q2-l8-strat",
      type: "open",
      prompt:
        "[読みのストラテジー⑬] 『文化や習慣など、その国のことをまずいろいろ調べます。』（読み物1：行38〜45）について、(1)「すずらん」の上位語を探しなさい。",
      answer: "国花",
    });
    expect(q2.tagKind).toBe("strategy");
    expect(q2.quote).toBe("文化や習慣など、その国のことをまずいろいろ調べます。");
    expect(q2.quoteRef).toBe("読み物1：行38〜45");
    expect(q2.stem).toBe("(1)「すずらん」の上位語を探しなさい。");
  });

  it("extracts email headers/signature and separates paragraph decorations", () => {
    const email = extractEmailParts([
      { ja: "宛先：鈴木礼子先生 <r@nau.edu> ／ 件名：推薦状 ／ 鈴木先生 ／ 日本は寒いです。" },
      { ja: "よろしくお願いします。 ／ ジョージ ／ g@abc.com" },
    ]);
    expect(email.to).toBe("鈴木礼子先生 <r@nau.edu>");
    expect(email.subject).toBe("推薦状");
    expect(email.salutation).toBe("鈴木先生");
    expect(email.cleanedParagraphs[0]).toBe("日本は寒いです。");
    expect(email.signoff).toBe("ジョージ · g@abc.com");

    const dec = parseParagraphDecorations("[読み物1: テッセイ] 清掃会社です。", "article");
    expect(dec.sectionBanner).toBe("読み物1: テッセイ");
    expect(dec.body).toBe("清掃会社です。");

    const rt = parseParagraphDecorations("湯沢：はい、そうですね。", "roundtable");
    expect(rt.speaker).toBe("湯沢");
    expect(rt.body).toBe("はい、そうですね。");
  });

  it("detects passage groups across both [読み物] banners and format transitions", () => {
    const groups = detectPassageGroups(
      [
        { ja: "宛先：先生", format: "email" },
        { ja: "本文です", format: "email" },
        { ja: "拝啓", format: "letter" },
      ],
      "email"
    );
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({ startIdx: 0, endIdx: 1, format: "email" });
    expect(groups[1]).toMatchObject({ startIdx: 2, endIdx: 2, format: "letter" });
  });
});
