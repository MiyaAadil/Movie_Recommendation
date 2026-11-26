import type { VercelRequest, VercelResponse } from "@vercel/node";

interface RecommendRequest {
  text: string;
}

interface RecommendSuccess {
  titles: string[];
}

interface RecommendError {
  error: string;
}

type RecommendResponse = RecommendSuccess | RecommendError;

interface GroqResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  error?: {
    message?: string;
  };
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse<RecommendResponse>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text } = req.body as RecommendRequest;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "Missing text field" });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GROQ_API_KEY is missing from the server environment" });
  }

  try {
    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b",
        messages: [
          {
            role: "system",
            content: "You recommend real movies and TV shows. Return exactly six distinct titles that best match the user's request. Do not include explanations or titles that do not exist.",
          },
          { role: "user", content: text.trim() },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "movie_recommendations",
            strict: true,
            schema: {
              type: "object",
              properties: {
                titles: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: ["titles"],
              additionalProperties: false,
            },
          },
        },
      }),
    });

    const data = (await groqResponse.json()) as GroqResponse;

    if (!groqResponse.ok) {
      console.error("Groq API request failed:", groqResponse.status, data.error?.message);
      return res.status(502).json({
        error: data.error?.message || `Groq API request failed (${groqResponse.status})`,
      });
    }

    const rawContent = data.choices?.[0]?.message?.content;
    if (!rawContent) {
      console.error("Groq returned no recommendation content");
      return res.status(502).json({ error: "Groq returned no recommendations. Please try again." });
    }

    const parsed: unknown = JSON.parse(rawContent);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("titles" in parsed) ||
      !Array.isArray(parsed.titles) ||
      !parsed.titles.every((title) => typeof title === "string")
    ) {
      throw new Error("Groq returned recommendations in an unexpected format");
    }

    const titles = parsed.titles.map((title) => title.trim()).filter(Boolean).slice(0, 6);
    if (titles.length !== 6) {
      throw new Error("Groq did not return six movie or TV titles. Please try again.");
    }

    return res.status(200).json({ titles });
  } catch (err) {
    console.error("Failed to get Groq recommendations:", err);
    return res.status(502).json({
      error: err instanceof Error ? err.message : "Failed to get recommendations",
    });
  }
}
