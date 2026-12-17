# Nguồn của roadmap (index.html)

Sửa các file ở đây rồi chạy lại để tạo `../index.html`:

```bash
python3 roadmap-src/build.py
```

## Các file
- `shell.html` — giao diện, CSS và JavaScript của trang (vẽ roadmap, trang học, lưu tiến độ).
- `00-sections.md` — danh sách các chặng (ô vàng), theo thứ tự từ trên xuống.
- `01-…md` đến `15-…md` — các chủ đề. Thứ tự trong file là thứ tự trên roadmap và của nút Trước/Tiếp theo.
- `visuals.py` — vẽ các khối minh họa (điện thoại, Logcat, sơ đồ…).
- `build.py` — gộp tất cả thành `index.html` và báo các đường dẫn slide bị sai.

## Thêm một chủ đề
~~~text
@@ id: ten-khong-dau
sec: storage                 ← id của chặng trong 00-sections.md
title: Tên hiển thị
week: W08
short: Một câu mô tả ngắn.
tags: từ khóa để tìm kiếm
src: Tên slide | w08/Ten file.pdf | 12      ← số trang (không bắt buộc)
deep: Tên trang học | w08/index.html#muc
---
## Tiêu đề
Đoạn văn, **in đậm**, `code`, [link](https://...), [chủ đề khác](#/t/kt-oop)
- danh sách
| bảng | ... |
> ghi chú (khung xanh)
! cảnh báo (khung vàng)
~ Bước 1 > Bước 2 > Bước 3      ← sơ đồ luồng
```kotlin
code
```
???
Q: Câu hỏi tự kiểm tra?
A: Đáp án.
~~~
`build.py` chỉ đọc các file `.md` bắt đầu bằng chữ số, nên README này không bị đưa vào trang.

## Khối minh họa
Mỗi khối mở bằng `:::loại [tiêu đề]` và đóng bằng một dòng `:::`. Khối `:::phone` đặt **ngay sau** một khối code sẽ được xếp cạnh code.

| Khối | Dùng để | Mỗi dòng bên trong |
|---|---|---|
| `:::phone` | mô phỏng màn hình app, có nhiều bước | `== Tên bước ==` mở bước mới (thêm `[land]` = xoay ngang, `[dark]` = nền tối); `?: giải thích`; còn lại là phần tử giao diện |
| `:::console` | output Logcat / println | dòng chữ thường; `$ ` = lệnh, `E/` = lỗi, `I/` = info, `//` = chú thích |
| `:::seq` | ai gọi ai | dòng 1: `A \| B \| C`; sau đó `A -> B: lời gọi`, `B --> A: trả về`, `# ghi chú` |
| `:::pipe` | dữ liệu qua từng bước | `bước \| giá trị 1, giá trị 2` |
| `:::tree` | cây | thụt 2 dấu cách mỗi cấp; `  ← ghi chú` ở cuối dòng |
| `:::stack` | các tầng | `Tên tầng \| mô tả` |
| `:::bars` | biểu đồ thanh | `Nhãn \| số` |

Phần tử của `:::phone` (cách nhau bằng `|`): `appbar: Tiêu đề | icon`, `h:`, `text:`, `muted:`, `big:`, `center:`, `result:`,
`input: Nhãn | giá trị | lỗi` (giá trị kết thúc bằng `|` = đang gõ), `password:`, `inputbtn: giá trị | Nút`, `button:`, `obutton:`, `tbutton:`, `rbutton:`,
`buttons: *A | B`, `check: x | nhãn`, `radio: *Nam | Nữ`, `switch: on | nhãn`, `item: 😀 | tiêu đề | phụ | phải`, `card: 🏞️ | tiêu đề | phụ`,
`grid: 3 | 🏞️ 🌄 …`, `stagger: 🏞️ 🌄 …`, `img: 🏞️ | chú thích`, `hscroll: A | B`, `spinner:`, `dropdown: A | *B`, `chips:`, `tabs:`, `web: url`,
`row: trái | phải`, `progress: 45 | nhãn`, `divider:`, `space: 20`, và lớp phủ `toast:`, `snackbar: chữ | NÚT`, `dialog: Tiêu đề | nội dung hoặc [*A, B] | Hủy, OK`,
`drawer: Tiêu đề | A, B`, `fab: +`, `bottomnav: *A | B`, `keyboard:`.
Thêm ` @N` ở cuối một dòng để khi bấm vào phần tử đó thì nhảy tới bước N.

Có thể chèn HTML thô: một đoạn bắt đầu bằng `<` (ví dụ `<div class="demo-row">…`) được giữ nguyên.

## Các chặng mở rộng (07/12/2026)

- `11-async.md`: Thread, Coroutine, Flow, LiveData, RxJava/RxKotlin.
- `12-di-re.md`: manual DI/Hilt và Reverse Engineering có bài lab.
- `13-navigation.md`: menu, Toolbar, Tab, Navigation/back stack.
- `14-print-biometric.md`: in HTML/custom PDF và AndroidX Biometric.
- `15-ai-sdlc.md`: AI/Agents trong SDLC và bài thực hành tổng hợp.

12 bài mới dùng lại khối điện thoại tương tác, sơ đồ, code và câu hỏi của roadmap. Chọn các nút bước bên dưới điện thoại hoặc bấm phần tử có gợi ý để chuyển trạng thái. Đây là mô phỏng giáo dục, không chạy Android API trong trình duyệt. Các bài có mục nguồn đọc; code trích đoạn được ghi rõ dependency hoặc phần app cần tự triển khai. Nhãn “Mở rộng” không gán tuần học khi chưa có lịch môn học.
