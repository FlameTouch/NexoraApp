import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { writeClient, client } from "@/sanity/lib/client";
import { COLORS, MATERIALS } from "@/lib/constants/filters";

const FILTER_CONFIG_ID = "filterConfig";

async function ensureFilterConfigExists() {
  const existing = await client.fetch(
    `*[_type == "filterConfig" && _id == $id][0]`,
    { id: FILTER_CONFIG_ID },
  );

  if (!existing) {
    await writeClient.createIfNotExists({
      _id: FILTER_CONFIG_ID,
      _type: "filterConfig",
      materials: MATERIALS.map((m) => ({ _key: m.value, value: m.value, label: m.label })),
      colors: COLORS.map((c) => ({ _key: c.value, value: c.value, label: c.label })),
    });
  }

  return existing;
}

export async function GET() {
  try {
    await ensureFilterConfigExists();

    const config = await client.fetch(
      `*[_type == "filterConfig" && _id == $id][0] {
        materials[] { value, label },
        colors[] { value, label }
      }`,
      { id: FILTER_CONFIG_ID },
    );

    return NextResponse.json(config ?? { materials: [], colors: [] });
  } catch {
    return NextResponse.json({ error: "Failed to fetch filters" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type, value, label } = body;

    if (!type || !value || !label) {
      return NextResponse.json({ error: "Missing required fields: type, value, label" }, { status: 400 });
    }

    if (type !== "material" && type !== "color") {
      return NextResponse.json({ error: "type must be 'material' or 'color'" }, { status: 400 });
    }

    if (!/^[a-z0-9_-]+$/.test(value)) {
      return NextResponse.json(
        { error: "value must be lowercase alphanumeric with hyphens or underscores" },
        { status: 400 },
      );
    }

    if (typeof label !== "string" || !label.trim()) {
      return NextResponse.json({ error: "label is required" }, { status: 400 });
    }

    await ensureFilterConfigExists();

    const field = type === "material" ? "materials" : "colors";

    const existing = await client.fetch(
      `*[_type == "filterConfig" && _id == $id][0].${field}[value == $value]`,
      { id: FILTER_CONFIG_ID, value },
    );

    if (existing) {
      return NextResponse.json({ error: "Item with this value already exists" }, { status: 409 });
    }

    await writeClient
      .patch(FILTER_CONFIG_ID)
      .setIfMissing({ [field]: [] })
      .append(field, [{ _key: value, value, label: label.trim() }])
      .commit();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to add filter item" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { type, value } = body;

    if (!type || !value) {
      return NextResponse.json({ error: "Missing required fields: type, value" }, { status: 400 });
    }

    if (type !== "material" && type !== "color") {
      return NextResponse.json({ error: "type must be 'material' or 'color'" }, { status: 400 });
    }

    const field = type === "material" ? "materials" : "colors";

    await writeClient
      .patch(FILTER_CONFIG_ID)
      .unset([`${field}[_key=="${value}"]`])
      .commit();

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete filter item" }, { status: 500 });
  }
}
