import { vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from './products.service.js';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

describe('ProductsService', () => {
  let service: ProductsService;

  const fake = {
    sku: 'RACE3240025234',
    name: 'A',
    description: 'This is test',
    price: 99.99,
  };

  const prismaMock = {
    product: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() },
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  it('Get list products', async () => {
    // Arrange
    const fakeProducts = [
      {
        id: 'a95ff38f-d6bb-4314-ad4b-c8b09badb198',
        sku: 'dbup-188',
        name: 'A',
        description: null,
        price: '1',
        createdAt: '2026-12-13T05:19:23.371Z',
        updatedAt: '2026-12-13T05:19:23.371Z',
      },
      {
        id: '00e77e35-7352-4b44-96c6-5bfa9ae01a8f',
        sku: 'RACE1506124232',
        name: 'A',
        description: null,
        price: '1',
        createdAt: '2026-12-13T05:19:10.898Z',
        updatedAt: '2026-12-13T05:19:10.898Z',
      },
      {
        id: '458ce430-3b17-48a5-b2d8-0441ee7639a3',
        sku: 'RACE3240025234',
        name: 'A',
        description: null,
        price: '1',
        createdAt: '2026-12-13T05:19:10.486Z',
        updatedAt: '2026-12-13T05:19:10.486Z',
      },
    ];

    prismaMock.product.findMany.mockResolvedValue(fakeProducts);

    // Act
    const products = await service.list();

    // Assert
    expect(products).toEqual(fakeProducts);
    expect(prismaMock.product.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: 'desc' },
    });
  });

  it('get detail', async () => {
    // Arrange
    const fake = {
      id: '458ce430-3b17-48a5-b2d8-0441ee7639a3',
      sku: 'RACE3240025234',
      name: 'A',
      description: null,
      price: '1',
      createdAt: '2026-12-13T05:19:10.486Z',
      updatedAt: '2026-12-13T05:19:10.486Z',
    };
    prismaMock.product.findFirst.mockResolvedValue(fake);

    // Act
    const result = await service.detail('458ce430-3b17-48a5-b2d8-0441ee7639a3');

    // Assert
    expect(result).toEqual(fake);
    expect(prismaMock.product.findFirst).toHaveBeenCalledWith({
      where: { id: '458ce430-3b17-48a5-b2d8-0441ee7639a3' },
    });
  });

  it('throw NOtFoundException khi không tìm thấy', async () => {
    prismaMock.product.findFirst.mockResolvedValue(null);
    await expect(service.detail('khong-co')).rejects.toThrow(NotFoundException);
  });

  it('Add new product', async () => {
    // Arrange
    prismaMock.product.create.mockResolvedValue(fake);
    // Act
    const product = await service.create(fake);
    // Assert
    expect(product).toEqual(fake);
    expect(prismaMock.product.create).toHaveBeenCalledWith({ data: fake });
  });

  it('create: ném ConflictException khi trùng SKU', async () => {
    const error = new PrismaClientKnownRequestError('dup', {
      code: 'P2002',
      clientVersion: 'test',
    });

    prismaMock.product.create.mockRejectedValue(error);
    await expect(service.create(fake)).rejects.toThrow(ConflictException);
  });

  it('create: giữ nguyên lỗi Prisma khác P2002', async () => {
    const error = new PrismaClientKnownRequestError('prisma error', {
      code: 'P2000',
      clientVersion: 'test',
    });
    const fake = {
      sku: 'RACE3240025234',
      name: 'A',
      description: 'This is test',
      price: 99.99,
    };
    prismaMock.product.create.mockRejectedValue(error);
    await expect(service.create(fake)).rejects.toBe(error);
  });

  it('create: giữ nguyên lỗi không xác định', async () => {
    const error = new Error('db down');
    prismaMock.product.create.mockRejectedValue(error);
    await expect(service.create(fake)).rejects.toBe(error);
  });
});
