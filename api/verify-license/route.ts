import { NextResponse } from "next/server";
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export const dynamic = "force-dynamic";

// 🔐 Safe Admin Initialization check for the API route context
if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY!)),
  });
}
const db = getFirestore();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { licenseKey, domain, productType } = body;

    // 1. Hard Validation Input Checks
    if (!licenseKey || !domain || !productType) {
      return NextResponse.json(
        { verified: false, message: "Missing required validation parameters." },
        { status: 400 }
      );
    }

    // 2. Production Firestore Query Match Matrix
    // Queries the 'licenses' collection we established in the roadmap schema
    const licensesRef = db.collection("licenses");
    const snapshot = await licensesRef.where("licenseKey", "==", licenseKey).get();

    if (snapshot.empty) {
      return NextResponse.json(
        { verified: false, message: "Invalid license key structure or key does not exist." }, 
        { status: 404 }
      );
    }

    const licenseDoc = snapshot.docs[0];
    const licenseData = licenseDoc.data();

    // 3. Status and Domain Alignment Enforcement
    if (licenseData.status !== "active") {
      return NextResponse.json(
        { verified: false, message: "License has been suspended or revoked." }, 
        { status: 403 }
      );
    }

    // Strict security domain matching to protect your software extensions
    if (licenseData.associatedWebsite !== domain) {
      return NextResponse.json(
        { verified: false, message: "Domain mismatch allocation detected. License key belongs to another host." }, 
        { status: 403 }
      );
    }

    return NextResponse.json({
      verified: true,
      message: "License signature verified successfully.",
      tier: licenseData.tier || "standard",
      productType: licenseData.productType || productType
    });

  } catch (error: any) {
    console.error("❌ License validation engine error:", error);
    return NextResponse.json(
      { verified: false, message: "Internal authentication server fault." },
      { status: 500 }
    );
  }
}