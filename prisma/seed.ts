import { PrismaClient } from '../src/generated/prisma/client.js';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { hash } from 'bcryptjs';
import 'dotenv/config';

const adapter = new PrismaLibSql({ url: process.env.DATABASE_URL || 'file:./prisma/dev.db' });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 开始填充数据库...');

  // 清空现有数据
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('✓ 已清空现有数据');

  // 创建用户
  const adminPassword = await hash('admin123', 12);
  const userPassword = await hash('user123', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@minimall.com',
      password: adminPassword,
      name: '管理员',
      role: 'ADMIN',
    },
  });

  const user = await prisma.user.create({
    data: {
      email: 'user@minimall.com',
      password: userPassword,
      name: '测试用户',
      role: 'CUSTOMER',
    },
  });

  console.log('✓ 已创建用户');

  // 创建分类
  const categories = await Promise.all([
    prisma.category.create({ data: { name: '电子产品' } }),
    prisma.category.create({ data: { name: '服装' } }),
    prisma.category.create({ data: { name: '书籍' } }),
    prisma.category.create({ data: { name: '家居' } }),
    prisma.category.create({ data: { name: '运动' } }),
    prisma.category.create({ data: { name: '美妆' } }),
  ]);

  console.log('✓ 已创建分类');

  // 创建商品
  const products = [
    {
      name: 'iPhone 15 Pro',
      description: '苹果最新旗舰手机，A17 Pro芯片，钛金属设计',
      price: 7999,
      stock: 50,
      categoryId: categories[0].id,
      image: '/uploads/iphone15.jpg',
    },
    {
      name: 'MacBook Pro 14',
      description: 'M3 Pro芯片，14英寸Liquid Retina XDR显示屏',
      price: 14999,
      stock: 30,
      categoryId: categories[0].id,
      image: '/uploads/macbook.jpg',
    },
    {
      name: 'AirPods Pro 2',
      description: '主动降噪，自适应音频，USB-C充电',
      price: 1899,
      stock: 100,
      categoryId: categories[0].id,
      image: '/uploads/airpods.jpg',
    },
    {
      name: '男士休闲T恤',
      description: '纯棉材质，舒适透气，多色可选',
      price: 99,
      stock: 200,
      categoryId: categories[1].id,
      image: '/uploads/tshirt.jpg',
    },
    {
      name: '女士牛仔裤',
      description: '高腰修身版型，优质牛仔面料',
      price: 299,
      stock: 150,
      categoryId: categories[1].id,
      image: '/uploads/jeans.jpg',
    },
    {
      name: '运动鞋',
      description: '轻量化设计，缓震舒适，适合跑步训练',
      price: 599,
      stock: 80,
      categoryId: categories[4].id,
      image: '/uploads/shoes.jpg',
    },
    {
      name: 'JavaScript高级程序设计',
      description: '前端开发经典书籍，第4版',
      price: 128,
      stock: 60,
      categoryId: categories[2].id,
      image: '/uploads/jsbook.jpg',
    },
    {
      name: '设计模式',
      description: '可复用面向对象软件的基础',
      price: 69,
      stock: 40,
      categoryId: categories[2].id,
      image: '/uploads/designpatterns.jpg',
    },
    {
      name: '智能台灯',
      description: 'LED护眼灯，支持APP控制，多档调光',
      price: 199,
      stock: 120,
      categoryId: categories[3].id,
      image: '/uploads/lamp.jpg',
    },
    {
      name: '记忆棉枕头',
      description: '人体工学设计，护颈舒适',
      price: 159,
      stock: 90,
      categoryId: categories[3].id,
      image: '/uploads/pillow.jpg',
    },
    {
      name: '瑜伽垫',
      description: 'TPE环保材质，防滑耐用，6mm厚度',
      price: 89,
      stock: 150,
      categoryId: categories[4].id,
      image: '/uploads/yogamat.jpg',
    },
    {
      name: '面膜套装',
      description: '补水保湿，10片装',
      price: 129,
      stock: 200,
      categoryId: categories[5].id,
      image: '/uploads/mask.jpg',
    },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log('✓ 已创建商品');

  console.log('\n✅ 数据库填充完成！');
  console.log('\n📧 测试账户:');
  console.log('  管理员: admin@minimall.com / admin123');
  console.log('  用户: user@minimall.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ 填充失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
