@@ id: kt-basics
sec: kotlin
title: Cú pháp cơ bản
week: W01
short: Biến val/var, kiểu dữ liệu, if/when, mảng, vòng lặp và string template — nền móng để đọc mọi đoạn code Android.
tags: val var when range loop for while string template array list
src: A02 – Kotlin | w01/A02-Kotlin_v2_0.pdf
deep: W05 · Kotlin cần biết để đọc code Compose | w05-Jetpack Compose+Review/index.html#c1
deep: W06 · Đọc Kotlin theo hành động | w06-Figma+Web+LocalDB/index.html#kotlin
---
## Kotlin là gì, vì sao dùng?
Kotlin là ngôn ngữ **kiểu tĩnh**, chạy trên JVM, là ngôn ngữ **chính thức** cho Android và **tương thích 100% với Java** (gọi code Java từ Kotlin và ngược lại). Ưu điểm: **ngắn gọn**, **an toàn** (tránh NullPointerException), dễ dùng với mọi IDE Java.

So sánh: một class Java ~20 dòng có getter/setter/toString…
```kotlin
data class Aquarium(var temperature: Int = 0)   // Kotlin: 1 dòng
```

## Biến: `val` và `var`
```kotlin
val x: Int = 1      // val = hằng (không gán lại được), giống final trong Java
val y = 1           // kiểu được suy luận (type inference) → Int
var z: Int          // var = biến thường, gán lại được
z = 5
// Dấu ; ở cuối dòng là không bắt buộc
```
> Thói quen tốt: **mặc định dùng `val`**, chỉ đổi sang `var` khi thật sự cần gán lại.

## Kiểu dữ liệu và so sánh
`Int`, `Long`, `Double`, `Float`, `Boolean`, `Char`, `String`. Không có ép kiểu ngầm: dùng `toInt()`, `toDouble()`, `toString()`…
```kotlin
val numberOfFish = 50
val numberOfPlants = 23
if (numberOfFish > numberOfPlants) {
    println("Good ratio!")
} else {
    println("Unhealthy ratio")
}
```

## `when` — switch phiên bản mạnh
```kotlin
when (numberOfFish) {
    0 -> println("Empty tank")
    in 1..39 -> println("Got fish!")      // khoảng (range)
    else -> println("That's a lot of fish!")
}

// when cũng là biểu thức: trả về giá trị
val size = if (numberOfFish > 40) "big" else "small"
```

:::console Output với numberOfFish = 50, numberOfPlants = 23
Good ratio!
That's a lot of fish!
// size = "big"
:::


## Mảng, List và vòng lặp
```kotlin
val school = listOf("mackerel", "trout", "halibut")   // List chỉ đọc
val myList = mutableListOf("tuna", "salmon")          // List sửa được
myList.add("shark"); myList.remove("tuna")

val numbers = intArrayOf(1, 2, 3)
val mix = arrayOf("fish", 2)                           // Array<Any>

for (element in school) print("$element ")
for ((index, element) in school.withIndex()) println("Item at $index is $element")
for (i in 1..5) print(i)           // 12345
for (i in 5 downTo 1) print(i)     // 54321
for (i in 3..6 step 2) print(i)    // 35
repeat(2) { print("A fish is swimming") }

var bubbles = 0
while (bubbles < 50) bubbles++
```

:::pipe Mỗi khoảng (range) sinh ra dãy nào?
`1..5` | 1, 2, 3, 4, 5
`5 downTo 1` | 5, 4, 3, 2, 1
`3..6 step 2` | 3, 5
`school.withIndex()` | 0 → mackerel, 1 → trout, 2 → halibut
:::

:::console Output của các vòng lặp trên
mackerel trout halibut
Item at 0 is mackerel
Item at 1 is trout
Item at 2 is halibut
12345
54321
35
A fish is swimmingA fish is swimming
:::


## String template
```kotlin
val numberOfShirts = 10
println("I have $numberOfShirts shirts")
println("Total ${numberOfShirts + 5} items")   // biểu thức phải để trong { }
```

:::console Output
I have 10 shirts
Total 15 items
:::

???
Q: Khác nhau giữa `val` và `var`?
A: `val` chỉ gán một lần (read-only), `var` gán lại được.
Q: `for (i in 3..6 step 2)` in ra gì?
A: `3 5`.
Q: Viết biểu thức `when` trả về "teen" nếu `age` từ 13 đến 19, ngược lại "other".
A: `val s = when (age) { in 13..19 -> "teen"; else -> "other" }`.

@@ id: kt-functions
sec: kotlin
title: Hàm, Lambda & Extension
week: W01
short: Khai báo hàm, tham số mặc định, hàm rút gọn, lambda, hàm bậc cao, extension function và with/apply.
tags: fun lambda higher order extension with apply let default argument
src: A02 – Kotlin | w01/A02-Kotlin_v2_0.pdf
---
## Khai báo hàm
```kotlin
fun printHello(name: String, times: Int = 1): Unit {   // Unit ≈ void, có thể bỏ
    repeat(times) { println("Hello $name") }
}

printHello("Dung")                 // dùng giá trị mặc định times = 1
printHello(times = 3, name = "An") // gọi bằng tên tham số (named arguments)
```

:::console Output
Hello Dung
Hello An
Hello An
Hello An
:::


## Hàm rút gọn (single-expression)
```kotlin
fun double(x: Int): Int = x * 2
fun isTooHot(temperature: Int) = temperature > 30     // kiểu trả về được suy luận
```

## Lambda — hàm không tên
```kotlin
val waterFilter: (Int) -> Int = { level -> level / 2 }
println(waterFilter(30))   // 15

val square = { x: Int -> x * x }
val sum = listOf(1, 2, 3).map { it * 2 }   // tham số duy nhất có tên mặc định là `it`
```

:::pipe Lambda chạy trên từng phần tử
`listOf(1, 2, 3)` | 1, 2, 3
`.map { it * 2 }` — `it` lần lượt là 1, 2, 3 | 2, 4, 6
`waterFilter(30)` — `level = 30` | 15
`square(4)` | 16
:::


## Hàm bậc cao (higher-order function)
Hàm nhận hàm khác làm tham số — đây là cách các listener trong Android hoạt động.
```kotlin
fun updateDirty(dirty: Int, operation: (Int) -> Int): Int = operation(dirty)

updateDirty(30) { it / 2 }        // lambda cuối cùng có thể viết ngoài ngoặc ( )
button.setOnClickListener { /* đây chính là một lambda */ }
```

## Extension function — thêm hàm cho class có sẵn
```kotlin
fun String.hasSpaces(): Boolean = this.contains(' ')
"Does it have spaces?".hasSpaces()    // true

fun Int.toVnd() = "%,d đ".format(this)
println(25000.toVnd())               // 25,000 đ
```

:::console Output
true
25,000 đ
:::


## Scope functions: `with`, `apply`, `let`
| Hàm | Đối tượng trong khối | Trả về | Dùng khi |
|---|---|---|---|
| `with(obj) { }` | `this` | kết quả lambda | gọi nhiều hàm trên cùng một đối tượng |
| `obj.apply { }` | `this` | chính `obj` | khởi tạo / cấu hình đối tượng |
| `obj?.let { }` | `it` | kết quả lambda | chạy code khi `obj` khác null |
```kotlin
val person = Person().apply { name = "Dung"; age = 30 }
with(binding) { txtName.text = person.name; txtAge.text = "${person.age}" }
intent.getStringExtra("name")?.let { txtName.text = it }
```

:::pipe Mỗi scope function nhận gì, trả gì?
`Person().apply { name = "Dung"; age = 30 }` → trả về | Person(name=Dung · age=30)
`with(binding) { … }` → trả về | kết quả dòng cuối trong khối
`getStringExtra("name")` = "Dung" → `?.let { }` | khối chạy với it = "Dung"
`getStringExtra("name")` = null → `?.let { }` | khối KHÔNG chạy
:::

???
Q: Trong lambda có một tham số, tên mặc định của tham số là gì?
A: `it`.
Q: Viết extension function `Int.isEven()`.
A: `fun Int.isEven() = this % 2 == 0`.
Q: `apply` trả về gì?
A: Trả về chính đối tượng gọi nó, nên rất hợp để khởi tạo/cấu hình.

@@ id: kt-oop
sec: kotlin
title: Class & OOP
week: W01
short: Class, constructor, visibility, kế thừa (open/override), abstract & interface, data class, enum và object.
tags: class constructor init open override abstract interface data enum object companion visibility
src: A02 – Kotlin | w01/A02-Kotlin_v2_0.pdf
src: Homework 2 – OOP | w01/Homework 2.pdf
---
## Class và constructor
```kotlin
class Aquarium(var length: Int = 100, var width: Int = 20, var height: Int = 40) {
    init { println("aquarium initializing") }            // chạy khi tạo đối tượng

    constructor(numberOfFish: Int) : this() {             // constructor phụ
        height = (numberOfFish * 2000 / (length * width)).toInt()
    }

    val volume: Int
        get() = width * height * length / 1000            // property có getter riêng
}

val a = Aquarium(width = 25)    // không có từ khóa new
```

## Visibility modifiers
| Modifier | Nhìn thấy ở đâu |
|---|---|
| `public` (mặc định) | mọi nơi |
| `private` | trong class / file |
| `protected` | trong class và class con |
| `internal` | trong cùng module |

## Kế thừa
Class và hàm trong Kotlin **mặc định là final**. Muốn cho kế thừa phải đánh dấu `open`.
```kotlin
open class NhanVien(val ma: String, val hoTen: String) {
    open fun tinhLuong(): Double = 0.0
    override fun toString() = "$ma - $hoTen: ${tinhLuong()}"
}

class NVSanXuat(ma: String, hoTen: String, val soSP: Int) : NhanVien(ma, hoTen) {
    override fun tinhLuong() = soSP * 20_000.0
}

class NVCongNhat(ma: String, hoTen: String, val soNgay: Int) : NhanVien(ma, hoTen) {
    override fun tinhLuong() = soNgay * 300_000.0
}
```

:::tree Cây kế thừa
NhanVien (open)  ← ma, hoTen · tinhLuong() = 0
  NVSanXuat  ← override tinhLuong() = soSP × 20 000
  NVCongNhat  ← override tinhLuong() = soNgay × 300 000
:::

:::console Output
// val ds = listOf(NVSanXuat("SX01", "An", 150), NVCongNhat("CN01", "Bình", 22))
// ds.forEach { println(it) }   ← toString() gọi tinhLuong() của đúng lớp con
SX01 - An: 3000000.0
CN01 - Bình: 6600000.0
:::

> Đây chính là khung lời giải cho **Homework 2 – Assignment Company** (lương sản xuất = số SP × 20.000đ, công nhật = số ngày × 300.000đ).

## Abstract class và Interface
| | abstract class | interface |
|---|---|---|
| Có constructor | Có | Không |
| Có state (property có giá trị) | Có | Không (chỉ khai báo) |
| Một class kế thừa được | 1 | nhiều |
| Dùng khi | Các lớp con có chung "bản chất" | Các lớp chung một "khả năng" |
```kotlin
abstract class AquariumFish { abstract val color: String }
interface FishAction { fun eat() }
class Shark : AquariumFish(), FishAction {
    override val color = "gray"
    override fun eat() = println("hunt and eat fish")
}
```

## Data class, Enum, Object
```kotlin
data class Student(val id: Int, val name: String)   // tự có equals, hashCode, toString, copy
val s2 = s1.copy(name = "Bình")
val (id, name) = s1                                    // destructuring

enum class Color(val rgb: Int) { RED(0xFF0000), GREEN(0x00FF00), BLUE(0x0000FF) }

object Database { val url = "..." }                    // singleton
class MyFragment { companion object { fun newInstance() = MyFragment() } }
```

:::console Data class tự có toString / copy / equals
// val s1 = Student(1, "An")
Student(id=1, name=An)          // println(s1)
Student(id=1, name=Bình)        // println(s2)  — s2 = s1.copy(name = "Bình")
true                            // s1 == Student(1, "An")  — so sánh theo nội dung
1 An                            // println("$id $name") sau destructuring
:::

???
Q: Vì sao phải viết `open class` trong Kotlin?
A: Class mặc định là final, không cho kế thừa. `open` cho phép kế thừa (tương tự hàm phải `open` mới `override` được).
Q: Data class tự sinh những hàm nào?
A: `equals()`, `hashCode()`, `toString()`, `copy()` và `componentN()` (để destructuring).
Q: Khi nào chọn interface thay vì abstract class?
A: Khi cần một class có nhiều "khả năng" (một class implement được nhiều interface) và không cần chia sẻ state/constructor.

@@ id: kt-null
sec: kotlin
title: Null safety & Smart cast
week: W01
short: Kiểu nullable, ?., ?:, !!, as?, smart cast, lateinit và by lazy — vì sao Kotlin ít bị NullPointerException.
tags: null nullable safe call elvis !! smart cast is as lateinit lazy
src: A02 – Kotlin | w01/A02-Kotlin_v2_0.pdf
---
## Kiểu nullable
Mặc định biến **không được null**. Muốn cho phép null phải thêm `?`.
```kotlin
var name: String = "An"
name = null            // ❌ lỗi biên dịch
var nick: String? = null   // ✅
```

## Các toán tử xử lý null
| Toán tử | Ví dụ | Ý nghĩa |
|---|---|---|
| Safe call `?.` | `nick?.length` | null nếu `nick` null, không crash |
| Elvis `?:` | `nick?.length ?: 0` | giá trị thay thế khi bên trái null |
| Not-null assert `!!` | `nick!!.length` | "tôi chắc chắn không null" → **crash NPE** nếu sai |
| Safe cast `as?` | `obj as? String` | null nếu ép kiểu không được |
```kotlin
var fishFoodTreats: Int? = 6
if (fishFoodTreats != null) fishFoodTreats = fishFoodTreats.dec()   // kiểm tra null trong điều kiện
fishFoodTreats = fishFoodTreats?.dec() ?: 0                          // cách ngắn gọn
```

:::pipe Đi qua từng toán tử với hai trường hợp
`nick = "An"` → `nick?.length` | 2
… `?: 0` (bên trái khác null nên giữ nguyên) | 2
`nick = null` → `nick?.length` | null
… `?: 0` (bên trái null nên lấy 0) | 0
`nick = null` → `nick!!.length` | 💥 NullPointerException — app crash
:::

! Hạn chế dùng `!!`. Mỗi `!!` là một chỗ app có thể crash.

## Smart cast
Sau khi kiểm tra kiểu bằng `is`, Kotlin tự ép kiểu cho bạn.
```kotlin
fun describe(obj: Any): String = when (obj) {
    is String -> "Chuỗi dài ${obj.length}"   // obj đã là String
    is Int -> "Số ${obj + 1}"
    else -> "Không biết"
}
val x: String = y as String     // "unsafe" cast: ClassCastException nếu sai
val z: String? = y as? String   // "safe" cast: null nếu sai
```

:::console Output
Chuỗi dài 6        // describe("Kotlin")
Số 42              // describe(41)
Không biết         // describe(3.14)
:::


## `lateinit` và `by lazy`
```kotlin
class MainActivity : AppCompatActivity() {
    private lateinit var txtResult: TextView        // khởi tạo sau (trong onCreate)
    private val prefs by lazy {                     // tính lần đầu khi được dùng
        getSharedPreferences("settings", MODE_PRIVATE)
    }
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        txtResult = findViewById(R.id.txtResult)
    }
}
```

:::console Logcat — nếu dùng txtResult TRƯỚC khi gán
E/AndroidRuntime: FATAL EXCEPTION: main
E/AndroidRuntime: kotlin.UninitializedPropertyAccessException: lateinit property txtResult has not been initialized
E/AndroidRuntime:     at com.example.app.MainActivity.onCreate(MainActivity.kt:14)
:::

> `lateinit` chỉ dùng với `var` và kiểu không-null; truy cập trước khi gán → `UninitializedPropertyAccessException`. `by lazy` dùng với `val`.
???
Q: `val len = s?.length ?: -1` trả về gì khi `s` là null?
A: `-1`.
Q: Khác nhau giữa `as` và `as?`?
A: `as` ném ClassCastException nếu ép kiểu sai; `as?` trả về null.
Q: Vì sao view trong Activity thường khai báo `lateinit var`?
A: Vì view chỉ có sau khi gọi `setContentView` trong `onCreate`, không thể gán ngay khi khai báo.

@@ id: kt-collections
sec: kotlin
title: Collections, Filter & Exception
week: W01
short: List/Set/Map, các hàm filter/map/sortedBy/groupBy, và try/catch — dùng hằng ngày khi xử lý dữ liệu danh sách.
tags: list set map filter map sorted group exception try catch
src: A02 – Kotlin | w01/A02-Kotlin_v2_0.pdf
src: Homework 1 – Bài tập chuỗi | w01/Homework 1-10 bài cuối.pdf
---
## List, Set, Map
```kotlin
val list = listOf(1, 2, 3, 2)             // có thứ tự, cho trùng
val set = setOf(1, 2, 3, 2)               // {1, 2, 3} — không trùng
val map = mapOf("vi" to "Xin chào", "en" to "Hello")
println(map["vi"])                        // Xin chào

val cures = mutableMapOf("white spots" to "Ich")
cures["red sores"] = "fungus"             // thêm
```

## Hàm xử lý danh sách (rất hay dùng)
```kotlin
val decorations = listOf("rock", "pagoda", "plastic plant", "alligator", "flowerpot")

decorations.filter { it[0] == 'p' }        // [pagoda, plastic plant]
decorations.map { it.uppercase() }         // [ROCK, PAGODA, ...]
decorations.sortedBy { it.length }         // sắp theo độ dài
decorations.first { it.startsWith("a") }   // alligator
decorations.any { it.length > 10 }         // true
decorations.groupBy { it.length }          // Map<Int, List<String>>
decorations.joinToString(", ")

// eager vs lazy: asSequence() chỉ tính khi cần
val lazyMap = decorations.asSequence().filter { it.length > 5 }.map { it.reversed() }
println(lazyMap.toList())
```

:::pipe decorations đi qua từng hàm
`decorations` | rock, pagoda, plastic plant, alligator, flowerpot
`.filter { it[0] == 'p' }` | pagoda, plastic plant
`.map { it.uppercase() }` (nối tiếp kết quả trên) | PAGODA, PLASTIC PLANT
`decorations.sortedBy { it.length }` | rock, pagoda, alligator, flowerpot, plastic plant
`decorations.groupBy { it.length }` | 4 = [rock], 6 = [pagoda], 13 = [plastic plant], 9 = [alligator · flowerpot]
`decorations.joinToString(", ")` | "rock - pagoda - plastic plant - …" (một chuỗi)
:::

> Ứng dụng trong app: lọc sinh viên theo lớp `students.filter { it.className == "21CTT1" }`, tìm kiếm theo tên `students.filter { it.name.contains(query, ignoreCase = true) }`.

## Exception
```kotlin
val n = try {
    input.toInt()
} catch (e: NumberFormatException) {
    0
} finally {
    println("Đã xử lý xong")
}
throw IllegalArgumentException("Tuổi không hợp lệ")
```

:::console Output với hai giá trị input
// input = "12"
Đã xử lý xong        → n = 12
// input = "abc"  (toInt() ném NumberFormatException → vào catch)
Đã xử lý xong        → n = 0
:::


## Bài tập chuỗi (Homework 1)
Bài tập tuần 1 yêu cầu viết các hàm xử lý chuỗi bằng Kotlin. Gợi ý API:
| Yêu cầu | API Kotlin |
|---|---|
| Độ dài chuỗi | `s.length` |
| Nối chuỗi | `s1 + s2` hoặc `"$s1$s2"` |
| In hoa | `s.uppercase()` |
| Thay thế s2 bằng "nlhdung" | `s1.replace(s2, "nlhdung")` |
| Xóa s2 khỏi s1 | `s1.replace(s2, "")` |
| Chèn đầu / cuối | `"nlhdung$s"` / `"${s}nlhdung"` |
| Số đối xứng | `n.toString() == n.toString().reversed()` |
???
Q: `listOf(3,1,2).sortedBy { -it }` cho kết quả gì?
A: `[3, 2, 1]`.
Q: Khác nhau giữa `List` và `MutableList`?
A: `List` chỉ đọc (không add/remove), `MutableList` thay đổi được.
Q: Viết code lọc các số chẵn trong list rồi bình phương chúng.
A: `list.filter { it % 2 == 0 }.map { it * it }`.
