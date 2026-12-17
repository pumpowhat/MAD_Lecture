@@ id: layouts
sec: viewui
title: Layout cơ bản
week: W03
short: Cây View/ViewGroup, LinearLayout, RelativeLayout, TableLayout, ScrollView và các thuộc tính kích thước quan trọng.
tags: linearlayout relativelayout tablelayout scrollview view viewgroup match_parent wrap_content weight gravity dp sp
src: A07 – Basic controls and Layouts | w03/A07-User Interfaces (UI) - Basic controls and Layouts.pdf
deep: W03 · Chương 1: Layouts | w03/index.html#ch1-layouts
---
## View và ViewGroup
Giao diện Android là một **cây**: lá là **View** (TextView, Button…), nút trong là **ViewGroup** (layout) chứa các View khác. Layout được viết trong `res/layout/*.xml` và nạp bằng `setContentView(R.layout.activity_main)`.

:::tree Màn hình đăng nhập là một cây View
ConstraintLayout  ← ViewGroup gốc
  TextView "Login"  ← View (lá)
  LinearLayout (vertical)  ← ViewGroup lồng bên trong
    EditText "Tên đăng nhập"
    EditText "Mật khẩu"
  Button "Đăng nhập"
:::


## Thuộc tính kích thước
| Giá trị | Ý nghĩa |
|---|---|
| `match_parent` | rộng/cao bằng cha |
| `wrap_content` | vừa đủ nội dung |
| `0dp` | để layout cha tính (dùng với `weight` / ConstraintLayout) |
> Đơn vị: **dp** cho kích thước (độc lập mật độ điểm ảnh), **sp** cho cỡ chữ (theo cài đặt cỡ chữ của người dùng). Không dùng `px`.

## LinearLayout — xếp hàng
```xml
<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="horizontal"
    android:padding="16dp">
    <EditText android:layout_width="0dp" android:layout_height="wrap_content"
        android:layout_weight="1" android:hint="Tìm kiếm"/>
    <Button android:layout_width="wrap_content" android:layout_height="wrap_content"
        android:text="Tìm"/>
</LinearLayout>
```

:::phone layout_weight chia phần còn lại
== EditText có weight = 1 ==
appbar: Tìm kiếm
inputbtn: ~Tìm kiếm | Tìm
?: Button lấy đúng `wrap_content`; EditText `0dp` + `weight=1` **nuốt hết** phần còn lại của hàng.
== Không có weight (wrap_content) ==
appbar: Tìm kiếm
inputbtn: ~Tìm kiếm | Tìm | narrow
?: Cả hai chỉ rộng vừa nội dung → thừa một khoảng trống bên phải.
:::

`layout_weight` chia phần không gian còn lại theo tỉ lệ. `gravity` căn nội dung bên trong; `layout_gravity` căn chính view đó trong cha.

## RelativeLayout — đặt theo quan hệ
```xml
<RelativeLayout android:layout_width="match_parent" android:layout_height="match_parent">
    <TextView android:id="@+id/txtTitle" android:layout_centerHorizontal="true" .../>
    <EditText android:id="@+id/edtUser" android:layout_below="@id/txtTitle" .../>
    <Button android:layout_below="@id/edtUser" android:layout_alignParentEnd="true" .../>
</RelativeLayout>
```

:::phone Vị trí theo quan hệ
space: 24
center: **txtTitle** — `centerHorizontal`
input: edtUser — `below txtTitle` |
rbutton: below edtUser + alignParentEnd
?: Mỗi view nói "tôi nằm dưới / bên phải / căn với ai", RelativeLayout tính vị trí cuối cùng.
:::


## TableLayout — dạng bảng
`TableLayout` chứa các `TableRow`; mỗi View trong row là một ô. `android:stretchColumns="1"` cho cột 1 giãn ra.

## ScrollView — cuộn
`ScrollView` (dọc) và `HorizontalScrollView` (ngang) chỉ chứa **một** con trực tiếp (thường là một LinearLayout).
```xml
<ScrollView android:layout_width="match_parent" android:layout_height="match_parent">
    <LinearLayout android:orientation="vertical" ...> ... nội dung dài ... </LinearLayout>
</ScrollView>
```
! Không đặt ListView/RecyclerView bên trong ScrollView — cả hai đều cuộn, gây lỗi chiều cao.
???
Q: Hai nút muốn chia đều chiều ngang trong LinearLayout ngang thì đặt gì?
A: `layout_width="0dp"` và `layout_weight="1"` cho cả hai.
Q: Khác nhau giữa `gravity` và `layout_gravity`?
A: `gravity` căn nội dung bên trong view; `layout_gravity` căn chính view trong layout cha.
Q: ScrollView có thể chứa mấy view con trực tiếp?
A: Một.

@@ id: widgets
sec: viewui
title: Widget cơ bản & Context
week: W03
short: TextView, EditText, Button, ImageView, CheckBox, RadioButton, Switch — xử lý sự kiện và ví dụ màn hình đăng nhập.
tags: textview edittext button imageview checkbox radiobutton radiogroup switch toast context login viewbinding
src: A07 – Basic controls and Layouts | w03/A07-User Interfaces (UI) - Basic controls and Layouts.pdf
deep: W03 · Chương 2: Controls | w03/index.html#ch2-controls
---
## Các widget cơ bản
| Widget | Dùng để | Thuộc tính / hàm chính |
|---|---|---|
| `TextView` | hiển thị chữ | `text`, `textSize`, `textStyle` |
| `EditText` | nhập chữ | `hint`, `inputType` (textPassword, number, email) |
| `Button` | bấm | `setOnClickListener {}` |
| `ImageView` | ảnh | `src`, `scaleType`, `setImageResource()` |
| `CheckBox` | chọn nhiều | `isChecked`, `setOnCheckedChangeListener` |
| `RadioButton` + `RadioGroup` | chọn một | `checkedRadioButtonId` |
| `Switch` / `ToggleButton` | bật/tắt | `isChecked` |

## Android Context
**Context** là "giấy phép" để truy cập tài nguyên và dịch vụ hệ thống: lấy string, mở file, tạo Toast, khởi động Activity…
- Trong Activity: `this` (Activity chính là một Context).
- Trong Fragment: `requireContext()`.
- Toàn app: `applicationContext` (sống lâu nhất; dùng cho singleton, database).

## Demo: Simple Login Screen
```kotlin
class LoginActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_login)
        val edtUser = findViewById<EditText>(R.id.edtUser)
        val edtPass = findViewById<EditText>(R.id.edtPass)
        val chkRemember = findViewById<CheckBox>(R.id.chkRemember)

        findViewById<Button>(R.id.btnLogin).setOnClickListener {
            val user = edtUser.text.toString().trim()
            val pass = edtPass.text.toString()
            when {
                user.isEmpty() -> edtUser.error = "Nhập tên đăng nhập"
                pass.length < 6 -> edtPass.error = "Mật khẩu tối thiểu 6 ký tự"
                else -> Toast.makeText(this, "Xin chào $user (nhớ: ${chkRemember.isChecked})",
                                       Toast.LENGTH_SHORT).show()
            }
        }
    }
}
```

:::phone Màn hình đăng nhập chạy thử
== Mở màn hình ==
appbar: Đăng nhập
input: Tên đăng nhập |
password: Mật khẩu |
check: | Ghi nhớ đăng nhập
button: Đăng nhập @2
?: Bấm **Đăng nhập** khi chưa nhập gì.
== Bấm khi để trống ==
appbar: Đăng nhập
input: Tên đăng nhập | | Nhập tên đăng nhập
password: Mật khẩu |
check: | Ghi nhớ đăng nhập
button: Đăng nhập @3
?: `user.isEmpty()` đúng → `edtUser.error = "…"`: ô đỏ lên và hiện lỗi. Nhánh `when` dừng ở đây.
== Mật khẩu 3 ký tự ==
appbar: Đăng nhập
input: Tên đăng nhập | dung
password: Mật khẩu | ••• | Mật khẩu tối thiểu 6 ký tự
check: x | Ghi nhớ đăng nhập
button: Đăng nhập @4
?: `pass.length < 6` → lỗi gắn vào ô mật khẩu (`inputType="textPassword"` hiện chấm tròn).
== Hợp lệ ==
appbar: Đăng nhập
input: Tên đăng nhập | dung
password: Mật khẩu | ••••••••
check: x | Ghi nhớ đăng nhập
button: Đăng nhập
toast: Xin chào dung (nhớ: true)
?: Rơi vào `else` → Toast. `chkRemember.isChecked` = true.
:::

```xml
<EditText android:id="@+id/edtPass" android:inputType="textPassword"
    android:hint="Mật khẩu" android:layout_width="match_parent" android:layout_height="wrap_content"/>
```

## RadioGroup
```kotlin
radioGender.setOnCheckedChangeListener { _, checkedId ->
    val gender = if (checkedId == R.id.rbMale) "Nam" else "Nữ"
}
```

:::phone RadioGroup: chọn đúng một
== Chọn Nam ==
text: Giới tính
radio: *Nam | Nữ @2
muted: gender = "Nam"
== Bấm Nữ ==
text: Giới tính
radio: Nam | *Nữ
muted: gender = "Nữ"
?: RadioGroup tự bỏ chọn nút cũ; listener nhận `checkedId = R.id.rbFemale`.
:::


## View Binding (khuyến khích)
Thay cho `findViewById`: bật `buildFeatures { viewBinding = true }` trong `build.gradle.kts`.
```kotlin
private lateinit var binding: ActivityLoginBinding
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    binding = ActivityLoginBinding.inflate(layoutInflater)
    setContentView(binding.root)
    binding.btnLogin.setOnClickListener { /* ... */ }
}
```
???
Q: EditText nhập mật khẩu cần thuộc tính gì?
A: `android:inputType="textPassword"`.
Q: Trong Fragment lấy Context bằng cách nào?
A: `requireContext()` (hoặc `context`, có thể null).
Q: Làm sao hiện lỗi ngay trên ô EditText?
A: Gán `editText.error = "thông báo"`.

@@ id: constraint
sec: viewui
title: ConstraintLayout & UI co giãn
week: W03
short: Layout phẳng, neo theo ràng buộc — parent/order position, alignment, baseline, guideline, barrier, chain và kích thước 0dp.
tags: constraintlayout constraint guideline barrier chain bias baseline responsive auto layout
src: A06 – Auto layout and Responsive UI with ConstraintLayout | w03/A06-Auto layout and Responsive UI with ConstraintLayout .pdf
deep: W03 · Chương 3: ConstraintLayout (có playground) | w03/index.html#ch3-constraintlayout
---
## Ý tưởng
Mỗi view cần **ít nhất một ràng buộc ngang và một ràng buộc dọc**. Ràng buộc nối một cạnh của view với cạnh của **cha**, của **view khác**, hoặc của **guideline/barrier**. Layout phẳng (không lồng nhau) → nhanh hơn và co giãn tốt trên mọi màn hình.

## Các loại ràng buộc
| Loại | Thuộc tính ví dụ |
|---|---|
| Parent position | `app:layout_constraintTop_toTopOf="parent"` |
| Order position (bên dưới / bên phải view khác) | `app:layout_constraintTop_toBottomOf="@id/txtTitle"` |
| Alignment (căn cạnh) | `app:layout_constraintStart_toStartOf="@id/edtUser"` |
| Baseline (căn chân chữ) | `app:layout_constraintBaseline_toBaselineOf="@id/lbl"` |
| Bias (lệch về một phía khi có 2 ràng buộc đối) | `app:layout_constraintHorizontal_bias="0.3"` |
```xml
<androidx.constraintlayout.widget.ConstraintLayout
    android:layout_width="match_parent" android:layout_height="match_parent">

    <TextView android:id="@+id/txtTitle" android:text="Login"
        android:layout_width="wrap_content" android:layout_height="wrap_content"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        android:layout_marginTop="48dp"/>

    <EditText android:id="@+id/edtUser"
        android:layout_width="0dp" android:layout_height="wrap_content"
        app:layout_constraintTop_toBottomOf="@id/txtTitle"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        android:layout_margin="16dp"/>
</androidx.constraintlayout.widget.ConstraintLayout>
```

:::phone Cùng một layout trên nhiều kích thước
== Màn hình dọc ==
space: 30
center: **Login**
input: Tên đăng nhập |
?: Title nối Top→parent và Start/End→parent → **căn giữa**, cách trên 48dp. EditText `0dp` giãn giữa hai cạnh (trừ margin 16dp).
== Xoay ngang [land] ==
space: 6
center: **Login**
input: Tên đăng nhập |
?: Không sửa gì: EditText tự giãn theo chiều rộng mới, title vẫn ở giữa.
== Quên ràng buộc ngang ==
space: 30
text: **Login**
input: Tên đăng nhập |
?: Thiếu Start/End → khi chạy TextView bị kéo về **cạnh trái** (thiếu luôn Top thì về góc trên-trái). Design view vẫn vẽ đúng chỗ bạn thả nên rất dễ bị lừa!
:::


## Kích thước view
| Giá trị | Ý nghĩa |
|---|---|
| Fixed (`120dp`) | cố định |
| `wrap_content` | vừa nội dung |
| `0dp` = **match constraints** | giãn đầy khoảng giữa các ràng buộc |
| `app:layout_constraintDimensionRatio="16:9"` | giữ tỉ lệ (cần một chiều 0dp) |

## Guideline & Barrier
- **Guideline**: đường kẻ ảo theo dp hoặc %, ví dụ chia màn hình 30/70.
```xml
<androidx.constraintlayout.widget.Guideline android:id="@+id/g30"
    android:orientation="vertical" app:layout_constraintGuide_percent="0.3"
    android:layout_width="wrap_content" android:layout_height="wrap_content"/>
```

<div class="demo-row">
<div class="demo-box"><code>Guideline 30%</code><div style="position:relative;height:84px;border:1px dashed var(--ink-3);border-radius:6px"><div style="position:absolute;left:30%;top:0;bottom:0;border-left:2px dashed var(--line)"></div><span style="position:absolute;left:30%;top:2px;font-size:11px;color:var(--line);padding-left:4px">30%</span><div style="position:absolute;left:6px;top:28px;width:calc(30% - 12px);height:32px;display:grid;place-items:center;font-size:12px">Họ tên</div><div style="position:absolute;left:calc(30% + 6px);top:28px;right:6px;height:32px;background:var(--sec);border:2px solid var(--border);border-radius:4px;display:grid;place-items:center;font-size:12px;color:#111">EditText: start → guideline</div></div><p>Màn hình rộng hay hẹp, đường kẻ luôn ở 30% chiều ngang.</p></div>
<div class="demo-box"><code>Barrier end · lblName, lblEmail</code><div style="position:relative;height:84px;border:1px dashed var(--ink-3);border-radius:6px"><div style="position:absolute;left:6px;top:10px;font-size:12px;border:1px solid var(--hair);padding:2px 6px;border-radius:4px">Tên</div><div style="position:absolute;left:6px;top:46px;font-size:12px;border:1px solid var(--hair);padding:2px 6px;border-radius:4px">Địa chỉ email</div><div style="position:absolute;left:112px;top:0;bottom:0;border-left:2px dashed #e5534b"></div><div style="position:absolute;left:120px;right:6px;top:8px;height:24px;background:var(--sec);border:2px solid var(--border);border-radius:4px"></div><div style="position:absolute;left:120px;right:6px;top:44px;height:24px;background:var(--sec);border:2px solid var(--border);border-radius:4px"></div></div><p>Barrier (đỏ) tự nằm sau nhãn <b>dài nhất</b>. Đổi sang ngôn ngữ có nhãn dài hơn thì nó tự dịch theo.</p></div>
</div>

- **Barrier**: đường biên tự dịch theo view **lớn nhất** trong nhóm — ví dụ cột nhãn có độ dài khác nhau theo ngôn ngữ.
```xml
<androidx.constraintlayout.widget.Barrier android:id="@+id/barrier"
    app:barrierDirection="end" app:constraint_referenced_ids="lblName,lblEmail"
    android:layout_width="wrap_content" android:layout_height="wrap_content"/>
```

## Chain
Nhiều view nối hai chiều với nhau tạo thành **chain**; `layout_constraintHorizontal_chainStyle` = `spread` / `spread_inside` / `packed`.

## Tạo ràng buộc bằng code
```kotlin
val set = ConstraintSet()
set.clone(constraintLayout)
set.connect(R.id.btnOk, ConstraintSet.TOP, R.id.edtUser, ConstraintSet.BOTTOM, 16)
set.applyTo(constraintLayout)
```
> Trong Design view có nút **Infer Constraints** (tự tạo ràng buộc) và **Autoconnect**, nhưng luôn kiểm tra lại kết quả.
???
Q: View trong ConstraintLayout tối thiểu cần mấy ràng buộc?
A: Một theo chiều ngang và một theo chiều dọc; thiếu thì view nhảy về góc trên-trái khi chạy.
Q: Khi nào dùng Barrier thay cho Guideline?
A: Khi vị trí đường biên phụ thuộc kích thước nội dung của các view (ví dụ nhãn dài ngắn khác nhau); Guideline thì cố định theo dp/%.
Q: `layout_width="0dp"` trong ConstraintLayout nghĩa là gì?
A: Match constraints — giãn ra lấp khoảng giữa hai ràng buộc trái/phải.

@@ id: resources
sec: viewui
title: Resources & Fonts
week: W03
short: Tách string, color, dimen, drawable, font ra khỏi code; qualifier cho đa màn hình/ngôn ngữ; dùng font tùy chỉnh.
tags: resources strings colors dimens drawable mipmap font qualifier res values theme
src: A12 – Fonts, Resources, Files and Preferences | w03/A12-Fonts, Resources, Files and Preferences.pdf
deep: W03 · Chương 4: Resources | w03/index.html#ch4-resources
---
## Các loại resource
| Thư mục | Nội dung | Truy cập trong code | Trong XML |
|---|---|---|---|
| `values/strings.xml` | chuỗi | `getString(R.string.app_name)` | `@string/app_name` |
| `values/colors.xml` | màu | `getColor(R.color.primary)` | `@color/primary` |
| `values/dimens.xml` | kích thước | `resources.getDimension(R.dimen.pad)` | `@dimen/pad` |
| `drawable/` | ảnh, shape, vector | `R.drawable.ic_logo` | `@drawable/ic_logo` |
| `mipmap/` | icon app | — | `@mipmap/ic_launcher` |
| `font/` | font .ttf/.otf | `ResourcesCompat.getFont(this, R.font.roboto)` | `@font/roboto` |
| `raw/` | file bất kỳ (đọc dạng stream) | `resources.openRawResource(R.raw.data)` | — |
| `layout/` | giao diện | `R.layout.activity_main` | — |

## Qualifier — tài nguyên thay thế
Thêm hậu tố vào tên thư mục, Android tự chọn bản phù hợp với thiết bị:
- Ngôn ngữ: `values-vi/`, `values-en/`
- Hướng màn hình: `layout-land/`
- Chế độ tối: `values-night/`
- Mật độ điểm ảnh: `drawable-hdpi/`, `drawable-xxhdpi/`
- Độ rộng tối thiểu: `layout-sw600dp/` (tablet)

:::tree Android tự chọn file theo thiết bị
res/
  values/strings.xml  ← mặc định, bắt buộc phải có
  values-vi/strings.xml  ← máy đặt tiếng Việt
  values-night/colors.xml  ← bật Dark theme
  layout/activity_main.xml  ← điện thoại, dọc
  layout-land/activity_main.xml  ← khi xoay ngang
  layout-sw600dp/activity_main.xml  ← tablet
:::

:::phone Một APK, bốn kiểu hiển thị
== Mặc định ==
appbar: Notes
item: 📝 | Shopping list | Today
item: 📌 | Homework | Tomorrow
?: Dùng `values/` + `layout/`.
== Máy tiếng Việt ==
appbar: Ghi chú
item: 📝 | Danh sách mua sắm | Hôm nay
item: 📌 | Bài tập | Ngày mai
?: `values-vi/strings.xml` thay toàn bộ chuỗi; layout giữ nguyên.
== Dark theme [dark] ==
appbar: Notes
item: 📝 | Shopping list | Today
item: 📌 | Homework | Tomorrow
?: `values-night/colors.xml` đổi bảng màu.
== Xoay ngang [land] ==
appbar: Notes
grid: 2 | 📝 📌
?: Có `layout-land/activity_main.xml` → dùng layout 2 cột thay cho danh sách.
:::


## Font tùy chỉnh
1. Tạo thư mục `res/font/`, chép file `.ttf` vào (tên chỉ gồm chữ thường, số, `_`).
2. Dùng trong XML hoặc code:
```xml
<TextView android:fontFamily="@font/be_vietnam_pro_bold" android:text="Xin chào" .../>
```
```kotlin
txtTitle.typeface = ResourcesCompat.getFont(this, R.font.be_vietnam_pro_bold)
```
> Hoặc dùng **Downloadable Fonts**: trong Design view chọn fontFamily → More Fonts… → Google Fonts.

## Drawable dạng shape
```xml
<!-- res/drawable/bg_button.xml -->
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="@color/primary"/>
    <corners android:radius="12dp"/>
</shape>
```
! Tên file resource chỉ được dùng chữ thường `a-z`, số và `_`. `MyLogo.png` hay `my-logo.png` sẽ báo lỗi build.
???
Q: App cần layout khác cho tablet, đặt file ở đâu?
A: `res/layout-sw600dp/` cùng tên file với layout thường.
Q: Đọc một file JSON đặt sẵn trong app thì để ở đâu và đọc thế nào?
A: `res/raw/data.json`, đọc bằng `resources.openRawResource(R.raw.data)` (hoặc dùng thư mục `assets/`).

@@ id: figma
sec: viewui
title: Thiết kế UI với Figma
week: W06
short: Vẽ màn hình trước khi code — Frame, công cụ cơ bản, Group/Scale, Auto layout và tạo prototype bấm thử được.
tags: figma frame prototype design ui ux auto layout component
src: A07b – Figma introduction | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/A07b-Figma introduction_v2_0.key.pdf
deep: W06 · Figma: thiết kế trước khi viết UI | w06-Figma+Web+LocalDB/index.html#figma
---
## Vì sao thiết kế trước?
Sửa một hình chữ nhật trong Figma mất 5 giây; sửa layout XML/Compose đã code mất 30 phút. Figma giúp nhóm **thống nhất giao diện**, lấy được kích thước, màu, font chính xác khi code.

## Các bước làm quen
1. Tạo tài khoản tại figma.com (dùng email sinh viên để có gói Education).
2. **New design file** → mỗi file có nhiều **Page** (ví dụ: Wireframe, UI, Prototype).
3. Tạo **Frame** (phím `F` hoặc `A`) → chọn preset **Android** (ví dụ 360×800). Mỗi Frame = một màn hình.

:::tree Cấu trúc một file Figma
Student App  ← file
  Page "Wireframe"
  Page "UI"
    Frame "Login" (Android 360×800)  ← một màn hình
      Text "Đăng nhập"
      Instance of Component "Input"
      Instance of Component "Button / Primary"
    Frame "Danh sách"
  Page "Prototype"
:::

## Công cụ & thuộc tính hay dùng
| Phím | Công cụ |
|---|---|
| `V` | Move — chọn, di chuyển |
| `F` / `A` | Frame |
| `R` / `O` | Rectangle / Ellipse |
| `T` | Text |
| `P` | Pen — vẽ path |
| `K` | Scale — phóng to giữ tỉ lệ cả nội dung |
| `Ctrl+G` | Group |
| `Shift+A` | Auto layout (giống LinearLayout / Row-Column) |
Bảng **Design** bên phải: vị trí, kích thước, **Constraints** (neo theo cha khi resize — giống ConstraintLayout), Fill, Stroke, Effects (shadow), Corner radius.

## Prototype — bấm thử như app thật
1. Chuyển sang tab **Prototype**.
2. Chọn một nút → kéo chấm tròn tới Frame đích.
3. Chọn **Interaction** (On tap) và **Animation** (Instant, Dissolve, Smart animate…).
4. Bấm ▶ **Present** để chạy thử; mở trên điện thoại bằng app Figma.

:::phone Prototype: nối hai Frame bằng tương tác solo
== Frame "Login" ==
appbar: Đăng nhập
input: Email | sv@student.hcmus.edu.vn
password: Mật khẩu | ••••••••
button: Đăng nhập @2
?: Tab Prototype: kéo chấm tròn từ nút sang Frame "Danh sách" → **On tap → Navigate to → Smart animate**.
== Frame "Danh sách" ==
appbar: Sinh viên
item: 👩 | Nguyễn Thị Dung | 21CTT1
item: 👨 | Trần Văn An | 21CTT2
fab: +
?: Bấm ▶ Present thì chạy như app thật. Chưa có dòng code nào.
:::


## Mẹo
- Dùng **Components** (`Ctrl+Alt+K`) cho phần tử lặp lại: nút, card, item danh sách.
- Đặt tên layer rõ ràng — sau này đặt `android:id` theo đúng tên đó.
- Dùng plugin (Iconify, Unsplash) để lấy icon và ảnh mẫu.
- Bài tập "Make your screen": tự vẽ lại màn hình Student Management App trước khi code.
???
Q: Một Frame trong Figma tương ứng với gì trong app?
A: Một màn hình (Activity / Fragment / composable màn hình).
Q: Auto layout trong Figma giống layout nào trong Android?
A: LinearLayout (XML) hoặc Row/Column (Compose).

@@ id: dialogs
sec: viewui
title: Toast, Pop-up & Dialog
week: W07
short: Thông báo ngắn bằng Toast/Snackbar, menu pop-up, AlertDialog, DialogFragment và DatePicker/TimePicker.
tags: toast snackbar popup popupmenu alertdialog dialogfragment datepicker timepicker picker confirm
src: A09 – Pop-up messages, Dialogs and toast widgets | w07-a-LocalDB2_13Nov/A09-UI - Pop-up messages, Dialogs and toast widgets.pdf
---
## Toast — thông báo ngắn, tự biến mất
```kotlin
Toast.makeText(this, "Đã lưu", Toast.LENGTH_SHORT).show()   // LENGTH_LONG ≈ 3.5s
```

:::phone Toast
appbar: Thêm sinh viên
input: Họ tên | Nguyễn Văn A
button: Lưu
toast: Đã lưu
?: Toast tự biến mất sau ~2 giây và không chặn thao tác.
:::

Toast không nhận tương tác, không cần người dùng xác nhận.

## Pop-up vs Toast
| | Toast | Pop-up / Dialog |
|---|---|---|
| Tương tác | không | có (nút, chọn) |
| Chặn màn hình | không | có (modal) |
| Tự đóng | có | không — người dùng phải chọn |
| Dùng khi | báo kết quả nhẹ | cần xác nhận / nhập liệu / chọn |

### Snackbar & PopupMenu
```kotlin
Snackbar.make(binding.root, "Đã xóa sinh viên", Snackbar.LENGTH_LONG)
    .setAction("Hoàn tác") { restoreStudent() }
    .show()

val popup = PopupMenu(this, anchorView)
popup.menuInflater.inflate(R.menu.menu_item, popup.menu)
popup.setOnMenuItemClickListener { item ->
    when (item.itemId) { R.id.edit -> edit(); R.id.delete -> delete() }
    true
}
popup.show()
```

:::phone Snackbar và PopupMenu
== Snackbar có Hoàn tác ==
appbar: Sinh viên
item: 👩 | Bình | 21CTT1
item: 👨 | Cường | 21CTT3
snackbar: Đã xóa sinh viên | HOÀN TÁC
?: Khác Toast: có nút hành động; bấm **HOÀN TÁC** → `restoreStudent()`.
== PopupMenu ==
appbar: Sinh viên
item: 👩 | Bình | 21CTT1 | ⋮
dropdown: ✏️ Sửa | 🗑️ Xóa
item: 👨 | Cường | 21CTT3 | ⋮
?: Menu bám vào `anchorView` (nút ⋮); `itemId` cho biết chọn mục nào.
:::


## AlertDialog
```kotlin
AlertDialog.Builder(this)
    .setTitle("Xóa sinh viên")
    .setMessage("Bạn chắc chắn muốn xóa ${student.name}?")
    .setPositiveButton("Xóa") { _, _ -> deleteStudent(student) }
    .setNegativeButton("Hủy", null)
    .show()

// Danh sách chọn một
val classes = arrayOf("21CTT1", "21CTT2", "21CTT3")
AlertDialog.Builder(this).setTitle("Chọn lớp")
    .setSingleChoiceItems(classes, 0) { d, which -> selected = classes[which]; d.dismiss() }
    .show()
```

:::phone AlertDialog
== Xác nhận xóa ==
appbar: Sinh viên
item: 👩 | Bình | 21CTT1
dialog: Xóa sinh viên | Bạn chắc chắn muốn xóa Bình? | Hủy, Xóa @2
?: Màn hình phía sau bị phủ tối; người dùng **phải chọn** một nút.
== Sau khi bấm Xóa ==
appbar: Sinh viên
center: (danh sách trống)
toast: Đã xóa Bình
?: Lambda của `setPositiveButton` chạy → `deleteStudent(student)`.
== Chọn một (single choice) ==
appbar: Thêm sinh viên
dialog: Chọn lớp | [*21CTT1, 21CTT2, 21CTT3] |
?: `which` là vị trí được chọn; `d.dismiss()` đóng dialog ngay.
:::


## DialogFragment — dialog sống sót khi xoay máy
```kotlin
class ConfirmDialog : DialogFragment() {
    override fun onCreateDialog(savedInstanceState: Bundle?): Dialog =
        AlertDialog.Builder(requireContext())
            .setMessage("Thoát ứng dụng?")
            .setPositiveButton("OK") { _, _ -> requireActivity().finish() }
            .setNegativeButton("Hủy", null)
            .create()
}
ConfirmDialog().show(supportFragmentManager, "confirm")
```
Dialog với layout riêng: `setView(layoutInflater.inflate(R.layout.dialog_add, null))`.

## Pickers — chọn ngày / giờ
```kotlin
val c = Calendar.getInstance()
DatePickerDialog(this, { _, y, m, d ->
    edtBirthday.setText("%02d/%02d/%d".format(d, m + 1, y))   // tháng bắt đầu từ 0!
}, c.get(Calendar.YEAR), c.get(Calendar.MONTH), c.get(Calendar.DAY_OF_MONTH)).show()

TimePickerDialog(this, { _, h, min -> txtTime.text = "%02d:%02d".format(h, min) },
    c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE), true).show()
```

:::phone DatePicker cho ô ngày sinh
== Chạm ô Ngày sinh ==
appbar: Thêm sinh viên
input: Ngày sinh | @2
dialog: 15 tháng 5, 2003 | (chọn ngày trên lịch) | Hủy, OK @2
?: Callback nhận `y = 2003`, `m = 4` (tháng bắt đầu từ 0!), `d = 15`.
== Sau khi bấm OK ==
appbar: Thêm sinh viên
input: Ngày sinh | 15/05/2003
?: `"%02d/%02d/%d".format(d, m + 1, y)` → **15/05/2003**.
:::

> Ứng dụng ngay vào Student Management App: DatePicker cho ô ngày sinh, AlertDialog xác nhận trước khi xóa.
???
Q: Khi nào dùng Dialog thay vì Toast?
A: Khi cần người dùng xác nhận hoặc nhập/chọn gì đó (dialog chặn màn hình và chờ phản hồi).
Q: Vì sao chọn tháng 5 trong DatePicker lại nhận `m = 4`?
A: Tháng trong `Calendar`/DatePicker bắt đầu từ 0, phải cộng 1 khi hiển thị.
Q: Ưu điểm của DialogFragment so với AlertDialog tạo trực tiếp?
A: Được FragmentManager quản lý nên không mất khi xoay màn hình và có vòng đời đúng.
