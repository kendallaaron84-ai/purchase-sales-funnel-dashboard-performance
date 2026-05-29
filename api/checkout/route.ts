import { NextResponse } from "next/server";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "mock_key", {
  apiVersion: "2025-01-27.accredited",
});

export async function POST(request: Request) {
  try {
    const { assetId, userEmail, originDomain } = await request.json();

    // Create Stripe Checkout Session with our required KOBA metadata
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Audiobook Release: ${assetId.replace(/_/g, " ").toUpperCase()}`,
            },
            unit_amount: 1499, // $14.99
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      customer_email: userEmail,
      success_url: `${originDomain}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${originDomain}/pricing`,
      metadata: {
        koba_asset_id: assetId,
        user_email: userEmail,
        origin_domain: originDomain,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error("❌ Checkout Session Generation Error:", error.message);
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}