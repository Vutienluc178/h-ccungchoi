# MathFlash - Học Công Thức Toán

Ứng dụng học tập công thức Toán học qua thẻ ghi nhớ (flashcards) với chế độ lặp lại ngắt quãng (Spaced Repetition) và hỗ trợ từ giáo viên.

## ✨ Tính năng

- **Học tập thông minh:** Sử dụng thuật toán lặp lại ngắt quãng để tối ưu hóa việc ghi nhớ.
- **Chế độ đa dạng:** Hỗ trợ chế độ "Cơ bản" và "Nhớ lâu".
- **Giao diện thân thiện:** Ba chủ đề: Sáng, Tối và Trang giấy (Paper) dịu mắt.
- **Công thức Toán học:** Hiển thị công thức sắc nét với KaTeX.
- **Dành cho Giáo viên:** Tạo mã khóa học từ Google Sheets và tự động thu thập kết quả.
- **Chứng nhận học tập:** Tải xuống chứng nhận sau khi hoàn thành bài học.

## 🚀 Triển khai trên Vercel

Ứng dụng này được xây dựng bằng React + Vite, rất dễ dàng để triển khai trên Vercel:

1. Đẩy mã nguồn lên GitHub.
2. Truy cập [Vercel](https://vercel.com/) và kết nối với kho lưu trữ GitHub của bạn.
3. Vercel sẽ tự động nhận diện cấu hình Vite và triển khai ứng dụng.

## 🛠️ Cài đặt và Phát triển

```bash
# Cài đặt dependencies
npm install

# Chạy ở chế độ phát triển
npm run dev

# Xây dựng bản production
npm run build
```

## 📝 Cấu trúc dữ liệu (Google Sheets)

Để tạo bài học, hãy tạo một Google Sheet với 2 cột:
- Cột A: Câu hỏi (có thể dùng LaTeX, ví dụ: `$x^2$`)
- Cột B: Câu trả lời

Sau đó, lấy ID của Sheet và sử dụng chức năng "Dành cho Giáo viên" trong ứng dụng để tạo mã học tập.

---
Tác giả: **Thầy Vũ Tiến Lực**
