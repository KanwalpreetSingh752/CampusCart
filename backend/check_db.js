const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    try {
        const count = await prisma.idempotencyKey.count();
        console.log(`IdempotencyKey table exists. Row count: ${count}`);
    } catch (e) {
        console.log('IdempotencyKey table probably does not exist.');
        console.log(e.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();