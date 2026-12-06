import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { origin, destination } = await req.json();

  if (!origin || !destination) {
    return NextResponse.json({ error: "Missing origin or destination" }, { status: 400 });
  }

  const apiKey = process.env.DISTANCE_MATRIX_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const url = `https://api.distancematrix.ai/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${apiKey}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== "OK") {
      return NextResponse.json({ error: "Distance API error", details: data.status }, { status: 502 });
    }

    const element = data.rows?.[0]?.elements?.[0];
    if (!element || element.status !== "OK") {
      return NextResponse.json({ error: "Route not found" }, { status: 404 });
    }

    const distanceMeters: number = element.distance.value;
    const distanceKm = Math.round(distanceMeters / 1000);

    return NextResponse.json({ distanceKm });
  } catch {
    return NextResponse.json({ error: "Failed to contact distance API" }, { status: 502 });
  }
}
