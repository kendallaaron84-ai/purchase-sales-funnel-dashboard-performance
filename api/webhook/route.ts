import { NextResponse } from "next/server";
import Stripe from "stripe";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

export const dynamic = "force-dynamic";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "mock_key_for_compilation", {
  apiVersion: "2025-01-27.accredited",
});

let db: any = null;

try {
  if (!getApps().length) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    // Auto-replace literal escaped '\n' marks into true system formatting line breaks
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
      console.error("⚠️ LOCAL SYSTEM WARNING: Missing one or more broken key config mappings in .env.local");
    } else {
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
      console.log("🔥 Firebase Admin SDK initialized cleanly with separated token mapping.");
    }
  }
  
  if (getApps().length) {
    db = getFirestore();
  }
} catch (initError: any) {
  console.error("❌ CRITICAL: Firebase Admin initialization failure:", initError.message);
}

export async function POST(request: Request) {
  const body = await request.text();
  let event: Stripe.Event;

  try {
    event = JSON.parse(body);
  } catch (err: any) {
    console.error(`❌ JSON Parsing Error: ${err.message}`);
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const assetId = session.metadata?.koba_asset_id;
    const userEmail = session.customer_details?.email || session.metadata?.user_email;
    const authorDomain = session.metadata?.origin_domain;

    if (!assetId || !userEmail) {
      console.error("❌ Transaction Dropped: Missing metadata configurations inside Stripe payload.");
      return NextResponse.json({ error: "Missing metadata parameters" }, { status: 400 });
    }

    if (!db) {
      console.error("❌ Database Connection Blocked: Firebase Admin SDK is offline.");
      return NextResponse.json({ error: "Database offline" }, { status: 503 });
    }

    try {
      const usersRef = db.collection("readers");
      const userSnapshot = await usersRef.where("email", "==", userEmail.toLowerCase()).get();
      
      let readerId: string;
      if (userSnapshot.empty) {
        const newUserRef = await usersRef.add({
          email: userEmail.toLowerCase(),
          createdAt: Timestamp.now(),
          originSite: authorDomain,
        });
        readerId = newUserRef.id;
        console.log(`👤 Firestore: Created brand new Reader record profile: ${readerId}`);
      } else {
        readerId = userSnapshot.docs[0].id;
        console.log(`🔄 Firestore: Identified returning Reader footprint: ${readerId}`);
      }

      await db.collection("entitlements").add({
        readerId: readerId,
        userEmail: userEmail.toLowerCase(),
        assetId: assetId,
        purchaseSource: authorDomain,
        stripeSessionId: session.id,
        stripeInvoiceUrl: null,
        unlockedAt: Timestamp.now(),
        type: "digital_book",
      });
      console.log(`✅ SUCCESS: Asset ${assetId} logged cleanly into user entitlements Firestore profile!`);
    } catch (dbError: any) {
      console.error("❌ Firestore Engine Transaction Crash:", dbError.message);
      return NextResponse.json({ error: "Database transaction failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}