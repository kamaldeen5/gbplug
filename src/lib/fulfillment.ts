// Central Idempotent Fulfillment Engine
// Ensures that for any payment reference, DataSika is called EXACTLY ONCE.
// Prevents duplicate orders between verify-polling, webhooks, and retries.

import { buyDataBundle, BuyDataResponse } from './datasika';
import { registerOrderEntry } from './order-registry';
import { saveCustomerOrderMetadata } from './paystack';
import { FLEXA_TO_STANDARD_MTN_MAP } from '@/data/bundles';

export interface FulfillOrderParams {
  reference: string;
  productId: string;
  recipient: string;
  serviceType?: string;
  customerCode?: string;
  referralCode?: string;
}

const g = global as unknown as {
  __gbplug_fulfilled_refs__?: Map<string, BuyDataResponse>;
  __gbplug_inflight_refs__?: Map<string, Promise<BuyDataResponse>>;
};

if (!g.__gbplug_fulfilled_refs__) {
  g.__gbplug_fulfilled_refs__ = new Map();
}

if (!g.__gbplug_inflight_refs__) {
  g.__gbplug_inflight_refs__ = new Map();
}


/**
 * Fulfill an order once and only once for a given payment reference.
 * If the reference has already been fulfilled or is currently in flight,
 * it returns the existing order result without sending a second purchase request.
 */
export async function fulfillOrderOnce(params: FulfillOrderParams): Promise<BuyDataResponse> {
  const { reference, productId, recipient, serviceType, customerCode } = params;
  const cleanRef = reference.trim();
  const cleanRecipient = recipient.replace(/\D/g, '');

  if (!cleanRef) {
    throw new Error('Payment reference is required for fulfillment');
  }

  // 1. Check if this reference has ALREADY been dispatched & fulfilled
  if (g.__gbplug_fulfilled_refs__?.has(cleanRef)) {
    console.log(`[Fulfillment] Reference ${cleanRef} already dispatched. Returning cached order.`);
    return g.__gbplug_fulfilled_refs__.get(cleanRef)!;
  }

  // 2. Check if this reference is CURRENTLY in flight (prevents race condition between verify & webhook)
  if (g.__gbplug_inflight_refs__?.has(cleanRef)) {
    console.log(`[Fulfillment] Reference ${cleanRef} is currently in flight. Awaiting existing fulfillment.`);
    return await g.__gbplug_inflight_refs__.get(cleanRef)!;
  }

  // 3. Deterministic Idempotency Key - IDENTICAL across verify, webhook, and cron
  const deterministicKey = `gbplug-paystack-${cleanRef}`;

  const fulfillmentPromise = (async () => {
    try {
      const { getOfficialBundle } = await import('@/data/bundles');
      const officialBundle = getOfficialBundle(productId);
      let effectiveProductId = officialBundle ? officialBundle.productId : productId;

      // Flexa is merged into standard MTN: map any old Flexa productId to standard MTN
      if (FLEXA_TO_STANDARD_MTN_MAP[effectiveProductId]) {
        effectiveProductId = FLEXA_TO_STANDARD_MTN_MAP[effectiveProductId];
      }

      console.log(`[Fulfillment] Dispatching standard bundle for ref ${cleanRef} (Product: ${effectiveProductId}) to ${cleanRecipient}...`);

      // All networks (MTN, Telecel, AirtelTigo) use standard buyDataBundle
      const order = await buyDataBundle({
        productId: effectiveProductId,
        recipient: cleanRecipient,
        idempotencyKey: deterministicKey,
      });

      if (order?.order_id) {
        console.log(`[Fulfillment] Order successfully created with ID: ${order.order_id}`);
        (order as any).recipient = (order as any).recipient || cleanRecipient;
        (order as any).network = (order as any).network || (officialBundle?.network?.toUpperCase() || 'MTN');
        (order as any).bundle_gb = (order as any).bundle_gb || (officialBundle ? parseFloat(officialBundle.data) : undefined);
        (order as any).product_id = (order as any).product_id || effectiveProductId;

        registerOrderEntry({ orderId: order.order_id, recipient: cleanRecipient, reference: cleanRef });
        g.__gbplug_fulfilled_refs__?.set(cleanRef, order);

        // Persist to Paystack customer metadata so it survives across all Vercel lambdas
        const rawStatus = (order.status || '').toLowerCase();
        const isRefunded = rawStatus === 'failed' || rawStatus === 'refunded' || !!(order as any).failure_reason;

        if (customerCode) {
          saveCustomerOrderMetadata(customerCode, cleanRef, {
            orderId: order.order_id,
            status: isRefunded ? 'refunded' : rawStatus || 'processing',
            failureReason: (order as any).failure_reason || (isRefunded ? 'Refunded by DataSika' : null),
          }).catch((err) => console.error('[Fulfillment] Error persisting metadata:', err));
        }

        // Process referral rewards & progression if not refunded
        if (!isRefunded) {
          const bundleGb = (order as any).bundle_gb || (officialBundle ? parseFloat(officialBundle.data) : 0);
          if (bundleGb > 0) {
            import('./referrals').then(({ processReferralForOrder }) => {
              processReferralForOrder({
                buyerPhone: cleanRecipient,
                bundleGb,
                orderId: order.order_id,
                reference: cleanRef,
                referralCode: params.referralCode,
              }).catch((err) => console.error('[Fulfillment] Error processing referral:', err));
            }).catch(() => {});
          }
        }
      }

      return order;
    } catch (dispatchErr: any) {
      // Record failure reason persistently if customerCode is known
      if (customerCode) {
        saveCustomerOrderMetadata(customerCode, cleanRef, {
          status: 'refunded',
          failureReason: dispatchErr.message || 'Dispatch error on DataSika gateway',
        }).catch(() => {});
      }
      throw dispatchErr;
    } finally {
      // Clear in-flight state once settled
      g.__gbplug_inflight_refs__?.delete(cleanRef);
    }
  })();

  g.__gbplug_inflight_refs__?.set(cleanRef, fulfillmentPromise);
  return await fulfillmentPromise;
}
