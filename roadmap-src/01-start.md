@@ id: course-intro
sec: start
title: Giới thiệu môn học
week: W01
short: Môn học dạy gì, chấm điểm thế nào, và quy định nộp bài trên GitLab mà bạn phải theo suốt học kỳ.
tags: grade gitlab policy
src: A01 – Course Introduction | w01/A01-Course Introduction_v2_0.pdf
---
## Mục tiêu của môn
Môn học dạy cách phát triển ứng dụng cho **Android**, ngôn ngữ chính là **Kotlin** (có thể dùng Java). Sau môn học bạn cần:
- Hiểu cách các mẫu thiết kế như **MVC / MVVM** được dùng trong framework.
- Viết app nhận input chạm, bàn phím và cảm biến.
- Lưu trữ dữ liệu trong app (file, preferences, database).
- Tối ưu hiệu năng, dùng thread; tạo service chạy nền / tiền cảnh.
- Gửi dữ liệu lên server; dùng bản đồ, video, audio, thông báo, đa ngôn ngữ.

## Cơ cấu điểm
| Thành phần | Tỉ lệ |
|---|---|
| Final Project (đồ án cuối kỳ) | 50% |
| Mid Project (đồ án giữa kỳ) | 20% |
| Final Theory (lý thuyết cuối kỳ) | 20% |
| Practice / Quiz + Bonus | 10% |

> Đồ án chiếm **70%** tổng điểm, nên mọi chủ đề trong roadmap này nên được học kèm thực hành, không chỉ đọc lý thuyết.

:::bars Tỉ lệ điểm
Final Project | 50
Mid Project | 20
Final Theory | 20
Practice / Quiz + Bonus | 10
:::

## Quy định GitLab (quan trọng)
- Thêm thầy (`nlhdung`) làm **Admin** của repo.
- Tên repo: `Android-UMTXX-YY` — `XX` là năm học, `YY` là mã nhóm.
- **Mỗi tính năng mới là một commit.** Commit message phải có tiền tố:
| Tiền tố | Ý nghĩa | Ví dụ |
|---|---|---|
| `[+]` | thêm tính năng | `[+] Thêm màn hình đăng nhập` |
| `[-]` | bỏ tính năng | `[-] Bỏ nút chia sẻ cũ` |
| `[m]` | sửa tính năng | `[m] Đổi layout danh sách sang grid` |
- Cấu trúc thư mục repo: `Source`, `Release`, `Docs`, `Videos`, `References`.

:::console Lịch sử commit đúng quy định
$ git log --oneline
a91f3c2 [+] Thêm chức năng tìm kiếm sinh viên
7be0d14 [m] Đổi danh sách sang RecyclerView
52c9e8a [-] Bỏ màn hình giới thiệu
1f03b77 [+] Thêm màn hình đăng nhập
:::


! Gian lận / đạo văn bị **0 điểm cả môn** và báo lên trường. Học nhóm được khuyến khích nhưng bài cá nhân phải tự làm.

## Công cụ sẽ dùng
- Nền tảng Android, ngôn ngữ Kotlin, IDE Android Studio + Emulator.
- Quản lý phiên bản: Git / GitLab.
- Thiết kế UI/UX: Figma (chính), Sketch, Adobe XD, InVision.
- Cross-platform để tham khảo: Flutter, .NET MAUI, React Native.

## Bài tập tuần 1
- Cài Android Studio, chạy được app đầu tiên.
- Kết nối điện thoại thật với máy tính để chạy app.
- Chạy **2 emulator** cùng lúc.
- Làm quen Git: tạo repo, commit, push.
???
Q: Đồ án (giữa kỳ + cuối kỳ) chiếm bao nhiêu phần trăm điểm?
A: 70% (50% cuối kỳ + 20% giữa kỳ).
Q: Commit sửa giao diện màn hình danh sách nên viết thế nào?
A: Dùng tiền tố `[m]`, ví dụ `[m] Sửa giao diện màn hình danh sách`.
Q: Repo của nhóm 07, năm học 24 đặt tên là gì?
A: `Android-UMT24-07`.

@@ id: mobile-market
sec: start
title: Thị trường di động
week: W01
short: Bức tranh thị trường mobile — vì sao học Android, và bài tập khảo sát thị trường của tuần 1.
tags: state of mobile market share homework 3
src: State of Mobile 2025 | w01/State of Mobile 2025.pdf
src: Homework 3 – Khảo sát thị trường | w01/Homework 3.pdf
---
## Vì sao cần biết thị trường?
Trước khi viết app, cần biết người dùng đang ở đâu, dùng hệ điều hành nào và tiêu tiền vào loại app nào. Báo cáo **State of Mobile 2025** (đính kèm ở tuần 1) cho số liệu về lượt tải, thời gian sử dụng và doanh thu theo từng nhóm app và từng khu vực.

## Những điểm nên ghi nhớ
- **Android** chiếm phần lớn thị phần hệ điều hành di động toàn cầu; **iOS** dẫn đầu về doanh thu trên mỗi người dùng.
- Thời gian dùng điện thoại mỗi ngày tiếp tục tăng; người dùng dành phần lớn thời gian trong app mạng xã hội, video, game.
- Các nhóm app tăng mạnh gần đây: AI / chatbot, tài chính, mua sắm, giải trí ngắn (short video).

## Bài tập Homework 3
Khảo sát và phân tích quy mô thị trường theo năm:
1. Thị trường tìm kiếm trên di động.
2. Nội dung được truy cập từ smartphone.
3. So sánh mobile với các kênh khác: báo giấy, internet, TV.
4. Thị phần hệ điều hành di động.
5. Một vài ý tưởng sản phẩm mới cho năm hiện tại.

> Gợi ý nguồn: techcrunch.com, gizmodo.com, openautoalliance.net, và chính báo cáo State of Mobile 2025.
???
Q: Vì sao Android là lựa chọn tốt để bắt đầu học lập trình di động?
A: Thị phần lớn nhất thế giới, công cụ miễn phí, có thể chạy thử trên emulator hoặc máy thật dễ dàng, và là nền tảng chính thức của môn học.

@@ id: android-intro
sec: start
title: Android là gì?
week: W01
short: Bên trong một smartphone có gì, Android được xây dựng theo các tầng nào, và so sánh với các hệ điều hành khác.
tags: os stack linux kernel art framework hardware
src: A03 – Android Development Introduction | w01/A03-Android Development Introduction_v2_0.pdf
deep: W02 · Chương 1: Nền tảng hệ điều hành & 4 thành phần | w02/index.html#chapter-01
---
## Phần cứng: bên trong một smartphone
Một smartphone là một máy tính thu nhỏ: **SoC** (CPU + GPU + modem), RAM, bộ nhớ flash, màn hình cảm ứng, pin, camera, và rất nhiều **cảm biến** (gia tốc, con quay, ánh sáng, tiệm cận, GPS, vân tay…). App Android có thể dùng tất cả những phần cứng này qua API của hệ điều hành.

## Phần mềm: Android là gì?
Android là hệ điều hành mã nguồn mở (AOSP) do Google phát triển, xây trên **nhân Linux**. Nó được tổ chức thành các tầng:
~ Apps (app của bạn, Phone, Camera…) > Java/Kotlin API Framework > Native C/C++ libs + Android Runtime (ART) > HAL > Linux Kernel

:::stack Kiến trúc Android — đọc từ trên xuống
Apps | App của bạn, Phone, Camera, Chrome… (ngang hàng nhau)
Java/Kotlin API Framework | Activity Manager, View System, Content Providers… — thứ bạn gọi khi code
Native libs + ART | SQLite, WebKit, OpenGL · Android Runtime chạy bytecode của app
HAL | Lớp chuẩn hóa để framework nói chuyện với camera, bluetooth, cảm biến…
Linux Kernel | Tiến trình, bộ nhớ, driver, bảo mật, năng lượng
:::

| Tầng | Vai trò |
|---|---|
| Linux Kernel | Quản lý tiến trình, bộ nhớ, driver, bảo mật, năng lượng |
| HAL (Hardware Abstraction Layer) | Giao diện chuẩn để framework nói chuyện với phần cứng (camera, bluetooth…) |
| Android Runtime (ART) | Chạy mã bytecode (DEX) của app; mỗi app chạy trong tiến trình riêng |
| Native libraries | WebKit, SQLite, OpenGL ES, Media framework… |
| Java API Framework | ActivityManager, WindowManager, Content Providers, View System… — thứ bạn gọi khi lập trình |
| Apps | App hệ thống và app của bạn — đều ngang hàng nhau |

## Android so với các hệ điều hành khác
- **iOS**: đóng, chỉ chạy trên thiết bị Apple, lập trình bằng Swift.
- **Android**: mở, nhiều hãng sản xuất (Samsung, Xiaomi, Oppo…), nhiều kích thước màn hình → phải thiết kế UI **co giãn** (xem ConstraintLayout).
- Ngoài ra có các framework đa nền tảng: Flutter, React Native, .NET MAUI.

## 4 thành phần chính của một app Android
| Thành phần | Dùng để |
|---|---|
| **Activity** | Một màn hình có giao diện |
| **Service** | Chạy tác vụ nền, không có giao diện (phát nhạc, tải file) |
| **Broadcast Receiver** | Nhận sự kiện hệ thống (pin yếu, có mạng, khởi động xong) |
| **Content Provider** | Chia sẻ dữ liệu giữa các app (danh bạ, ảnh) |
Các thành phần giao tiếp với nhau qua **Intent**, và phải được khai báo trong **AndroidManifest.xml**.

:::seq Chuyện gì xảy ra khi bạn chạm vào icon app?
Người dùng | Launcher | Android OS | App của bạn
Người dùng -> Launcher: chạm icon "MyApp"
Launcher -> Android OS: Intent(ACTION_MAIN, CATEGORY_LAUNCHER)
Android OS -> Android OS: đọc AndroidManifest.xml, tạo tiến trình mới
Android OS -> App của bạn: tạo MainActivity → onCreate()
App của bạn --> Người dùng: màn hình đầu tiên hiện ra
:::

???
Q: ART là gì và nằm ở tầng nào?
A: Android Runtime — môi trường chạy bytecode của app, nằm cùng tầng với native libraries, ngay trên HAL / Linux kernel.
Q: Thành phần nào dùng để phát nhạc khi người dùng đã thoát khỏi màn hình?
A: Service.
Q: Vì sao app Android phải chú ý nhiều kích thước màn hình hơn app iOS?
A: Vì Android chạy trên rất nhiều thiết bị của nhiều hãng với kích thước, độ phân giải khác nhau.

@@ id: setup
sec: start
title: Cài Android Studio & Emulator
week: W01
short: Cài bộ công cụ, tạo máy ảo (AVD), chạy app trên emulator và trên điện thoại thật.
tags: android studio sdk avd emulator adb device
src: A03.2 – Setup Environment (reading) | w01/A03.2-Setup Environment (reading).pdf
src: A03 – Android Development Introduction | w01/A03-Android Development Introduction_v2_0.pdf
---
## Bộ công cụ cần có
- **Android Studio** — IDE chính thức (dựa trên IntelliJ IDEA). Đi kèm: **Android SDK**, SDK Platform Tools (`adb`), Build Tools, **Gradle**.
- **AVD Manager** — tạo máy ảo Android (Android Virtual Device).
- **Device File Explorer** — xem file trong máy ảo/máy thật (dùng nhiều ở phần lưu trữ).
- **Logcat** — xem log của app (`Log.i("tag", "message")`).

## Tạo và chạy emulator (AVD)
1. Mở **Device Manager** → **Create Virtual Device**.
2. Chọn phần cứng (ví dụ Pixel 7), chọn **System Image** (một bản Android, nên chọn ảnh x86_64 có Google Play / Google APIs).
3. Đặt tên, chọn hướng màn hình, RAM… → Finish.
4. Bấm ▶ để khởi động, rồi bấm **Run 'app'** (Shift+F10).

> Muốn **chạy 2 emulator cùng lúc** (bài tập W01): tạo 2 AVD khác tên, khởi động cả hai, rồi chọn thiết bị đích trong danh sách cạnh nút Run.

## Chạy trên điện thoại thật
1. Vào **Settings → About phone**, chạm **Build number** 7 lần để bật Developer options.
2. Bật **USB debugging** (hoặc **Wireless debugging** từ Android 11).
3. Cắm cáp, đồng ý "Allow USB debugging" trên máy.
4. Kiểm tra bằng lệnh:
```bash
adb devices
# List of devices attached
# R58N12345AB    device
```

:::phone Bật Developer options trên điện thoại thật solo
== Settings → About phone ==
appbar: ← About phone
row: Model | Pixel 7
row: Android version | 15
row: Build number | AP3A.241005 @2
?: Chạm liên tục **7 lần** vào **Build number**.
== Chạm đủ 7 lần ==
appbar: ← About phone
row: Model | Pixel 7
row: Android version | 15
row: Build number | AP3A.241005
toast: You are now a developer!
?: Mục **Developer options** xuất hiện trong Settings → System.
== Developer options ==
appbar: ← Developer options
switch: on | Use developer options
switch: on | USB debugging
switch: off | Wireless debugging
?: Bật **USB debugging**, cắm cáp. Máy hỏi "Allow USB debugging?" → chọn **Allow**.
== Cắm cáp vào máy tính ==
appbar: ← Developer options
switch: on | USB debugging
dialog: Allow USB debugging? | The computer's RSA key fingerprint is: 3A:9F:… | Cancel, Allow
?: Sau khi Allow, lệnh `adb devices` sẽ hiện trạng thái `device` (thay vì `unauthorized`).
:::

## Lỗi hay gặp
! Emulator chạy rất chậm → bật ảo hóa (Intel VT-x / AMD-V) trong BIOS; trên Linux cần KVM.
! `adb devices` hiện `unauthorized` → rút cáp, cắm lại và chấp nhận hộp thoại trên điện thoại.
! Gradle sync lỗi lần đầu → kiểm tra mạng, chờ tải đủ dependencies, dùng đúng JDK đi kèm Android Studio.
???
Q: Công cụ dòng lệnh nào dùng để liệt kê thiết bị đang kết nối?
A: `adb devices` (thuộc SDK Platform Tools).
Q: Khi tạo AVD, "System Image" là gì?
A: Bản cài đặt hệ điều hành Android (phiên bản API + kiến trúc CPU) mà máy ảo sẽ chạy.

@@ id: project-structure
sec: start
title: Cấu trúc project & Manifest
week: W01–W02
short: Một project Android gồm những file nào, AndroidManifest.xml làm gì, và app đầu tiên — Currency Converter.
tags: manifest gradle res layout currency converter file structure
src: A03 – Android Development Introduction | w01/A03-Android Development Introduction_v2_0.pdf
src: A03 (cont) – Demo Currency converter | w02/A03-Android Development Introduction (cont).pdf
deep: W02 · Chương 3: Hệ thống tài nguyên | w02/index.html#chapter-03
---
## Cấu trúc thư mục
```text
app/
├── manifests/
│   └── AndroidManifest.xml      ← "giấy khai sinh" của app
├── kotlin+java/
│   └── com.example.app/
│       └── MainActivity.kt      ← code
└── res/                         ← tài nguyên (không phải code)
    ├── layout/activity_main.xml ← giao diện
    ├── drawable/                ← ảnh, shape, vector
    ├── mipmap/                  ← icon app
    └── values/                  ← strings.xml, colors.xml, themes.xml
Gradle Scripts/
├── build.gradle.kts (Project)
└── build.gradle.kts (Module: app) ← compileSdk, minSdk, dependencies
```

## AndroidManifest.xml
Khai báo mọi thứ hệ điều hành cần biết **trước khi** chạy app:
- Tên package, icon, tên app, theme.
- Danh sách **Activity / Service / Receiver / Provider**.
- Activity nào mở đầu tiên (intent-filter `MAIN` + `LAUNCHER`).
- **Quyền** (permission): Internet, camera, bộ nhớ…
```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET"/>
    <application android:label="@string/app_name" android:icon="@mipmap/ic_launcher">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
        <activity android:name=".SecondActivity"/>
    </application>
</manifest>
```
! Quên khai báo Activity trong Manifest → app crash với `ActivityNotFoundException` khi mở màn hình đó.

## App đầu tiên: Currency Converter
Màn hình gồm một `EditText` nhập số tiền, một `Button` "Convert" và một `TextView` hiện kết quả. Luồng hoạt động:
~ Người dùng nhập số > Bấm Convert > Đọc text, đổi sang Double > Nhân tỉ giá > Hiển thị kết quả
```kotlin
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        val edtAmount = findViewById<EditText>(R.id.edtAmount)
        val txtResult = findViewById<TextView>(R.id.txtResult)
        findViewById<Button>(R.id.btnConvert).setOnClickListener {
            val usd = edtAmount.text.toString().toDoubleOrNull()
            txtResult.text = if (usd == null) "Số không hợp lệ"
                             else "%.0f VND".format(usd * 25_000)
        }
    }
}
```

:::phone Currency Converter
== Mở app ==
appbar: Currency Converter
input: Số tiền (USD) |
button: Convert
result: Kết quả sẽ hiện ở đây
?: `onCreate()` chạy: `setContentView` nạp layout, `findViewById` lấy 3 view, gắn listener cho nút. Chưa tính gì cả.
== Gõ 100 ==
appbar: Currency Converter
input: Số tiền (USD) | 100|
button: Convert @3
result: Kết quả sẽ hiện ở đây
keyboard:
?: Gõ chữ vào `EditText` không gọi code nào của bạn. Thử bấm nút **Convert** đang nhấp nháy.
== Bấm Convert ==
appbar: Currency Converter
input: Số tiền (USD) | 100
button: Convert
result: 2500000 VND
?: Lambda trong `setOnClickListener` chạy: `"100".toDoubleOrNull()` → `100.0` → `100.0 × 25 000` → gán vào `txtResult.text`.
== Gõ "abc" rồi bấm ==
appbar: Currency Converter
input: Số tiền (USD) | abc
button: Convert
result: Số không hợp lệ
?: `"abc".toDoubleOrNull()` trả về `null` → vào nhánh `if (usd == null)`. App **không crash** (nếu dùng `toDouble()` thì crash).
:::

> `R.id.xxx`, `R.layout.xxx`, `R.string.xxx` là các hằng số Android Studio tự sinh từ thư mục `res/`. Đây là cách code "nhìn thấy" tài nguyên.
???
Q: Muốn app truy cập Internet cần làm gì?
A: Thêm `<uses-permission android:name="android.permission.INTERNET"/>` vào AndroidManifest.xml.
Q: Activity nào chạy đầu tiên khi bấm icon app?
A: Activity có intent-filter với action `MAIN` và category `LAUNCHER`.
Q: Vì sao nên dùng `toDoubleOrNull()` thay vì `toDouble()` khi đọc EditText?
A: `toDouble()` ném exception (crash) nếu người dùng nhập chuỗi rỗng hoặc không phải số; `toDoubleOrNull()` trả về null để mình xử lý.
