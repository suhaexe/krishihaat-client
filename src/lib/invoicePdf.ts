import { jsPDF } from 'jspdf';
import type { Order } from '@/types';

export function downloadOrderInvoice(order: Order) {
  const doc = new jsPDF();

  doc.setFontSize(22);
  doc.text('KrishiHaat — Harvest Pre-Order Invoice', 20, 24);

  doc.setFontSize(10);
  doc.text(`Transaction ID: ${order.tranId}`, 20, 34);
  doc.text(`Order Date: ${new Date(order.createdAt).toLocaleDateString('en-GB')}`, 20, 40);
  doc.text(`Payment Status: ${order.paymentStatus.toUpperCase()}`, 20, 46);
  doc.text(`Order Status: ${order.status.toUpperCase()}`, 20, 52);

  doc.line(20, 58, 190, 58);

  doc.setFontSize(12);
  doc.text('Buyer Details', 20, 68);
  doc.setFontSize(10);
  doc.text(`Name: ${order.buyerName}`, 20, 75);
  doc.text(`Email: ${order.buyerEmail}`, 20, 81);
  doc.text(`Phone: ${order.buyerPhone}`, 20, 87);
  doc.text(`Delivery: ${order.deliveryAddress}, ${order.deliveryDistrict}`, 20, 93);

  doc.setFontSize(12);
  doc.text('Harvest Summary', 20, 109);
  doc.setFontSize(10);
  doc.text(`Batch: ${order.batchTitle}`, 20, 116);
  doc.text(`Crop: ${order.cropName}`, 20, 122);
  doc.text(`Farm: ${order.farmName}`, 20, 128);
  doc.text(`Expected Harvest: ${new Date(order.harvestDate).toLocaleDateString('en-GB')}`, 20, 134);

  doc.line(20, 142, 190, 142);

  doc.setFontSize(11);
  doc.text(`Subtotal (${order.quantityKg} kg x BDT ${order.pricePerKg}): BDT ${order.quantityKg * order.pricePerKg}`, 20, 152);
  doc.text(`Delivery Charge: BDT ${order.deliveryCharge}`, 20, 160);
  doc.setFontSize(14);
  doc.text(`Total Paid: BDT ${order.totalAmount}`, 20, 172);

  doc.setFontSize(9);
  doc.text('Thank you for supporting Bangladeshi farmers directly through KrishiHaat.', 20, 192);

  doc.save(`KrishiHaat-Invoice-${order.tranId}.pdf`);
}