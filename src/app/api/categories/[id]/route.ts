import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

// 路径参数验证
const paramsSchema = z.object({
  id: z.string().min(1, '分类 ID 不能为空'),
});

/**
 * 获取分类详情
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = paramsSchema.parse(await params);

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        products: {
          take: 10,
          select: {
            id: true,
            name: true,
            price: true,
            image: true,
          },
        },
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, message: '分类不存在' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('获取分类详情失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}

// 更新分类请求体验证
const updateCategorySchema = z.object({
  name: z.string().min(1, '分类名称不能为空').max(50, '分类名称不能超过 50 字'),
});

/**
 * 更新分类（需要管理员权限）
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = paramsSchema.parse(await params);
    const body = await request.json();
    const validated = updateCategorySchema.parse(body);

    // 检查分类是否存在
    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: '分类不存在' },
        { status: 404 }
      );
    }

    // 检查新名称是否与其他分类重复
    const duplicate = await prisma.category.findFirst({
      where: {
        name: validated.name,
        id: { not: id },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        { success: false, message: '分类名称已存在' },
        { status: 409 }
      );
    }

    // 更新分类
    const category = await prisma.category.update({
      where: { id },
      data: validated,
    });

    return NextResponse.json({
      success: true,
      data: category,
      message: '分类更新成功',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('更新分类失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}

/**
 * 删除分类（需要管理员权限）
 * 如果分类下有商品，则不允许删除
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = paramsSchema.parse(await params);

    // 检查分类是否存在
    const existing = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, message: '分类不存在' },
        { status: 404 }
      );
    }

    // 如果分类下有商品，不允许删除
    if (existing._count.products > 0) {
      return NextResponse.json(
        { success: false, message: '该分类下有商品，无法删除' },
        { status: 400 }
      );
    }

    // 删除分类
    await prisma.category.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: '分类删除成功',
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, message: '参数验证失败', errors: error.issues },
        { status: 400 }
      );
    }
    console.error('删除分类失败:', error);
    return NextResponse.json(
      { success: false, message: '服务器错误' },
      { status: 500 }
    );
  }
}
