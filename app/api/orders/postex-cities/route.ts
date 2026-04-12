// app/api/orders/postex-cities/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const token = process.env.POSTEX_TOKEN;

    if (!token) {
      console.error("[POSTEX CITIES] POSTEX_TOKEN is not set");
      return NextResponse.json(
        { success: false, cities: [], error: "Token missing" },
        { status: 500 },
      );
    }

    const res = await fetch(
      "https://api.postex.pk/services/integration/api/order/v2/get-operational-city?operationalCityType=delivery",
      { headers: { token } },
    );

    const data = await res.json();
    console.log(
      "[POSTEX CITIES] statusCode:",
      data.statusCode,
      "| statusMessage:",
      data.statusMessage,
      "| cities count:",
      data.dist?.length,
    );

    if (data.statusCode !== "200") {
      console.error("[POSTEX CITIES] API error:", data);
      return NextResponse.json({ success: false, cities: [] }, { status: 500 });
    }

    const cities: string[] = data.dist
      .filter(
        (c: any) => c.isDeliveryCity === "true" || c.isDeliveryCity === true,
      )
      .map((c: any) => c.operationalCityName as string)
      .sort((a: string, b: string) => a.localeCompare(b));

    return NextResponse.json(
      { success: true, cities },
      {
        headers: { "Cache-Control": "s-maxage=86400, stale-while-revalidate" },
      },
    );
  } catch (error: any) {
    console.error("[POSTEX CITIES] Exception:", error.message);
    return NextResponse.json({ success: false, cities: [] }, { status: 500 });
  }
}
