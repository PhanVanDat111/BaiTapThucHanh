import test from 'node:test';
import assert from 'node:assert/strict';
import { startApp } from './helper.js';

test('đặt chồng giờ cùng phòng bị từ chối, lịch cũ còn nguyên', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00')).status, 201);
  assert.equal((await app.book('2030-01-16', '09:30', '10:30')).status, 409);
  assert.equal((await app.list()).length, 1);
});

test('hai lịch liền kề được nhận', async (t) => {
  const app = await startApp(t);
  assert.equal((await app.book('2030-01-16', '09:00', '10:00')).status, 201);
  assert.equal((await app.book('2030-01-16', '10:00', '11:00')).status, 201);
});

test('hủy được lịch chưa bắt đầu', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booking = await app.book('2030-01-16', '09:00', '10:00');
  assert.equal(booking.status, 201);

  const result = await app.cancel(booking.body.id);
  assert.equal(result.status, 200);
  assert.equal(result.body.status, 'Đã hủy');
  assert.equal((await app.list())[0].status, 'Đã hủy');
});

test('từ chối hủy lịch đã qua, lịch vẫn ở trạng thái Đã đặt', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booking = await app.book('2030-01-15', '08:00', '09:00');
  assert.equal(booking.status, 201);

  const result = await app.cancel(booking.body.id);
  assert.equal(result.status, 409);
  assert.equal((await app.list())[0].status, 'Đã đặt');
});

test('từ chối hủy lịch bắt đầu đúng lúc này, lịch vẫn ở trạng thái Đã đặt', async (t) => {
  const app = await startApp(t, '2030-01-15T10:00');
  const booking = await app.book('2030-01-15', '10:00', '11:00');
  assert.equal(booking.status, 201);

  const result = await app.cancel(booking.body.id);
  assert.equal(result.status, 409);
  assert.equal((await app.list())[0].status, 'Đã đặt');
});
