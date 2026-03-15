/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import CronJob from "@/models/CronJob";
import Article from "@/models/Article";
import { requireAuth, isAuthError } from "@/lib/auth";
import { put } from "@vercel/blob";

export const maxDuration = 120;

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const OPENAI_IMAGE_URL = "https://api.openai.com/v1/images/generations";
const DEFAULT_ARTICLE_IMAGE = "/images/default-article.svg";

// ── Step 1: Keyword research via OpenAI ──
async function findKeyword(
  prompt: string,
  category: string,
  model: string,
  language: string
): Promise<{ keyword: string; reasoning: string }> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");

  const lang = language === "sv" ? "svenska" : "English";

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content: `Du ar en SEO-expert som specialiserar sig pa sokordsforskning for cybersakerhet och OSINT.

Din uppgift ar att hitta ETT optimalt sokord/sokfras (pa ${lang}) baserat pa anvandarens amne.

Sokordet ska ha:
- HOG sokvolym (manga soker pa det)
- LAG till MEDEL konkurrens (inte for svart att ranka for)
- Vara relevant for amnet
- Vara en naturlig sokfras som folk faktiskt skriver i Google
- 2-5 ord langt (long-tail keyword)

Returnera EXAKT detta JSON-format, inget annat:
{
  "keyword": "det optimala sokordet",
  "reasoning": "kort forklaring varfor detta sokord valdes"
}`,
        },
        {
          role: "user",
          content: `Amne: "${prompt}"\nKategori: ${category}\n\nHitta det basta sokordet.`,
        },
      ],
      temperature: 0.4,
      max_tokens: 300,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`OpenAI keyword API error: ${response.status} - ${JSON.stringify(err)}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error("Empty keyword response from OpenAI");

  let parsed;
  try {
    parsed = JSON.parse(raw.trim());
  } catch {
    const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch?.[1]) {
      parsed = JSON.parse(jsonMatch[1].trim());
    } else {
      const firstBrace = raw.indexOf("{");
      const lastBrace = raw.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        parsed = JSON.parse(raw.substring(firstBrace, lastBrace + 1));
      } else {
        throw new Error("No JSON found in keyword response");
      }
    }
  }

  if (!parsed.keyword) throw new Error("No keyword returned");
  return parsed;
}

// ── Step 2: Generate article with strict SEO placement ──
async function generateArticle(
  prompt: string,
  keyword: string,
  category: string,
  model: string,
  language: string
): Promise<{
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  imagePrompt: string;
}> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured");

  const lang = language === "sv" ? "svenska" : "English";

  const systemPrompt = `Du ar en senior SEO-specialist och cybersakerhetsexpert. Skriv artiklar pa ${lang}.

VIKTIGT - PRIMART SOKORD: "${keyword}"
Detta sokord MASTE anvandas EXAKT sa har:

1. SLUG (URL): Sluggen ska vara KORT - bara sokordet med bindestreck. Max 3-5 ord. Exempel: "lackta-losenord-dark-web". INGA extra ord som "guide", "tips", "artikel" etc.
2. TITLE (H1): Sokordet MASTE finnas i artikelns titel. Placera det helst i borjan. Titeln far INTE borja med <h1>-tagg, det ar bara ren text.
3. FORSTA STYCKET: Sokordet MASTE finnas i de forsta 100 orden av brodtexten, naturligt integrerat.
4. META TITLE: Sokordet MASTE finnas i meta-titeln. Max 55 tecken. Sokordet forst.
5. META DESCRIPTION: Sokordet MASTE finnas i meta-beskrivningen. Max 155 tecken. Lockande.

VIKTIGT OM HTML-STRUKTUR:
- Anvand ALDRIG <h1> i content-faltet. Titeln (title-faltet) ar H1. Content borjar direkt med <p> och sedan <h2>, <h3> etc.
- Strukturera med <h2> och <h3> (ALDRIG <h1>)
- Sokordet i minst en <h2>-underrubrik

YTTERLIGARE SEO-KRAV:
- Anvand sokordet naturligt 3-5 ganger i artikeln (keyword density ~1-2%)
- Anvand relaterade ord och synonymer genomgaende
- Skriv minst 1000 ord
- Anvand <p>, <ul>, <li>, <strong>, <em> for formatering
- Skriv engagerande och informativt - inte bara SEO-fyllnad

Returnera EXAKT detta JSON-format, INGET annat (inga kommentarer, inga kodblock-markeringar):
{
  "title": "Titel med sokordet (ren text, max 200 tecken)",
  "slug": "kort-slug-med-sokordet",
  "excerpt": "Sammanfattning med sokordet (max 490 tecken)",
  "content": "HTML-formaterad artikel. BORJA med <p>, anvand <h2>/<h3> for underrubriker. ALDRIG <h1>.",
  "tags": ["tagg1", "tagg2", "tagg3", "tagg4", "tagg5"],
  "metaTitle": "SEO-titel med sokordet forst (max 55 tecken)",
  "metaDescription": "Meta-beskrivning med sokordet (max 155 tecken)",
  "metaKeywords": "sokord, relaterat1, relaterat2, relaterat3",
  "imagePrompt": "Short English description for AI image generation related to the article topic. Professional, dark cybersecurity feel."
}`;

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Skriv en detaljerad, SEO-optimerad artikel om: "${prompt}"\n\nHuvsokord: "${keyword}"\nKategori: ${category}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 4500,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(`OpenAI article API error: ${response.status} - ${JSON.stringify(err)}`);
  }

  const data = await response.json();
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error("Empty article response from OpenAI");

  // Try multiple strategies to extract JSON from OpenAI response
  let article;
  try {
    // Strategy 1: Try parsing raw response directly
    article = JSON.parse(raw.trim());
  } catch {
    try {
      // Strategy 2: Extract from markdown code block
      const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch?.[1]) {
        article = JSON.parse(jsonMatch[1].trim());
      } else {
        // Strategy 3: Find first { to last } in the response
        const firstBrace = raw.indexOf("{");
        const lastBrace = raw.lastIndexOf("}");
        if (firstBrace !== -1 && lastBrace > firstBrace) {
          article = JSON.parse(raw.substring(firstBrace, lastBrace + 1));
        } else {
          throw new Error("No JSON object found in response");
        }
      }
    } catch (parseErr) {
      console.error("Failed to parse OpenAI response:", raw.substring(0, 500));
      throw new Error(`Failed to parse article JSON: ${(parseErr as Error).message}`);
    }
  }

  if (!article.title || !article.content || !article.excerpt) {
    throw new Error("Generated article missing required fields");
  }

  // Strip any <h1> tags from content (title field is the H1)
  article.content = article.content
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, "")
    .trim();

  // Enforce short slug: keyword-based, max ~60 chars
  const kwSlug = keyword
    .toLowerCase()
    .replace(/[åä]/g, "a")
    .replace(/ö/g, "o")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .trim();

  // Always rebuild slug from keyword to keep it short
  article.slug = kwSlug.substring(0, 60);

  // Validate keyword in key positions
  const kw = keyword.toLowerCase();
  const titleHasKw = article.title.toLowerCase().includes(kw);
  const metaTitleHasKw = article.metaTitle?.toLowerCase().includes(kw);

  if (!titleHasKw || !metaTitleHasKw) {
    console.warn(
      `SEO validation: keyword "${keyword}" missing from: ${
        [!titleHasKw && "title", !metaTitleHasKw && "metaTitle"]
          .filter(Boolean)
          .join(", ")
      }`
    );
  }

  return article;
}

// ── Step 3: Generate image with DALL-E and upload to Vercel Blob ──
async function generateAndUploadImage(imagePrompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;

  if (!apiKey || !blobToken) {
    console.warn("Missing OPENAI_API_KEY or BLOB_READ_WRITE_TOKEN - using default image");
    return DEFAULT_ARTICLE_IMAGE;
  }

  try {
    // Generate image with DALL-E 3
    const response = await fetch(OPENAI_IMAGE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "dall-e-3",
        prompt: `${imagePrompt}. Style: modern, professional, dark cybersecurity theme with subtle neon accents. No text in the image.`,
        n: 1,
        size: "1792x1024",
        quality: "standard",
        response_format: "url",
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      console.error("DALL-E API error:", err);
      return DEFAULT_ARTICLE_IMAGE;
    }

    const data = await response.json();
    const imageUrl = data.data?.[0]?.url;

    if (!imageUrl) {
      console.error("No image URL returned from DALL-E");
      return DEFAULT_ARTICLE_IMAGE;
    }

    // Download the image
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      console.error("Failed to download generated image");
      return DEFAULT_ARTICLE_IMAGE;
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    const filename = `articles/ai-${Date.now()}.png`;

    // Upload to Vercel Blob
    const blob = await put(filename, imageBuffer, {
      access: "public",
      contentType: "image/png",
      token: blobToken,
    });

    return blob.url;
  } catch (error) {
    console.error("Image generation/upload failed:", error);
    return DEFAULT_ARTICLE_IMAGE;
  }
}

// ── POST handler ──
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Allow access via admin session OR cron secret (header or cookie)
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("x-cron-secret") || "";
  const cookieHeader = request.headers.get("cookie") || "";
  const isCronCall = cronSecret && (
    authHeader === cronSecret ||
    cookieHeader.includes(`cron-internal-secret=${cronSecret}`)
  );

  if (!isCronCall) {
    const auth = await requireAuth();
    if (isAuthError(auth)) return auth;
  }

  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();
    const { suggestionId } = body;

    const job = await CronJob.findById(id);
    if (!job) {
      return NextResponse.json({ success: false, error: "Cron job not found" }, { status: 404 });
    }

    const suggestion = job.articleSuggestions.find(
      (s: any) => s._id.toString() === suggestionId
    );
    if (!suggestion) {
      return NextResponse.json({ success: false, error: "Suggestion not found" }, { status: 404 });
    }

    // Mark as generating
    suggestion.status = "generating";
    await job.save();

    try {
      // Step 1: Use user-provided keyword, or find one via AI
      let keyword: string;
      let reasoning: string;

      if (suggestion.keyword && suggestion.keyword.trim()) {
        keyword = suggestion.keyword.trim();
        reasoning = "Angivet av anvandaren";
        console.log(`SEO Keyword (user): "${keyword}"`);
      } else {
        const found = await findKeyword(
          suggestion.prompt,
          suggestion.category,
          job.settings.openaiModel,
          job.settings.language
        );
        keyword = found.keyword;
        reasoning = found.reasoning;
        console.log(`SEO Keyword (AI): "${keyword}" - ${reasoning}`);
      }

      // Step 2: Generate SEO-optimized article
      console.log(`[cron-run] Step 2: Generating article for "${suggestion.prompt}" with keyword "${keyword}"`);
      const generated = await generateArticle(
        suggestion.prompt,
        keyword,
        suggestion.category,
        job.settings.openaiModel,
        job.settings.language
      );
      console.log(`[cron-run] Step 2 done: "${generated.title}" (${generated.content.length} chars)`);

      // Step 3: Generate or use default image
      console.log(`[cron-run] Step 3: Generating image...`);
      const featuredImage = await generateAndUploadImage(
        generated.imagePrompt || `Cybersecurity article about ${suggestion.prompt}`
      );
      console.log(`[cron-run] Step 3 done: ${featuredImage}`);

      // Create the article in DB (truncate fields to match schema limits)
      console.log(`[cron-run] Step 4: Saving article to DB...`);
      const article = new Article({
        title: (generated.title || "").substring(0, 200),
        slug: (generated.slug || "").substring(0, 250),
        excerpt: (generated.excerpt || "").substring(0, 500),
        content: generated.content,
        featuredImage,
        category: suggestion.category,
        tags: generated.tags || [],
        author: job.settings.author,
        metaTitle: (generated.metaTitle || "").substring(0, 60),
        metaDescription: (generated.metaDescription || "").substring(0, 160),
        metaKeywords: generated.metaKeywords || "",
        publishedDate: new Date(),
        status: job.settings.defaultStatus,
        featured: false,
        readingTime: Math.ceil(generated.content.split(" ").length / 200),
      });

      const saved = await article.save();

      // Update suggestion
      suggestion.status = "completed";
      suggestion.generatedArticleId = saved._id.toString();
      suggestion.usedKeyword = keyword;
      suggestion.completedAt = new Date();

      job.runHistory.push({
        runAt: new Date(),
        status: "success",
        message: `"${generated.title}" [sokord: ${keyword}]`,
        articleId: saved._id.toString(),
      });
      job.lastRun = new Date();

      await job.save();

      return NextResponse.json({
        success: true,
        article: saved,
        keyword,
        message: `Artikel "${generated.title}" har genererats med sokord "${keyword}"`,
      });
    } catch (genError: any) {
      suggestion.status = "failed";
      suggestion.error = genError.message;

      job.runHistory.push({
        runAt: new Date(),
        status: "failed",
        message: genError.message,
      });

      await job.save();

      return NextResponse.json(
        { success: false, error: genError.message },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Error running cron job:", error);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}
