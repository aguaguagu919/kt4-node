const router = require('express').Router();
const db = require('../db');
const { publicUser } = require('../auth');
const { validate } = require('../middleware/validate');
const { paging, idParam } = require('../validation');

const include = { author: { select: publicUser }, tags: true };
const attach = names => [...new Set(names)].map(name => ({ where: { name }, create: { name } }));
router.get('/', paging, async (req, res) => {
  const { page, limit, search, published, authorId } = req.filters;
  const where = { published, authorId, title: search ? { contains: search } : undefined };
  const [data, total] = await db.$transaction([
    db.post.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { id: 'desc' }, include }),
    db.post.count({ where })
  ]);
  res.json({ data, meta: { page, limit, total, pages: Math.ceil(total / limit) } });
});
router.get('/:id', idParam, async (req, res) => {
  res.json(await db.post.findUniqueOrThrow({ where: { id: req.itemId }, include }));
});
router.post('/', validate('post'), async (req, res) => {
  const { tags, ...fields } = req.body;
  const data = { ...fields, authorId: req.user.id, tags: { connectOrCreate: attach(tags) } };
  res.status(201).json(await db.post.create({ data, include }));
});
async function owner(req, res, next) {
  const post = await db.post.findUniqueOrThrow({ where: { id: req.itemId } });
  if (req.user.role === 'USER' && post.authorId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  next();
}
router.patch('/:id', idParam, owner, validate('postUpdate'), async (req, res) => {
  const { tags, ...data } = req.body;
  if (tags) data.tags = { set: [], connectOrCreate: attach(tags) };
  res.json(await db.post.update({ where: { id: req.itemId }, data, include }));
});
router.delete('/:id', idParam, owner, async (req, res) => {
  await db.post.delete({ where: { id: req.itemId } });
  res.sendStatus(204);
});
module.exports = router;
