// Tính tiền đơn giặt và dòng hóa đơn in ở quầy.
// Viết từ 2024, sửa nhiều lần theo bảng giá dán ở quầy. Chưa có test.
// order = { service, kg, item_count, rush, member }
const { vnd } = require('./utils/money');

const KG_SERVICES = {
  wash_dry: { label: 'Giặt sấy', minKg: 3, unitPrice: 15000, rushPercent: 50 },
  wash_iron: { label: 'Giặt ủi', minKg: 3, unitPrice: 25000, rushPercent: 50 },
  iron: { label: 'Ủi', minKg: 2, unitPrice: 12000, rushPercent: 30 },
};

function normalizeKg(rawKg, minKg) {
  const kg = rawKg < minKg ? minKg : rawKg;
  return Math.ceil(kg * 2) / 2;
}

function calculatePrice(order) {
  const kgRule = KG_SERVICES[order.service];
  if (kgRule) {
    const kg = normalizeKg(order.kg, kgRule.minKg);
    let total = kg * kgRule.unitPrice;
    if (order.member && kg > 5) total = total - total * 10 / 100;
    if (order.rush) total = total + total * kgRule.rushPercent / 100;
    return Math.round(total / 1000) * 1000;
  }
  if (order.service === 'dry_clean') {
    const itemCount = order.item_count || 0;
    let total = itemCount * 60000;
    if (order.member && itemCount > 5) total = total - total * 10 / 100;
    if (order.rush) total = total + total * 50 / 100;
    return Math.round(total / 1000) * 1000;
  }
  return -1;
}

function invoiceLine(order) {
  let line = '';
  let kg = order.kg;
  if (order.service === 'wash_dry') {
    if (kg < 3) kg = 3;
    kg = Math.ceil(kg * 2) / 2;
    line = 'Giặt sấy ' + String(kg).replace('.', ',') + ' kg x ' + vnd(15000);
    if (order.member && kg > 5) line = line + ', thành viên -10%';
    if (order.rush) line = line + ', gấp +50%';
    line = line + ' = ' + vnd(calculatePrice(order));
    return line;
  }
  if (order.service === 'wash_iron') {
    if (kg < 3) kg = 3;
    kg = Math.ceil(kg * 2) / 2;
    line = 'Giặt ủi ' + String(kg).replace('.', ',') + ' kg x ' + vnd(25000);
    if (order.member && kg > 5) line = line + ', thành viên -10%';
    if (order.rush) line = line + ', gấp +50%';
    line = line + ' = ' + vnd(calculatePrice(order));
    return line;
  }
  if (order.service === 'iron') {
    if (kg < 2) kg = 2;
    kg = Math.ceil(kg * 2) / 2;
    line = 'Ủi ' + String(kg).replace('.', ',') + ' kg x ' + vnd(12000);
    if (order.member && kg > 5) line = line + ', thành viên -10%';
    if (order.rush) line = line + ', gấp +30%';
    line = line + ' = ' + vnd(calculatePrice(order));
    return line;
  }
  if (order.service === 'dry_clean') {
    let itemCount = order.item_count;
    if (!itemCount) itemCount = 0;
    line = 'Giặt khô ' + itemCount + ' món x ' + vnd(60000);
    if (order.member && itemCount > 5) line = line + ', thành viên -10%';
    if (order.rush) line = line + ', gấp +50%';
    line = line + ' = ' + vnd(calculatePrice(order));
    return line;
  }
  return 'Dịch vụ không rõ: ' + order.service;
}

module.exports = { calculatePrice, invoiceLine };
