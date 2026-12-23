import { NextRequest, NextResponse } from "next/server";
import { agent, fal } from "../../../../client";
import { verifySession, SESSION_COOKIE } from "../../../lib/auth";

export const runtime = "nodejs";

const allowedModels = [
  "google/nano-banana-2.1",
  "google/nano-banana-2.1/edit",
  "fal-ai/flux/dev",
  "fal-ai/flux/schnell",
  "openai/gpt-image-2",
  "openai/gpt-image-2/edit",
];

const allowedRatios = ["1:1", "4:5", "16:9"];

const imageSizes = {
  "1:1": { width: 1024, height: 1024 },
  "4:5": { width: 1024, height: 1280 },
  "16:9": { width: 1280, height: 720 },
};

export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!verifySession(token)) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const prompt = body?.prompt;
    const model = body?.model ?? "google/nano-banana-2.1";
    const aspectRatio = body?.aspectRatio ?? "1:1";
    const images = body?.images ?? [];

    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Please enter a prompt." },
        { status: 400 }
      );
    }

    if (prompt.length > 4000) {
      return NextResponse.json(
        { error: "Your prompt is too long. Keep it under 4000 characters." },
        { status: 400 }
      );
    }

    if (!Array.isArray(images) || images.length > 1) {
      return NextResponse.json(
        { error: "Please upload only one image at a time." },
        { status: 400 }
      );
    }

    if (
      images.length > 0 &&
      (typeof images[0] !== "string" ||
        !/^data:image\/(png|jpeg|jpg|webp);base64,/.test(images[0]))
    ) {
      return NextResponse.json(
        { error: "Please upload a valid PNG, JPEG, or WebP image." },
        { status: 400 }
      );
    }

    if (images.length > 0 && images[0].length > 10_000_000) {
      return NextResponse.json(
        { error: "The uploaded image is too large. Please use a smaller image." },
        { status: 400 }
      );
    }

    if (!allowedModels.includes(model)) {
      return NextResponse.json(
        { error: "Selected image model is not supported." },
        { status: 400 }
      );
    }

    if (!allowedRatios.includes(aspectRatio)) {
      return NextResponse.json(
        { error: "Selected aspect ratio is not supported." },
        { status: 400 }
      );
    }

    const isNanoBanana =
    model === "google/nano-banana-2.1" ||
    model === "google/nano-banana-2.1/edit";

    type GenerationField = {
      value:
        | string
        | number
        | boolean
        | string[]
        | { width: number; height: number };
      sourceEndpointId: string;
      label: string;
    };

    const generationField: Record<string, GenerationField> = isNanoBanana
      ? {
          aspect_ratio: {
            value: aspectRatio,
            sourceEndpointId: model,
            label: "Aspect Ratio",
          },
        }
      : {
          image_size: {
            value: imageSizes[aspectRatio as keyof typeof imageSizes],
            sourceEndpointId: model,
            label: "Image Size",
          },
        };
    
    const isEditing =
      model === "google/nano-banana-2.1/edit" ||
      model === "openai/gpt-image-2/edit";

    if (isEditing && images.length !== 1) {
      return NextResponse.json(
        { error: "Please upload one image to use the AI Image Editor." },
        { status: 400 }
      );
    }

    
    if (isEditing) {
      const editResponse = await fal.subscribe(model, {
        input: isNanoBanana
          ? {
              prompt: prompt.trim(),
              image_urls: [images[0]],
              aspect_ratio: aspectRatio,
              resolution: "1K",
              num_images: 1,
            }
          : {
              prompt: prompt.trim(),
              image_urls: [images[0]],
              image_size: imageSizes[
                aspectRatio as keyof typeof imageSizes
              ],
              quality: "medium",
            },
      });

      const editData = editResponse.data as {
        images: {
          url: string;
          content_type?: string | null;
        }[];
        description?: string;
      };

      const editedImages = editData.images;

      return NextResponse.json({
        status: "completed",
        outputText: editData.description ?? "",
        artifacts: [
          {
            media_type: editedImages[0]?.content_type ?? "image/png",
            files: editedImages.map((image) => ({
              url: image.url,
              mime_type: image.content_type ?? "image/png",
            })),
          },
        ],
        pendingInputs: null,
        error: null,
      });
    }
    
    const response = await agent.run({
      input: prompt.trim(),
      fal: {
        generation_settings_overrides: {
          groups: {
            "text-to-image": {
              model,
              fields: generationField,
            },
          },
        },
      },
    });

    return NextResponse.json({
      status: response.status,
      outputText: response.output_text ?? "",
      artifacts: response.artifacts ?? [],
      pendingInputs: response.pending_inputs ?? null,
      error: response.error ?? null,
    });
  } catch (error) {
    console.error("Creova chat API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while processing your request." },
      { status: 500 }
    );
  }
}