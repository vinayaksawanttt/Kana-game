import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const OUT_DIR = path.resolve(process.cwd(), "public/audio/tmp/try-n1-voice-demos");
fs.mkdirSync(OUT_DIR, { recursive: true });

function loadEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const fn of [".env.local", ".env"]) {
    const p = path.resolve(process.cwd(), fn);
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith("#")) continue;
      const eq = t.indexOf("=");
      if (eq === -1) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      env[k] = v;
    }
  }
  return env;
}

const ENV = loadEnv();
const GEMINI_KEYS = Array.from({ length: 15 }, (_, i) => ENV[`GEMINI_API_KEY${i + 1}`]).filter(Boolean);
if (ENV.GEMINI_API_KEY && !GEMINI_KEYS.includes(ENV.GEMINI_API_KEY)) {
  GEMINI_KEYS.unshift(ENV.GEMINI_API_KEY);
}

const TRY_N1_DEMO_ROLES = [
  { slug: "abe", demoLine: "これでお別れだ。ロボットとはいえ、お前はいい相棒だったよ。", gemini: "Orus", edge: "ja-JP-KeitaNeural" },
  { slug: "detective", demoLine: "本当に間が抜けているといおうか、無責任といおうか。自覚がないにもほどがありますよ。", gemini: "Charon", edge: "ja-JP-KeitaNeural" },
  { slug: "president", demoLine: "やれやれ、こいつのおかげで、事件以来、電話は鳴りっぱなしだ。", gemini: "Rasalgethi", edge: "ja-JP-KeitaNeural" },
  { slug: "guard", demoLine: "部長、オ疲レサマデス。命令ヲドウゾ。", gemini: "Fenrir", edge: "ja-JP-KeitaNeural" },
  { slug: "employee-a", demoLine: "将来を考えると俺も不安だけど、この不景気じゃ辞めるに辞められないよ。", gemini: "Puck", edge: "ja-JP-KeitaNeural" },
  { slug: "employee-b", demoLine: "お前、注文にかこつけて、何聞いてんだよ。", gemini: "Zephyr", edge: "ja-JP-KeitaNeural" },
  { slug: "waitress", demoLine: "オ客様、イラッシャイマセ。注文ヲ、ドウゾ。", gemini: "Leda", edge: "ja-JP-NanamiNeural" },
  { slug: "bucho", demoLine: "本田君、子どものお遣いじゃああるまいし、カタログだけ置いて帰ってくる奴があるか。", gemini: "Alnilam", edge: "ja-JP-KeitaNeural" },
  { slug: "honda", demoLine: "こちらが赤字になろうがなるまいが、自分の会社さえよければいいんですよ。", gemini: "Puck", edge: "ja-JP-KeitaNeural" },
  { slug: "mayor", demoLine: "さいわい市、市議会の皆様、市長の松本義男です。今から「産業医増員3ヵ年計画」についてお話しさせていただきます。", gemini: "Orus", edge: "ja-JP-KeitaNeural" },
  { slug: "trainee", demoLine: "皆様、本日はお忙しいところをお集まりいただき、誠にありがとうございます。", gemini: "Aoede", edge: "ja-JP-NanamiNeural" },
  { slug: "dr-mori", demoLine: "「トリアージ」と言いますのは、患者の治療について優先順位を決めることです。", gemini: "Rasalgethi", edge: "ja-JP-KeitaNeural" },
  { slug: "moderator", demoLine: "本日は「トリアージ」について、救命救急がご専門の医師の森先生にお話を伺います。", gemini: "Kore", edge: "ja-JP-NanamiNeural" },
  { slug: "narrator", demoLine: "18日、ドイツのミュンヘンで「オクトーバーフェスト」が開幕した。", gemini: "Callirrhoe", edge: "ja-JP-NanamiNeural" },
  { slug: "listening-m", demoLine: "今晩は。今年も花火のシーズンになりました。今日は250年以上の歴史がある花火大会とあって、にぎわっています。", gemini: "Charon", edge: "ja-JP-KeitaNeural" },
  { slug: "listening-f", demoLine: "花火に浴衣か。いいなあ、船から見る花火。一回は見てみたいな。", gemini: "Sulafat", edge: "ja-JP-NanamiNeural" },
];

async function synthEdge(text: string, voice: string, outOpus: string) {
  if (fs.existsSync(outOpus) && fs.statSync(outOpus).size > 400) return;
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);
  const chunks: Buffer[] = [];
  for await (const c of audioStream) {
    chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
  }
  const tmpMp3 = outOpus + ".tmp.mp3";
  fs.writeFileSync(tmpMp3, Buffer.concat(chunks));
  try {
    execFileSync("ffmpeg", ["-y", "-i", tmpMp3, "-c:a", "libopus", "-b:a", "32k", outOpus], { stdio: "ignore" });
  } finally {
    if (fs.existsSync(tmpMp3)) fs.unlinkSync(tmpMp3);
  }
}

let geminiKeyIdx = 0;
async function synthGemini(text: string, voice: string, outOpus: string) {
  if (fs.existsSync(outOpus) && fs.statSync(outOpus).size > 400) return;
  if (GEMINI_KEYS.length === 0) throw new Error("No GEMINI_API_KEY found in .env.local/.env");
  const key = GEMINI_KEYS[geminiKeyIdx % GEMINI_KEYS.length];
  geminiKeyIdx++;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Read naturally in Japanese:\n${text}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
  const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string } }> } }> };
  const b64 = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!b64) throw new Error("Gemini empty audio");
  const pcm = Buffer.from(b64, "base64");
  const tmpPcm = outOpus + ".tmp.pcm";
  fs.writeFileSync(tmpPcm, pcm);
  try {
    execFileSync(
      "ffmpeg",
      ["-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", tmpPcm, "-c:a", "libopus", "-b:a", "32k", outOpus],
      { stdio: "ignore" }
    );
  } finally {
    if (fs.existsSync(tmpPcm)) fs.unlinkSync(tmpPcm);
  }
}

async function main() {
  const mode = process.argv[2] || "--all";
  if (mode === "--edge" || mode === "--all") {
    console.log("=== Generating Edge TTS TRY! N1 demos ===");
    for (const r of TRY_N1_DEMO_ROLES) {
      const out = path.join(OUT_DIR, `${r.slug}-edge.opus`);
      try {
        await synthEdge(r.demoLine, r.edge, out);
        console.log(`  [OK] ${r.slug}-edge.opus`);
      } catch (e) {
        console.log(`  [FAIL] ${r.slug}-edge.opus:`, e instanceof Error ? e.message : e);
      }
    }
  }
  if (mode === "--gemini" || mode === "--all") {
    console.log("=== Generating Gemini TTS TRY! N1 demos ===");
    for (const r of TRY_N1_DEMO_ROLES) {
      const out = path.join(OUT_DIR, `${r.slug}-gemini.opus`);
      try {
        await synthGemini(r.demoLine, r.gemini, out);
        console.log(`  [OK] ${r.slug}-gemini.opus`);
      } catch (e) {
        console.log(`  [FAIL] ${r.slug}-gemini.opus:`, e instanceof Error ? e.message : e);
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
