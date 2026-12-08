# КТ 4 · API блога
Продолжение kt3-node на Express, Prisma и SQLite. Для запуска нужен Node.js 22+.

1. Выполнить `npm ci` и скопировать `.env.example` в `.env`.
2. Записать в JWT_SECRET случайный ключ. Сгенерировать его можно командой `node -p "require('crypto').randomBytes(32).toString('hex')"`.
3. Выполнить `npm run db:setup`, затем `npm start`. Проверка сервера — GET /health.
4. Запустить тесты командой `npm test`. Тесты создают отдельную временную базу.

POST /auth/register принимает name, email, password. POST /auth/login возвращает accessToken и устанавливает httpOnly cookie для POST /auth/refresh и POST /auth/logout. Для GET /auth/me и /api/* передать Authorization: Bearer <accessToken>.

GET, POST /api/posts и GET, PATCH, DELETE /api/posts/:id управляют публикациями. Автор меняет свои посты, модератор и администратор — любые. GET /api/users и /api/users/:id доступны модератору и администратору. Только администратор может вызвать PATCH /admin/users/:id/role. Первого администратора можно назначить через Prisma Studio после регистрации.
