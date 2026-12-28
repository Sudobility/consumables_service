import { describe, expect, it } from "vitest";
import { RevenueCatClient } from "../src/helpers/RevenueCatClient";

describe("RevenueCat non-subscription receipts", () => {
  const client = new RevenueCatClient({
    apiKey: "test-only",
    fetch: async () =>
      Response.json({
        subscriber: {
          non_subscriptions: {
            credits: [
              {
                id: "rc-credit-receipt",
                store_transaction_id: "store-credit-receipt",
                purchase_date: "2026-01-01T00:00:00Z",
                store: "app_store",
              },
            ],
          },
        },
      }),
  });

  it.each(["rc-credit-receipt", "store-credit-receipt"])(
    "uses the same store transaction for lookup by %s",
    async receipt => {
      expect(
        await client.findCustomerPurchase("buyer", receipt, "credits")
      ).toMatchObject({
        transaction_id: "store-credit-receipt",
        revenuecat_id: "rc-credit-receipt",
      });
    }
  );

  it("requires a receipt on the requested product", async () => {
    expect(
      await client.findCustomerPurchase(
        "buyer",
        "store-credit-receipt",
        "other"
      )
    ).toBeNull();
  });
});
