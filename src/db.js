const { PrismaClient } = require('@prisma/client');
module.exports = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });

