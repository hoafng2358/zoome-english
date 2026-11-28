# Zoomee — hướng dẫn quản lý tài liệu dùng chung

Bản project này đã có sẵn **13 tài liệu A2–B1** được đóng gói trong website. Khi m deploy toàn bộ repository lên GitHub Pages, mọi học sinh truy cập website đều có thể xem trước hoặc tải các tài liệu này.

## Tài liệu có sẵn

| Kỹ năng | Nội dung | Level | Định dạng |
|---|---|---|---|
| Listening | Daily routines | A2 | MP3 + PDF worksheet/transcript |
| Listening | Planning a weekend trip | B1 | MP3 + PDF worksheet/transcript |
| Speaking | Daily life & hobbies | A2 | PDF speaking pack |
| Speaking | Describe a place | A2–B1 | PDF speaking card |
| Speaking | Technology and learning | B1 | PDF discussion pack |
| Reading | Healthy habits for busy students | A2 | PDF passage + questions |
| Reading | Teenagers and technology | B1 | PDF passage + questions |
| Reading | Why cities need green spaces | B1 | PDF passage + questions |
| Writing | Describe your favourite place | A2 | PDF guided writing |
| Writing | Opinion paragraph: school uniforms | A2–B1 | PDF guided writing |
| Writing | Public transport: advantages and disadvantages | B1 | PDF writing planner |

Các nội dung trong bộ này được biên soạn riêng cho Zoomee. Hai file MP3 là audio luyện nghe được tổng hợp bằng giọng đọc máy, không phải giọng người bản ngữ thu âm.

## Cách thêm tài liệu mới để tất cả học sinh đều thấy

1. Mở repository Zoomee trên GitHub.
2. Mở thư mục `materials/` và chọn kỹ năng tương ứng: `listening`, `speaking`, `reading` hoặc `writing`.
3. Upload file mới vào đúng thư mục.
4. Mở `materials.json` ở thư mục gốc và thêm một object mới vào mảng `materials`.
5. Commit thay đổi. GitHub Pages sẽ cập nhật website; tài liệu mới sẽ xuất hiện trong thư viện kỹ năng tương ứng.

Ví dụ:

```json
{
  "id": "reading-a2-school-clubs",
  "title": "School clubs",
  "description": "An A2 reading passage with comprehension questions.",
  "skill": "reading",
  "level": "A2",
  "topic": "Education",
  "fileName": "school-clubs.pdf",
  "fileType": "application/pdf",
  "fileSize": 42000,
  "fileUrl": "materials/reading/school-clubs.pdf",
  "createdAt": "2026-11-28"
}
```

Lưu ý:
- `id` phải duy nhất.
- `skill` phải là `listening`, `speaking`, `reading` hoặc `writing`.
- `level` nên là `A2`, `B1` hoặc `A2-B1`.
- `fileUrl` là đường dẫn tương đối từ thư mục chứa `index.html`.
- Tên file trong `fileName` và đường dẫn trong `fileUrl` phải khớp chính xác, kể cả chữ hoa/chữ thường.
- Nếu thay file nhưng giữ nguyên `id`, hãy đổi `fileUrl` hoặc tên file khi cần tránh cache cũ.

## Phân biệt tài liệu dùng chung và tài liệu upload trong giao diện

- **Tài liệu đóng gói sẵn trong `materials/`:** được host cùng website GitHub Pages, mọi học sinh đều truy cập được.
- **Tài liệu upload bằng nút “thêm tài liệu” trong Teacher Mode:** được lưu trong IndexedDB của trình duyệt giáo viên, không tự đồng bộ sang thiết bị học sinh.

Với GitHub Pages thuần tĩnh, cách thêm file vào repository và cập nhật `materials.json` là cách hiện tại để phân phối tài liệu dùng chung mà không cần backend hoặc dịch vụ lưu trữ thứ ba.
