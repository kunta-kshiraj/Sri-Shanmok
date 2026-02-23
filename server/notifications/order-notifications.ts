import { notificationProvider } from './provider';
import type { OrderWithItems } from '@/types/database';
import type { AddressSnapshot } from '@/types/database';

function formatAddress(a: AddressSnapshot): string {
  const parts = [a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean);
  return parts.join(', ');
}

function paiseToRupees(paise: number): string {
  return `₹${(paise / 100).toFixed(2)}`;
}

export async function sendOrderConfirmation(
  order: OrderWithItems,
  userEmail: string | null,
  userPhone: string | null
): Promise<void> {
  const itemsList = order.order_items
    .map((i) => `- ${i.product_name} x ${i.quantity} = ${paiseToRupees(i.line_total_paise)}`)
    .join('\n');
  const body = `Your order ${order.id} has been confirmed.\nTotal: ${paiseToRupees(order.total_amount_paise)}\n\nItems:\n${itemsList}\n\nDelivery address:\n${formatAddress(order.address_snapshot)}`;
  const html = `<p>Your order <strong>${order.id}</strong> has been confirmed.</p><p>Total: ${paiseToRupees(order.total_amount_paise)}</p><h4>Items:</h4><ul>${order.order_items.map((i) => `<li>${i.product_name} x ${i.quantity} = ${paiseToRupees(i.line_total_paise)}</li>`).join('')}</ul><p><strong>Delivery address:</strong><br/>${formatAddress(order.address_snapshot).replace(/\n/g, '<br/>')}</p>`;

  if (userEmail) {
    await notificationProvider.sendEmail({
      to: userEmail,
      subject: `Order confirmed - Sun Spice Co #${order.id.slice(0, 8)}`,
      body,
      html,
    });
  }
  if (userPhone) {
    await notificationProvider.sendSms({
      to: userPhone,
      message: `Sun Spice Co: Order ${order.id.slice(0, 8)} confirmed. Total ${paiseToRupees(order.total_amount_paise)}.`,
    });
  }
}

export async function sendOrderShipped(
  order: OrderWithItems,
  userEmail: string | null,
  userPhone: string | null
): Promise<void> {
  const tracking = order.tracking_url || order.tracking_id || 'Check your orders page.';
  const body = `Your order ${order.id} has been shipped. Courier: ${order.courier_name ?? 'N/A'}. Tracking: ${tracking}`;
  const html = `<p>Your order <strong>${order.id}</strong> has been shipped.</p><p>Courier: ${order.courier_name ?? 'N/A'}</p><p>Tracking: <a href="${order.tracking_url || '#'}">${order.tracking_id || tracking}</a></p>`;

  if (userEmail) {
    await notificationProvider.sendEmail({
      to: userEmail,
      subject: `Order shipped - Sun Spice Co #${order.id.slice(0, 8)}`,
      body,
      html,
    });
  }
  if (userPhone) {
    await notificationProvider.sendSms({
      to: userPhone,
      message: `Sun Spice Co: Order ${order.id.slice(0, 8)} shipped. Tracking: ${order.tracking_id || order.tracking_url || 'Check orders page'}.`,
    });
  }
}
