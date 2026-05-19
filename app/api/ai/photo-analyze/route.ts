import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import {
  PhotoAnalysisSchema,
  PhotoAnalyzeRequestSchema,
} from "@/lib/ai/schema";
import { SYSTEM_PROMPT, buildUserMessageText } from "@/lib/ai/prompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODEL = "claude-opus-4-7";

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "AI features are not configured on this server.", retryable: false },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be JSON.", retryable: false },
      { status: 400 },
    );
  }

  const parsed = PhotoAnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid request payload.",
        retryable: false,
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }
  const { imageBase64, mediaType, priorImageBase64, priorMediaType, context } =
    parsed.data;

  const client = new Anthropic();

  const userContent: Anthropic.ContentBlockParam[] = [];
  if (priorImageBase64 && priorMediaType && context.hasPriorPhoto) {
    userContent.push({
      type: "text",
      text: `Prior photo (from ${context.priorPhotoDaysAgo ?? "?"} days ago):`,
    });
    userContent.push({
      type: "image",
      source: {
        type: "base64",
        media_type: priorMediaType,
        data: priorImageBase64,
      },
    });
    userContent.push({ type: "text", text: "Today's photo:" });
  }
  userContent.push({
    type: "image",
    source: { type: "base64", media_type: mediaType, data: imageBase64 },
  });
  userContent.push({ type: "text", text: buildUserMessageText(context) });

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: 1500,
      thinking: { type: "disabled" },
      system: [
        {
          type: "text",
          text: SYSTEM_PROMPT,
          cache_control: { type: "ephemeral" },
        },
      ],
      messages: [{ role: "user", content: userContent }],
    });

    const textBlock = response.content.find(
      (b): b is Anthropic.TextBlock => b.type === "text",
    );
    if (!textBlock) {
      return NextResponse.json(
        { error: "Model returned no text content.", retryable: true },
        { status: 502 },
      );
    }

    const jsonText = extractJson(textBlock.text);
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonText);
    } catch {
      return NextResponse.json(
        {
          error:
            "Model returned a response that wasn't valid JSON. Try again.",
          retryable: true,
        },
        { status: 502 },
      );
    }

    const analysisParse = PhotoAnalysisSchema.safeParse(parsedJson);
    if (!analysisParse.success) {
      return NextResponse.json(
        {
          error:
            "Model returned JSON that didn't match the expected schema. Try again.",
          retryable: true,
          details: analysisParse.error.flatten(),
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      analysis: analysisParse.data,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
        cache_creation_input_tokens:
          response.usage.cache_creation_input_tokens ?? 0,
        cache_read_input_tokens:
          response.usage.cache_read_input_tokens ?? 0,
      },
    });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "Server API key is invalid.", retryable: false },
        { status: 503 },
      );
    }
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        {
          error: "Rate limited — please try again in a moment.",
          retryable: true,
        },
        { status: 429 },
      );
    }
    if (err instanceof Anthropic.BadRequestError) {
      return NextResponse.json(
        {
          error: `Bad request to Anthropic: ${err.message}`,
          retryable: false,
        },
        { status: 400 },
      );
    }
    if (err instanceof Anthropic.APIError) {
      return NextResponse.json(
        {
          error: `Anthropic API error (${err.status ?? "unknown"}).`,
          retryable: (err.status ?? 0) >= 500,
        },
        { status: 502 },
      );
    }
    return NextResponse.json(
      { error: "Unexpected server error.", retryable: true },
      { status: 500 },
    );
  }
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first !== -1 && last > first) return trimmed.slice(first, last + 1);
  return trimmed;
}
