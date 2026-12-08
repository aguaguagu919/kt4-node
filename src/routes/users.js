const router = require('express').Router();
const db = require('../db');
const { roles, publicUser } = require('../auth');
const { paging, idParam } = require('../validation');
router.use(roles('MODERATOR', 'ADMIN'));
router.get('/', paging, async (req, res) => {
  const { page, limit, search } = req.filters;
  const where = search ? { name: { contains: search } } : {};
  const [data, total] = await db.$transaction([
    db.user.findMany({ where, skip: (page - 1) * limit, take: limit, select: publicUser, orderBy: { id: 'desc' } }),
    db.user.count({ where })
  ]);
  res.json({ data, meta: { page, limit, total, pages: Math.ceil(total / limit) } });
});
router.get('/:id', idParam, async (req, res) => {
  const user = await db.user.findUniqueOrThrow({ where: { id: req.itemId }, select: { ...publicUser, posts: true } });
  res.json(user);
});
module.exports = router;
