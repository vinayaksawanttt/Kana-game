import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReadingWorkspace } from "./ReadingWorkspace";

afterEach(() => {
  cleanup();
});

vi.mock("@/components/ui/AudioButton", () => ({
  AudioButton: ({ label }: { label?: string }) => (
    <button type="button" aria-label={label || "Audio"}>
      Audio
    </button>
  ),
}));

describe("ReadingWorkspace", () => {
  it("renders separate format sheets for mixed email + letter lessons and parses email metadata", () => {
    render(
      <ReadingWorkspace
        lessonNumber={2}
        reading={{
          title: "メールと手紙",
          format: "email",
          readingPoints: ["メールの書き方を確認しましょう"],
          warmupQuestions: ["先生にメールを書いたことがありますか"],
          vocabWordBank: [],
          vocabChecks: [],
          paragraphs: [
            {
              ja: "宛先：鈴木先生 <r@nau.edu> ／ 件名：推薦状 ／ 鈴木先生 ／ 日本は寒いです。",
              en: "Dear Prof. Suzuki, it is cold in Japan.",
              format: "email",
            },
            {
              ja: "よろしくお願いします。 ／ ジョージ ／ g@abc.com",
              en: "Best regards, George.",
              format: "email",
            },
            {
              ja: "拝啓 ／ 桜が終わり、緑が美しい季節になりました。",
              en: "Dear Professor, cherry blossoms have ended.",
              format: "letter",
            },
          ],
          comprehensionQuestions: [],
        }}
      />
    );

    expect(screen.getByText(/Inbox · 日本語メール/i)).toBeTruthy();
    expect(screen.getByText(/鈴木先生 <r@nau\.edu>/)).toBeTruthy();
    expect(screen.getByText(/推薦状/)).toBeTruthy();
    expect(screen.getByText(/ジョージ · g@abc\.com/)).toBeTruthy();
    expect(screen.getByText(/和紙便箋/)).toBeTruthy();
  });

  it("renders clickable MCQ option cards from inline MNN prompts and interactive Quartet keyword pills", () => {
    render(
      <ReadingWorkspace
        lessonNumber={18}
        reading={{
          title: "鉛筆削り & 文化的背景",
          format: "story",
          readingPoints: [],
          warmupQuestions: [],
          vocabWordBank: [],
          vocabChecks: [],
          paragraphs: [
            {
              ja: "物語の本文です。",
              en: "This is the story body.",
            },
          ],
          comprehensionQuestions: [
            {
              id: "q-mcq",
              type: "mcq",
              prompt:
                "「目をとめた」のは、どうしてですか。（a 意外な場所にあったから / b 彼にとって価値があったから / c 古かったから）",
              answer: "b",
            },
            {
              id: "q-strat",
              type: "open",
              prompt:
                "[読みのストラテジー⑬] 『喜ばれるのは国花です。』（読み物1：行38）について、上位語を探しなさい。",
              answer: "国花",
            },
            {
              id: "q-kw",
              type: "open",
              prompt:
                "[読み物1 読んだ後で] 文化の違いについて話しましょう：［中国 / 約束 / 予定］",
              answer: "自由回答",
            },
          ],
        }}
      />
    );

    // Questions & answers are hidden by default until toggled open
    expect(screen.queryByRole("button", { name: /彼にとって価値があったから/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Show Questions & Answers/i }));

    // Inline MCQ parsed cleanly into clickable choice buttons
    const choiceB = screen.getByRole("button", { name: /彼にとって価値があったから/ });
    fireEvent.click(choiceB);
    expect(screen.getByText(/^Correct$/)).toBeTruthy();

    // Strategy excerpt rendered in quote block
    expect(screen.getByText(/Passage Excerpt/i)).toBeTruthy();
    expect(screen.getByText(/読み物1：行38/)).toBeTruthy();

    // Keyword chip inserts into textarea when clicked
    const chinaChip = screen.getByRole("button", { name: "中国" });
    fireEvent.click(chinaChip);
    const textareas = screen.getAllByPlaceholderText(/Write your Japanese answer/i) as HTMLTextAreaElement[];
    expect(textareas[1].value).toContain("中国");

    // Collapsing Q&A hides the questions panel again
    fireEvent.click(screen.getByRole("button", { name: /Hide Q&A/i }));
    expect(screen.queryByRole("button", { name: /彼にとって価値があったから/ })).toBeNull();
  });

  it("switches to vertical writing direction and formats SNS thread correctly", () => {
    render(
      <ReadingWorkspace
        lessonNumber={5}
        reading={{
          title: "SNSの意見",
          format: "tweet",
          readingPoints: [],
          warmupQuestions: [],
          vocabWordBank: [],
          vocabChecks: [],
          paragraphs: [
            { ja: "最初の投稿です。", en: "First post." },
            { ja: "二番目の投稿です。", en: "Second post." },
          ],
          comprehensionQuestions: [],
        }}
      />
    );

    expect(screen.getByText(/SNS Thread · ポスト連投/i)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /縦書き Vertical/i }));
    expect(screen.getByText(/縦書きリーダー/i)).toBeTruthy();
  });
});
