import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    // Create admin user
    const passwordHash = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@diapercrm.com' },
        update: {},
        create: {
            email: 'admin@diapercrm.com',
            password_hash: passwordHash,
            role: 'ADMIN',
        },
    });

    console.log('Admin user created:', admin.email);

    // Sample Products
    const products = [
        { name: 'Pampers Premium Care - Size NB', category: 'Diapers - NB', price: 450, stock_quantity: 50 },
        { name: 'Huggies Wonder Pants - Size M', category: 'Diapers - M', price: 550, stock_quantity: 30 },
        { name: 'MamyPoko Pants Extra Absorb - Size L', category: 'Diapers - L', price: 600, stock_quantity: 40 },
        { name: 'Himalaya Baby Wipes 72pcs', category: 'Wipes', price: 150, stock_quantity: 100 },
    ];

    for (const p of products) {
        await prisma.product.create({
            data: p,
        });
    }
    console.log('Sample products seeded successfully.');

    // Customers
    console.log('Seeding customers...');
    const numCustomers = 30;
    const now = new Date();

    // Create customers with varying last_purchase_date to trigger automations
    for (let i = 1; i <= numCustomers; i++) {
        const daysAgo = Math.floor(Math.random() * 80); // 0 to 80 days ago
        const lastPurchaseDate = new Date(now);
        lastPurchaseDate.setDate(now.getDate() - daysAgo);

        await prisma.customer.create({
            data: {
                mobile_number: `9876543${i.toString().padStart(3, '0')}`,
                name: `Test Customer ${i}`,
                baby_age: `${Math.floor(Math.random() * 24)} Months`,
                loyalty_points: Math.floor(Math.random() * 500),
                total_purchases: Math.floor(Math.random() * 10) + 1,
                last_purchase_date: lastPurchaseDate,
                created_at: new Date(lastPurchaseDate.getTime() - 1000 * 60 * 60 * 24 * (Math.floor(Math.random() * 100))),
            }
        });
    }
    console.log(`${numCustomers} customers generated.`);

    // Automation Rules
    console.log('Seeding Automation Rules...');
    await prisma.automationRule.create({
        data: {
            rule_type: 'Refill',
            trigger_days: 25,
            is_active: true,
            message_template: 'Hi {{name}}, it has been 25 days since your last diaper purchase! Time for a refill. You have {{loyalty_points}} loyalty points available.',
        }
    });

    await prisma.automationRule.create({
        data: {
            rule_type: 'Inactive',
            trigger_days: 60,
            is_active: true,
            message_template: 'Hi {{name}}, we miss you at Diaper Dealership! Show this SMS for a flat 10% discount on your next visit.',
        }
    });

    // Create a dummy past campaign to populate logs
    const dummyCampaign = await prisma.campaign.create({
        data: {
            name: 'Welcome Summer Sale',
            type: 'BROADCAST',
            status: 'COMPLETED',
            message_template: 'Summer sale on all Diaper pants!',
        }
    });

    const customers = await prisma.customer.findMany({ take: 10 });
    for (const customer of customers) {
        await prisma.campaignLog.create({
            data: {
                campaign_id: dummyCampaign.campaign_id,
                customer_id: customer.customer_id,
                delivery_status: 'DELIVERED',
            }
        });
    }

    // Purchases
    console.log('Seeding purchases...');
    const allCustomers = await prisma.customer.findMany();
    const allProducts = await prisma.product.findMany();

    for (const customer of allCustomers) {
        // give half of them a recent purchase
        if (Math.random() > 0.5) {
            const numPurchases = Math.floor(Math.random() * 3) + 1;
            for (let i = 0; i < numPurchases; i++) {
                const randomProduct = allProducts[Math.floor(Math.random() * allProducts.length)];
                const quantity = Math.floor(Math.random() * 3) + 1;
                const pastDate = new Date(now);
                pastDate.setDate(now.getDate() - Math.floor(Math.random() * 15));

                await prisma.purchase.create({
                    data: {
                        customer_id: customer.customer_id,
                        product_id: randomProduct.product_id,
                        quantity: quantity,
                        total_amount: randomProduct.price * quantity,
                        purchase_date: pastDate
                    }
                });
            }
        }
    }

    console.log('Database seeded with comprehensive test data successfully! 🎉');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
