@@ id: lifecycle
sec: core
title: Vòng đời Activity
week: W02
short: Các trạng thái của một Activity và 6 hàm callback onCreate → onDestroy — gọi khi nào, nên làm gì trong mỗi hàm.
tags: lifecycle oncreate onstart onresume onpause onstop ondestroy state
src: A04 – Life Cycle and Basic App | w02/A04-Life Cycle and Basic App_v2_1.pdf
deep: W02 · Chương 2: Vòng đời (có mô phỏng) | w02/index.html#chapter-02
---
## Anatomy của một app
App Android là tập hợp các **thành phần** (Activity, Service, Receiver, Provider) chạy trong **một tiến trình Linux** riêng. Hệ điều hành — không phải app — quyết định khi nào tạo và hủy các thành phần, dựa trên thao tác người dùng và tình trạng bộ nhớ. Vì vậy app phải **phản ứng** qua các hàm callback.

## Các trạng thái của Activity
| Trạng thái | Nhìn thấy? | Tương tác? |
|---|---|---|
| **Running / Resumed** | có, ở trên cùng | có |
| **Paused** | một phần (bị dialog / cửa sổ khác che) | không |
| **Stopped** | không (đã bị che hoàn toàn) | không |
| **Destroyed** | — | — |

## Các callback
~ onCreate > onStart > onResume > (đang chạy) > onPause > onStop > onDestroy
| Callback | Khi nào | Nên làm |
|---|---|---|
| `onCreate()` | tạo lần đầu (1 lần) | `setContentView`, tìm view, gắn listener, khôi phục state |
| `onStart()` | sắp hiện ra | đăng ký thứ cần khi nhìn thấy |
| `onResume()` | bắt đầu tương tác | bật camera, animation, sensor |
| `onPause()` | mất focus | dừng thứ tốn pin, **lưu dữ liệu nhanh** |
| `onStop()` | không còn nhìn thấy | giải phóng tài nguyên nặng, lưu dữ liệu |
| `onRestart()` | quay lại từ Stopped | — rồi gọi tiếp `onStart` |
| `onDestroy()` | bị hủy (finish hoặc hệ thống thu hồi) | dọn dẹp cuối |

## Lab 4.1 — Quan sát chuyển trạng thái
Ghi log mọi callback rồi thử: mở app, bấm Home, mở lại, bấm Back, xoay màn hình.
```kotlin
class MainActivity : AppCompatActivity() {
    private val TAG = "Lifecycle"
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        Log.i(TAG, "onCreate")
    }
    override fun onStart()   { super.onStart();   Log.i(TAG, "onStart") }
    override fun onResume()  { super.onResume();  Log.i(TAG, "onResume") }
    override fun onPause()   { super.onPause();   Log.i(TAG, "onPause") }
    override fun onStop()    { super.onStop();    Log.i(TAG, "onStop") }
    override fun onRestart() { super.onRestart(); Log.i(TAG, "onRestart") }
    override fun onDestroy() { super.onDestroy(); Log.i(TAG, "onDestroy") }
}
```

:::phone Làm thử và nhìn Logcat
== Mở app ==
appbar: Lifecycle Demo
big: 👋
center: MainActivity đang **Resumed**
button: Xin quyền vị trí @2
?: Logcat: `onCreate → onStart → onResume`
== Hộp thoại hệ thống che lên ==
appbar: Lifecycle Demo
big: 👋
center: MainActivity đang **Resumed**
dialog: Cho phép truy cập vị trí? | Hộp thoại xin quyền là cửa sổ của hệ thống. | Từ chối, Cho phép @1
?: Activity còn thấy nhưng không bấm được → **Paused**. Logcat: chỉ `onPause`. Đóng hộp thoại → `onResume`. (AlertDialog do chính app tạo thì **không** làm Activity pause.)
== Bấm Home ==
space: 30
center: Màn hình chính
grid: 4 | 📞 💬 📷 🌐 ⚙️ 🎵 🗺️ 🛒
?: Activity bị che hoàn toàn → **Stopped**. Logcat: `onPause → onStop`. Đối tượng Activity vẫn còn trong bộ nhớ.
== Mở lại từ Recent ==
appbar: Lifecycle Demo
big: 👋
center: Quay về đúng chỗ cũ
?: Logcat: `onRestart → onStart → onResume`. **Không** gọi `onCreate` lại.
== Bấm Back ==
space: 30
center: Màn hình chính (app đã đóng)
grid: 4 | 📞 💬 📷 🌐 ⚙️ 🎵 🗺️ 🛒
?: Logcat: `onPause → onStop → onDestroy`. Activity bị hủy hẳn; mở lại sẽ bắt đầu từ `onCreate`.
:::

:::console Logcat (lọc theo tag "Lifecycle")
I/Lifecycle: onCreate
I/Lifecycle: onStart
I/Lifecycle: onResume
// ── bấm Home ──
I/Lifecycle: onPause
I/Lifecycle: onStop
// ── mở lại từ Recent ──
I/Lifecycle: onRestart
I/Lifecycle: onStart
I/Lifecycle: onResume
// ── bấm Back ──
I/Lifecycle: onPause
I/Lifecycle: onStop
I/Lifecycle: onDestroy
:::

| Thao tác | Log quan sát được |
|---|---|
| Mở app | onCreate → onStart → onResume |
| Bấm Home | onPause → onStop |
| Mở lại từ Recent | onRestart → onStart → onResume |
| Bấm Back | onPause → onStop → onDestroy |
| Xoay màn hình | onPause → onStop → onDestroy → **onCreate** → onStart → onResume |
! Luôn gọi `super.onXxx()` trong mỗi callback, nếu không app sẽ crash (`SuperNotCalledException`).
???
Q: Mở một dialog trong suốt đè lên Activity, Activity ở trạng thái gì?
A: Paused (vẫn thấy một phần nhưng không tương tác được) — chỉ `onPause` được gọi.
Q: Nên lưu dữ liệu người dùng đang nhập ở callback nào cho an toàn?
A: `onPause()` (hoặc `onStop()`), vì sau đó hệ thống có thể hủy tiến trình bất cứ lúc nào.
Q: Hàm nào chỉ được gọi đúng một lần trong một vòng đời?
A: `onCreate()` (và `onDestroy()`).

@@ id: config-changes
sec: core
title: Xoay màn hình & Đa ngôn ngữ
week: W02
short: Khi xoay máy Activity bị tạo lại — cách giữ dữ liệu bằng savedInstanceState, và cách làm app đa ngôn ngữ bằng values-xx.
tags: rotation configuration savedinstancestate localization values-vi strings orientation
src: A04 – Demo 01 Rotation, Demo 02 Localization | w02/A04-Life Cycle and Basic App_v2_1.pdf
deep: W02 · Chương 3: Tài nguyên & Bản địa hóa | w02/index.html#chapter-03
---
## Demo 01: Phát hiện xoay màn hình
Xoay máy là một **configuration change**: Android hủy Activity và tạo lại để nạp layout phù hợp (ví dụ `layout-land/`). Biến trong Activity sẽ **mất hết**.

### Giữ dữ liệu bằng `onSaveInstanceState`
```kotlin
class MainActivity : AppCompatActivity() {
    private var count = 0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        count = savedInstanceState?.getInt("count") ?: 0     // khôi phục

        val orientation = resources.configuration.orientation
        if (orientation == Configuration.ORIENTATION_LANDSCAPE)
            Toast.makeText(this, "Landscape", Toast.LENGTH_SHORT).show()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putInt("count", count)                       // lưu trước khi bị hủy
    }
}
```

:::phone Xoay máy: có và không có onSaveInstanceState
== Dọc, đã bấm 5 lần ==
appbar: Counter
big: 5
button: + 1
?: `count = 5` đang nằm trong **đối tượng Activity hiện tại**.
== Xoay — KHÔNG lưu [land] ==
appbar: Counter
big: 0
button: + 1
?: Activity cũ bị hủy, Android tạo Activity **mới** với `count = 0`. Dữ liệu mất!
== Xoay — CÓ lưu [land] ==
appbar: Counter
big: 5
button: + 1
toast: Landscape
?: `onSaveInstanceState` cất `count` vào Bundle; `onCreate` của Activity mới đọc lại từ `savedInstanceState`.
:::

:::seq Phía sau một lần xoay máy
Người dùng | Android OS | Activity cũ | Bundle | Activity mới
Người dùng -> Android OS: xoay ngang
Android OS -> Activity cũ: onSaveInstanceState(outState)
Activity cũ -> Bundle: putInt("count", 5)
Android OS -> Activity cũ: onPause → onStop → onDestroy
Android OS -> Activity mới: onCreate(savedInstanceState)
Bundle --> Activity mới: getInt("count") = 5
:::

> Cách hiện đại hơn: đặt dữ liệu trong **ViewModel** — ViewModel sống qua việc xoay màn hình (xem chủ đề MVC/MVVM).

### Layout riêng cho màn hình ngang
Tạo `res/layout-land/activity_main.xml` cùng tên với layout dọc. Android tự chọn file phù hợp.

## Demo 02: Localization (đa ngôn ngữ)
Không bao giờ viết chuỗi cứng trong code/layout. Đặt chúng trong `strings.xml`, mỗi ngôn ngữ một thư mục:
```text
res/values/strings.xml       ← mặc định (tiếng Anh)
res/values-vi/strings.xml    ← tiếng Việt
res/values-ja/strings.xml    ← tiếng Nhật
```
```xml
<!-- values/strings.xml -->
<resources><string name="hello">Hello %1$s!</string></resources>
<!-- values-vi/strings.xml -->
<resources><string name="hello">Xin chào %1$s!</string></resources>
```
```kotlin
txtHello.text = getString(R.string.hello, "Dung")   // tự chọn theo ngôn ngữ máy
```

:::phone Cùng một APK, đổi ngôn ngữ của máy
== Máy đặt tiếng Anh ==
appbar: My App
h: Hello Dung!
muted: Settings: English
?: Không có `values-en/` → Android dùng `values/strings.xml` (mặc định).
== Máy đặt tiếng Việt ==
appbar: Ứng dụng của tôi
h: Xin chào Dung!
muted: Settings: Tiếng Việt
?: Có `values-vi/` khớp ngôn ngữ máy → tự lấy chuỗi tiếng Việt. Code **không đổi** dòng nào; `%1$s` được thay bằng "Dung".
:::

> Android Studio có **Translations Editor** (chuột phải strings.xml → Open Translations Editor) để sửa mọi ngôn ngữ trên một bảng.
???
Q: Vì sao biến đếm trong Activity về 0 khi xoay máy?
A: Vì Activity bị hủy và tạo lại (onDestroy → onCreate), đối tượng mới có biến mới.
Q: Đổi máy sang tiếng Việt mà app vẫn hiện tiếng Anh, khả năng lỗi ở đâu?
A: Thiếu thư mục `values-vi/strings.xml` hoặc chuỗi bị viết cứng trong code/layout.

@@ id: intent
sec: core
title: Intent & Điều hướng
week: W02
short: Mở Activity khác, gửi dữ liệu qua extras, nhận kết quả trả về, và dùng implicit intent để gọi app hệ thống.
tags: intent explicit implicit extra putextra result registerforactivityresult intent filter action view dial share
src: A05.b – Activity and Fragment | w02/A05.b-Activity and Fragment_v2_0.key.pdf
deep: W02 · Chương 5: Intent (có Intent Builder) | w02/index.html#chapter-05
---
## Intent là gì?
Intent là một **thông điệp** yêu cầu hệ thống làm một việc: mở Activity, chạy Service, gửi broadcast. Có 2 loại:
| | Explicit intent | Implicit intent |
|---|---|---|
| Chỉ rõ đích | Có — tên class | Không — chỉ nói **hành động** |
| Ví dụ | mở `SecondActivity` trong app mình | "mở trang web", "gọi điện", "chia sẻ" |
| Hệ thống chọn | — | app nào có **intent-filter** phù hợp |

## Ví dụ 1 — Mở Activity thứ hai, gửi dữ liệu
```kotlin
// MainActivity
val intent = Intent(this, SecondActivity::class.java)
intent.putExtra("name", "Dung")
intent.putExtra("age", 30)
startActivity(intent)

// SecondActivity
val name = intent.getStringExtra("name")
val age = intent.getIntExtra("age", 0)
```

:::phone Explicit intent + extras
== MainActivity ==
appbar: MainActivity
text: Màn hình chính
button: Mở SecondActivity @2
?: Bấm nút → tạo `Intent(this, SecondActivity::class.java)` kèm 2 extras rồi `startActivity`.
== SecondActivity ==
appbar: ← SecondActivity
h: Xin chào Dung!
text: Tuổi: 30
?: `getStringExtra("name")` = "Dung", `getIntExtra("age", 0)` = 30. Bấm Back → MainActivity hiện lại (nó vẫn nằm trong back stack).
:::


## Ví dụ 2 — Nhận dữ liệu trả về
```kotlin
// MainActivity: đăng ký launcher (thay cho startActivityForResult đã cũ)
private val launcher = registerForActivityResult(
    ActivityResultContracts.StartActivityForResult()
) { result ->
    if (result.resultCode == RESULT_OK) {
        val reply = result.data?.getStringExtra("reply")
        txtReply.text = reply
    }
}
btnOpen.setOnClickListener { launcher.launch(Intent(this, SecondActivity::class.java)) }

// SecondActivity: trả kết quả rồi đóng
btnSend.setOnClickListener {
    setResult(RESULT_OK, Intent().putExtra("reply", edtReply.text.toString()))
    finish()
}
```

:::phone Gửi đi rồi nhận kết quả về
== MainActivity ==
appbar: MainActivity
result: Chưa có phản hồi
button: Mở SecondActivity @2
== SecondActivity ==
appbar: SecondActivity
input: Lời nhắn | Đã nhận, cảm ơn!|
button: Gửi về @3
keyboard:
== Quay về MainActivity ==
appbar: MainActivity
result: Đã nhận, cảm ơn!
button: Mở SecondActivity
?: `setResult(RESULT_OK, data)` + `finish()` → callback của `launcher` chạy, đọc `"reply"` từ `result.data`.
:::

:::seq Luồng gửi đi – nhận về
MainActivity | Android OS | SecondActivity
MainActivity -> Android OS: launcher.launch(intent)
Android OS -> SecondActivity: onCreate() → hiện màn hình
SecondActivity -> SecondActivity: người dùng nhập, bấm "Gửi về"
SecondActivity -> Android OS: setResult(RESULT_OK, data) + finish()
Android OS --> MainActivity: gọi callback(result) → txtReply.text = reply
:::


## Ví dụ 3–5 — Implicit intent (gọi app có sẵn)
```kotlin
startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://fit.hcmus.edu.vn")))   // trình duyệt
startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:0123456789")))             // bàn phím gọi
startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("geo:10.762,106.682")))         // bản đồ

val share = Intent(Intent.ACTION_SEND).apply {
    type = "text/plain"
    putExtra(Intent.EXTRA_TEXT, "Học Android cùng MAD!")
}
startActivity(Intent.createChooser(share, "Chia sẻ qua"))
```

:::phone Mỗi implicit intent mở ra gì?
== ACTION_VIEW + https ==
web: fit.hcmus.edu.vn
h: Khoa Công nghệ Thông tin
muted: (Trình duyệt mở ra — app của bạn chuyển sang Stopped)
?: Hệ thống tìm app có intent-filter cho `ACTION_VIEW` với `https` → trình duyệt.
== ACTION_DIAL ==
space: 20
big: 0123 456 789
grid: 3 | 1 2 3 4 5 6 7 8 9
button: 📞 Gọi
?: Mở bàn phím gọi với số điền sẵn nhưng **chưa gọi**. (Gọi thẳng cần `ACTION_CALL` và quyền CALL_PHONE.)
== ACTION_SEND (chooser) ==
appbar: MainActivity
text: Học Android cùng MAD!
dialog: Chia sẻ qua | [Messenger, Gmail, Zalo, Bluetooth] |
?: `createChooser` liệt kê mọi app khai báo nhận `ACTION_SEND` với `text/plain`.
:::


## Intent filter — để app khác gọi được app mình
```xml
<activity android:name=".ShareReceiverActivity" android:exported="true">
    <intent-filter>
        <action android:name="android.intent.action.SEND"/>
        <category android:name="android.intent.category.DEFAULT"/>
        <data android:mimeType="text/plain"/>
    </intent-filter>
</activity>
```
???
Q: Mở `DetailActivity` của app mình dùng loại intent nào?
A: Explicit intent: `Intent(this, DetailActivity::class.java)`.
Q: API hiện đại để nhận kết quả trả về từ Activity khác là gì?
A: `registerForActivityResult(ActivityResultContracts.StartActivityForResult())`.
Q: Activity trả kết quả bằng hai lệnh nào?
A: `setResult(RESULT_OK, intent)` rồi `finish()`.

@@ id: fragment
sec: core
title: Fragment
week: W02
short: Mảnh giao diện tái sử dụng sống bên trong Activity — vòng đời riêng, cách tạo, thêm/thay bằng FragmentManager.
tags: fragment lifecycle oncreateview supportfragmentmanager replace commit backstack
src: A05.b – Activity and Fragment (Example 6) | w02/A05.b-Activity and Fragment_v2_0.key.pdf
deep: W02 · Chương 6: Fragment | w02/index.html#chapter-06
---
## Fragment là gì?
Fragment là **một phần giao diện + logic** có thể ghép vào Activity. Một Activity có thể chứa nhiều Fragment, và một Fragment dùng lại được ở nhiều Activity. Rất hợp với:
- Tablet: danh sách bên trái + chi tiết bên phải trên cùng một màn hình.
- Điện thoại: đổi Fragment thay vì mở Activity mới (tab, bottom navigation).

## Vòng đời Fragment
Fragment có vòng đời **gắn với Activity chứa nó**, cộng thêm các callback về view:
~ onAttach > onCreate > onCreateView > onViewCreated > onStart > onResume > onPause > onStop > onDestroyView > onDestroy > onDetach
| Callback hay dùng | Làm gì |
|---|---|
| `onCreateView()` | inflate layout, trả về View |
| `onViewCreated()` | tìm view, gắn listener |
| `onDestroyView()` | view bị hủy (Fragment có thể vẫn còn) |

## Tạo Fragment
```kotlin
class DetailFragment : Fragment(R.layout.fragment_detail) {
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        val name = arguments?.getString("name")
        view.findViewById<TextView>(R.id.txtName).text = name
    }

    companion object {
        fun newInstance(name: String) = DetailFragment().apply {
            arguments = Bundle().apply { putString("name", name) }
        }
    }
}
```

## Thêm / thay Fragment trong Activity
```xml
<!-- activity_main.xml: chỗ chứa -->
<androidx.fragment.app.FragmentContainerView
    android:id="@+id/container"
    android:layout_width="match_parent"
    android:layout_height="match_parent"/>
```
```kotlin
supportFragmentManager.beginTransaction()
    .replace(R.id.container, DetailFragment.newInstance("Dung"))
    .addToBackStack(null)      // bấm Back sẽ quay lại Fragment trước
    .commit()
```

:::phone Một Activity, đổi Fragment bên trong
== ListFragment ==
appbar: Sinh viên
item: 👩 | Dung | 21CTT1 | › @2
item: 👨 | An | 21CTT2 | ›
item: 👩 | Bình | 21CTT1 | ›
?: `FragmentContainerView` đang chứa ListFragment. Chạm "Dung".
== replace → DetailFragment ==
appbar: ← Chi tiết
big: 👩
h: Dung
muted: Lớp 21CTT1
?: `replace(R.id.container, DetailFragment.newInstance("Dung"))`. Vẫn **cùng một Activity**, chỉ thay phần bên trong. Tên lấy từ `arguments`.
== Bấm Back ==
appbar: Sinh viên
item: 👩 | Dung | 21CTT1 | ›
item: 👨 | An | 21CTT2 | ›
item: 👩 | Bình | 21CTT1 | ›
?: Nhờ `addToBackStack(null)`, Back hoàn tác transaction → ListFragment quay lại. Thiếu dòng đó thì Back thoát luôn Activity.
:::

:::tree Cây giao diện ở bước 2
MainActivity
  FragmentContainerView (@id/container)
    DetailFragment  ← thay cho ListFragment sau replace()
      TextView (@id/txtName) = "Dung"
:::

! Đừng truyền dữ liệu vào Fragment bằng constructor có tham số — khi xoay máy hệ thống tạo lại Fragment bằng constructor rỗng. Dùng `arguments` (Bundle) như trên.
???
Q: Callback nào dùng để inflate layout cho Fragment?
A: `onCreateView()` (hoặc truyền layout id vào constructor `Fragment(R.layout.x)`).
Q: `addToBackStack(null)` có tác dụng gì?
A: Ghi lại transaction để khi bấm Back thì quay về Fragment trước thay vì thoát Activity.

@@ id: mvc-mvvm
sec: core
title: Kiến trúc MVC & MVVM
week: W02
short: Tách dữ liệu, giao diện và điều khiển — ví dụ Counter App viết theo MVC rồi chuyển sang MVVM với ViewModel.
tags: mvc mvvm model view controller viewmodel livedata stateflow architecture counter
src: A05.a – User Interfaces (UI) - MVC | w02/A05.a-User Interfaces (UI) - MVC_v2.pdf
deep: W02 · Chương 4: Kiến trúc UI hiện đại | w02/index.html#chapter-04
deep: Kiến trúc Student Management App | w04-a/StudentManagementApp_Architecture_Pipeline.html
---
## Vì sao cần kiến trúc?
Nếu nhét hết code vào Activity: khó đọc, khó test, mất dữ liệu khi xoay máy. Kiến trúc chia app thành các phần có **trách nhiệm riêng**.

## MVC — Model · View · Controller
| Phần | Trong Android | Trách nhiệm |
|---|---|---|
| **Model** | class Kotlin thuần | dữ liệu + quy tắc nghiệp vụ |
| **View** | layout XML | hiển thị |
| **Controller** | Activity / Fragment | nhận sự kiện, cập nhật Model, cập nhật View |
~ Người dùng bấm > Controller > cập nhật Model > Controller cập nhật View
```kotlin
// Model
class Counter { var value = 0; private set; fun increase() { value++ } }

// Controller (Activity)
class MainActivity : AppCompatActivity() {
    private val counter = Counter()
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        val txt = findViewById<TextView>(R.id.txtCount)
        findViewById<Button>(R.id.btnPlus).setOnClickListener {
            counter.increase()
            txt.text = counter.value.toString()
        }
    }
}
```

:::seq MVC: Controller (Activity) làm hết mọi việc
Người dùng | View (XML) | Controller (Activity) | Model (Counter)
Người dùng -> View (XML): bấm nút +
View (XML) -> Controller (Activity): onClick
Controller (Activity) -> Model (Counter): increase()
Controller (Activity) -> View (XML): txt.text = counter.value
:::

! Nhược điểm trong Android: Activity vừa là View vừa là Controller → phình to ("Massive Activity"), và `counter` mất khi xoay máy.

## MVVM — Model · View · ViewModel
**ViewModel** giữ state cho giao diện và **sống qua configuration change**. View chỉ **quan sát** state và gửi sự kiện.
~ View gửi sự kiện > ViewModel đổi state > State (LiveData/StateFlow) > View tự cập nhật
```kotlin
class CounterViewModel : ViewModel() {
    private val _count = MutableLiveData(0)
    val count: LiveData<Int> = _count
    fun increase() { _count.value = (_count.value ?: 0) + 1 }
}

class MainActivity : AppCompatActivity() {
    private val vm: CounterViewModel by viewModels()
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        val txt = findViewById<TextView>(R.id.txtCount)
        vm.count.observe(this) { txt.text = it.toString() }      // View quan sát
        findViewById<Button>(R.id.btnPlus).setOnClickListener { vm.increase() }
    }
}
```

:::phone MVC vs MVVM khi xoay máy
== Đã bấm 5 lần ==
appbar: Counter
big: 5
button: + 1
?: Cả hai phiên bản đều hiển thị 5.
== MVC sau khi xoay [land] ==
appbar: Counter (MVC)
big: 0
button: + 1
?: `counter` là thuộc tính của Activity → Activity mới có `Counter()` mới → **0**.
== MVVM sau khi xoay [land] ==
appbar: Counter (MVVM)
big: 5
button: + 1
?: `by viewModels()` trả về **ViewModel cũ** → `observe` nhận ngay giá trị 5.
:::

:::seq MVVM: View chỉ quan sát và gửi sự kiện
Người dùng | View (Activity) | ViewModel | LiveData
Người dùng -> View (Activity): bấm +
View (Activity) -> ViewModel: vm.increase()
ViewModel -> LiveData: _count.value = 6
LiveData --> View (Activity): observe { } chạy → txt.text = "6"
# Xoay máy: Activity mới gọi observe lại và nhận ngay giá trị 6 — ViewModel không bị hủy
:::

> Xoay màn hình: Activity bị tạo lại nhưng `vm` vẫn là ViewModel cũ → số đếm **không mất**.

## Với Jetpack Compose
MVVM là kiến trúc tự nhiên của Compose: ViewModel giữ `StateFlow`, composable đọc bằng `collectAsState()` và tự recompose. Xem nhánh **Jetpack Compose**.
???
Q: Trong MVC trên Android, Activity đóng vai trò gì?
A: Controller (và một phần View) — đó là lý do Activity dễ bị phình to.
Q: Vì sao dữ liệu trong ViewModel không mất khi xoay màn hình?
A: ViewModel được giữ bởi ViewModelStore, tồn tại qua configuration change; chỉ bị xóa khi Activity thật sự kết thúc.
Q: Ai được phép thay đổi `_count`?
A: Chỉ ViewModel (vì `_count` là private MutableLiveData); View chỉ thấy `count` dạng LiveData đọc được.
