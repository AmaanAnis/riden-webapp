import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

interface OrderEmailData {
  orderId: string;
  orderNumber: number;
  customerName: string;
  customerEmail: string;
  items: { title: string; quantity: number; totalPrice: number }[];
  totalAmount: number;
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    country: string;
    phone: string;
  };
  paymentMethod: string;
  shippingFee: number;
}

// ── Customer confirmation email ──
export async function sendOrderConfirmationEmail(data: OrderEmailData) {
  const itemRows = data.items
    .map(
      (item) => `
            <tr>
                <td style="padding:10px 12px;border-bottom:1px solid #1c1006;color:#d4a76a;">${item.title}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #1c1006;color:#a1a1aa;text-align:center;">${item.quantity}</td>
                <td style="padding:10px 12px;border-bottom:1px solid #1c1006;color:#f59e0b;text-align:right;font-weight:700;">Rs.${item.totalPrice.toFixed(2)}</td>
            </tr>`,
    )
    .join("");

  await transporter.sendMail({
    from: `"Riden Books" <${process.env.GMAIL_USER}>`,
    to: data.customerEmail,
    subject: `Order Confirmed — #${data.orderNumber} | Riden Books`,
    html: `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:0;background:#09090b;font-family:'Segoe UI',sans-serif;">
            <div style="max-width:560px;margin:40px auto;background:#18181b;border:1px solid #3b1a08;border-radius:16px;overflow:hidden;">

                <!-- Header -->
                <div style="background:linear-gradient(135deg,#7f1d1d,#92400e);padding:32px 32px 24px;">
                    <h1 style="margin:0;color:#fde68a;font-size:24px;font-weight:900;letter-spacing:-0.5px;">Riden Books</h1>
                    <p style="margin:8px 0 0;color:#fcd34d;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">Order Confirmed ✓</p>
                </div>

                <!-- Body -->
                <div style="padding:32px;">
                    <p style="color:#d4a76a;font-size:15px;margin:0 0 6px;">Hi <strong style="color:#fde68a;">${data.customerName}</strong>,</p>
                    <p style="color:#71717a;font-size:14px;margin:0 0 24px;">Your order has been placed successfully. You'll receive it within 5-7 business days!</p>

                    <!-- Order Number Banner -->
                    <div style="background:linear-gradient(135deg,#1c0a00,#0f0a00);border:1px solid #78350f;border-radius:10px;padding:14px 20px;margin-bottom:20px;text-align:center;">
                        <p style="color:#a16207;font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin:0 0 4px;">Your Order Number</p>
                        <p style="color:#fbbf24;font-size:36px;font-weight:900;margin:0;letter-spacing:-1px;">#${data.orderNumber}</p>
                        <p style="color:#52525b;font-size:10px;margin:6px 0 0;font-family:monospace;">Ref: ${data.orderId.slice(-8).toUpperCase()}</p>
                    </div>

                    <!-- Items Table -->
                    <div style="background:#09090b;border:1px solid #3b1a08;border-radius:10px;padding:16px 16px 8px;margin-bottom:24px;">
                        <table style="width:100%;border-collapse:collapse;">
                            <thead>
                                <tr>
                                    <th style="padding:8px 12px;color:#52525b;font-size:11px;text-align:left;text-transform:uppercase;letter-spacing:1px;">Book</th>
                                    <th style="padding:8px 12px;color:#52525b;font-size:11px;text-align:center;text-transform:uppercase;letter-spacing:1px;">Qty</th>
                                    <th style="padding:8px 12px;color:#52525b;font-size:11px;text-align:right;text-transform:uppercase;letter-spacing:1px;">Total</th>
                                </tr>
                            </thead>
                            <tbody>${itemRows}</tbody>
                        </table>
                        <div style="border-top:1px solid #3b1a08;margin-top:12px;padding-top:12px;">
                            <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                                <span style="color:#71717a;font-size:13px;">Subtotal</span>
                                <span style="color:#a1a1aa;font-size:13px;">Rs.${(data.totalAmount - data.shippingFee).toFixed(2)}</span>
                            </div>
                            <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                                <span style="color:#71717a;font-size:13px;">Shipping</span>
                                <span style="color:${data.shippingFee === 0 ? "#4ade80" : "#a1a1aa"};font-size:13px;font-weight:600;">${data.shippingFee === 0 ? "Free" : `Rs.${data.shippingFee.toFixed(2)}`}</span>
                            </div>
                            <div style="display:flex;justify-content:space-between;border-top:1px solid #3b1a08;padding-top:8px;margin-top:4px;">
                                <span style="color:#fde68a;font-size:15px;font-weight:900;">Total</span>
                                <span style="color:#fbbf24;font-size:18px;font-weight:900;">Rs.${data.totalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Shipping Address -->
                    <div style="background:#09090b;border:1px solid #3b1a08;border-radius:10px;padding:16px;margin-bottom:24px;">
                        <p style="color:#a16207;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 10px;">Shipping To</p>
                        <p style="color:#d4a76a;margin:0;font-size:14px;line-height:1.8;">
                            ${data.shippingAddress.address}<br/>
                            ${data.shippingAddress.city}, ${data.shippingAddress.state}<br/>
                            ${data.shippingAddress.country}<br/>
                            <span style="color:#71717a;">${data.shippingAddress.phone}</span>
                        </p>
                    </div>

                    <p style="color:#71717a;font-size:12px;margin:0;text-align:center;">
                        Payment: <span style="color:#d4a76a;text-transform:capitalize;">${data.paymentMethod.replace(/_/g, " ")}</span>
                    </p>
                </div>

                <!-- Footer -->
                <div style="background:#09090b;border-top:1px solid #3b1a08;padding:20px 32px;text-align:center;">
                    <p style="color:#3f3f46;font-size:12px;margin:0;">© ${new Date().getFullYear()} Riden Books · Thank you for your order</p>
                </div>
            </div>
        </body>
        </html>`,
  });
}

// ── Owner notification email ──
export async function sendOwnerNotificationEmail(data: OrderEmailData) {
  await transporter.sendMail({
    from: `"Riden Orders" <${process.env.GMAIL_USER}>`,
    to: process.env.OWNER_EMAIL!,
    subject: `🛍️ New Order #${data.orderNumber} — Rs.${data.totalAmount.toFixed(2)}`,
    html: `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:0;background:#09090b;font-family:'Segoe UI',sans-serif;">
            <div style="max-width:560px;margin:40px auto;background:#18181b;border:1px solid #3b1a08;border-radius:16px;overflow:hidden;">

                <!-- Header -->
                <div style="background:linear-gradient(135deg,#7f1d1d,#92400e);padding:28px 32px;">
                    <p style="color:#fcd34d;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin:0 0 6px;">New Order Received</p>
                    <h1 style="margin:0;color:#fde68a;font-size:36px;font-weight:900;letter-spacing:-1px;">#${data.orderNumber}</h1>
                    <p style="color:#fbbf24;margin:6px 0 0;font-size:22px;font-weight:700;">Rs.${data.totalAmount.toFixed(2)}</p>
                    <p style="color:#a16207;margin:4px 0 0;font-size:11px;font-family:monospace;">Ref: ${data.orderId.slice(-8).toUpperCase()}</p>
                </div>

                <!-- Customer Details -->
                <div style="padding:32px;">
                    <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
                        <tr>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#71717a;font-size:13px;width:35%;">Customer</td>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#d4a76a;font-size:13px;font-weight:600;">${data.customerName}</td>
                        </tr>
                        <tr>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#71717a;font-size:13px;">Email</td>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#d4a76a;font-size:13px;">${data.customerEmail}</td>
                        </tr>
                        <tr>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#71717a;font-size:13px;">Phone</td>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#d4a76a;font-size:13px;">${data.shippingAddress.phone}</td>
                        </tr>
                        <tr>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#71717a;font-size:13px;">City</td>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#d4a76a;font-size:13px;">${data.shippingAddress.city}, ${data.shippingAddress.state}</td>
                        </tr>
                        <tr>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#71717a;font-size:13px;">Address</td>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#d4a76a;font-size:13px;">${data.shippingAddress.address}, ${data.shippingAddress.country}</td>
                        </tr>
                        <tr>
                            <td style="padding:10px 0;color:#71717a;font-size:13px;">Payment</td>
                            <td style="padding:10px 0;color:#f59e0b;font-size:13px;font-weight:700;text-transform:capitalize;">${data.paymentMethod.replace(/_/g, " ")}</td>
                        </tr>
                    </table>

                    <!-- Items -->
                    <div style="background:#09090b;border:1px solid #3b1a08;border-radius:10px;padding:16px;">
                        <p style="color:#a16207;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px;">Items Ordered</p>
                        ${data.items
                          .map(
                            (item) => `
                            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #1c1006;">
                                <span style="color:#d4a76a;font-size:13px;">${item.title} <span style="color:#52525b;">×${item.quantity}</span></span>
                                <span style="color:#f59e0b;font-size:13px;font-weight:700;white-space:nowrap;padding-left:12px;">Rs.${item.totalPrice.toFixed(2)}</span>
                            </div>
                        `,
                          )
                          .join("")}
                        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #1c1006;">
                            <span style="color:#71717a;font-size:13px;">Shipping</span>
                            <span style="color:${data.shippingFee === 0 ? "#4ade80" : "#f59e0b"};font-size:13px;font-weight:600;">${data.shippingFee === 0 ? "Free" : `Rs.${data.shippingFee.toFixed(2)}`}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #1c1006;">
                            <span style="color:#71717a;font-size:13px;">Shipping</span>
                            <span style="color:${data.shippingFee === 0 ? "#4ade80" : "#f59e0b"};font-size:13px;font-weight:600;">${data.shippingFee === 0 ? "Free" : `Rs.${data.shippingFee.toFixed(2)}`}</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;">
                            <span style="color:#fde68a;font-weight:900;font-size:15px;">Total</span>
                            <span style="color:#fbbf24;font-weight:900;font-size:20px;">Rs.${data.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>`,
  });
}

// ── Order status update email ──
export interface StatusUpdateEmailData {
  orderId: string;
  orderNumber: number;
  customerName: string;
  customerEmail: string;
  status: string;
}

const statusEmailConfig: Record<
  string,
  { emoji: string; title: string; message: string; color: string }
> = {
  pending: {
    emoji: "⏳",
    title: "Order Received",
    message: "Your order has been received and is being processed.",
    color: "#f59e0b",
  },
  shipped: {
    emoji: "🚚",
    title: "Order Shipped",
    message:
      "Great news! Your order is on its way and will arrive within 2-5 business days.",
    color: "#f59e0b",
  },
  delivered: {
    emoji: "✅",
    title: "Order Delivered",
    message:
      "Your order has been delivered successfully. We hope you enjoy your books!",
    color: "#4ade80",
  },
  cancelled: {
    emoji: "❌",
    title: "Order Cancelled",
    message:
      "Your order has been cancelled. If you have any questions, please contact us on WhatsApp.",
    color: "#f87171",
  },
};

export async function sendOrderStatusUpdateEmail(data: StatusUpdateEmailData) {
  const config = statusEmailConfig[data.status] || {
    emoji: "📦",
    title: "Order Update",
    message: `Your order status has been updated to: ${data.status}`,
    color: "#f59e0b",
  };

  await transporter.sendMail({
    from: `"Riden Books" <${process.env.GMAIL_USER}>`,
    to: data.customerEmail,
    subject: `${config.emoji} Order #${data.orderNumber} — ${config.title} | Riden Books`,
    html: `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:0;background:#09090b;font-family:'Segoe UI',sans-serif;">
            <div style="max-width:560px;margin:40px auto;background:#18181b;border:1px solid #3b1a08;border-radius:16px;overflow:hidden;">
 
                <!-- Header -->
                <div style="background:linear-gradient(135deg,#7f1d1d,#92400e);padding:32px 32px 24px;">
                    <h1 style="margin:0;color:#fde68a;font-size:24px;font-weight:900;letter-spacing:-0.5px;">Riden Books</h1>
                    <p style="margin:8px 0 0;color:#fcd34d;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">${config.emoji} ${config.title}</p>
                </div>
 
                <!-- Body -->
                <div style="padding:32px;">
                    <p style="color:#d4a76a;font-size:15px;margin:0 0 6px;">Hi <strong style="color:#fde68a;">${data.customerName}</strong>,</p>
                    <p style="color:#71717a;font-size:14px;margin:0 0 24px;">${config.message}</p>
 
                    <!-- Order Number Banner -->
                    <div style="background:linear-gradient(135deg,#1c0a00,#0f0a00);border:1px solid #78350f;border-radius:10px;padding:14px 20px;margin-bottom:24px;text-align:center;">
                        <p style="color:#a16207;font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin:0 0 4px;">Order Number</p>
                        <p style="color:#fbbf24;font-size:36px;font-weight:900;margin:0;letter-spacing:-1px;">#${data.orderNumber}</p>
                        <p style="color:#52525b;font-size:10px;margin:6px 0 0;font-family:monospace;">Ref: ${data.orderId.slice(-8).toUpperCase()}</p>
                    </div>
 
                    <!-- Status Badge -->
                    <div style="text-align:center;margin-bottom:24px;">
                        <span style="display:inline-block;background:${config.color}18;border:1px solid ${config.color}40;color:${config.color};font-size:13px;font-weight:700;padding:8px 20px;border-radius:999px;text-transform:capitalize;letter-spacing:1px;">
                            ${config.emoji} ${config.title}
                        </span>
                    </div>
 
                    <!-- Track Order CTA -->
                    <div style="text-align:center;margin-bottom:24px;">
                        <a href="${process.env.NEXT_PUBLIC_URL}/track-order" style="display:inline-block;background:linear-gradient(135deg,#7f1d1d,#92400e);color:#fde68a;font-size:13px;font-weight:700;padding:12px 28px;border-radius:10px;text-decoration:none;letter-spacing:0.5px;">
                            Track Your Order →
                        </a>
                    </div>
 
                    <p style="color:#71717a;font-size:12px;margin:0;text-align:center;">
                        Questions? <a href="https://wa.me/923713169155" style="color:#d4a76a;text-decoration:none;">Contact us on WhatsApp</a>
                    </p>
                </div>
 
                <!-- Footer -->
                <div style="background:#09090b;border-top:1px solid #3b1a08;padding:20px 32px;text-align:center;">
                    <p style="color:#3f3f46;font-size:12px;margin:0;">© ${new Date().getFullYear()} Riden Books · You are receiving this because you placed an order with us</p>
                </div>
            </div>
        </body>
        </html>`,
  });
}
