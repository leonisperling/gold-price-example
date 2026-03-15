import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.GOLD_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "GOLD_API_KEY is not set" },
      { status: 500 }
    );
  }

  const response = await fetch("https://www.goldapi.io/api/XAU/EUR", {
    headers: {
      "x-access-token": apiKey,
      "Content-Type": "application/json",
    },
    next: { revalidate: 86400 }, // cache for 24 hours
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: "Failed to fetch gold price" },
      { status: response.status }
    );
  }

  const data = await response.json();
  return NextResponse.json(data);
}
