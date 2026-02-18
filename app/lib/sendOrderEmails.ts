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

  // Replace resend.emails.send(...) with:
  await transporter.sendMail({
    from: `"Redin Books" <${process.env.GMAIL_USER}>`,
    to: data.customerEmail,
    subject: `Order Confirmed #${data.orderId.slice(-8).toUpperCase()}`,
    html: `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:0;background:#09090b;font-family:'Segoe UI',sans-serif;">
            <div style="max-width:560px;margin:40px auto;background:#18181b;border:1px solid #3b1a08;border-radius:16px;overflow:hidden;">
                <!-- Header -->
                <div style="background:linear-gradient(135deg,#7f1d1d,#92400e);padding:32px 32px 24px;">
                    <h1 style="margin:0;color:#fde68a;font-size:24px;font-weight:900;letter-spacing:-0.5px;">Redin Books</h1>
                    <p style="margin:8px 0 0;color:#fcd34d;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">Order Confirmed ✓</p>
                </div>

                <!-- Body -->
                <div style="padding:32px;">
                    <p style="color:#d4a76a;font-size:15px;margin:0 0 6px;">Hi <strong style="color:#fde68a;">${data.customerName}</strong>,</p>
                    <p style="color:#71717a;font-size:14px;margin:0 0 24px;">Your order has been placed successfully. We'll notify you when it ships!</p>

                    <div style="background:#09090b;border:1px solid #3b1a08;border-radius:10px;padding:16px 16px 8px;margin-bottom:24px;">
                        <p style="color:#a16207;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px;">Order #${data.orderId.slice(-8).toUpperCase()}</p>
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
                        <div style="border-top:1px solid #3b1a08;margin-top:12px;padding-top:12px;display:flex;justify-content:space-between;">
                            <span style="color:#71717a;font-size:13px;">Shipping</span>
                            <span style="color:#f59e0b;font-size:13px;font-weight:700;">Free</span>
                        </div>
                        <div style="display:flex;justify-content:space-between;margin-top:8px;">
                            <span style="color:#fde68a;font-size:15px;font-weight:900;">Total</span>
                            <span style="color:#fbbf24;font-size:18px;font-weight:900;">Rs.${data.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>

                    <!-- Shipping Address -->
                    <div style="background:#09090b;border:1px solid #3b1a08;border-radius:10px;padding:16px;margin-bottom:24px;">
                        <p style="color:#a16207;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 10px;">Shipping To</p>
                        <p style="color:#d4a76a;margin:0;font-size:14px;line-height:1.7;">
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
                    <p style="color:#3f3f46;font-size:12px;margin:0;">© 2025 Redin Books · Thank you for your order</p>
                </div>
            </div>
        </body>
        </html>`,
  });
}

// ── Owner notification email ──
export async function sendOwnerNotificationEmail(data: OrderEmailData) {
  const itemList = data.items
    .map(
      (item) =>
        `• ${item.title} × ${item.quantity} — Rs.${item.totalPrice.toFixed(2)}`,
    )
    .join("\n");

  // Replace resend.emails.send(...) with:
  await transporter.sendMail({
    from: `"Redin Books" <${process.env.GMAIL_USER}>`,
    to: data.customerEmail,
    subject: `Order Confirmed #${data.orderId.slice(-8).toUpperCase()}`,
    html: `
        <!DOCTYPE html>
        <html>
        <body style="margin:0;padding:0;background:#09090b;font-family:'Segoe UI',sans-serif;">
            <div style="max-width:560px;margin:40px auto;background:#18181b;border:1px solid #3b1a08;border-radius:16px;overflow:hidden;">
                <div style="background:linear-gradient(135deg,#7f1d1d,#92400e);padding:28px 32px;">
                    <p style="color:#fcd34d;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;margin:0 0 6px;">New Order Received</p>
                    <h1 style="margin:0;color:#fde68a;font-size:28px;font-weight:900;">Rs.${data.totalAmount.toFixed(2)}</h1>
                    <p style="color:#fbbf24;margin:4px 0 0;font-size:13px;">Order #${data.orderId.slice(-8).toUpperCase()}</p>
                </div>

                <div style="padding:32px;">
                    <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
                        <tr>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#71717a;font-size:13px;width:40%;">Customer</td>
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
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#71717a;font-size:13px;">Payment</td>
                            <td style="padding:10px 0;border-bottom:1px solid #27272a;color:#f59e0b;font-size:13px;font-weight:700;text-transform:capitalize;">${data.paymentMethod.replace(/_/g, " ")}</td>
                        </tr>
                        <tr>
                            <td style="padding:10px 0;color:#71717a;font-size:13px;">Address</td>
                            <td style="padding:10px 0;color:#d4a76a;font-size:13px;">${data.shippingAddress.address}</td>
                        </tr>
                    </table>

                    <div style="background:#09090b;border:1px solid #3b1a08;border-radius:10px;padding:16px;">
                        <p style="color:#a16207;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px;">Items Ordered</p>
                        ${data.items
                          .map(
                            (item) => `
                            <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #1c1006;">
                                <span style="color:#d4a76a;font-size:13px;">${item.title} <span style="color:#52525b;">×${item.quantity}</span></span>
                                <span style="color:#f59e0b;font-size:13px;font-weight:700;">Rs.${item.totalPrice.toFixed(2)}</span>
                            </div>
                        `,
                          )
                          .join("")}
                        <div style="display:flex;justify-content:space-between;padding-top:12px;">
                            <span style="color:#fde68a;font-weight:900;font-size:15px;">Total</span>
                            <span style="color:#fbbf24;font-weight:900;font-size:18px;">Rs.${data.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </body>
        </html>`,
  });
}
