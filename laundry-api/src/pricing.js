// Tính tiền đơn giặt và dòng hóa đơn in ở quầy.
// Viết từ 2024, sửa nhiều lần theo bảng giá dán ở quầy. Chưa có test.
// d = { service, kg, item_count, rush, member }
const { vnd } = require('./utils/money');

function calculatePrice(d) {
  var total = 0;
  var billableKg = d.kg;
  if (d.service === 'wash_dry') {
    if (billableKg < 3) billableKg = 3;
    billableKg = Math.ceil(billableKg * 2) / 2;
    total = billableKg * 15000;
    if (d.member && billableKg > 5) total = total - total * 10 / 100;
    if (d.rush) total = total + total * 50 / 100;
    total = Math.round(total / 1000) * 1000;
    return total;
  }
  if (d.service === 'wash_iron') {
    if (billableKg < 3) billableKg = 3;
    billableKg = Math.ceil(billableKg * 2) / 2;
    total = billableKg * 25000;
    if (d.member && billableKg > 5) total = total - total * 10 / 100;
    if (d.rush) total = total + total * 50 / 100;
    total = Math.round(total / 1000) * 1000;
    return total;
  }
  if (d.service === 'iron') {
    if (billableKg < 2) billableKg = 2;
    billableKg = Math.ceil(billableKg * 2) / 2;
    total = billableKg * 12000;
    if (d.member && billableKg > 5) total = total - total * 10 / 100;
    if (d.rush) total = total + total * 30 / 100;
    total = Math.round(total / 1000) * 1000;
    return total;
  }
  if (d.service === 'dry_clean') {
    var itemCount = d.item_count;
    if (!itemCount) itemCount = 0;
    total = itemCount * 60000;
    if (d.member && itemCount > 5) total = total - total * 10 / 100;
    if (d.rush) total = total + total * 50 / 100;
    total = Math.round(total / 1000) * 1000;
    return total;
  }
  return -1;
}

function invoiceLine(d) {
  var line = '';
  var billableKg = d.kg;
  if (d.service === 'wash_dry') {
    if (billableKg < 3) billableKg = 3;
    billableKg = Math.ceil(billableKg * 2) / 2;
    line = 'Giặt sấy ' + String(billableKg).replace('.', ',') + ' kg x ' + vnd(15000);
    if (d.member && billableKg > 5) line = line + ', thành viên -10%';
    if (d.rush) line = line + ', gấp +50%';
    line = line + ' = ' + vnd(calculatePrice(d));
    return line;
  }
  if (d.service === 'wash_iron') {
    if (billableKg < 3) billableKg = 3;
    billableKg = Math.ceil(billableKg * 2) / 2;
    line = 'Giặt ủi ' + String(billableKg).replace('.', ',') + ' kg x ' + vnd(25000);
    if (d.member && billableKg > 5) line = line + ', thành viên -10%';
    if (d.rush) line = line + ', gấp +50%';
    line = line + ' = ' + vnd(calculatePrice(d));
    return line;
  }
  if (d.service === 'iron') {
    if (billableKg < 2) billableKg = 2;
    billableKg = Math.ceil(billableKg * 2) / 2;
    line = 'Ủi ' + String(billableKg).replace('.', ',') + ' kg x ' + vnd(12000);
    if (d.member && billableKg > 5) line = line + ', thành viên -10%';
    if (d.rush) line = line + ', gấp +30%';
    line = line + ' = ' + vnd(calculatePrice(d));
    return line;
  }
  if (d.service === 'dry_clean') {
    var itemCount = d.item_count;
    if (!itemCount) itemCount = 0;
    line = 'Giặt khô ' + itemCount + ' món x ' + vnd(60000);
    if (d.member && itemCount > 5) line = line + ', thành viên -10%';
    if (d.rush) line = line + ', gấp +50%';
    line = line + ' = ' + vnd(calculatePrice(d));
    return line;
  }
  return 'Dịch vụ không rõ: ' + d.service;
}

module.exports = { calculatePrice, invoiceLine };
