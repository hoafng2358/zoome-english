# Cách đăng tài liệu dùng chung cho toàn bộ học sinh

GitHub Pages chỉ phục vụ các tệp tĩnh. vì vậy, tài liệu tải lên bằng nút `thêm tài liệu` trong trang web sẽ được lưu riêng trong trình duyệt của giáo viên. để toàn bộ học sinh nhìn thấy cùng một tài liệu, hãy đăng tài liệu vào chính repository GitHub:

1. tạo thư mục `materials` ở cùng cấp với `index.html`.
2. tải tệp audio, PDF, ảnh, video... vào thư mục `materials`.
3. mở `materials.json` và thêm một mục vào mảng `materials` theo mẫu dưới đây.
4. commit thay đổi. sau khi GitHub Pages cập nhật, học sinh sẽ thấy tài liệu trong đúng kỹ năng.

```json
{
  "materials": [
    {
      "id": "listening-a2-01",
      "title": "Daily conversations — practice 01",
      "description": "Listen to the conversation and answer the questions.",
      "skill": "listening",
      "level": "A2",
      "fileName": "daily-conversations.mp3",
      "fileType": "audio/mpeg",
      "fileUrl": "materials/daily-conversations.mp3",
      "createdAt": "2026-11-28"
    }
  ]
}
```

`skill` phải là một trong bốn giá trị `listening`, `speaking`, `reading`, `writing`. `level` có thể là `A2`, `B1` hoặc `A2-B1`. `fileUrl` là đường dẫn tương đối từ thư mục chứa `index.html`. mỗi mục cần có `id`, `title`, `skill` và `fileUrl`.

## hai cách thêm tài liệu

- **thêm trong giao diện Zoomee:** nhanh, có thể xem trước và quản lý ngay, nhưng chỉ lưu trong trình duyệt giáo viên. dùng sao lưu/nhập thư viện để chuyển sang máy khác.
- **đăng vào repository GitHub:** hơi thủ công hơn, nhưng tài liệu được phân phối cho tất cả học sinh qua website. đây là cách phù hợp khi chỉ dùng GitHub Pages mà không có backend.
