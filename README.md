# VITA DREAM — AI ADAPTIVE DESIGN (TEMPLATE #16)

> **CREATIVE ONCE. ADAPT EVERYWHERE.**
> **Một thiết kế – Mọi kích thước – Không mất nhận diện.**

## 1. Tổng quan giải pháp

**Vita Dream AI Adaptive Design** chuyển đổi tự động một thiết kế quảng cáo gốc (Master Key Visual) thành nhiều kích thước khác nhau cho mạng xã hội, website, ứng dụng di động, màn hình showroom và biển quảng cáo ngoài trời (OOH/DOOH) bằng **thuật toán tái bố cục thông minh (Adaptive Recomposition)** — tuyệt đối không kéo giãn hay crop cơ học.

## 2. Quy trình tự động 5 bước (Workflow v2.4 — Locked)

`Original Design → Analyze Layout → Adaptive Recomposition → Multi-size Generation → Final Preview`

1. **Bước 1 — Input Design**: Tiếp nhận hình ảnh thiết kế gốc, logo thương hiệu (khóa tỷ lệ gốc), tiêu đề, nội dung quảng cáo, ưu đãi, CTA, tâm tiêu điểm chủ thể và danh sách kích thước (6 tỷ lệ ưu tiên + nhập pixel tùy chỉnh).
2. **Bước 2 — Analyze Layout (`src/engine/layoutAnalyzer.js`)**: Phân tích và trích xuất Design DNA gồm vùng logo, mật độ tiêu đề/copy, tọa độ vùng tiêu điểm sản phẩm, bảng màu thương hiệu và vùng an toàn.
3. **Bước 3 — Adaptive Recomposition (`src/engine/recomposer.js`)**: Tự động lựa chọn 1 trong 6 kiến trúc bố cục chuyên biệt theo tỷ lệ khung hình (`Panorama Split Banner`, `Widescreen Editorial`, `Square Editorial Showcase`, `Portrait Social Feed`, `Architectural Tall Poster`, `Safe-Zone Vertical Story`).
4. **Bước 4 — Multi-size Generation (`src/engine/renderer.js`)**: Xuất đồng loạt 6 kích thước ưu tiên (`1:1`, `4:5`, `9:16`, `16:9`, `3:1`, `2:3`) cùng mọi kích thước tùy chỉnh theo pixel; tự động cân cỡ chữ (`Auto-Fit Typography`) và định tâm chủ thể (`Focal-Aware Framing`) không méo hình.
5. **Bước 5 — Final Preview & Audit (`src/engine/evaluator.js`)**: Gallery so sánh trực quan giữa **Thiết kế gốc ↔ Vita Dream AI Adaptive ↔ Crop/Kéo giãn cơ học**, chấm điểm tự động theo 6 tiêu chuẩn thiết kế và cho phép tải từng ảnh PNG độ phân giải gốc hoặc tải trọn bộ ZIP (`src/utils/zip.js`).

## 3. Kiểm thử 3 Thương hiệu × 9 Brief × 6 Kích thước = 54 Phiên bản

Toàn bộ 9 Brief chạy trên **cùng một workflow cố định** không chỉnh sửa giữa các lần chạy:

- **VinFast (Ô tô điện)**:
  - Brief 1: Ra mắt mẫu xe điện mới (thiết kế & công nghệ AI)
  - Brief 2: Chương trình ưu đãi mua xe (giá bán & hỗ trợ tài chính)
  - Brief 3: Trải nghiệm lái thử toàn quốc (đăng ký lái thử)
- **Vinhomes (Bất động sản)**:
  - Brief 1: Căn hộ cao cấp (không gian sống thượng lưu)
  - Brief 2: Khu đô thị xanh (tiện ích & môi trường sống)
  - Brief 3: Mở bán dự án mới (thông tin & kêu gọi đăng ký)
- **GSM • Xanh SM (Gọi xe công nghệ)**:
  - Brief 1: Dịch vụ gọi xe điện tiện lợi 1 chạm
  - Brief 2: Dịch vụ đưa đón sân bay đúng giờ & thoải mái
  - Brief 3: Chương trình ưu đãi chuyến đi đầu tiên

## 4. Cách chạy ứng dụng cục bộ

```bash
node server.mjs
```

Sau đó mở trình duyệt tại `http://127.0.0.1:4173`.

## 5. Hướng dẫn Deploy lên Render

Dự án đã được cấu hình sẵn để deploy lên **Render** theo cả 2 cách (không cần cài đặt thư viện ngoài):

### Cách 1: Deploy bằng Blueprint / Static Site (Khuyên dùng — Miễn phí, tốc độ CDN, không bị sleep)
1. Push toàn bộ mã nguồn dự án lên GitHub.
2. Vào [Render Dashboard](https://dashboard.render.com/) → chọn **New +** → **Blueprint** (tự nhận file `render.yaml`), hoặc chọn **New +** → **Static Site**.
3. Kết nối repository GitHub của bạn với cấu hình:
   - **Build Command**: *(để trống)*
   - **Publish Directory**: `.`
4. Nhấn **Create Static Site** — Render sẽ publish và cấp URL HTTPS sau khoảng 10–15 giây.

### Cách 2: Deploy dạng Node.js Web Service
Nếu bạn chọn **New +** → **Web Service** trên Render:
- **Runtime**: `Node`
- **Build Command**: `npm run build` *(hoặc để trống)*
- **Start Command**: `npm start`
- **Health Check Path**: `/healthz`

File `server.mjs` đã lắng nghe `0.0.0.0` trên `process.env.PORT` và hỗ trợ `/healthz` + `SIGTERM` chuẩn của Render.

