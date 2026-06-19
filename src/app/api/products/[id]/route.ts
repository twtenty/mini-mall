import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

// 路径参数验证
const paramsSchema = z.object({
  id: z.string().min(1, '商品 ID 不能为空'),
});

/**
 * 获取商品详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = paramsSchema.parse(await params);

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: '商品不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('获取商品详情失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}

// 更新商品请求体验证
const updateProductSchema = z.object({
  name: z.string().min(1, '商品名称不能为空').max(100, '商品名称不能超过 100 字').optional(),
  description: z.string().optional(),
  price: z.number().min(0, '价格不能为负数').optional(),
  stock: z.number().int().min(0, '库存不能为负数').optional(),
  image: z.string().optional(),
  categoryId: z.string().min(1, '分类不能为空').optional(),
});

/**
 * 更新商品（需要管理员权限）
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = paramsSchema.parse(await params);
    const body = await request.json();
    const validated = updateProductSchema.parse(body);

    // 检查商品是否存在
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: '商品不存在' },
        { status: 404 }
      );
    }

    // 如果提供了新的分类 ID，检查分类是否存在
    if (validated.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: validated.categoryId },
      });

      if (!category) {
        return NextResponse.json(
          { success: false, message: '分类不存在' },
          { status: 404 }
        );
      }
    }

    // 更新商品
    const product = await prisma.product.update({
      where: { id },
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
      message: '商品更新成功',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('更新商品失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}

/**
 * 删除商品（需要管理员权限）
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = paramsSchema.parse(await params);

    // 检查商品是否存在
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: '商品不存在' },
        { status: 404 }
      );
    }

    // 删除商品
    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: '商品删除成功',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('删除商品失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}
