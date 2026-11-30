import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { enqueueLessonInSrs, getBookById, getBookLesson, getBooksCatalog } from "./books";
import { generateDialogueClozeQuestions } from "@/features/books/engine/dialogueCloze";
import { srsDb } from "@/lib/srs/db";
import { getAllSrsItems } from "@/lib/srs/service";

describe("Textbooks Data Pipeline (Genki I & II)", () => {
  beforeEach(async () => {
    await srsDb.items.clear();
  });
  it("loads the textbook catalog correctly", async () => {
    const catalog = await getBooksCatalog();
    expect(catalog).toBeDefined();
    expect(catalog.length).toBe(8);

    const genki1 = catalog.find((b) => b.id === "genki-1");
    const genki2 = catalog.find((b) => b.id === "genki-2");
    const mnn1 = catalog.find((b) => b.id === "mnn-1");
    const mnn2 = catalog.find((b) => b.id === "mnn-2");
    const mnn3 = catalog.find((b) => b.id === "mnn-3");
    const mnn4 = catalog.find((b) => b.id === "mnn-4");
    const quartet1 = catalog.find((b) => b.id === "quartet-1");
    const quartet2 = catalog.find((b) => b.id === "quartet-2");

    expect(quartet2).toBeDefined();
    expect(quartet2?.level).toBe("N2");
    expect(quartet2?.totalLessons).toBe(6);
    expect(quartet2?.lessonRange).toEqual([7, 12]);
    expect(quartet2?.coverImage).toBe("/images/books/quartet-2.webp");

    expect(quartet1).toBeDefined();
    expect(quartet1?.level).toBe("N3");
    expect(quartet1?.totalLessons).toBe(6);
    expect(quartet1?.lessonRange).toEqual([1, 6]);
    expect(quartet1?.coverImage).toBe("/images/books/quartet-1.webp");

    expect(mnn1).toBeDefined();
    expect(mnn1?.level).toBe("N5");
    expect(mnn1?.totalLessons).toBe(25);
    expect(mnn1?.lessonRange).toEqual([1, 25]);
    expect(mnn1?.stats.vocabularyCount).toBeGreaterThan(900);
    expect(mnn1?.stats.grammarCount).toBeGreaterThan(100);

    expect(mnn2).toBeDefined();
    expect(mnn2?.level).toBe("N4");
    expect(mnn2?.totalLessons).toBe(25);
    expect(mnn2?.lessonRange).toEqual([26, 50]);
    expect(mnn2?.coverImage).toBe("/images/books/mnn-2.webp");

    expect(mnn3).toBeDefined();
    expect(mnn3?.level).toBe("N3");
    expect(mnn3?.totalLessons).toBe(12);
    expect(mnn3?.lessonRange).toEqual([1, 12]);
    expect(mnn3?.coverImage).toBe("/images/books/mnn-3.webp");

    expect(mnn4).toBeDefined();
    expect(mnn4?.level).toBe("N2");
    expect(mnn4?.totalLessons).toBe(12);
    expect(mnn4?.lessonRange).toEqual([13, 24]);
    expect(mnn4?.coverImage).toBe("/images/books/mnn-4.webp");

    expect(genki1).toBeDefined();
    expect(genki1?.level).toBe("N5");
    expect(genki1?.totalLessons).toBe(12);
    expect(genki1?.lessonRange).toEqual([1, 12]);
    expect(genki1?.stats.vocabularyCount).toBeGreaterThan(600);
    expect(genki1?.stats.kanjiCount).toBeGreaterThan(100);
    expect(genki1?.stats.grammarCount).toBeGreaterThan(70);

    expect(genki2).toBeDefined();
    expect(genki2?.level).toBe("N4");
    expect(genki2?.totalLessons).toBe(11);
    expect(genki2?.lessonRange).toEqual([13, 23]);
    expect(genki2?.stats.vocabularyCount).toBeGreaterThan(500);
    expect(genki2?.stats.kanjiCount).toBeGreaterThan(100);
    expect(genki2?.stats.grammarCount).toBeGreaterThan(50);
  });

  it("loads full detail for Genki I", async () => {
    const book = await getBookById("genki-1");
    expect(book).toBeDefined();
    expect(book?.id).toBe("genki-1");
    expect(book?.lessons.length).toBe(12);

    // Lesson 1 verification
    const l1 = book?.lessons[0];
    expect(l1?.lessonNumber).toBe(1);
    expect(l1?.vocabulary.length).toBeGreaterThan(50);
    expect(l1?.grammar.length).toBeGreaterThan(0);
    // Lessons 1-2 have no kanji in Genki
    expect(l1?.kanji.length).toBe(0);

    // Verify first vocab word in Lesson 1
    const v1 = l1?.vocabulary[0];
    expect(v1?.word).toBe("おはようございます");
    expect(v1?.readingKana).toBe("おはようございます");
    expect(v1?.meaning).toContain("Good morning");

    // Verify Lesson 3 has Kanji (Genki introduces kanji starting Lesson 3)
    const l3 = book?.lessons.find((l) => l.lessonNumber === 3);
    expect(l3).toBeDefined();
    expect(l3?.kanji.length).toBeGreaterThan(0);
    const k1 = l3?.kanji[0];
    expect(k1?.kanji).toBe("一");
    expect(k1?.strokes).toBe(1);
    expect(k1?.jlpt).toBe(5);
  });

  it("loads full detail for Genki II", async () => {
    const book = await getBookById("genki-2");
    expect(book).toBeDefined();
    expect(book?.id).toBe("genki-2");
    expect(book?.lessons.length).toBe(11);

    // Lesson 13 verification
    const l13 = book?.lessons[0];
    expect(l13?.lessonNumber).toBe(13);
    expect(l13?.title).toContain("Part-time Job");
    expect(l13?.vocabulary.length).toBeGreaterThan(50);
    expect(l13?.kanji.length).toBeGreaterThan(0);
    expect(l13?.grammar.length).toBeGreaterThan(0);

    // Verify cross-linking in grammar
    const potentialGrammar = l13?.grammar.find((g) => g.title.includes("Potential Verbs"));
    expect(potentialGrammar).toBeDefined();
    expect(potentialGrammar?.linkedGrammarId).toBe("N4/ru-koto-ga-dekiru");
  });

  it("retrieves a single lesson with getBookLesson()", async () => {
    const lesson = await getBookLesson("genki-1", 6);
    expect(lesson).toBeDefined();
    expect(lesson?.lessonNumber).toBe(6);
    expect(lesson?.title).toContain("Robert's Life");
    expect(lesson?.vocabulary.length).toBeGreaterThan(40);
    expect(lesson?.kanji.length).toBeGreaterThan(10);
    expect(lesson?.grammar.length).toBeGreaterThan(5);

    // Non-existent lesson returns null
    const nonExistent = await getBookLesson("genki-1", 99);
    expect(nonExistent).toBeNull();
  });

  it("returns null for non-existent textbook ID", async () => {
    const book = await getBookById("non-existent-book");
    expect(book).toBeNull();
  });

  it("enqueues lesson vocabulary, kanji, and grammar into FSRS spaced repetition", async () => {
    const lesson = await getBookLesson("genki-1", 3);
    expect(lesson).toBeDefined();

    const result = await enqueueLessonInSrs(lesson!, "N5");
    expect(result.vocabCount).toBe(lesson!.vocabulary.length);
    expect(result.kanjiCount).toBe(lesson!.kanji.length);
    expect(result.grammarCount).toBe(lesson!.grammar.length);
    expect(result.total).toBe(result.vocabCount + result.kanjiCount + result.grammarCount);

    const srsItems = await getAllSrsItems();
    expect(srsItems.length).toBeGreaterThanOrEqual(result.total);

    const vocabItem = srsItems.find((item) => item.prompt === "飲む");
    expect(vocabItem).toBeDefined();
    expect(vocabItem?.type).toBe("vocab");

    const kanjiItem = srsItems.find((item) => item.prompt === "一");
    expect(kanjiItem).toBeDefined();
    expect(kanjiItem?.type).toBe("kanji");
  });

  it("loads structured practice exercises for Genki I lessons", async () => {
    const l1 = await getBookLesson("genki-1", 1);
    expect(l1?.practice).toBeDefined();
    expect(l1?.practice?.length).toBeGreaterThanOrEqual(10);
    expect(l1?.stats.practiceCount).toBeGreaterThan(50);

    const firstPractice = l1?.practice?.[0];
    expect(firstPractice?.part).toBe("I");
    expect(firstPractice?.title).toContain("メアリーさんは アメリカじんです");
    expect(firstPractice?.referenceTable).toBeDefined();
    expect(firstPractice?.referenceTable?.headers).toEqual(["Name", "Nationality", "Year", "Age"]);
    expect(firstPractice?.items.length).toBeGreaterThan(0);

    const firstItem = firstPractice?.items[0];
    expect(firstItem?.prompt).toBe("たけしさん");
    expect(firstItem?.answer).toBe("たけしさんは にほんじんです。");
  });

  it("loads structured practice exercises for Genki II lessons", async () => {
    const l13 = await getBookLesson("genki-2", 13);
    expect(l13?.practice).toBeDefined();
    expect(l13?.practice?.length).toBeGreaterThanOrEqual(6);
    expect(l13?.stats.practiceCount).toBeGreaterThan(50);

    const firstPractice = l13?.practice?.[0];
    expect(firstPractice?.part).toBe("I");
    expect(firstPractice?.title).toContain("一キロ泳げます");
    expect(firstPractice?.items.length).toBeGreaterThan(0);

    const firstItem = firstPractice?.items[0];
    expect(firstItem?.prompt).toBe("話す");
    expect(firstItem?.answer).toBe("話せる");
  });

  it("generates contextual grammar cloze questions from Lesson 13 dialogues", async () => {
    const l13 = await getBookLesson("genki-2", 13);
    expect(l13).toBeDefined();

    const cloze = generateDialogueClozeQuestions(l13!, 10);
    expect(cloze.length).toBeGreaterThan(0);

    const ikeruQ = cloze.find((q) => q.correctAnswer === "行ける");
    expect(ikeruQ).toBeDefined();
    expect(ikeruQ?.maskedJa).toContain("_______");
    expect(ikeruQ?.options).toContain("行ける");
    expect(ikeruQ?.options).toContain("行かせる");
    expect(ikeruQ?.options).toContain("行かせて");
  });

  it("loads Minna no Nihongo I (mnn-1) lessons, vocab, grammar, and reference charts", async () => {
    const l1 = await getBookLesson("mnn-1", 1);
    expect(l1).toBeDefined();
    expect(l1?.vocabulary.length).toBeGreaterThan(30);
    expect(l1?.grammar.length).toBeGreaterThan(4);
    expect(l1?.practice?.[0]?.referenceTable).toBeDefined();

    const l14 = await getBookLesson("mnn-1", 14);
    expect(l14).toBeDefined();
    expect(l14?.practice?.[0]?.title).toContain("動詞の活用");
  });

  it("loads Minna no Nihongo III (mnn-3) all 12 lessons with Reading (読む・書く) sections", async () => {
    const book = await getBookById("mnn-3");
    expect(book).toBeDefined();
    expect(book?.lessons.length).toBe(12);
    expect(book?.stats.vocabularyCount).toBeGreaterThan(300);
    expect(book?.stats.grammarCount).toBeGreaterThanOrEqual(60);

    for (const lesson of book!.lessons) {
      expect(lesson.vocabulary.length).toBeGreaterThan(15);
      expect(lesson.grammar.length).toBeGreaterThanOrEqual(4);
      expect(lesson.dialogues?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.practice?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.reading).toBeDefined();
      expect(lesson.reading!.paragraphs.length).toBeGreaterThanOrEqual(3);
      expect(lesson.reading!.vocabChecks.length).toBeGreaterThanOrEqual(5);
      expect(lesson.reading!.comprehensionQuestions.length).toBeGreaterThanOrEqual(2);

      const bank = lesson.reading!.vocabWordBank.map((w) =>
        w.replace(/^[ア-ンA-Z]\s*[.．、]\s*/, "").trim()
      );
      for (const vc of lesson.reading!.vocabChecks) {
        expect(bank).toContain(vc.answer.trim());
      }
    }

    const l9 = await getBookLesson("mnn-3", 9);
    expect(l9?.reading?.title).toBe("カラオケ");
    const l12 = await getBookLesson("mnn-3", 12);
    expect(l12?.reading?.title).toBe("［座談会］日本で暮らす");
  });

  it("loads Minna no Nihongo IV (mnn-4) all 12 lessons (13-24) with Reading (読む・書く) sections", async () => {
    const book = await getBookById("mnn-4");
    expect(book).toBeDefined();
    expect(book?.lessons.length).toBe(12);
    expect(book?.stats.vocabularyCount).toBeGreaterThan(400);
    expect(book?.stats.grammarCount).toBeGreaterThanOrEqual(100);

    for (const lesson of book!.lessons) {
      expect(lesson.vocabulary.length).toBeGreaterThan(20);
      expect(lesson.grammar.length).toBeGreaterThanOrEqual(8);
      expect(lesson.dialogues?.length).toBeGreaterThanOrEqual(1);
      expect(lesson.practice?.length).toBeGreaterThanOrEqual(2);
      expect(lesson.reading).toBeDefined();
      expect(lesson.reading!.paragraphs.length).toBeGreaterThanOrEqual(4);
      expect(lesson.reading!.comprehensionQuestions.length).toBeGreaterThanOrEqual(3);
    }

    const l13 = await getBookLesson("mnn-4", 13);
    expect(l13?.reading?.title).toBe("ゲッキョク株式会社");
    const l24 = await getBookLesson("mnn-4", 24);
    expect(l24?.reading?.title).toBe("型にはまる");
  });

  it("loads QUARTET I (quartet-1) all 6 chapters with vocab, kanji, grammar, dialogues, reading, and practice", async () => {
    const book = await getBookById("quartet-1");
    expect(book).toBeDefined();
    expect(book?.lessons.length).toBe(6);
    expect(book?.stats.vocabularyCount).toBe(624);
    expect(book?.stats.kanjiCount).toBe(267);
    expect(book?.stats.grammarCount).toBeGreaterThanOrEqual(50);

    for (const lesson of book!.lessons) {
      expect(lesson.vocabulary.length).toBeGreaterThan(70);
      expect(lesson.kanji.length).toBeGreaterThanOrEqual(42);
      expect(lesson.grammar.length).toBeGreaterThanOrEqual(8);
      expect(lesson.dialogues?.length).toBe(2);
      expect(lesson.reading).toBeDefined();
      expect(lesson.reading!.paragraphs.length).toBeGreaterThan(5);
      expect(lesson.practice?.length).toBeGreaterThan(0);
    }
  });

  it("loads QUARTET II (quartet-2) all 6 chapters (Lessons 7-12) with vocab, kanji, grammar, dialogues, reading, and practice", async () => {
    const book = await getBookById("quartet-2");
    expect(book).toBeDefined();
    expect(book?.lessons.length).toBe(6);
    expect(book?.stats.vocabularyCount).toBe(926);
    expect(book?.stats.kanjiCount).toBe(270);
    expect(book?.stats.grammarCount).toBeGreaterThanOrEqual(60);

    for (const lesson of book!.lessons) {
      expect(lesson.vocabulary.length).toBeGreaterThan(120);
      expect(lesson.kanji.length).toBe(45);
      expect(lesson.grammar.length).toBeGreaterThanOrEqual(10);
      expect(lesson.dialogues?.length).toBe(2);
      expect(lesson.reading).toBeDefined();
      expect(lesson.reading!.paragraphs.length).toBeGreaterThan(10);
      expect(lesson.practice?.length).toBeGreaterThan(0);
    }
  });
});
