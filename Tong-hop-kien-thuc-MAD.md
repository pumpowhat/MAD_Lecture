# Tổng hợp kiến thức môn Lập trình Android (MAD)

**Mục tiêu:** Chọn kiến thức phù hợp để làm đồ án bám sát nội dung môn học, tránh mở rộng quá xa.

**Nguồn chính:** `index.html` trong thư mục `MAD_Lecture`; đối chiếu thêm một số slide gốc. Phần W08 được ghi riêng vì chưa được đưa vào roadmap.

**Phạm vi xác nhận:** Nội dung dưới đây có trong tài liệu được cung cấp. Tài liệu không xác nhận thầy đã giảng hết từng mục trên lớp.

## 1. Kotlin và nền tảng Android

| Nhóm kiến thức | Nội dung cụ thể |
| --- | --- |
| Kotlin cơ bản | `val`, `var`, kiểu dữ liệu, chuỗi, `if`, `when`, vòng lặp, mảng |
| Hàm | Function, tham số mặc định, lambda, higher-order function, extension function, `let` / `apply` / `with` |
| Collections | List, Set, Map; `filter`, `map`, sắp xếp, nhóm dữ liệu; xử lý exception |
| Hướng đối tượng | Class, constructor, visibility, kế thừa, abstract class, interface, data class, enum, object |
| Null safety | Nullable, `?.`, `?:`, `!!`, smart cast, `lateinit`, `by lazy` |
| Công cụ | Android Studio, SDK, Emulator/AVD, thiết bị thật, ADB, Logcat, Device Explorer, Git/GitLab |
| Cấu trúc ứng dụng | Cấu trúc project, Gradle, AndroidManifest.xml, Context, resources |
| Thành phần Android | Giới thiệu Activity, Service, BroadcastReceiver, ContentProvider |
| Activity và Fragment | Activity lifecycle, Fragment lifecycle, thêm/thay Fragment |
| Intent | Explicit/implicit Intent, truyền extras, mở màn hình, nhận kết quả, gọi ứng dụng hệ thống |
| Thay đổi cấu hình | Xoay màn hình, `onSaveInstanceState`, layout ngang/dọc, đa ngôn ngữ |
| Kiến trúc | MVC, MVVM, ViewModel; tách dữ liệu, giao diện và xử lý |
| Thiết kế UI | Figma: Frame, Group, Auto layout, prototype |

**Có thể áp dụng:** tổ chức màn hình hợp lý, giữ dữ liệu khi xoay máy, truyền dữ liệu giữa màn hình, viết model Kotlin và ViewModel đơn giản.

---

## 2. Giao diện truyền thống: XML / View

| Đầu mục | Nội dung cụ thể |
| --- | --- |
| Layout cơ bản | View/ViewGroup, LinearLayout, RelativeLayout, TableLayout, ScrollView, HorizontalScrollView |
| ConstraintLayout | Ràng buộc vị trí, alignment, baseline, guideline, barrier, chain, kích thước `0dp`, UI co giãn |
| Widget | TextView, EditText, Button, ImageView, CheckBox, RadioButton/RadioGroup, Switch; xử lý sự kiện |
| ListView | ArrayAdapter, custom item, cập nhật danh sách |
| RecyclerView | Adapter, ViewHolder, click item, LinearLayoutManager, GridLayoutManager |
| Thành phần danh sách khác | CardView, GridView, Spinner, AutoCompleteTextView |
| Thông báo và hộp thoại | Toast, Snackbar, PopupMenu, AlertDialog, DialogFragment, DatePicker, TimePicker |
| Resources | String, color, dimen, drawable, font; tài nguyên theo ngôn ngữ/kích thước màn hình |

## 3. Giao diện bằng Jetpack Compose

| Đầu mục | Nội dung cụ thể |
| --- | --- |
| Tư duy Compose | UI khai báo, `@Composable`, `@Preview`, `setContent`, recomposition |
| State | `mutableStateOf`, `remember`, `rememberSaveable`, state hoisting, kết hợp ViewModel |
| Component | Text, TextField, OutlinedTextField, Button, Checkbox, RadioButton, Surface, Image |
| Modifier | Padding, size, fillMax, weight, border, clip, clickable, alpha/rotate/scale; thứ tự modifier |
| Layout | Row, Column, Box, Arrangement, Alignment, cuộn; ConstraintLayout trong Compose |
| Danh sách/lưới | LazyColumn, LazyRow, LazyVerticalGrid, LazyHorizontalGrid, Lazy Staggered Grid |
| Khung màn hình | Scaffold, TopAppBar, BottomBar, FloatingActionButton, Navigation Drawer |
| Điều hướng | Navigation Compose, NavController, NavHost, chuyển màn hình |
| Ảnh từ mạng | Coil để hiển thị ảnh |

**Cách chọn:** RecyclerView thuộc hệ XML/View; LazyColumn thuộc Compose. Chọn một hướng giao diện chính, không cần dùng cả hai chỉ để đưa nhiều kiến thức vào đồ án.

**Ví dụ:** màn danh sách dùng RecyclerView hoặc LazyColumn; màn thêm/sửa dùng form; màn xóa có dialog xác nhận; danh mục dùng Spinner hoặc thành phần chọn tương ứng trong Compose.

---

## 4. Lưu trữ dữ liệu cục bộ

| Đầu mục | Nội dung cụ thể | Ứng dụng trong đồ án |
| --- | --- | --- |
| File | Đọc `res/raw`, đọc/ghi file, internal/external storage, Device Explorer | Lưu/đọc dữ liệu, xuất nội dung đơn giản |
| SharedPreferences | Dữ liệu nhỏ dạng key–value, đọc/ghi/xóa | Theme, ngôn ngữ, cờ đã xem hướng dẫn, tên đăng nhập đã nhớ |
| JSON | Object/array, serialize/deserialize, kotlinx.serialization | Lưu danh sách, trao đổi dữ liệu API |
| XML dữ liệu | SAX/XmlPullParser và DOM | Đọc nội dung XML khi đề tài cần |
| SQLite và Room | CSDL cục bộ; Entity, DAO, Database, CRUD | Lưu dữ liệu có cấu trúc như công việc, sản phẩm, sinh viên |
| Realm | Model, cấu hình database, truy vấn, thêm/sửa/xóa | Một lựa chọn lưu dữ liệu cục bộ khác |

**Cách chọn:** Dùng Room hoặc Realm cho dữ liệu chính, chọn một. SharedPreferences dùng cho cài đặt nhỏ. Không cần dùng đồng thời file text, JSON, Room và Realm cho cùng một chức năng.

## 5. Các bài tập mẫu làm căn cứ chọn phạm vi

| Bài tập | Kiến thức được vận dụng |
| --- | --- |
| Currency Converter | Input, Button, xử lý Kotlin, hiển thị kết quả |
| Student Management v1 | ListView, Activity/Intent, lưu file text |
| Student Management v2 | RecyclerView, Spinner, AutoComplete, đổi list/grid, lưu JSON |
| Student Management bằng Compose | Lazy list/grid, state và state hoisting |
| Student Management v3 | SQLite hoặc Realm, HTML/WebView |
| Photo Gallery | GridView/RecyclerView hoặc Compose grid, hiển thị ảnh, mở màn chi tiết |
| Midterm Wallpaper App | API ảnh, danh sách/lưới cao khác nhau, tải thêm, tìm kiếm, lưu/chia sẻ ảnh, toàn màn hình |

**Các hành vi nên làm tốt:** thêm/sửa/xóa cập nhật danh sách ngay; dữ liệu còn sau khi tắt và mở lại app; giữ dữ liệu đang nhập khi xoay màn hình; xác nhận trước khi xóa; hiển thị trạng thái tải và lỗi khi có gọi mạng.

---

## 6. Web, mạng và Firebase

| Đầu mục | Nội dung cụ thể |
| --- | --- |
| WebView | Hiển thị URL, HTML trong assets, HTML tạo từ dữ liệu; load/reload, back/forward |
| WebView và JavaScript | JavaScript gọi Kotlin qua JavascriptInterface; Kotlin gọi JavaScript |
| Web Service / REST | Client–server, endpoint, GET/POST/PUT/DELETE, mã trạng thái HTTP, JSON response |
| Retrofit | Interface khai báo API, Gson, gọi bất đồng bộ bằng enqueue, tham số/header |
| Firebase setup | Tạo project, kết nối app, google-services.json, Firebase BoM |
| Firebase Authentication | Đăng ký/đăng nhập email–mật khẩu; nội dung về Google/Facebook login và trạng thái người dùng |
| Realtime Database | Đọc/ghi/sửa/xóa, lắng nghe thay đổi, danh sách, sắp xếp và lọc |
| Cloud Storage | Upload/download/xóa file, lấy URL ảnh |

**Có thể áp dụng:** lấy dữ liệu API bằng Retrofit; đăng nhập bằng Firebase Auth; lưu dữ liệu trực tuyến bằng Realtime Database; lưu ảnh bằng Cloud Storage. Chỉ thêm phần phù hợp với chức năng đề tài.

## 7. Tài liệu W08 chưa có trong index.html

Thư mục `w08-27Dec_Firebase+Noti+Services` có thêm các slide sau. Chỉ xem là phần đã học trên lớp nếu lớp đã học W08.

| Đầu mục | Nội dung có trong slide |
| --- | --- |
| Local Notification | Thông báo trên thiết bị, NotificationChannel, PendingIntent |
| Firebase Cloud Messaging | Push notification, token thiết bị, xử lý tin nhắn |
| Android Service | Started/bound service, startService, bindService; ví dụ Thread và Handler |

Các file tương ứng: `A15.4-Local Notification.pdf`, `A15.5-Remote Notifications with Firebase Cloud Messaging.pdf`, `A16-Services.pdf`.

**Phân biệt:** Notification là tính năng thông báo; Service là thành phần ứng dụng. Tài liệu Service cũng chỉ rõ tác vụ nặng cần xử lý luồng phù hợp, vì Service không tự tạo một luồng nền riêng.

---

## 8. Bộ kiến thức đề xuất cho đồ án

| Phần của đồ án | Cách triển khai bám tài liệu |
| --- | --- |
| Giao diện | Compose hoặc XML + ConstraintLayout |
| Danh sách | LazyColumn/LazyVerticalGrid hoặc RecyclerView |
| Thêm/sửa dữ liệu | Form, kiểm tra nhập liệu, DatePicker nếu cần |
| Xóa | AlertDialog xác nhận |
| Điều hướng | Navigation Compose hoặc Activity/Intent |
| Tổ chức code | MVVM + ViewModel ở mức đơn giản |
| Lưu dữ liệu chính | Room hoặc Realm |
| Cài đặt nhỏ | SharedPreferences |
| Dữ liệu mạng nếu cần | Retrofit + JSON |
| Tài khoản/đồng bộ nếu cần | Firebase Auth + Realtime Database |
| Ảnh nếu cần | Coil, Cloud Storage |
| Nhắc việc nếu đã học W08 | Local Notification |

**Một phạm vi phù hợp:** danh sách → chi tiết → thêm/sửa/xóa → tìm kiếm/lọc → lưu dữ liệu → cài đặt. Chuỗi chức năng này đã vận dụng được nhiều kiến thức của môn học.

**Ví dụ bộ công nghệ:** Kotlin + Compose + Navigation Compose + ViewModel + Room + SharedPreferences. Nếu đề tài cần dữ liệu trực tuyến, bổ sung Retrofit hoặc các dịch vụ Firebase phù hợp.

## 9. Những phần không nên đưa vào mặc định

- Hilt/Dagger, kiến trúc nhiều tầng/module phức tạp, Paging 3, backend tự xây, WebSocket và AI chưa có cơ sở từ nội dung index.html để xem là phần đã học. Đây là giới hạn của bản tổng hợp, không phải kết luận rằng thầy cấm sử dụng.
- Coroutine, StateFlow và Repository có xuất hiện trong roadmap hoặc một số slide; nên dùng ở mức đơn giản và giải thích được vai trò, luồng dữ liệu.
- Các framework như Flutter, React Native, .NET MAUI được giới thiệu để tham khảo; không nên tự xem là hướng triển khai chính của môn Android này.
- Không cần tích hợp mọi công nghệ đã học. Chọn công nghệ theo chức năng, tránh dùng nhiều cơ chế cùng giải quyết một nhu cầu.

**Tiêu chí tự kiểm tra:** Với mỗi thư viện hoặc kỹ thuật đưa vào, bạn giải thích được nó dùng để làm gì, có căn cứ ở bài nào, và tự sửa được phần code sử dụng nó.
