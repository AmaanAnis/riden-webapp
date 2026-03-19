const POSTEX_BASE = "https://api.postex.pk/services/integration/api/order";
const POSTEX_TOKEN = process.env.POSTEX_TOKEN!;

// Called when a COD order is placed
export async function createPostExOrder(order: {
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  totalAmount: number;
  items: number;
}) {
  try {
    const res = await fetch(`${POSTEX_BASE}/v3/create-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        token: POSTEX_TOKEN,
      },
      body: JSON.stringify({
        orderRefNumber: String(order.orderNumber),
        invoicePayment: order.totalAmount,
        customerName: order.customerName,
        customerPhone: order.customerPhone, // format: 03xxxxxxxxx
        deliveryAddress: order.deliveryAddress,
        cityName: order.city,
        invoiceDivision: 1,
        items: order.items,
        orderType: "Normal",
        pickupAddressCode: process.env.POSTEX_PICKUP_ADDRESS_CODE,
      }),
    });

    const data = await res.json();

    if (data.statusCode === "200") {
      return {
        success: true,
        trackingNumber: data.dist.trackingNumber, // e.g. "CX-12345678"
      };
    }
    return { success: false, error: data.statusMessage };
  } catch (error: any) {
    console.error("PostEx create order error:", error);
    return { success: false, error: error.message };
  }
}

// Track a shipment by PostEx tracking number
export async function trackPostExOrder(trackingNumber: string) {
  try {
    const res = await fetch(`${POSTEX_BASE}/v1/track-order/${trackingNumber}`, {
      headers: { token: POSTEX_TOKEN },
    });

    const data = await res.json();
    if (data.statusCode === "200") {
      return {
        success: true,
        status: data.dist.transactionStatus,
        history: data.dist.transactionStatusHistory || [],
      };
    }
    return { success: false };
  } catch (error) {
    return { success: false };
  }
}

// Cancel a PostEx shipment
export async function cancelPostExOrder(trackingNumber: string) {
  try {
    const res = await fetch(`${POSTEX_BASE}/v1/cancel-order`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        token: POSTEX_TOKEN,
      },
      body: JSON.stringify({ trackingNumber }),
    });
    return res.status === 200;
  } catch {
    return false;
  }
}
