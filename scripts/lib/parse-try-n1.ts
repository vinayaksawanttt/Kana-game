import fs from "fs";
import type {
  BookDialogueLine,
  BookDialogueScene,
  BookGrammarExample,
  BookGrammarItem,
  BookPracticeItem,
  BookPracticeSection,
  BookReadingParagraph,
  BookReadingSection,
} from "../../src/data/books";

export const TRY_N1_LESSON_METAS: Record<
  number,
  { title: string; japaneseTitle: string; subtitle: string }
> = {
  1: { title: "Oktoberfest (Reading News)", japaneseTitle: "1 オクトーバーフェスト", subtitle: "Grammar 1–6 · 〜を皮切りに · 〜とあって · 〜ならではの · 〜にもまして · 〜に至るまで · 〜からして" },
  2: { title: "Let's Increase Industrial Physicians (Speech)", japaneseTitle: "2 産業医を増やそう", subtitle: "Grammar 7–15 · 〜に至っては · 〜といえども · 〜を余儀なくされる · 〜たりとも · 〜きらいがある · 〜次第だ · 〜をもって · 〜あっての · 〜てやまない" },
  3: { title: "The Wife Who Ate Nothing (1) (Folktale)", japaneseTitle: "3 飯食わぬ女房 (1)", subtitle: "Grammar 16–25 · 〜まみれ · 〜をよそに · 〜なりに · 〜ないでもない · 〜しまつだ · 〜なり〜なり · 〜ずくめ · 〜にして · 〜はおろか · 〜すら" },
  4: { title: "The Wife Who Ate Nothing (2) (Folktale)", japaneseTitle: "3 飯食わぬ女房 (2)", subtitle: "Grammar 26–34 · 〜かたがた · 〜とは · 〜なり · AわBわ · 〜が早いか · 〜そばから · 〜ずにはおかない · 〜が最後 · 〜てやる" },
  5: { title: "Getting Along with Your Boss (1) (Practical Book)", japaneseTitle: "4 上司との付き合い方 (1)", subtitle: "Grammar 35–40 · 〜ともなると · 〜にひきかえ · 〜もさることながら · 〜であれ〜であれ · 〜に即して · 〜をおいて他にない" },
  6: { title: "Getting Along with Your Boss (2) (Practical Book)", japaneseTitle: "4 上司との付き合い方 (2)", subtitle: "Grammar 41–45 · 〜までもなく · 〜いかん · 〜ないまでも · 〜といい〜といい · 〜といったところだ" },
  7: { title: "Job Change (1) (Drama Script)", japaneseTitle: "5 転職 (1)", subtitle: "Grammar 46–53 · 〜といおうか · 〜をいいことに · 反語 〜か · 〜にもほどがある · 〜ならまだしも · 〜以前 · 起こるべくして · 〜だけに" },
  8: { title: "Job Change (2) (Drama Script)", japaneseTitle: "5 転職 (2)", subtitle: "Grammar 54–60 · 〜たが最後 · 〜ようものなら · 〜に越したことはない · 〜てはいられない · 〜ば〜で · 〜ほかしかたがない · 〜ものか" },
  9: { title: "Job Change (3) (Drama Script)", japaneseTitle: "5 転職 (3)", subtitle: "Grammar 61–64 · 〜とはいえ · 〜といったところだ · 〜に〜られない · 〜にかこつけて" },
  10: { title: "Finishing Training (Farewell Speech)", japaneseTitle: "6 研修を終えて", subtitle: "Grammar 65–71 · 〜ところを · 〜の至り · 〜をもって · 〜こととて · 〜にたえない · 〜たる者 · 〜限りだ" },
  11: { title: "Just Like Honda-kun (1) (Office Talk)", japaneseTitle: "7 さすが本田君 (1)", subtitle: "Grammar 72–82 · 〜じゃああるまいし · 〜んばかり · 〜たらそれまでだ · 〜ものを · 〜ときたら · 〜たところで · 〜が〜まいが · 〜なら〜で · 〜にすれば · 〜までのことだ" },
  12: { title: "Just Like Honda-kun (2) (Office Talk)", japaneseTitle: "7 さすが本田君 (2)", subtitle: "Grammar 83–87 · 〜てしかるべきだ · 〜ようにも〜ない · 〜に足る · 〜とばかりに · 〜てみせる" },
  13: { title: "Moeka of Paradise (1) (Fantasy Novel)", japaneseTitle: "8 楽園の萌花 (1)", subtitle: "Grammar 88–95 · 〜つ〜つ · 〜ともなく · 〜べく · 〜てからというもの · 〜ながら(に) · 〜までのことだ · 〜をものともせず · 〜かたわら" },
  14: { title: "Moeka of Paradise (2) (Fantasy Novel)", japaneseTitle: "8 楽園の萌花 (2)", subtitle: "Grammar 96–106 · 〜めく · 〜や否や · 〜ごとき · 〜かと思いきや · 〜んがため · 〜のごとく · 〜にして · 〜だに · 〜だにしない · 〜かねる · 〜を限りに" },
  15: { title: "Triage (Medical Lecture)", japaneseTitle: "9 トリアージ", subtitle: "Grammar 107–110 · 〜からいる · 〜にかかわる · 〜にあって · 〜ようによっては" },
  16: { title: "Avant-Garde Calligraphy (Essay)", japaneseTitle: "10 前衛書道", subtitle: "Grammar 111–123 · 〜べからず · 〜のみ · 〜がゆえ · 〜と相まって · 〜にかたくない · 〜あるまじき · 〜ずにはすまない · 〜でなくてなんだろう · 〜極まりない · 〜を禁じえない · 〜にたる · 〜べくもない · 〜なくして" },
};

function splitUnits(raw: string): Array<{ unitNum: number; headerTitle: string; body: string }> {
  const matches = [...raw.matchAll(/^##\s+(Unit\s+(\d+)[^\n]*)$/gm)];
  return matches.map((m, i) => {
    const start = (m.index ?? 0) + m[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? raw.length) : raw.length;
    return {
      unitNum: Number(m[2]),
      headerTitle: m[1].trim(),
      body: raw.slice(start, end).trim(),
    };
  });
}

function cleanMdText(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

export function parseTryN1Reading(filePath: string): Map<number, BookReadingSection> {
  const result = new Map<number, BookReadingSection>();
  if (!fs.existsSync(filePath)) return result;
  const raw = fs.readFileSync(filePath, "utf8");

  for (const { unitNum, headerTitle, body } of splitUnits(raw)) {
    const genreMatch = body.match(/^\-\s+\*\*Genre:\*\*\s*(.+)$/m);
    const candoMatch = body.match(/^\-\s+\*\*Can-Do[^:]*:\*\*\s*(.+)$/m);
    const readingPoints: string[] = [];
    if (genreMatch) readingPoints.push(`Genre: ${genreMatch[1].trim()}`);
    if (candoMatch) readingPoints.push(`Can-Do: ${candoMatch[1].trim()}`);

    // Extract lead section after ### Lead ...
    const leadMatch = body.match(/^###\s+Lead[^\n]*\n+([\s\S]*)$/m);
    const leadBody = (leadMatch ? leadMatch[1] : body).trim();

    // Split into Japanese block and English block if **English Translation:** exists
    const enSplit = leadBody.split(/\*\*English Translation:\*\*/);
    const jaRaw = enSplit[0].trim();
    const enRaw = (enSplit[1] || "").trim();

    const jaLines = jaRaw
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter((p) => p && !p.startsWith("- **Genre:") && !p.startsWith("- **Can-Do"));
    const enLines = enRaw
      ? enRaw
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

    const paragraphs: BookReadingParagraph[] = [];
    // If JA uses bullet dialogue lines (Units 7-9/11-12), pair line-by-line or paragraph-by-paragraph
    if (jaLines.length === 1 && jaLines[0].includes("\n- **")) {
      const jaBullets = jaLines[0].split(/\n(?=- \*\*|\*[^*]+\*)/).map((s) => s.trim()).filter(Boolean);
      const enBullets = enLines.join("\n\n").split(/\n(?=- \*\*|\*[^*]+\*)/).map((s) => s.trim()).filter(Boolean);
      jaBullets.forEach((jb, idx) => {
        paragraphs.push({ ja: jb, en: enBullets[idx] });
      });
    } else {
      jaLines.forEach((jp, idx) => {
        paragraphs.push({ ja: jp, en: enLines[idx] });
      });
    }

    const titleClean = headerTitle.replace(/^Unit\s+\d+(?:\s*\([^)]+\))?:\s*/, "").trim();
    result.set(unitNum, {
      title: titleClean,
      readingPoints,
      warmupQuestions: [],
      vocabWordBank: [],
      vocabChecks: [],
      paragraphs,
      sourceCredit: "TRY! 日本語能力試験 N1 (改訂版) — ABK / ASK Publishing",
      comprehensionQuestions: [],
    });
  }
  return result;
}

export function parseTryN1Grammar(filePath: string): Map<number, BookGrammarItem[]> {
  const result = new Map<number, BookGrammarItem[]>();
  if (!fs.existsSync(filePath)) return result;
  const raw = fs.readFileSync(filePath, "utf8");

  for (const { unitNum, body } of splitUnits(raw)) {
    const items: BookGrammarItem[] = [];
    const gpMatches = [...body.matchAll(/^###\s+(\d+)\.\s+(.+)$/gm)];

    for (let i = 0; i < gpMatches.length; i++) {
      const m = gpMatches[i];
      const gpNum = Number(m[1]);
      const fullHeading = m[2].trim();
      const start = (m.index ?? 0) + m[0].length;
      const end = i + 1 < gpMatches.length ? (gpMatches[i + 1].index ?? body.length) : body.length;
      const sec = body.slice(start, end).trim();

      const examples: BookGrammarExample[] = [];
      const bulletPoints: string[] = [];
      const explanationLines: string[] = [];

      const lines = sec.split("\n");
      let inDrill = false;

      for (const line of lines) {
        const t = line.trim();
        if (!t || t === "---") continue;

        if (/^(?:\*\*やってみよう！\*\*|#{3,4}\s+やってみよう！|-\s+\*\*やってみよう！)/.test(t)) {
          inDrill = true;
          bulletPoints.push("やってみよう！(Quick Check):");
          continue;
        }
        if (/^(?:\*\*\+\s*(?:Note|Plus)|#{4}\s+\+\s*Plus|-\s+\*\*\+\s*Note)/.test(t)) {
          inDrill = false;
          bulletPoints.push(t.replace(/^[#*\-\s]+/, "").trim());
          continue;
        }
        if (t.startsWith("- **Ex:**") || t.startsWith("**Ex:**")) {
          const exContent = t.replace(/^(?:-\s*)?\*\*Ex:\*\*\s*/, "").trim();
          const dashSplit = exContent.split(/\s+—\s+/);
          const ja = dashSplit[0].replace(/^`|`$/g, "").trim();
          const en = dashSplit.slice(1).join(" — ").trim() || undefined;
          examples.push({ ja, en });
          continue;
        }
        if (/^\*Connection:\*/i.test(t) || /^-\s+\*Connection:\*/i.test(t)) {
          bulletPoints.unshift(t.replace(/^-\s+/, "").replace(/\*Connection:\*/i, "Connection:").trim());
          continue;
        }
        if (inDrill) {
          bulletPoints.push(t);
          continue;
        }
        if (t.startsWith("-") || t.startsWith("*")) {
          bulletPoints.push(t.replace(/^-\s+/, ""));
        } else {
          explanationLines.push(t);
        }
      }

      // Extract pattern from backticks or parentheses if available
      const patTick = fullHeading.match(/`([^`]+)`/);
      const pattern = patTick ? patTick[1] : fullHeading.replace(/\s*\([^)]*\)\s*[★☆]*$/, "").trim();

      items.push({
        id: `g-tryn1-${String(gpNum).padStart(3, "0")}`,
        lessonNumber: unitNum,
        index: gpNum,
        title: fullHeading,
        pattern,
        explanation: explanationLines.join(" ") || fullHeading,
        bulletPoints,
        examples,
      });
    }

    result.set(unitNum, items);
  }

  return result;
}

function parseWordBankLine(line: string): string[] {
  const ticks = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim());
  if (ticks.length > 0) return ticks;
  const after = line.replace(/^\*\*Word Bank[^:]*:\*\*\s*/i, "");
  return after.split(/\s*\/\s*/).map((s) => s.trim()).filter(Boolean);
}

function parseNumberedChoices(raw: string): string[] {
  // Matches "1 foo　2 bar　3 baz　4 qux" or "1 foo / 2 bar"
  const cleaned = raw.replace(/^-\s*/, "").replace(/^`|`$/g, "").trim();
  const matches = [...cleaned.matchAll(/(?:^|[\s　/])([1-4])[.\s　]+([^\s1-4][^]*?)(?=(?:[\s　/]+[1-4][.\s　]+)|$)/g)];
  if (matches.length >= 2) {
    return matches.map((m) => m[2].trim().replace(/[/\s]+$/, ""));
  }
  return [];
}

export function parseTryN1Practice(filePath: string): Map<number, BookPracticeSection[]> {
  const result = new Map<number, BookPracticeSection[]>();
  if (!fs.existsSync(filePath)) return result;
  const raw = fs.readFileSync(filePath, "utf8");

  for (const { unitNum, body } of splitUnits(raw)) {
    const sections: BookPracticeSection[] = [];
    const secMatches = [...body.matchAll(/^###\s+(.+)$/gm)];

    for (let i = 0; i < secMatches.length; i++) {
      const heading = secMatches[i][1].trim();
      const start = (secMatches[i].index ?? 0) + secMatches[i][0].length;
      const end = i + 1 < secMatches.length ? (secMatches[i + 1].index ?? body.length) : body.length;
      const secBody = body.slice(start, end).trim();

      if (heading.startsWith("Check")) {
        const items: BookPracticeItem[] = [];
        let currentBank: string[] = [];
        const lines = secBody.split("\n");
        for (const line of lines) {
          const t = line.trim();
          if (!t || t === "---") continue;
          if (/^\*\*Word Bank/i.test(t)) {
            currentBank = parseWordBankLine(t);
            continue;
          }
          const qm = t.match(/^(\d+)[.)]\s+(.+?)\s*→\s*\*\*(.+?)\*\*\s*$/);
          if (qm) {
            items.push({
              id: `p-tryn1-u${unitNum}-check-${qm[1]}`,
              prompt: qm[2].trim(),
              answer: qm[3].trim(),
              options: currentBank.length > 0 ? [...currentBank] : undefined,
            });
          }
        }
        if (items.length > 0) {
          sections.push({
            id: `sec-tryn1-u${unitNum}-check`,
            part: "Check",
            title: "Check (Unit Grammar Cloze)",
            type: "cloze",
            instructions: currentBank.length > 0 ? `Word Bank: ${currentBank.join(" / ")}` : "Choose the best grammar form from the word bank.",
            items,
          });
        }
        continue;
      }

      if (heading.includes("まとめの問題")) {
        const subMatches = [...secBody.matchAll(/^####\s+(問題\d+[^\n]*)$/gm)];
        for (let j = 0; j < subMatches.length; j++) {
          const subTitle = subMatches[j][1].trim();
          const sStart = (subMatches[j].index ?? 0) + subMatches[j][0].length;
          const sEnd = j + 1 < subMatches.length ? (subMatches[j + 1].index ?? secBody.length) : secBody.length;
          const subBody = secBody.slice(sStart, sEnd).trim();

          if (subTitle.includes("文法形式の判断")) {
            const items: BookPracticeItem[] = [];
            const qBlocks = subBody.split(/\n(?=\d+\.\s+)/);
            for (const qb of qBlocks) {
              const lines = qb.trim().split("\n").map((l) => l.trim()).filter(Boolean);
              if (lines.length === 0) continue;
              const qHead = lines[0].match(/^(\d+)\.\s+(.+)$/);
              if (!qHead) continue;
              const qNum = qHead[1];
              const promptLines = [qHead[2]];
              let options: string[] = [];
              let answer = "";
              for (const l of lines.slice(1)) {
                const ansM = l.match(/→\s*\*\*(\d+)\*\*\s*$/);
                if (ansM) {
                  answer = ansM[1];
                  const beforeAns = l.replace(/→\s*\*\*\d+\*\*\s*$/, "").trim();
                  if (beforeAns) {
                    const parsed = parseNumberedChoices(beforeAns);
                    if (parsed.length > 0) options = parsed;
                    else promptLines.push(beforeAns);
                  }
                } else {
                  const parsed = parseNumberedChoices(l);
                  if (parsed.length > 0) options = parsed;
                  else promptLines.push(l);
                }
              }
              const ansIdx = Number(answer) - 1;
              const resolvedAns = options[ansIdx] ? `${answer}. ${options[ansIdx]}` : answer;
              items.push({
                id: `p-tryn1-u${unitNum}-m1-${qNum}`,
                prompt: promptLines.join("\n"),
                options: options.map((o, idx) => `${idx + 1}. ${o}`),
                answer: resolvedAns,
              });
            }
            if (items.length > 0) {
              sections.push({
                id: `sec-tryn1-u${unitNum}-m1`,
                part: "まとめの問題",
                title: subTitle,
                type: "qa",
                instructions: "Choose the most appropriate grammar form for the blank.",
                items,
              });
            }
          } else if (subTitle.includes("文の組み立て")) {
            const items: BookPracticeItem[] = [];
            const qBlocks = subBody.split(/\n(?=\d+\.\s+)/);
            for (const qb of qBlocks) {
              const lines = qb.trim().split("\n").map((l) => l.trim()).filter(Boolean);
              if (lines.length === 0) continue;
              const qHead = lines[0].match(/^(\d+)\.\s+(.+)$/);
              if (!qHead) continue;
              const qNum = qHead[1];
              const prompt = qHead[2];
              let segments: string[] = [];
              let orderedIndices: number[] = [];
              let starNum = "";

              for (const l of lines.slice(1)) {
                const orderM = l.match(/Order:\s*`([^`]+)`/i);
                const starM = l.match(/★\s*(?:Answer:\s*)?\*\*(\d+)\*\*/);
                if (orderM) {
                  orderedIndices = orderM[1].split(/[→\->]+/).map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
                }
                if (starM) starNum = starM[1];
                if (!orderM && !starM) {
                  const parsed = parseNumberedChoices(l);
                  if (parsed.length === 4) segments = parsed;
                }
              }

              // Find which slot (0..3) has ★ in prompt
              const slotTokens = prompt.match(/(?:_{2,}|★)/g) || [];
              const starSlot = slotTokens.findIndex((tok) => tok === "★");
              const orderedAnswer =
                orderedIndices.length === 4 && segments.length === 4
                  ? orderedIndices.map((idx) => segments[idx - 1])
                  : undefined;
              const starText = starNum && segments[Number(starNum) - 1]
                ? `${starNum}. ${segments[Number(starNum) - 1]}`
                : starNum;

              items.push({
                id: `p-tryn1-u${unitNum}-m2-${qNum}`,
                prompt,
                options: segments.map((s, idx) => `${idx + 1}. ${s}`),
                segments,
                starIndex: starSlot >= 0 ? starSlot : 2,
                orderedAnswer,
                answer: starText,
              });
            }
            if (items.length > 0) {
              sections.push({
                id: `sec-tryn1-u${unitNum}-m2`,
                part: "まとめの問題",
                title: subTitle,
                type: "star_scramble",
                instructions: "Arrange the 4 segments in order and identify which segment goes in the ★ position.",
                items,
              });
            }
          } else if (subTitle.includes("文章の文法") || subTitle.includes("読解")) {
            const isCloze = subTitle.includes("文章の文法");
            const passageLines: string[] = [];
            const items: BookPracticeItem[] = [];

            for (const line of subBody.split("\n")) {
              const t = line.trim();
              if (!t) continue;
              const clozeQ = t.match(/^-?\s*`?\[\s*(\d+)\s*\]`?:?\s+(.+?)\s*→\s*\*\*(\d+)\*\*\s*$/);
              const readQ = t.match(/^(\d+)\.\s+(.+)$/);
              if (clozeQ) {
                const qNum = clozeQ[1];
                const opts = parseNumberedChoices(clozeQ[2]);
                const ansNum = clozeQ[3];
                const ansText = opts[Number(ansNum) - 1] ? `${ansNum}. ${opts[Number(ansNum) - 1]}` : ansNum;
                items.push({
                  id: `p-tryn1-u${unitNum}-m3-${qNum}`,
                  prompt: `[ ${qNum} ]`,
                  options: opts.map((o, idx) => `${idx + 1}. ${o}`),
                  answer: ansText,
                });
              } else if (readQ && !isCloze) {
                items.push({
                  id: `p-tryn1-u${unitNum}-m3-${readQ[1]}`,
                  prompt: readQ[2],
                  options: [],
                  answer: "",
                });
              } else if (!isCloze && items.length > 0) {
                const last = items[items.length - 1];
                const ansM = t.match(/→\s*\*\*(\d+)\*\*\s*$/);
                const opts = parseNumberedChoices(t.replace(/→\s*\*\*\d+\*\*\s*$/, ""));
                if (opts.length > 0) last.options = opts.map((o, idx) => `${idx + 1}. ${o}`);
                if (ansM) {
                  const ansNum = ansM[1];
                  last.answer = last.options?.[Number(ansNum) - 1] || ansNum;
                }
              } else {
                passageLines.push(t.replace(/^>\s*/, ""));
              }
            }

            if (items.length > 0) {
              sections.push({
                id: `sec-tryn1-u${unitNum}-m3`,
                part: "まとめの問題",
                title: subTitle,
                type: isCloze ? "paragraph_cloze" : "reading",
                instructions: isCloze
                  ? "Read the passage and choose the best fit for each blank."
                  : "Read the passage and answer the comprehension questions.",
                passage: passageLines.join("\n\n"),
                items,
              });
            }
          } else if (subTitle.includes("聴解")) {
            const trSplit = subBody.split(/\*\*Transcript[^*]*:\*\*/i);
            const qPart = trSplit[0].trim();
            const transcript = (trSplit[1] || "").trim();
            const items: BookPracticeItem[] = [];

            for (const line of qPart.split("\n")) {
              const t = line.trim();
              const qm = t.match(/^(?:-\s*)?(?:`?(\d+)`?\.?)\s+(.+?)\s*→\s*\*\*(\d+)\*\*\s*$/);
              if (qm) {
                const qNum = qm[1];
                const opts = parseNumberedChoices(qm[2]);
                const ansNum = qm[3];
                const ansText = opts[Number(ansNum) - 1] ? `${ansNum}. ${opts[Number(ansNum) - 1]}` : ansNum;
                items.push({
                  id: `p-tryn1-u${unitNum}-listen-${qNum}`,
                  prompt: `Question ${qNum}`,
                  options: opts.length > 0 ? opts.map((o, idx) => `${idx + 1}. ${o}`) : ["1", "2", "3", "4"],
                  answer: ansText,
                  transcript: transcript || undefined,
                });
              }
            }

            if (items.length === 0 && qPart) {
              // Fallback for multi-line listening blocks
              const ansMatches = [...qPart.matchAll(/→\s*\*\*(\d+)\*\*/g)];
              ansMatches.forEach((am, idx) => {
                items.push({
                  id: `p-tryn1-u${unitNum}-listen-${idx + 1}`,
                  prompt: `Question ${idx + 1}`,
                  options: ["1", "2", "3", "4"],
                  answer: am[1],
                  transcript: transcript || undefined,
                });
              });
            }

            if (items.length > 0) {
              sections.push({
                id: `sec-tryn1-u${unitNum}-listening`,
                part: "まとめの問題",
                title: subTitle,
                type: "listening",
                instructions: "Listen to the audio and select the best answer. Toggle transcript to review.",
                passage: transcript || undefined,
                items,
              });
            }
          }
        }
      }
    }

    result.set(unitNum, sections);
  }

  return result;
}

export function parseTryN1Dialogues(filePath: string): Map<number, BookDialogueScene[]> {
  const result = new Map<number, BookDialogueScene[]>();
  if (!fs.existsSync(filePath)) return result;
  const raw = fs.readFileSync(filePath, "utf8");

  for (const { unitNum, headerTitle, body } of splitUnits(raw)) {
    const scenes: BookDialogueScene[] = [];
    const lines: BookDialogueLine[] = [];

    // Extract speaker lines like `- **刑事：**「...」` or `M1：...`
    const bodyLines = body.split("\n");
    for (const l of bodyLines) {
      const t = l.trim();
      const mBullet = t.match(/^-\s+\*\*([^:*：]+)[:：]?\*\*\s*(.+)$/);
      const mScript = t.match(/^(M\d*|F\d*|司会者|森|刑事|阿部|部長|本田|ウェイトレス|ガードマン|社員[AB])[:：]\s*(.+)$/);
      if (mBullet) {
        const spk = mBullet[1].trim();
        if (
          ["Genre", "Transcript", "Question (from transcript)", "Answer", "Choices"].includes(spk) ||
          spk.startsWith("Can-Do") ||
          /^[A-Za-z\s-]+$/.test(spk)
        ) {
          continue;
        }
        lines.push({
          speaker: spk,
          speakerJa: spk,
          ja: cleanMdText(mBullet[2]),
          en: "",
        });
      } else if (mScript) {
        const spk = mScript[1].trim();
        lines.push({
          speaker: spk,
          speakerJa: spk,
          ja: cleanMdText(mScript[2]),
          en: "",
        });
      }
    }

    if (lines.length > 0) {
      scenes.push({
        id: `tryn1-u${unitNum}-scene`,
        sceneNumber: "I",
        setting: headerTitle,
        lines,
      });
      result.set(unitNum, scenes);
    }
  }

  return result;
}
