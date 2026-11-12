import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminToken } from '@/lib/adminAuth';
import { getAllReferrersAdmin, reconcileAllReferrals } from '@/lib/referrals';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();

    if (!verifyAdminToken(token)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const shouldReconcile = req.nextUrl.searchParams.get('reconcile') === 'true';
    if (shouldReconcile) {
      await reconcileAllReferrals();
    }

    const data = await getAllReferrersAdmin();

    return NextResponse.json({
      success: true,
      ...data,
    });
  } catch (err: any) {
    console.error('[Admin Referrals API Error]:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to fetch referral data' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();

    if (!verifyAdminToken(token)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const result = await reconcileAllReferrals();
    const data = await getAllReferrersAdmin();

    return NextResponse.json({
      success: true,
      reconciliation: result,
      ...data,
    });
  } catch (err: any) {
    console.error('[Admin Referrals Reconcile Error]:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to reconcile referral data' },
      { status: 500 }
    );
  }
}

