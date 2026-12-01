import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

import { BRVM_DATA_CACHE_TAG } from "@/lib/supabase/client";

/**
 * Rafraîchit les données et les pages publiques du dashboard.
 *
 * Appelée par le workflow de collecte après chaque import, avec :
 *   Authorization: Bearer <REVALIDATE_SECRET>
 */

function isAuthorized(request: Request): boolean {
  const secret = process.env.REVALIDATE_SECRET;

  if (!secret) {
    return false;
  }

  const header = request.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);

  return (
    expected.length === received.length &&
    timingSafeEqual(expected, received)
  );
}

export async function POST(request: Request) {
  if (!process.env.REVALIDATE_SECRET) {
    return NextResponse.json(
      { revalidated: false, error: "REVALIDATE_SECRET non configuré." },
      { status: 500 }
    );
  }

  if (!isAuthorized(request)) {
    return NextResponse.json(
      { revalidated: false, error: "Non autorisé." },
      { status: 401 }
    );
  }

  // Données : réponses Supabase étiquetées, expirées immédiatement.
  revalidateTag(BRVM_DATA_CACHE_TAG, { expire: 0 });

  // Pages : toutes les pages sous la mise en page racine.
  revalidatePath("/", "layout");

  return NextResponse.json({
    revalidated: true,
    at: new Date().toISOString(),
  });
}
