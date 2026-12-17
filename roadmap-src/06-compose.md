@@ id: compose-intro
sec: compose
title: Compose là gì? UI khai báo
week: W05
short: "No more XML" — viết UI bằng hàm @Composable, 3 pha Composition/Layout/Drawing, và recomposition khi state đổi.
tags: jetpack compose declarative composable preview setcontent composition layout drawing recomposition
src: A18 – Jetpack Compose | w05-Jetpack Compose+Review/A18-Jetpack Compose.pdf
deep: W05 · Compose là gì? Vì sao “No more XML!” | w05-Jetpack Compose+Review/index.html#c2
deep: W05 · Compose dựng UI qua 3 pha | w05-Jetpack Compose+Review/index.html#c3
deep: W05 · Compose vs XML | w05-Jetpack Compose+Review/index.html#c11
---
## Imperative (XML) vs Declarative (Compose)
| | XML View (imperative) | Jetpack Compose (declarative) |
|---|---|---|
| Viết UI | file XML riêng | hàm Kotlin `@Composable` |
| Cập nhật UI | tự gọi `txt.text = ...` | đổi **state**, UI **tự vẽ lại** |
| Danh sách | RecyclerView + Adapter + ViewHolder | `LazyColumn { items(list) { } }` |
| Xem trước | Design view | `@Preview` real-time |
> Tư duy khai báo: **UI = f(state)**. Bạn mô tả giao diện trông thế nào *với state hiện tại*, không mô tả các bước thay đổi nó.

## Hello Compose
```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {                      // thay cho setContentView(R.layout...)
            MaterialTheme { Greeting("Android") }
        }
    }
}

@Composable
fun Greeting(name: String) {
    Text(text = "Hello $name!")
}

@Preview(showBackground = true)
@Composable
fun GreetingPreview() { Greeting("Preview") }
```

:::phone Kết quả
text: Hello Android!
?: Text không có modifier nên nằm sát góc trên-trái. Trong Android Studio, `@Preview` vẽ ngay cùng nội dung đó ở khung Design mà không cần chạy máy ảo.
:::

Quy ước: tên composable viết hoa chữ đầu (như class), không trả về giá trị, gọi được composable khác.

## 3 pha dựng một frame
~ Composition — chạy composable, dựng cây UI > Layout — đo và đặt vị trí > Drawing — vẽ lên màn hình

:::stack 3 pha cho mỗi khung hình
Composition | Chạy các hàm @Composable để dựng cây UI: Column { Text, Button }
Layout | Đo kích thước từng phần tử rồi quyết định vị trí (x, y)
Drawing | Vẽ pixel lên màn hình
:::


## Recomposition
Khi một **state** được đọc trong composable thay đổi, Compose **gọi lại** (recompose) chỉ những composable đọc state đó — không vẽ lại cả màn hình.

:::seq Bấm nút: chỉ phần đọc state được vẽ lại
Người dùng | Button | count (state) | Text hiển thị | Phần còn lại
Người dùng -> Button: bấm
Button -> count (state): count++ (0 → 1)
count (state) --> Text hiển thị: recompose → "Đã bấm 1 lần"
# "Phần còn lại" không đọc count nên không chạy lại
:::

! Vì composable có thể chạy lại nhiều lần, không đặt việc tốn kém hay có tác dụng phụ (gọi API, ghi file) trực tiếp trong thân composable. Dùng `LaunchedEffect` hoặc ViewModel.
???
Q: Trong Compose, thay vì `setContentView` ta gọi hàm gì?
A: `setContent { ... }`.
Q: Recomposition là gì?
A: Việc Compose gọi lại các composable có đọc state vừa thay đổi để cập nhật UI.
Q: Vì sao không gọi API trực tiếp trong thân composable?
A: Composable có thể chạy lại nhiều lần bất kỳ lúc nào → gọi API lặp lại; phải dùng `LaunchedEffect` hoặc ViewModel.

@@ id: compose-state
sec: compose
title: State, remember & State hoisting
week: W05
short: remember + mutableStateOf để giữ state qua recomposition; state hoisting — state chảy xuống, event chảy lên.
tags: state remember mutablestateof rememberSaveable hoisting stateless stateful viewmodel collectasstate
src: A18 – Jetpack Compose | w05-Jetpack Compose+Review/A18-Jetpack Compose.pdf
deep: W05 · State & Recomposition | w05-Jetpack Compose+Review/index.html#c4
deep: W05 · State hoisting | w05-Jetpack Compose+Review/index.html#c5
deep: W05 · Side-effect & Coroutine | w05-Jetpack Compose+Review/index.html#c13
---
## remember + mutableStateOf
```kotlin
@Composable
fun Counter() {
    var count by remember { mutableStateOf(0) }    // giữ giá trị qua các lần recompose
    Button(onClick = { count++ }) {
        Text("Đã bấm $count lần")
    }
}
```

:::phone remember giữ giá trị qua mỗi lần recompose
== Lúc đầu ==
space: 60
button: Đã bấm 0 lần @2
== Bấm 1 lần ==
space: 60
button: Đã bấm 1 lần @3
?: `count++` → state đổi → Compose gọi lại `Counter()`; nhờ `remember` nên `count` không bị tạo lại từ 0.
== Bấm 2 lần ==
space: 60
button: Đã bấm 2 lần
== Xoay máy (dùng remember) [land] ==
space: 20
button: Đã bấm 0 lần
?: Activity bị tạo lại nên `remember` mất giá trị. Dùng `rememberSaveable` sẽ vẫn là **2**.
:::

| API | Giữ qua recomposition | Giữ qua xoay màn hình |
|---|---|---|
| `mutableStateOf` (không remember) | ❌ | ❌ |
| `remember { mutableStateOf() }` | ✅ | ❌ |
| `rememberSaveable { mutableStateOf() }` | ✅ | ✅ |
| State trong `ViewModel` | ✅ | ✅ |

## State hoisting — state chảy xuống, event chảy lên
Đưa state lên composable cha; con trở thành **stateless**: nhận `value` và gọi `onValueChange`.
~ Cha giữ state > truyền value xuống con > con phát event lên > cha cập nhật state
```kotlin
@Composable
fun NameScreen() {                                     // stateful
    var name by rememberSaveable { mutableStateOf("") }
    NameInput(name = name, onNameChange = { name = it })
}

@Composable
fun NameInput(name: String, onNameChange: (String) -> Unit) {   // stateless → dễ tái dùng, dễ preview
    Column {
        OutlinedTextField(value = name, onValueChange = onNameChange, label = { Text("Tên") })
        Text("Xin chào, $name")
    }
}
```

:::phone Gõ vào ô → lời chào đổi theo
== Ô trống ==
appbar: State hoisting
input: Tên |
text: Xin chào,
== Gõ "Dung" ==
appbar: State hoisting
input: Tên | Dung|
text: Xin chào, Dung
keyboard:
?: Mỗi ký tự: `onValueChange` → `onNameChange` → `name` ở NameScreen đổi → `NameInput` được gọi lại với giá trị mới.
:::

:::seq State chảy xuống, event chảy lên
NameScreen (giữ state) | NameInput (stateless) | OutlinedTextField
NameScreen (giữ state) -> NameInput (stateless): name = ""
NameInput (stateless) -> OutlinedTextField: value = ""
OutlinedTextField --> NameInput (stateless): gõ "D" → onValueChange("D")
NameInput (stateless) --> NameScreen (giữ state): onNameChange("D")
NameScreen (giữ state) -> NameScreen (giữ state): name = "D" → recompose
NameScreen (giữ state) -> NameInput (stateless): name = "D" (vòng tiếp theo)
:::


## Kết hợp ViewModel
```kotlin
class StudentViewModel : ViewModel() {
    private val _students = MutableStateFlow<List<Student>>(emptyList())
    val students: StateFlow<List<Student>> = _students
    fun add(s: Student) { _students.value = _students.value + s }
}

@Composable
fun StudentScreen(vm: StudentViewModel = viewModel()) {
    val students by vm.students.collectAsState()
    StudentList(students)
}
```
! `list.add(x)` trên một `MutableList` **không** kích hoạt recomposition vì đối tượng list vẫn như cũ. Hãy tạo list mới (`list + x`) hoặc dùng `mutableStateListOf()`.
???
Q: Biến đếm dùng `remember` bị reset khi xoay máy, sửa thế nào?
A: Đổi sang `rememberSaveable`, hoặc đưa state vào ViewModel.
Q: Composable stateless là gì, lợi ích?
A: Composable không tự giữ state mà nhận value + callback từ cha; dễ tái sử dụng, test và preview.
Q: Thêm phần tử vào `MutableList` thường mà UI không cập nhật, vì sao?
A: Compose chỉ biết thay đổi khi giá trị state được gán đối tượng mới; cần `_list.value = _list.value + x` hoặc `mutableStateListOf`.

@@ id: compose-components
sec: compose
title: Component cơ bản
week: W05
short: Text, TextField/OutlinedTextField, Button, Checkbox, TriStateCheckbox, RadioButton, Surface, Image và ảnh từ Internet.
tags: text textfield outlinedtextfield button checkbox tristatecheckbox radiobutton surface image coil asyncimage
src: A18 – Jetpack Compose | w05-Jetpack Compose+Review/A18-Jetpack Compose.pdf
deep: W05 · Basic Components | w05-Jetpack Compose+Review/index.html#c6
---
## Text & TextField
```kotlin
Text("Tiêu đề", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color.Blue)

var text by remember { mutableStateOf("") }
TextField(value = text, onValueChange = { text = it }, label = { Text("Họ tên") })
OutlinedTextField(
    value = text, onValueChange = { text = it },
    label = { Text("Mật khẩu") },
    visualTransformation = PasswordVisualTransformation(),
    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password)
)
```

:::phone Text và TextField
h: Tiêu đề
input: Họ tên | Nguyễn Văn A
password: Mật khẩu | ••••••
?: `TextField` (nền xám) và `OutlinedTextField` (viền); `PasswordVisualTransformation` hiện chấm tròn.
:::


## Button, Checkbox, RadioButton
```kotlin
Button(onClick = { /* ... */ }) { Text("Lưu") }        // nội dung nút là một composable
OutlinedButton(onClick = {}) { Text("Hủy") }
TextButton(onClick = {}) { Text("Bỏ qua") }

var checked by remember { mutableStateOf(false) }
Row(verticalAlignment = Alignment.CenterVertically) {
    Checkbox(checked = checked, onCheckedChange = { checked = it })
    Text("Ghi nhớ đăng nhập")
}

// TriStateCheckbox: chọn tất cả / một phần / không
TriStateCheckbox(state = ToggleableState.Indeterminate, onClick = { /* ... */ })

val genders = listOf("Nam", "Nữ")
var selected by remember { mutableStateOf(genders[0]) }
genders.forEach { g ->
    Row(verticalAlignment = Alignment.CenterVertically) {
        RadioButton(selected = selected == g, onClick = { selected = g })
        Text(g)
    }
}
```

:::phone Button, Checkbox, RadioButton
button: Lưu
obutton: Hủy
tbutton: Bỏ qua
check: x | Ghi nhớ đăng nhập
check: | Nhận thông báo
radio: *Nam | Nữ
?: Ba kiểu nút có mức nhấn mạnh giảm dần: filled → outlined → text.
:::


## Surface & Image
```kotlin
Surface(shape = RoundedCornerShape(12.dp), shadowElevation = 4.dp, color = MaterialTheme.colorScheme.surface) {
    Text("Nội dung trong thẻ", modifier = Modifier.padding(16.dp))
}

Image(painter = painterResource(R.drawable.avatar), contentDescription = "Ảnh đại diện",
      contentScale = ContentScale.Crop, modifier = Modifier.size(64.dp).clip(CircleShape))
```

## Ảnh từ Internet (Coil)
```kotlin
// build.gradle.kts: implementation("io.coil-kt:coil-compose:2.6.0")
// Manifest: <uses-permission android:name="android.permission.INTERNET"/>
AsyncImage(
    model = "https://picsum.photos/400/300",
    contentDescription = null,
    contentScale = ContentScale.Crop,
    modifier = Modifier.fillMaxWidth().height(200.dp)
)
```

:::phone AsyncImage tải ảnh từ mạng
== Đang tải ==
appbar: Coil
img: ⏳ | đang tải từ picsum.photos…
?: Coil tải ảnh ở luồng nền, có cache, rồi tự cập nhật UI.
== Tải xong ==
appbar: Coil
img: 🏞️ | 400 × 300 · ContentScale.Crop
?: Thiếu quyền INTERNET thì ảnh **không hiện** và không báo lỗi gì trên màn hình — xem Logcat.
:::

> Coil chính là thư viện dùng để tải ảnh Unsplash/Pixabay trong đề Midterm.
???
Q: Vì sao `TextField` không hiện chữ khi gõ nếu `onValueChange = {}`?
A: TextField hiển thị đúng `value` được truyền vào; không cập nhật state trong `onValueChange` thì value không đổi.
Q: Hiển thị ảnh tròn 64dp từ drawable thế nào?
A: `Image(painterResource(...), null, Modifier.size(64.dp).clip(CircleShape), contentScale = ContentScale.Crop)`.

@@ id: compose-modifier
sec: compose
title: Modifier
week: W05
short: Chuỗi trang trí cho mọi composable — padding, size, fillMax, weight, border, clip, alpha/rotate/scale, clickable; thứ tự rất quan trọng.
tags: modifier padding size fillmaxwidth weight border clip clickable background alpha rotate scale order
src: A18 – Jetpack Compose | w05-Jetpack Compose+Review/A18-Jetpack Compose.pdf
deep: W05 · Modifier | w05-Jetpack Compose+Review/index.html#c7
---
## Modifier là gì?
`Modifier` là chuỗi chỉ dẫn về **kích thước, khoảng cách, nền, viền, hành vi** cho một composable — thay thế phần lớn thuộc tính `android:layout_*` của XML.
```kotlin
Text(
    "Hello",
    modifier = Modifier
        .fillMaxWidth()
        .padding(16.dp)
        .background(Color(0xFFFFE599), RoundedCornerShape(8.dp))
        .border(2.dp, Color.Black, RoundedCornerShape(8.dp))
        .clickable { /* ... */ }
        .padding(12.dp)
)
```

## Bảng modifier hay dùng
| Modifier | Tác dụng |
|---|---|
| `padding(16.dp)` / `padding(horizontal = 8.dp)` | khoảng cách |
| `width(…)`, `height(…)`, `size(…)` | kích thước cố định |
| `fillMaxWidth()`, `fillMaxHeight()`, `fillMaxSize()` | giãn theo cha (có thể truyền tỉ lệ `0.5f`) |
| `weight(1f)` | chia không gian trong Row/Column (giống layout_weight) |
| `border(…)`, `background(…)`, `clip(CircleShape)` | viền, nền, cắt hình |
| `alpha(0.5f)`, `rotate(45f)`, `scale(1.2f)` | biến đổi hình |
| `clickable { }` | bắt sự kiện chạm |
| `verticalScroll(rememberScrollState())` | cho phép cuộn |

## Thứ tự quan trọng!
Modifier được áp dụng **từ trái sang phải / trên xuống dưới**, mỗi cái bọc cái sau.
```kotlin
Modifier.padding(16.dp).background(Color.Red)   // nền đỏ nằm TRONG phần padding
Modifier.background(Color.Red).padding(16.dp)   // nền đỏ phủ CẢ phần padding
Modifier.clickable {}.padding(16.dp)            // vùng bấm gồm cả padding
Modifier.padding(16.dp).clickable {}            // vùng bấm nhỏ hơn
```

<div class="demo-row">
<div class="demo-box"><code>.padding(16.dp).background(Red)</code><div style="border:1px dashed var(--ink-3);display:inline-block"><div style="margin:16px;background:#e5534b;color:#fff;padding:6px 12px;border-radius:4px">Hello</div></div><p>Padding đến <b>trước</b> nên nằm ngoài; nền đỏ chỉ phủ phần bên trong. Viền nét đứt là kích thước thật của composable.</p></div>
<div class="demo-box"><code>.background(Red).padding(16.dp)</code><div style="display:inline-block;background:#e5534b;color:#fff;padding:16px;border-radius:4px"><span style="border:1px dashed #fff;padding:6px 12px;display:inline-block">Hello</span></div><p>Nền vẽ trước rồi mới thụt vào, nên nền đỏ <b>phủ cả</b> phần padding.</p></div>
</div>

<div class="demo-row">
<div class="demo-box"><code>Row { A.weight(1f) · B.weight(2f) }</code><div style="display:flex;gap:4px"><div style="flex:1;background:var(--sec);border:2px solid var(--border);border-radius:4px;padding:6px;text-align:center;color:#111">1</div><div style="flex:2;background:var(--topic);border:2px solid var(--border);border-radius:4px;padding:6px;text-align:center">2</div></div><p>Chia chiều ngang theo tỉ lệ 1 : 2, giống <code>layout_weight</code> trong XML.</p></div>
<div class="demo-box"><code>.size(64.dp).clip(CircleShape)</code><div style="width:64px;height:64px;border-radius:50%;background:var(--sec);border:2px solid var(--border);display:grid;place-items:center;font-size:28px">🙂</div><p>Cắt nội dung theo hình tròn; <code>RoundedCornerShape(12.dp)</code> cho bo góc.</p></div>
</div>

> Quy ước: composable của bạn nên nhận tham số `modifier: Modifier = Modifier` và truyền nó cho phần tử ngoài cùng, để người gọi tùy chỉnh được.
???
Q: `Modifier.padding(8.dp).background(Color.Yellow)` — nền vàng có phủ phần padding không?
A: Không; padding được áp dụng trước nên nền chỉ nằm trong vùng bên trong.
Q: Chia một Row thành 2 phần 1:2 thế nào?
A: Con thứ nhất `Modifier.weight(1f)`, con thứ hai `Modifier.weight(2f)`.

@@ id: compose-layout
sec: compose
title: Row, Column, Box & ConstraintLayout
week: W05
short: Xếp dọc, xếp ngang, xếp chồng; Arrangement & Alignment; cột/hàng cuộn được; ConstraintLayout và Guideline trong Compose.
tags: row column box arrangement alignment spacedby scroll constraintlayout guideline createrefs
src: A18 – Jetpack Compose | w05-Jetpack Compose+Review/A18-Jetpack Compose.pdf
deep: W05 · Layout: Row, Column, Box, ConstraintLayout | w05-Jetpack Compose+Review/index.html#c8
---
## Ba layout cơ bản
| Compose | Tương đương XML | Xếp con |
|---|---|---|
| `Column` | LinearLayout vertical | từ trên xuống |
| `Row` | LinearLayout horizontal | từ trái sang |
| `Box` | FrameLayout | chồng lên nhau |

## Arrangement & Alignment
- **Arrangement**: phân bố theo **trục chính** (Column: dọc, Row: ngang) — `Top`, `Center`, `SpaceBetween`, `SpaceEvenly`, `spacedBy(8.dp)`.
- **Alignment**: căn theo **trục phụ** — Column dùng `horizontalAlignment`, Row dùng `verticalAlignment`.

<div class="demo-row">
<div class="demo-box"><code>Arrangement.Start</code><div class="arr" style="justify-content:flex-start"><i></i><i></i><i></i></div></div>
<div class="demo-box"><code>Arrangement.Center</code><div class="arr" style="justify-content:center"><i></i><i></i><i></i></div></div>
<div class="demo-box"><code>Arrangement.End</code><div class="arr" style="justify-content:flex-end"><i></i><i></i><i></i></div></div>
</div>
<div class="demo-row">
<div class="demo-box"><code>SpaceBetween</code><div class="arr" style="justify-content:space-between"><i></i><i></i><i></i></div></div>
<div class="demo-box"><code>SpaceEvenly</code><div class="arr" style="justify-content:space-evenly"><i></i><i></i><i></i></div></div>
<div class="demo-box"><code>spacedBy(8.dp)</code><div class="arr" style="gap:8px"><i></i><i></i><i></i></div></div>
</div>

```kotlin
Column(
    modifier = Modifier.fillMaxSize().padding(16.dp),
    verticalArrangement = Arrangement.spacedBy(12.dp),
    horizontalAlignment = Alignment.CenterHorizontally
) {
    Text("Đăng nhập", style = MaterialTheme.typography.headlineMedium)
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text("Quên mật khẩu?")
        Text("Đăng ký")
    }
}

Box(contentAlignment = Alignment.BottomEnd) {
    Image(painterResource(R.drawable.photo), null)
    Text("❤ 120", Modifier.padding(8.dp))              // nằm đè góc dưới phải ảnh
}
```

:::phone Column + Row + Box
space: 12
center: **Đăng nhập**
row: Quên mật khẩu? | Đăng ký
img: 🖼️ | Box: Text "❤ 120" đè lên góc dưới phải ảnh
?: Column xếp dọc, cách nhau 12dp, căn giữa. Row dùng `SpaceBetween` đẩy hai chữ ra hai đầu. Box xếp chồng.
:::


## Cột / hàng cuộn được
```kotlin
Column(Modifier.verticalScroll(rememberScrollState())) { /* nội dung dài, số lượng ít */ }
Row(Modifier.horizontalScroll(rememberScrollState())) { /* ... */ }
```
> Danh sách dài → dùng **LazyColumn / LazyRow** (chỉ dựng phần tử đang hiện).

## ConstraintLayout trong Compose
```kotlin
// implementation("androidx.constraintlayout:constraintlayout-compose:1.0.1")
ConstraintLayout(Modifier.fillMaxSize()) {
    val (title, button) = createRefs()
    val guide = createGuidelineFromStart(0.3f)          // Guideline 30%

    Text("Tiêu đề", Modifier.constrainAs(title) {
        top.linkTo(parent.top, margin = 32.dp)
        start.linkTo(guide)
    })
    Button(onClick = {}, Modifier.constrainAs(button) {
        top.linkTo(title.bottom, margin = 16.dp)
        start.linkTo(title.start)
    }) { Text("OK") }
}
```
???
Q: Trong `Row`, muốn căn các con giữa theo chiều dọc dùng thuộc tính nào?
A: `verticalAlignment = Alignment.CenterVertically`.
Q: Đặt một badge đè lên góc ảnh dùng layout nào?
A: `Box` (các con xếp chồng), căn bằng `contentAlignment` hoặc `Modifier.align(...)`.

@@ id: compose-scaffold
sec: compose
title: Scaffold & Điều hướng
week: W05
short: Khung màn hình Material — TopAppBar, BottomBar, FAB, Navigation Drawer; multi-activity vs single-activity với Navigation Compose.
tags: scaffold topappbar bottombar navigationbar fab drawer modalnavigationdrawer navigation navhost navcontroller single activity
src: A18 – Jetpack Compose (Scaffold, Appendix A/B) | w05-Jetpack Compose+Review/A18-Jetpack Compose.pdf
deep: W05 · Scaffold: TopBar, BottomBar, FAB, Drawer | w05-Jetpack Compose+Review/index.html#c9
deep: W05 · Điều hướng giữa các màn hình | w05-Jetpack Compose+Review/index.html#c12
---
## Scaffold
`Scaffold` sắp sẵn các "khe" chuẩn Material: `topBar`, `bottomBar`, `floatingActionButton`, `snackbarHost` và nội dung chính.
```kotlin
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen() {
    var tab by remember { mutableStateOf(0) }
    Scaffold(
        topBar = { TopAppBar(title = { Text("Sinh viên") }) },
        bottomBar = {
            NavigationBar {
                NavigationBarItem(selected = tab == 0, onClick = { tab = 0 },
                    icon = { Icon(Icons.Default.List, null) }, label = { Text("Danh sách") })
                NavigationBarItem(selected = tab == 1, onClick = { tab = 1 },
                    icon = { Icon(Icons.Default.Settings, null) }, label = { Text("Cài đặt") })
            }
        },
        floatingActionButton = { FloatingActionButton(onClick = {}) { Icon(Icons.Default.Add, null) } }
    ) { innerPadding ->
        Box(Modifier.padding(innerPadding)) {            // PHẢI dùng innerPadding
            if (tab == 0) StudentList() else SettingsScreen()
        }
    }
}
```

:::phone Scaffold khi chạy
== Tab Danh sách ==
appbar: Sinh viên
item: 👩 | Dung | 21CTT1
item: 👨 | An | 21CTT2
item: 👩 | Bình | 21CTT1
fab: +
bottomnav: *📋 Danh sách | ⚙️ Cài đặt @2
?: `topBar`, `bottomBar`, `floatingActionButton` mỗi thứ nằm đúng khe của nó.
== Tab Cài đặt ==
appbar: Sinh viên
switch: on | Thông báo
switch: off | Chế độ tối
fab: +
bottomnav: 📋 Danh sách | *⚙️ Cài đặt @1
?: `tab = 1` → recompose → nội dung đổi sang `SettingsScreen()`.
:::

! Quên áp dụng `innerPadding` → nội dung bị TopBar/BottomBar che mất.

## Navigation Drawer
```kotlin
val drawerState = rememberDrawerState(DrawerValue.Closed)
val scope = rememberCoroutineScope()
ModalNavigationDrawer(
    drawerState = drawerState,
    drawerContent = { ModalDrawerSheet { Text("Menu", Modifier.padding(16.dp)) } }
) {
    Scaffold(topBar = { TopAppBar(title = { Text("App") },
        navigationIcon = { IconButton(onClick = { scope.launch { drawerState.open() } }) {
            Icon(Icons.Default.Menu, null) } }) }) { p -> Content(Modifier.padding(p)) }
}
```

:::phone Navigation Drawer
== Đóng ==
appbar: ☰  App @2
text: Nội dung chính
== Bấm ☰ ==
appbar: ☰  App
text: Nội dung chính
drawer: Menu | 📋 Danh sách, ⭐ Yêu thích, ⚙️ Cài đặt
?: `scope.launch { drawerState.open() }` chạy animation trượt từ trái.
:::


## Multi-activity vs Single-activity
| | Multi-activity (Appendix A) | Single-activity (Appendix B) |
|---|---|---|
| Mỗi màn hình | một Activity, mở bằng Intent | một composable "destination" |
| Truyền dữ liệu | Intent extras | tham số route / ViewModel chung |
| Khuyến nghị cho Compose | — | ✅ dùng **Navigation Compose** |
```kotlin
// implementation("androidx.navigation:navigation-compose:2.7.7")
val nav = rememberNavController()
NavHost(navController = nav, startDestination = "list") {
    composable("list") { StudentList(onClick = { id -> nav.navigate("detail/$id") }) }
    composable("detail/{id}") { backStack ->
        DetailScreen(id = backStack.arguments?.getString("id"), onBack = { nav.popBackStack() })
    }
}
```

:::phone NavHost đổi màn hình
== route "list" ==
appbar: Sinh viên
item: 👩 | Dung | id = 7 | › @2
item: 👨 | An | id = 8 | ›
?: Back stack: `[list]`
== route "detail/7" ==
appbar: ← Chi tiết @1
big: 👩
h: Dung
muted: id lấy từ route: "7"
?: `nav.navigate("detail/7")` → back stack: `[list, detail/7]`. Bấm ← gọi `popBackStack()`.
:::

???
Q: Tham số `innerPadding` của Scaffold dùng để làm gì?
A: Là khoảng cách cần chừa cho topBar/bottomBar; phải áp dụng vào nội dung để không bị che.
Q: Mở drawer cần coroutine scope vì sao?
A: `drawerState.open()` là hàm suspend (chạy animation), phải gọi trong coroutine, ví dụ `scope.launch { }`.

@@ id: compose-lazy
sec: compose
title: LazyColumn, LazyRow & Grid
week: W05
short: Thay thế RecyclerView — chỉ dựng phần tử đang hiện; danh sách tùy biến, LazyRow, LazyVerticalGrid và Staggered Grid.
tags: lazycolumn lazyrow lazyverticalgrid staggered grid items key list
src: A18 – Jetpack Compose | w05-Jetpack Compose+Review/A18-Jetpack Compose.pdf
deep: W05 · List & Grid — Lazy composables | w05-Jetpack Compose+Review/index.html#c10
deep: Midterm guide · LazyGrid | w07-Midterm-Guide.html#k-lazy
---
## Lazy composables
"Lazy" = chỉ compose những phần tử **đang nằm trên màn hình**, giống RecyclerView nhưng không cần Adapter/ViewHolder.
| Compose | Thay cho |
|---|---|
| `LazyColumn` | RecyclerView + LinearLayoutManager dọc |
| `LazyRow` | RecyclerView ngang |
| `LazyVerticalGrid` | GridLayoutManager |
| `LazyVerticalStaggeredGrid` | StaggeredGridLayoutManager |

## Danh sách tùy biến
```kotlin
@Composable
fun StudentList(students: List<Student>, onClick: (Student) -> Unit) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        item { Text("Danh sách lớp", style = MaterialTheme.typography.titleLarge) }   // header
        items(students, key = { it.id }) { s ->
            StudentRow(s, Modifier.clickable { onClick(s) })
        }
    }
}

@Composable
fun StudentRow(s: Student, modifier: Modifier = Modifier) {
    Card(modifier.fillMaxWidth()) {
        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Image(painterResource(s.avatar), null, Modifier.size(48.dp).clip(CircleShape))
            Spacer(Modifier.width(12.dp))
            Column { Text(s.name, fontWeight = FontWeight.Bold); Text(s.className) }
        }
    }
}
```

:::phone LazyColumn
appbar: Lớp học
h: Danh sách lớp
card: 👩 | Nguyễn Thị Dung | 21CTT1
card: 👨 | Trần Văn An | 21CTT2
?: `item { }` là header; `items(students)` tạo một `StudentRow` cho mỗi sinh viên, **chỉ** những dòng đang hiện mới được compose.
:::


## Grid và Staggered Grid
```kotlin
LazyVerticalGrid(columns = GridCells.Fixed(3)) {         // hoặc GridCells.Adaptive(120.dp)
    items(photos) { p -> AsyncImage(p.url, null, Modifier.aspectRatio(1f), contentScale = ContentScale.Crop) }
}

LazyVerticalStaggeredGrid(columns = StaggeredGridCells.Fixed(2)) {   // ô cao thấp khác nhau
    items(photos) { p -> AsyncImage(p.url, null, Modifier.fillMaxWidth().height(p.randomHeight.dp)) }
}
```

:::phone Grid vs Staggered Grid
== LazyVerticalGrid(Fixed(3)) ==
appbar: Ảnh
grid: 3 | 🏞️ 🌄 🌅 🏔️ 🌊 🌋 🏝️ 🌉 🗻 🌁 🏜️ 🌃
?: Mọi ô bằng nhau (`aspectRatio(1f)`).
== LazyVerticalStaggeredGrid(Fixed(2)) ==
appbar: Ảnh
stagger: 🏞️ 🌄 🌅 🏔️ 🌊 🌋 🏝️ 🌉
?: Mỗi ô một chiều cao, cột nào ngắn hơn thì ô tiếp theo được xếp vào cột đó.
:::

> **Staggered grid** là đáp án cho yêu cầu "các ô có chiều cao ngẫu nhiên" trong đề Midterm Wallpaper App.

## Tải thêm khi cuộn tới cuối
```kotlin
val state = rememberLazyStaggeredGridState()
val reachedEnd by remember { derivedStateOf {
    val last = state.layoutInfo.visibleItemsInfo.lastOrNull()?.index ?: 0
    last >= state.layoutInfo.totalItemsCount - 4
} }
LaunchedEffect(reachedEnd) { if (reachedEnd) vm.loadNextPage() }
```

:::seq Cuộn gần cuối thì tải trang tiếp
Người dùng | Grid state | LaunchedEffect | ViewModel | API
Người dùng -> Grid state: cuộn xuống
Grid state -> LaunchedEffect: reachedEnd = true (còn ≤ 4 ô)
LaunchedEffect -> ViewModel: loadNextPage()
ViewModel -> API: GET /photos?page=3
API --> ViewModel: 30 ảnh mới
ViewModel --> Grid state: photos = cũ + mới → lưới dài thêm
:::

???
Q: Vì sao nên truyền `key = { it.id }` vào `items()`?
A: Để Compose nhận đúng phần tử khi list thêm/xóa/sắp xếp lại, giữ state của từng item và animation chính xác.
Q: Hiển thị ảnh dạng lưới tự chia cột theo độ rộng màn hình dùng gì?
A: `LazyVerticalGrid(columns = GridCells.Adaptive(minSize = 120.dp))`.
