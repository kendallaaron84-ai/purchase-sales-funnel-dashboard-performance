import { NextResponse } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export const dynamic = "force-dynamic";

// Safe Firestore Admin Initialization Block
if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY!)),
  });
}
const db = getFirestore();

export async function POST(request: Request) {
  try {
    const { userEmail, assetId, requestingDomain } = await request.json();

    if (!userEmail || !assetId) {
      return NextResponse.json(
        { authenticated: false, error: "Missing required identification keys." },
        { status: 400 }
      );
    }

    // 🔍 Query the entitlements database ledger
    const entitlementsRef = db.collection("entitlements");
    const snapshot = await entitlementsRef
      .where("userEmail", "==", userEmail.toLowerCase())
      .where("assetId", "==", assetId)
      .get();

    if (snapshot.empty) {
      // ❌ No record found: Lock the bookshelf slot or return paywall flag
      return NextResponse.json({
        authenticated: false,
        owned: false,
        message: "No valid active entitlement or license key matches this asset query.",
      }, { status: 200 });
    }

    // Extract the valid license data row
    const entitlementData = snapshot.docs[0].data();

    // 🛡️ Security Sanity Check (Optional): Cross-reference domain source if tracking strictly 
    if (requestingDomain && entitlementData.purchaseSource !== requestingDomain) {
      console.warn(`⚠️ Domain cross-match alert: Requested from ${requestingDomain}, purchased via ${entitlementData.purchaseSource}`);
    }

    //  Return signed verification green light parameters to the client site or app
    return NextResponse.json({
      authenticated: true,
      owned: true,
      unlockedAt: entitlementData.unlockedAt.toDate().toISOString(),
      invoiceUrl: entitlementData.stripeInvoiceUrl,
      assetType: entitlementData.type || "digital_book",
      message: "Access Authorization Granted.",
    }, { status: 200 });

  } catch (error: any) {
    console.error("❌ Entitlement verification crash sequence:", error);
    return NextResponse.json({ authenticated: false, error: "Internal server verification breakdown." }, { status: 500 });
  }
}