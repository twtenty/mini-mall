import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

// 查询参数验证
const querySchema = z.object({
  page: z.string().nullish().transform((val) => (val ? parseInt(val) : 1)),
  pageSize: z.string().nullish().transform((val) => (val ? parseInt(val) : 20)),
  keyword: z.string().nullish(),
  categoryId: z.string().nullish(),
  sortBy: z.enum(['createdAt', 'price', 'stock']).nullish().transform((val) => val || 'createdAt'),
  sortOrder: z.enum(['asc', 'desc']).nullish().transform((val) => val || 'desc'),
});

/**
 * 获取商品列表
 * 支持分页、搜索、分类筛选和排序
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = querySchema.parse({
      page: searchParams.get('page'),
      pageSize: searchParams.get('pageSize'),
      keyword: searchParams.get('keyword'),
      categoryId: searchParams.get('categoryId'),
      sortBy: searchParams.get('sortBy'),
      sortOrder: searchParams.get('sortOrder'),
    });

    const { page, pageSize, keyword, categoryId, sortBy, sortOrder } = params;

    // 构建查询条件
    const where = {
      ...(keyword && {
        OR: [
          { name: { contains: keyword } },
          { description: { contains: keyword } },
        ],
      }),
      ...(categoryId && { categoryId }),
    };

    // 查询总数和列表
    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        products,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('获取商品列表失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}

// 创建商品请求体验证
const createProductSchema = z.object({
  name: z.string().min(1, '商品名称不能为空').max(100, '商品名称不能超过 100 字'),
  description: z.string().optional(),
  price: z.number().min(0, '价格不能为负数'),
  stock: z.number().int().min(0, '库存不能为负数').default(0),
  image: z.string().optional(),
  categoryId: z.string().min(1, '分类不能为空'),
});

/**
 * 创建商品（需要管理员权限）
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createProductSchema.parse(body);

    // 检查分类是否存在
    const category = await prisma.category.findUnique({
      where: { id: validated.categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: '分类不存在' },
        { status: 404 }
      );
    }

    // 创建商品
    const product = await prisma.product.create({
      data: validated,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: product,
      message: '商品创建成功',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('创建商品失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}
