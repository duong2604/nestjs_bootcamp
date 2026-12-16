# BE-L1-M001 — Product Management API

|               |                                  |
| ------------- | -------------------------------- |
| Level         | 1 — Backend Foundation           |
| Difficulty    | ★☆☆☆☆                            |
| Prerequisites | Môi trường đã setup (xem README) |
| Effort        | 3–8 giờ, tùy lượng hint cần dùng |

## 1. Business scenario

Một shop online nhỏ cần backend để quản lý sản phẩm. Team frontend cần 3 endpoint để hiển thị danh sách, xem chi tiết và thêm sản phẩm mới. Mỗi sản phẩm có **SKU** (mã hàng) và SKU **không được trùng**, vì kho và kế toán dùng SKU để đối soát.

## 2. Learning objectives

Sau mission này bạn phải **tự giải thích được**:

1. Module, Controller, Provider trong NestJS là gì. Dependency Injection (DI) hoạt động ra sao, và vì sao có lỗi _"Nest can't resolve dependencies"_.
2. Luồng chạy của một request: Controller → ValidationPipe → Service → Prisma → PostgreSQL.
3. Prisma schema → migration → SQL thật được tạo ra.
4. Vì sao đã kiểm tra trùng bằng `findFirst` rồi mà vẫn **phải** có `UNIQUE` constraint trong DB.
5. Trả HTTP status đúng ngữ nghĩa: 200, 201, 400, 404, 409.

## 3. Technical briefing (tối thiểu)

### 3.1 NestJS DI trong 30 giây

```
@Module({ imports: [...], controllers: [...], providers: [...], exports: [...] })
```

- **Provider** là class có `@Injectable()` (service, repository, ...). Nest tạo **một instance** (singleton) và tự đưa vào constructor của class khác cần dùng nó.
- Nest chỉ inject được provider khi provider đó **nhìn thấy được** trong module hiện tại, tức là thỏa một trong hai điều kiện:
  - nằm trong `providers` của chính module đó, **hoặc**
  - nằm trong `exports` của một module mà module hiện tại đã `imports`.
- Thiếu một trong hai điều kiện trên thì app báo _"can't resolve dependencies"_. (Đây là đáp án câu Q3 trong bài đánh giá.)

### 3.2 Prisma 7 trong project này

- Schema: [prisma/schema.prisma](../../apps/training-api/prisma/schema.prisma). Config: [prisma.config.ts](../../apps/training-api/prisma.config.ts).
- Client được generate vào `src/generated/prisma`. Import như sau: `import { PrismaClient } from '../generated/prisma/client.js'` (đường dẫn tương đối, nhớ có đuôi `.js` vì project dùng ESM).
- Prisma 7 **bắt buộc** dùng driver adapter:
  ```ts
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  ```
- `prisma migrate dev --name <tên>` sẽ sinh file SQL trong `prisma/migrations/`. **Hãy đọc file SQL đó**, vì nó mới là thứ thực sự chạy trên DB.

### 3.3 Config

NestJS **không tự đọc** file `.env`. Prisma CLI đọc được là nhờ `import "dotenv/config"` trong `prisma.config.ts`, còn app khi chạy thì không. Bạn phải tự xử lý để app có `DATABASE_URL` lúc runtime (có nhiều cách, hãy chọn một cách và giải thích lý do).

### 3.4 Validation

Global `ValidationPipe` kết hợp DTO class có decorator của `class-validator` (cần cài thêm `class-validator` và `class-transformer`). Nên bật `whitelist` và `forbidNonWhitelisted`, sau đó tự tìm hiểu xem hai option đó chặn được gì.

## 4. Environment

```powershell
# từ thư mục gốc repo
docker compose up -d --wait          # Postgres ở localhost:5433
cd apps/training-api
pnpm install                         # tự chạy prisma generate
pnpm db:migrate                      # = prisma migrate dev
pnpm start:dev                       # http://localhost:3000
pnpm test                            # unit (Vitest)
pnpm test:e2e                        # e2e (Vitest + supertest)
pnpm db:studio                       # xem dữ liệu bằng UI
```

## 5. Implementation assignment

**Model `Product`:**

| Field                    | Ràng buộc                                                                        |
| ------------------------ | -------------------------------------------------------------------------------- |
| `id`                     | primary key (tự chọn int autoincrement hoặc uuid, và giải thích vì sao chọn)     |
| `sku`                    | string, bắt buộc, **unique ở mức DB**, 3–50 ký tự                                |
| `name`                   | string, bắt buộc, 1–200 ký tự                                                    |
| `description`            | string, không bắt buộc                                                           |
| `price`                  | số tiền, ≥ 0. **Suy nghĩ kỹ về kiểu dữ liệu**: `Float` hay `Decimal`, và vì sao? |
| `createdAt`, `updatedAt` | timestamp tự động                                                                |

**Cấu trúc tối thiểu:** `PrismaModule` (hoặc PrismaService) dùng chung được cho các module khác, cùng với `ProductsModule` gồm controller, service và DTO.

**Endpoints:**

| Method | Path            | Thành công                                  | Lỗi                                                |
| ------ | --------------- | ------------------------------------------- | -------------------------------------------------- |
| GET    | `/products`     | 200 + mảng sản phẩm, sắp xếp mới nhất trước | —                                                  |
| GET    | `/products/:id` | 200 + sản phẩm                              | 400 nếu id sai định dạng · 404 nếu không tồn tại   |
| POST   | `/products`     | 201 + sản phẩm vừa tạo                      | 400 nếu body không hợp lệ · 409 nếu SKU đã tồn tại |

## 6. Acceptance criteria

- [x] `pnpm build` thành công, `pnpm lint` không có error.
- [x] Migration nằm trong `prisma/migrations/` và đã được commit. Chạy lại trên DB trống thì tạo đúng schema.
- [x] SQL migration có `UNIQUE` index trên `sku`.
- [x] POST với body thiếu field, sai kiểu, `price` âm, hoặc có field lạ → 400, kèm message cho biết field nào sai.
- [x] POST trùng SKU → **409**, không phải 500.
- [x] GET `/products/99999` → 404. GET `/products/abc` → 400 (nếu id là int) hoặc 400/404 có lý do rõ ràng (nếu id là uuid).
- [x] Response **không** trả `price` thành chuỗi kỳ lạ hay số bị sai làm tròn (kiểm tra với giá `19.99`).
- [x] Không có secret hay `.env` nào bị commit.

## 7. Failure scenarios (Break phase)

Sau khi mọi thứ chạy được, hãy thử từng tình huống sau và ghi lại trong phần trả lời:

1. **Tắt DB** (`docker compose stop postgres`) rồi gọi API. Response trả về gì? Log in ra gì? App có bị crash không?
2. **Race condition:** gửi 2 POST cùng SKU **đồng thời** (dùng `Promise.all` trong script hoặc test). Nếu bạn chỉ kiểm tra bằng `findFirst` mà không có unique constraint thì điều gì xảy ra?
3. Gửi `price: "10"` (dạng chuỗi) và `price: 1e309`.
4. Gửi body không phải JSON, hoặc body rỗng.

## 8. Testing requirements

- **Unit** (`*.spec.ts`): ít nhất một test cho `ProductsService`, mock Prisma, kiểm tra trường hợp không tìm thấy thì ném `NotFoundException`.
- **E2E** (`test/*.e2e-spec.ts`): chạy với DB thật, phủ các trường hợp 201, 400, 404, 409.
- Test không được phụ thuộc vào dữ liệu do test khác để lại. Mỗi test tự tạo SKU riêng hoặc dọn dữ liệu của mình.

## 9. Senior engineering questions (trả lời khi nộp bài)

1. Đã có `findFirst` kiểm tra SKU rồi, vì sao vẫn cần `UNIQUE` trong DB? Và ngược lại: đã có `UNIQUE` thì `findFirst` còn cần không?
2. Vì sao `Float` không phù hợp để lưu tiền? Kiểu `Decimal` khi được serialize ra JSON thì trông thế nào, và bạn xử lý ra sao?
3. Nếu `GET /products` trả về 1 triệu dòng thì chuyện gì xảy ra? (Chưa cần sửa, chỉ cần phân tích.)
4. Khi lỗi xảy ra, nên map lỗi Prisma sang HTTP status ở **service** hay ở một **exception filter**? Mỗi cách có trade-off gì?

## 10. Submission

Commit lên một branch `mission/BE-L1-M001`, sau đó gõ **REVIEW** trong Claude Code. Kèm theo:

- Câu trả lời cho phần 7 (failure scenarios) và phần 9 (senior questions).
- Số hint đã dùng, nếu có.

## 11. Rubric

Chấm theo rubric chung (≥ 80 là đạt). Các lỗi sau là **critical defect**, mission sẽ không được PASS dù tổng điểm cao:

- Không có unique constraint ở DB cho `sku`.
- Trùng SKU mà trả về 500.
- Lưu tiền bằng `Float` mà không có lập luận và biện pháp giảm rủi ro.
