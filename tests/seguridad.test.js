const assert = require('node:assert/strict');
const { after, before, beforeEach, mock, test } = require('node:test');
const app = require('../server');
const Task = require('../models/Task');
let s, url;
const pedir = (r, method, body) => fetch(url + r, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
before(async () => { s = app.listen(0); await new Promise((r) => s.once('listening', r)); url = `http://127.0.0.1:${s.address().port}/api/tasks`; });
after(() => s.close()); beforeEach(() => mock.restoreAll());
test('el título tiene que ser texto', async () => { for (const title of ['', '  ', { a: 1 }, 5]) assert.equal((await pedir('', 'POST', { title })).status, 400); });
test('hay un tope de tareas', async () => { mock.method(Task, 'countDocuments', async () => 200); assert.equal((await pedir('', 'POST', { title: 'x' })).status, 409); });
test('solo se cambian título y completada', async () => {
  mock.method(Task, 'findById', async () => ({})); const m = mock.method(Task, 'findByIdAndUpdate', async () => ({}));
  await pedir('/64b0000000000000000000aa', 'PUT', { completed: true, intruso: 1 }); assert.deepEqual(m.mock.calls[0].arguments[1], { completed: true });
});
test('se frena a quien abusa', async () => { let e; for (let i = 0; i < 205; i++) e = (await pedir('', 'POST', {})).status; assert.equal(e, 429); });
