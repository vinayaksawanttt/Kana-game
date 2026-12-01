import { describe, expect, it } from "vitest";
import { getReadingVoiceRecommendation } from "./readingVoiceRecommendations";

describe("getReadingVoiceRecommendation", () => {
  it("recommends elder / folktale voices for folk stories like かさじぞう and まんじゅう、怖い", () => {
    const kasajizo = getReadingVoiceRecommendation({
      title: "かさじぞう",
      format: "story",
      paragraphs: [{ ja: "むかし、あるところに、おじいさんとおばあさんがいました。" }],
    });

    expect(kasajizo.persona).toBe("folktale");
    expect(kasajizo.defaults.aivis).toContain("ろてじん");
    expect(kasajizo.defaults.voicevox).toContain("ちび式じい");
    expect(kasajizo.defaults.gemini).toBe("Algenib");
    expect(kasajizo.recommendedIds.aivis).toContain("もち子(cv 明日葉よもぎ) (888753763)");

    const manju = getReadingVoiceRecommendation({
      title: "まんじゅう、怖い",
      format: "story",
      paragraphs: [{ ja: "落語の話です。" }],
    });
    expect(manju.persona).toBe("folktale");
  });

  it("recommends warm female voices for female-authored letters and diaries", () => {
    const maryLetter = getReadingVoiceRecommendation({
      title: "メアリーさんのてがみ",
      format: "letter",
      paragraphs: [{ ja: "ホストファミリーのみなさんへ" }],
    });

    expect(maryLetter.persona).toBe("letter_female");
    expect(maryLetter.defaults.gemini).toBe("Leda");
    expect(maryLetter.defaults.aivis).toContain("ほのか");
  });

  it("recommends announcer/presenter voices for newspaper and survey readings", () => {
    const news = getReadingVoiceRecommendation({
      title: "個人情報流出",
      format: "newspaper",
      paragraphs: [{ ja: "大手企業から顧客情報が流出した。" }],
    });

    expect(news.persona).toBe("newspaper_survey");
    expect(news.defaults.gemini).toBe("Charon");
    expect(news.defaults.voicevox).toContain("No.7");
  });

  it("falls back to calm article narrator for cultural articles", () => {
    const article = getReadingVoiceRecommendation({
      title: "畳",
      format: "article",
      paragraphs: [{ ja: "日本の伝統的な部屋には畳が使われている。" }],
    });

    expect(article.persona).toBe("article_narrator");
    expect(article.defaults.gemini).toBe("Rasalgethi");
  });
});
