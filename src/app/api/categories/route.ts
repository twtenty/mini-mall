import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

/**
 * 获取所有分类
 */
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error('获取分类列表失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}

// 创建分类请求体验证
const createCategorySchema = z.object({
  name: z.string().min(1, '分类名称不能为空').max(50, '分类名称不能超过 50 字'),
});

/**
 * 创建分类（需要管理员权限）
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createCategorySchema.parse(body);

    // 检查分类名是否已存在
    const existing = await prisma.category.findUnique({
      where: { name: validated.name },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: '分类名称已存在' },
        { status: 409 }
      );
    }

    // 创建分类
    const category = await prisma.category.create({
      data: validated,
    });

    return NextResponse.json({
      success: true,
      data: category,
      message: '分类创建成功',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('创建分类失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}
