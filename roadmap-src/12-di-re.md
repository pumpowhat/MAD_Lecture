@@ id: dependency-injection
sec: architecture-lab
title: Dependency Injection: Manual → Hilt
week: Mở rộng
short: Tách việc tạo object khỏi việc dùng object, thay repository thật bằng fake và hiểu scope, qualifier, constructor injection.
tags: dependency injection di hilt dagger inject provides binds singleton qualifier test fake repository
deep: DI & Reverse Engineering — bài chi tiết có sẵn | DI-ReverseEngineering-Practical.html
---
## Dependency là gì?
`StudentRepository` cần một nguồn dữ liệu để tải sinh viên. Nguồn ấy là dependency. Nếu repository tự tạo API thật, bài test cũng dễ bị buộc phải dùng mạng. **Dependency Injection (DI)** đưa dependency từ bên ngoài vào. Có thể DI bằng constructor mà chưa cần framework.

```kotlin
interface StudentSource { fun names(): List<String> }
class FakeStudentSource : StudentSource {
    override fun names() = listOf("An", "Bình")
}
class StudentRepository(private val source: StudentSource) {
    fun sortedNames() = source.names().sorted()
}
// Composition root: nơi lắp ráp các object.
val repo = StudentRepository(FakeStudentSource())
check(repo.sortedNames() == listOf("An", "Bình"))
```

:::tree Graph được lắp từ ngoài vào
Màn hình sinh viên
  StudentViewModel
    StudentRepository
      StudentSource (interface)
        RealStudentSource ở ứng dụng
        FakeStudentSource ở bài test
:::

## Hilt tự lắp graph như thế nào?
Cần Hilt Gradle plugin, dependency và annotation processor tương thích với dự án. Mẫu sau là cấu trúc tối thiểu; imports và cấu hình Gradle được đối chiếu ở tài liệu Hilt bên dưới.
```kotlin
@HiltAndroidApp
class MadApp : Application() // khai báo android:name trong manifest

class RealStudentSource @Inject constructor() : StudentSource {
    override fun names() = listOf("An", "Bình") // dữ liệu mẫu, chưa gọi API
}
class StudentRepository @Inject constructor(
    private val source: StudentSource
)

@Module
@InstallIn(SingletonComponent::class)
abstract class SourceModule {
    @Binds abstract fun bindSource(impl: RealStudentSource): StudentSource
}

@HiltViewModel
class StudentViewModel @Inject constructor(
    private val repo: StudentRepository
) : ViewModel()

@AndroidEntryPoint
class StudentActivity : AppCompatActivity() {
    private val viewModel: StudentViewModel by viewModels()
}
```

| Annotation | Trách nhiệm | Tránh nhầm |
|---|---|---|
| @Inject constructor | Chỉ cách tạo class mình sở hữu | Không dùng cho constructor thư viện không sửa được |
| @Binds | Gắn implementation với interface | Hàm abstract, không tự tạo object |
| @Provides | Hàm tạo dependency bằng code | Ví dụ Room.databaseBuilder hoặc Retrofit.Builder |
| @InstallIn | Đặt binding trong component | Không đồng nghĩa với một instance duy nhất |
| @Singleton | Tái sử dụng trong SingletonComponent | Không phải “sống vĩnh viễn” qua process death |
| Qualifier | Phân biệt hai binding cùng kiểu | Ví dụ client có auth và client public |

:::phone solo Thay dependency mà không sửa màn hình
== App thật ==
appbar: DI Lab
h: StudentRepository
text: Source: RealStudentSource
button: Chuyển sang test @2
?: Màn hình chỉ biết repository; repository phụ thuộc interface.
== Test ==
appbar: DI Lab
h: StudentRepository
text: Source: FakeStudentSource
result: An, Bình — không cần mạng
button: Xem scope @3
?: Thay tại composition root hoặc test module; không thêm if(test) rải rác vào code nghiệp vụ.
== Scope ==
appbar: DI Lab
h: Ai sở hữu object?
text: App → singleton dependency
text: ViewModel → state theo ViewModel
result: Không giữ Activity trong singleton
?: Scope dài giữ dependency ngắn có thể làm rò rỉ màn hình. Inject ApplicationContext nếu dependency cần context cấp app.
:::

## Practical: chứng minh lợi ích
1. Viết repository với constructor injection như ví dụ manual.
2. Test sắp xếp dữ liệu bằng fake; thêm fake ném lỗi để test error state.
3. Đưa graph sang Hilt. Thử bỏ binding interface và đọc lỗi build “missing binding”.
4. Vẽ graph và ghi chủ sở hữu của từng object. Không thêm scope cho mọi class khi chưa cần chia sẻ instance.

## Nguồn đọc
[Android DI](https://developer.android.com/training/dependency-injection) giải thích tách việc tạo và dùng dependency. [Hilt](https://developer.android.com/training/dependency-injection/hilt-android) mô tả module, component, scope và qualifier.
???
Q: DI có bắt buộc dùng Hilt không?
A: Không. Truyền dependency vào constructor là manual DI; Hilt hỗ trợ sinh và quản lý graph.
Q: @InstallIn(SingletonComponent::class) có tự biến mọi binding thành singleton?
A: Không. Muốn tái sử dụng instance theo component cần scope tương ứng, ví dụ @Singleton.
Q: Vì sao singleton không nên giữ Activity?
A: Singleton có thể sống lâu hơn Activity và giữ View/context cũ, gây rò rỉ bộ nhớ.

@@ id: reverse-engineering-android
sec: architecture-lab
title: Reverse Engineering Android & Practical
week: Mở rộng
short: Đọc cấu trúc APK và đối chiếu code dịch ngược với hành vi của app tự viết: Manifest, DEX, resources, JADX, Apktool và báo cáo bằng chứng.
tags: reverse engineering android apk dex jadx apktool smali r8 obfuscation static dynamic practical
deep: DI/RE — minh họa có sẵn | DI-RE-Visual.html
deep: DI/RE — bài thực hành có sẵn | DI-ReverseEngineering-Practical.html
---
## Đọc từ sản phẩm quay về thiết kế
Phát triển đi từ code → APK; reverse engineering đi từ APK → cấu trúc và hành vi suy ra. Mục tiêu bài lab: hiểu thành phần nào được đóng gói, tìm đường đi dữ liệu và tự kiểm tra giả định. Dùng **APK do bạn tự viết hoặc mẫu lab được phép phân tích**.

:::tree APK: hình dung như một gói ZIP
app-debug.apk
  AndroidManifest.xml  ← metadata, component, permission; dạng đã biên dịch
  classes.dex  ← bytecode ứng dụng, có thể có nhiều DEX
  res/  ← resource đóng gói
  resources.arsc  ← bảng resource
  assets/  ← tài nguyên thô
  lib/  ← thư viện native theo ABI nếu có
  META-INF/  ← metadata; vị trí chữ ký còn tùy cơ chế signing
:::

## Chọn đúng công cụ
| Công cụ | Dùng để | Giới hạn |
|---|---|---|
| APK Analyzer | Xem kích thước, DEX, Manifest và resource | Không thay cho quan sát runtime |
| JADX | Decompile DEX thành Java gần với logic | Không khôi phục nguyên Kotlin, comment, tên gốc |
| Apktool | Decode resource, Manifest và disassemble smali | Smali là dạng assembly cho DEX, không phải source Kotlin |
| adb + Logcat | Quan sát app trên máy/emulator | Chỉ log những gì app/hệ thống cho phép |
| R8 | Tối ưu, rút gọn, làm khó đọc tên | Không phải mã hóa bí mật trong APK |

:::seq Quy trình có bằng chứng
Bạn | Công cụ | App lab
Bạn -> Công cụ: Mở APK, xem Manifest và DEX
Công cụ --> Bạn: Thành phần, resource, code suy ra
Bạn -> App lab: Chạy thao tác tương ứng
App lab --> Bạn: UI và log quan sát được
Bạn -> Bạn: Đối chiếu giả thuyết với bằng chứng
:::

## Practical: tự tạo rồi tự đọc
1. Tạo app lab hiển thị `LAB_MARKER_2026`, có một Activity và hàm tính tổng. Không đưa dữ liệu thật vào app.
2. Build debug, mở bằng APK Analyzer và ghi applicationId, launcher Activity, permissions.
3. Dùng JADX tìm marker, lần theo nơi được hiển thị. So sánh Kotlin gốc và Java suy ra.
4. Decode bằng Apktool vào một thư mục lab mới; xem resource và smali. Bài này không cần sửa APK hay vượt xác thực.
5. Build release có R8 theo cấu hình dự án; so sánh tên class/hàm. Giữ mapping file riêng để đọc stack trace của chính app.

```bash
# Cần cài riêng JADX và Apktool; chạy với APK lab của bạn.
jadx -d lab-jadx app-debug.apk
apktool d app-debug.apk -o lab-apktool
# Cài bản debug vào emulator thử nghiệm, rồi xem log.
adb install -r app-debug.apk
adb logcat -s MadLab
```

:::phone solo Suy luận không phải kết luận
== Quan sát tĩnh ==
appbar: APK Lab
h: Thấy chuỗi LAB_MARKER
text: JADX → kết quả tìm kiếm
button: Đặt giả thuyết @2
?: Một chuỗi tồn tại trong APK chưa chứng minh màn hình nào hiển thị nó.
== Giả thuyết ==
appbar: APK Lab
h: Marker thuộc màn hình Home?
text: Kiểm tra reference và call site
button: Chạy app để kiểm chứng @3
?: Ghi file/class và đường gọi. Code dịch ngược có thể không đầy đủ hoặc không dễ đọc.
== Runtime ==
appbar: APK Lab
h: Home
result: LAB_MARKER_2026
?: Chụp UI và log thao tác; kết hợp bằng chứng tĩnh và động để viết kết luận có giới hạn.
:::

## Điều rút ra cho người xây app
Không nhúng private key, mật khẩu dịch vụ hay khóa backend đặc quyền vào APK. Nếu đọc được một cờ “isPremium”, điều đó không chứng minh server cho phép mọi hành động; quyền trên dữ liệu phải được kiểm tra phía server. Code bị đổi tên cũng vẫn có hành vi để phân tích.

## Bài nộp
Lập bảng **phát hiện → bằng chứng → cách tái hiện → giới hạn → đề xuất**. Ví dụ: “marker nằm trong DEX, hiển thị sau thao tác Home, không chứa dữ liệu thật”. Đánh giá dựa trên bằng chứng, không theo số công cụ đã chạy.

## Nguồn đọc
[OWASP: Reverse Engineering Android Apps](https://mas.owasp.org/MASTG/techniques/android/MASTG-TECH-0013/) mô tả cách phân tích. [OWASP: JADX](https://mas.owasp.org/MASTG/tools/android/MASTG-TOOL-0018/) và [Disassembling to Smali](https://mas.owasp.org/MASTG/techniques/android/MASTG-TECH-0016/) giúp phân biệt decompile và disassemble.
???
Q: JADX có khôi phục y nguyên file Kotlin gốc không?
A: Không. Nó suy ra mã dễ đọc từ bytecode; comment, cấu trúc Kotlin và tên bị obfuscate có thể mất.
Q: R8 có biến chuỗi bí mật trong APK thành nơi lưu trữ an toàn?
A: Không. Obfuscation chỉ tăng chi phí phân tích, không tạo ranh giới bảo vệ bí mật.
Q: Vì sao phải chạy app sau khi đọc code?
A: Phân tích tĩnh cho giả thuyết; runtime cho bằng chứng hành vi thực tế. Mỗi cách đều có giới hạn.
