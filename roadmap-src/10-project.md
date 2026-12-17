@@ id: hw-kotlin
sec: project
title: Bài tập Kotlin & OOP
week: W01
short: Homework 1 (hàm xử lý chuỗi), Homework 2 (OOP: Company, Library) — luyện Kotlin trước khi vào Android.
tags: homework 1 2 kotlin oop company library string inheritance
src: Homework 1 – Bài tập chuỗi | w01/Homework 1-10 bài cuối.pdf
src: Homework 2 – OOP | w01/Homework 2.pdf
src: A02 – Kotlin (Assignments 1) | w01/A02-Kotlin_v2_0.pdf
---
## Homework 1 — Hàm xử lý chuỗi
Viết các hàm nhận chuỗi, trả kết quả và gọi thử: độ dài, nối chuỗi, in hoa, tìm và thay bằng "nlhdung", xóa chuỗi con, chèn đầu/cuối, kiểm tra số đối xứng… Gợi ý API có trong chủ đề [Collections, Filter & Exception](#/t/kt-collections).
```kotlin
fun isPalindrome(n: Int): Boolean = n.toString().let { it == it.reversed() }
fun replaceWithName(s1: String, s2: String) = s1.replace(s2, "nlhdung")

fun main() {
    println(isPalindrome(12321))                 // true
    println(replaceWithName("I love cats", "cats"))
}
```

:::console Output
true
I love nlhdung
:::


## Homework 2 — OOP
### Assignment Company (làm tại lớp)
Công ty ABC quản lý nhân viên: mã, họ tên, ngày sinh, địa chỉ. Hai loại:
- **Nhân viên sản xuất**: lương = số sản phẩm × 20.000đ
- **Nhân viên công nhật**: lương = số ngày × 300.000đ

Yêu cầu: class `NVSanXuat`, `NVCongNhat` kế thừa `NhanVien`; hàm nhập, xuất, tính lương; **5 constructor** cho mỗi class.
```kotlin
open class NhanVien(var ma: String = "", var hoTen: String = "", var ngaySinh: String = "", var diaChi: String = "") {
    constructor(ma: String) : this(ma, "", "", "")
    open fun tinhLuong(): Double = 0.0
    open fun nhap() { print("Mã: "); ma = readln(); print("Họ tên: "); hoTen = readln() }
    open fun xuat() = println("$ma | $hoTen | ${"%,.0f".format(tinhLuong())}đ")
}
```

:::console Chạy thử (nhập từ bàn phím)
Mã: SX01
Họ tên: Nguyễn Văn A
Số sản phẩm: 150
SX01 | Nguyễn Văn A | 3,000,000đ
// với NVCongNhat 22 ngày → 6,600,000đ
:::

### Assignment Library (về nhà)
Thư viện ABC quản lý thông tin và tính lệ phí — áp dụng cùng ý tưởng: class cha chung, các loại con override cách tính phí.

> Kiến thức cần: chủ đề [Class & OOP](#/t/kt-oop) — `open`, `override`, constructor phụ, `toString()`.
???
Q: Vì sao `tinhLuong()` trong class cha phải là `open`?
A: Hàm trong Kotlin mặc định final; phải `open` thì lớp con mới `override` được.

@@ id: hw-student
sec: project
title: Student Management App (v1 → v3)
week: W04–W06
short: Dự án xuyên suốt: v1 lưu file text + ListView, v2 RecyclerView/Spinner/AutoComplete/JSON, v3 SQLite hoặc Realm + WebView.
tags: student management homework recyclerview spinner autocomplete json sqlite realm webview crud
src: W4 – Homework v1 | w04-a/W4-Homework01.key.pdf
src: W5 – Homework v2 | w04-b/W5-Homework02.pdf
src: W5 – Homework v2 (Jetpack Compose) | w05-Jetpack Compose+Review/W5-Homework02 with Jetpack Compose.pdf
src: W6 – Assignment v3 | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/W6-Assignment.pdf
deep: Kiến trúc & pipeline Student Management App | w04-a/StudentManagementApp_Architecture_Pipeline.html
deep: W04 · Case study | w04-a/index.html#ch6-case-study
deep: W05 · Bài tập 2 — Student Management (Compose) | w05-Jetpack Compose+Review/index.html#c15
deep: W06 · Ghép thành Student Management v3 | w06-Figma+Web+LocalDB/index.html#assignment
---
## Yêu cầu chung (mọi phiên bản)
- Nhập thông tin sinh viên: **họ tên, ngày sinh, lớp, giới tính**.
- Hiển thị danh sách sinh viên.
- Chọn một sinh viên để **sửa** hoặc **xóa**, rồi tải lại danh sách.

:::phone Luồng dùng app hoàn chỉnh solo
== Danh sách ==
appbar: Sinh viên | ▦
input: 🔍 Tìm theo tên |
item: 👩 | Nguyễn Thị Dung | 21CTT1 · Nữ
item: 👨 | Trần Văn An | 21CTT2 · Nam
fab: + @2
?: RecyclerView + AutoComplete tìm tên (v2).
== Thêm sinh viên ==
appbar: ← Thêm sinh viên
input: Họ tên | Lê Thị Bình
input: Ngày sinh | 15/05/2004
spinner: 21CTT1
radio: Nam | *Nữ
button: Lưu @3
?: DatePicker cho ngày sinh, Spinner chọn lớp, RadioButton giới tính.
== Đã lưu ==
appbar: Sinh viên | ▦
item: 👩 | Nguyễn Thị Dung | 21CTT1 · Nữ
item: 👨 | Trần Văn An | 21CTT2 · Nam
item: 👩 | Lê Thị Bình | 21CTT1 · Nữ @4
toast: Đã lưu
?: Ghi xuống file / JSON / DB rồi cập nhật danh sách ngay.
== Nhấn giữ → Xóa ==
appbar: Sinh viên
item: 👩 | Lê Thị Bình | 21CTT1 · Nữ
dialog: Xóa sinh viên | Xóa Lê Thị Bình? | Hủy, Xóa @5
== Đổi sang lưới ==
appbar: Sinh viên | ☰
grid: 2 | 👩 👨 👩 👨
?: v2: đổi `LayoutManager` sang Grid.
== Mở thông tin (v3) ==
appbar: ← Thông tin
web: file:///android_asset/student.html
h: Nguyễn Thị Dung
text: Lớp: 21CTT1 · Nữ · 2003
?: v3: bấm link mở thông tin sinh viên bằng WebView; dữ liệu lấy từ SQLite/Realm.
:::


## Từng phiên bản
| Phiên bản | Tuần | Thêm gì | Chủ đề cần học |
|---|---|---|---|
| **v1** | W04 | lưu bằng **file text** (định dạng tự đặt), ListView | Đọc/ghi File, ListView & ArrayAdapter, Intent |
| **v2** | W05 | **RecyclerView**, **Spinner** chọn lớp, **AutoComplete** tìm tên, nút đổi **grid/linear**, lưu **JSON** | RecyclerView, Spinner/AutoComplete, JSON |
| v2 Compose | W05 | làm lại v2 bằng Jetpack Compose | LazyColumn/Grid, State hoisting |
| **v3** | W06 | lưu bằng **SQLite hoặc Realm**; bấm link mở thông tin SV bằng **HTML/WebView** | SQLite & Room / Realm, WebView |

## Kiến trúc gợi ý
~ Activity/Composable (UI) > ViewModel > Repository > FileStore / JSON / Room / Realm
Thiết kế `Repository` có cùng interface cho mọi phiên bản → nâng v1 lên v3 chỉ cần thay lớp lưu trữ:
```kotlin
interface StudentRepository {
    fun getAll(): List<Student>
    fun add(s: Student)
    fun update(s: Student)
    fun delete(id: Int)
}
class TextFileRepository(ctx: Context) : StudentRepository { /* v1 */ }
class JsonRepository(ctx: Context) : StudentRepository { /* v2 */ }
class RealmRepository(realm: Realm) : StudentRepository { /* v3 */ }
```

## Checklist trước khi nộp
- Thêm / sửa / xóa đều cập nhật danh sách ngay (`notifyDataSetChanged` hoặc state mới).
- Dữ liệu **còn nguyên** sau khi tắt hẳn app và mở lại.
- Xoay màn hình không mất dữ liệu đang nhập.
- Có AlertDialog xác nhận trước khi xóa; DatePicker cho ngày sinh.
- Commit theo quy định `[+] [-] [m]`.
???
Q: Nút "đổi grid/linear" trong v2 cần đổi gì trong code?
A: Đổi `recyclerView.layoutManager` giữa `LinearLayoutManager` và `GridLayoutManager` (adapter giữ nguyên).
Q: Muốn nâng từ v2 (JSON) lên v3 (Realm) mà ít sửa UI nhất, nên thiết kế thế nào?
A: Đặt mọi thao tác dữ liệu sau một interface Repository; UI/ViewModel chỉ gọi interface, đổi implementation là xong.

@@ id: hw-gallery
sec: project
title: Photo Gallery
week: W04–W05
short: Bài tập: đọc và hiển thị ảnh trong máy bằng GridView/RecyclerView/CardView (hoặc Compose), bấm ảnh để xem ở màn hình mới.
tags: photo gallery homework grid image mediastore photo picker detail
src: A08 p2 – Homework (trang 57) | w04-b/A08-UI - List-based widgets-p2.pdf | 57
deep: A08 phần 2 · SD card practice | w04-b/A08_p2_List_Based_Widgets_Advanced.html#sdcard-practice
deep: W05 · Bài tập 1 — Photo Gallery (Compose) | w05-Jetpack Compose+Review/index.html#c14
---
## Đề bài
- Tải và hiển thị ảnh từ điện thoại (SD card, internal storage…) bằng **GridView / RecyclerView / CardView**.
- Chạm một ảnh → mở ảnh đó trong **Activity mới** (hoặc màn hình mới với Navigation Compose).

## Các bước
1. Lấy ảnh: **Photo Picker** (không cần quyền) hoặc truy vấn `MediaStore.Images` (cần quyền `READ_MEDIA_IMAGES` từ Android 13).
2. Hiển thị lưới: `RecyclerView` + `GridLayoutManager(this, 3)` + item là `CardView` chứa `ImageView`; hoặc `LazyVerticalGrid`.
3. Tải ảnh mượt: dùng **Coil** / Glide thay vì tự decode bitmap.
4. Click → `Intent(this, DetailActivity::class.java).putExtra("uri", uri.toString())`.
```kotlin
val cursor = contentResolver.query(
    MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
    arrayOf(MediaStore.Images.Media._ID), null, null,
    "${MediaStore.Images.Media.DATE_ADDED} DESC"
)
val uris = mutableListOf<Uri>()
cursor?.use { c ->
    val idCol = c.getColumnIndexOrThrow(MediaStore.Images.Media._ID)
    while (c.moveToNext())
        uris += ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, c.getLong(idCol))
}
```

:::phone Photo Gallery
== Lưới ảnh ==
appbar: Thư viện
grid: 3 | 🏞️ 🌄 🌅 🏔️ 🌊 🌋 🏝️ 🌉 🗻 🌁 🏜️ 🌃 @2
?: Ảnh mới nhất lên đầu (`DATE_ADDED DESC`).
== Chạm một ảnh ==
appbar: ← Chi tiết
img: 🌊 | IMG_2025_0412.jpg
?: `DetailActivity` nhận `uri` qua Intent extra và hiển thị bằng Coil.
:::

???
Q: Từ Android 13 cần quyền gì để đọc ảnh qua MediaStore?
A: `READ_MEDIA_IMAGES` (thay cho `READ_EXTERNAL_STORAGE`); hoặc dùng Photo Picker không cần quyền.

@@ id: midterm
sec: project
title: Midterm — Wallpaper App
week: W07
short: Đồ án giữa kỳ: app hình nền dùng Unsplash/Pixabay API — danh sách ảnh cao ngẫu nhiên, tải thêm, tìm kiếm, màn chi tiết lưu/chia sẻ/toàn màn hình.
tags: midterm wallpaper unsplash pixabay api staggered grid pull to refresh search save share fullscreen
src: Đề Midterm | w07-Midterm.docx.pdf
deep: Hướng dẫn làm Wallpaper App (đầy đủ) | w07-Midterm-Guide.html
deep: Bảng điểm và cách đáp ứng | w07-Midterm-Guide.html#scoring
deep: Các bước thực hiện | w07-Midterm-Guide.html#steps
---
## Đề bài tóm tắt
App hình nền đơn giản, lấy ảnh chất lượng cao từ **Unsplash** hoặc **Pixabay** API.
```text
https://api.unsplash.com/photos/?client_id=KEY&page=N
https://api.unsplash.com/search/photos?client_id=KEY&page=N&query=TERM
https://pixabay.com/api/?key=KEY&page=N&image_type=photo
https://pixabay.com/api/?key=KEY&page=N&q=TERM&image_type=photo
```

:::phone Wallpaper App mong đợi
== Danh sách ==
appbar: Wallpapers | 🔍 @3
stagger: 🏞️ 🌄 🌅 🏔️ 🌊 🌋 🏝️ 🌉
?: Lưới staggered: các ô **cao ngẫu nhiên** (1đ). Ảnh lấy từ API (2đ).
== Kéo xuống / cuộn tới cuối ==
appbar: Wallpapers | 🔍
center: ⟳ Đang tải thêm…
stagger: 🆕 🆕 🏞️ 🌄 🌅 🏔️ 🌊 🌋
?: Pull-to-refresh: ảnh mới **luôn ở trên cùng** (1đ). Cuộn tới cuối thì tải trang tiếp (1đ).
== Tìm kiếm ==
appbar: ← Tìm kiếm
input: Từ khóa | cat|
stagger: 🐈 🐱 😺 🐈‍⬛ 😸 🐾 @4
?: Gọi `search/photos?query=cat` (2đ).
== Chi tiết ==
appbar: ←  ·  💾  ·  📤  ·  ⛶
img: 🐈 | Ảnh lớn
buttons: Back | Save | Share | *Full @5
?: 4 nút: Back, Save (lưu vào thư viện ảnh), Share (`ACTION_SEND`), Full screen (2đ).
== Toàn màn hình ==
img: 🐈 | chế độ toàn màn hình — ẩn thanh trạng thái
?: Bấm lần nữa để thoát toàn màn hình.
:::


## Bảng điểm
| Phần | Yêu cầu | Điểm |
|---|---|---|
| **View 1 – Danh sách** | list/grid nạp ảnh từ API vào từng ô | 2 |
| | kéo xuống cuối → tải thêm ảnh vào cùng danh sách | 1 |
| | ảnh mới luôn ở trên cùng; có thể làm pull-to-refresh | 1 |
| | các ô có **chiều cao ngẫu nhiên** | 1 |
| | chức năng **tìm kiếm** | 2 |
| **View 2 – Chi tiết** | hiện ảnh + 4 nút: **Back, Save** (vào thư viện ảnh), **Share**, **Full screen** | 2 |
| **Điểm xuất sắc** | 2+ tính năng nâng cao, UI đẹp, dùng thread hợp lý | 1.5 |

## Bản đồ kiến thức → yêu cầu
| Yêu cầu | Chủ đề trong roadmap |
|---|---|
| Gọi API, parse JSON | Web Service & REST, Retrofit, JSON |
| Lưới cao ngẫu nhiên | LazyColumn/Grid (Staggered) hoặc RecyclerView + StaggeredGridLayoutManager |
| Tải thêm khi cuộn | LazyColumn — "Tải thêm khi cuộn tới cuối" |
| Tìm kiếm | Component cơ bản (TextField) + Retrofit `@Query` |
| Màn chi tiết | Scaffold & Điều hướng / Intent |
| Share ảnh | Intent (`ACTION_SEND`) |
| Lưu ảnh | Đọc/ghi File + MediaStore |
| Không đơ UI | coroutine / `enqueue` (thread) |
> Trang hướng dẫn chi tiết (kiến trúc, từng bước, lỗi thường gặp, checklist) đã có sẵn: **w07-Midterm-Guide.html** — link ở ô "Đọc sâu hơn" phía trên.
???
Q: Yêu cầu "ô có chiều cao ngẫu nhiên" giải quyết bằng gì?
A: `LazyVerticalStaggeredGrid` (Compose) hoặc `StaggeredGridLayoutManager` (RecyclerView), mỗi ảnh một chiều cao (theo tỉ lệ ảnh hoặc ngẫu nhiên).
Q: Chia sẻ ảnh sang app khác dùng gì?
A: Implicit intent `ACTION_SEND` với `type = "image/*"` và `EXTRA_STREAM` là Uri của ảnh (qua FileProvider/MediaStore).
