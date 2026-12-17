@@ id: java-kotlin-thread
sec: async
title: Java/Kotlin Thread & Main thread
week: Mở rộng
short: Hiểu thread qua hai làn công việc: UI phải phản hồi, việc chậm chạy ở worker; học Executor, Handler và race condition.
tags: java kotlin thread runnable executor handler looper main worker race synchronized atomic anr
---
## Vì sao app bị đứng?
Hãy tưởng tượng main thread là một thu ngân: vừa nhận thao tác, vừa cập nhật màn hình. Nếu bắt thu ngân tải file trong vài giây, mọi khách khác phải chờ. **Thread** là luồng thực thi trong process; nhiều thread chia sẻ bộ nhớ nên có thể tranh chấp dữ liệu. Kotlin/JVM dùng cùng cơ chế Thread của Java.

:::seq Hai làn thực thi
UI | Worker
UI -> Worker: Giao việc đọc file
UI -> UI: Tiếp tục nhận chạm, vẽ màn hình
Worker --> UI: Trả kết quả qua main queue
UI -> UI: Hiển thị kết quả
:::

## Thread, Runnable và Executor
| Công cụ | Vai trò | Cần nhớ |
|---|---|---|
| Thread | Một luồng thực thi | start() tạo luồng; gọi run() trực tiếp chỉ gọi hàm |
| Runnable | Công việc không trả kết quả | Không tự tạo thread |
| ExecutorService | Hàng đợi và nhóm worker | Tái sử dụng thread, có shutdown() |
| Handler + Looper | Gửi việc tới queue của một thread | Handler(mainLooper) đưa kết quả về UI |

```java
// Ví dụ Java tối thiểu; không giữ Activity trong tác vụ dài.
new Thread(() -> {
    String result = "Đã tính xong";
    new Handler(Looper.getMainLooper()).post(() -> {
        // Cập nhật View ở đây nếu màn hình vẫn còn hợp lệ.
    });
}).start();
```
```kotlin
// Phần minh họa bên trong Activity; readReport() là hàm đọc file của app.
private val worker = Executors.newSingleThreadExecutor()
private val main = Handler(Looper.getMainLooper())

fun loadReport() {
    worker.execute {
        val text = readReport() // production: bắt và chuyển lỗi thành UI state
        main.post {
            if (!isFinishing && !isDestroyed) binding.result.text = text
        }
    }
}
override fun onDestroy() {
    worker.shutdownNow() // yêu cầu interrupt; tác vụ phải hợp tác
    super.onDestroy()
}
```

:::phone solo Bấm các bước để so sánh
== Main bị chặn ==
appbar: Báo cáo
h: Đang đọc file…
muted: Main: đọc file → chờ → vẽ UI
result: Thao tác phải đợi
?: Đây là mô hình minh họa; trang web không cố tình chặn trình duyệt. Chọn bước **Worker** để thấy cách phân việc.
== Worker ==
appbar: Báo cáo
h: Bạn vẫn cuộn được
progress: 50 | Worker đang đọc file
muted: Main: nhận chạm → vẽ UI
?: Worker xử lý việc chậm, chưa được sửa View trực tiếp.
== Main nhận kết quả ==
appbar: Báo cáo
h: Báo cáo đã sẵn sàng
result: Handler.post → cập nhật UI
?: Queue trên main thread nhận Runnable. Thứ tự kết thúc giữa nhiều worker không được bảo đảm.
:::

## Chia sẻ bộ nhớ: lỗi khó thấy
`count++` gồm đọc → tăng → ghi. Hai worker cùng đọc 0 có thể cùng ghi 1. Dùng `AtomicInteger.incrementAndGet()` cho bộ đếm; dùng `synchronized(lock)` khi cần bảo vệ nhiều thao tác liên quan. `@Volatile` giúp thấy giá trị mới nhưng **không biến count++ thành atomic**. Tránh khóa main thread, gọi `join()` hoặc `Thread.sleep()` trên UI.

## Thực hành và tiêu chí hoàn thành
1. Tạo nút tăng số và nút tải báo cáo giả lập chậm ở worker.
2. Trong lúc tải, nút tăng vẫn hoạt động. Ghi tên thread vào Logcat trước/sau khi trả kết quả.
3. Xoay màn hình hoặc đóng Activity khi đang tải: không cập nhật View cũ. Với tác vụ theo màn hình, chuyển sang [Coroutine](#/t/kotlin-coroutine) để quản lý vòng đời rõ hơn.
4. Công việc cần được lên lịch bền vững sau khi rời app: tìm hiểu WorkManager; tạo thread không đảm bảo sống qua process death.

## Nguồn đọc
[Android: Processes and threads](https://developer.android.com/guide/components/processes-and-threads) giải thích main thread và quy tắc UI. [Threading performance](https://developer.android.com/topic/performance/threads) phân tích quan hệ giữa worker và vòng đời màn hình.
???
Q: Thread { work() }.run() có chạy nền không?
A: Không. run() là lời gọi hàm trên thread hiện tại; start() mới yêu cầu tạo luồng thực thi.
Q: shutdownNow() có bảo đảm dừng việc ngay không?
A: Không. Nó yêu cầu interrupt và trả tác vụ chưa chạy; code đang chạy cần kiểm tra interrupt hoặc dùng API có thể ngắt.
Q: Vì sao Volatile chưa đủ cho count++?
A: Vì phép tăng gồm nhiều bước; visibility không đồng nghĩa với atomicity.

@@ id: kotlin-coroutine
sec: async
title: Kotlin Coroutine & Structured concurrency
week: Mở rộng
short: Coroutine là công việc có thể tạm dừng, không đồng nghĩa với thread nền. Học scope, dispatcher, launch/async, cancellation và xử lý lỗi.
tags: coroutine suspend launch async await dispatcher io default main job cancellation viewmodelscope lifecyclescope
---
## Tạm dừng khác chặn thread thế nào?
Khi dùng `delay()`, coroutine có thể nhường thread cho việc khác rồi tiếp tục. `Thread.sleep()` giữ thread chờ. Từ khóa **suspend** cho phép tạm dừng; nó không tự chuyển công việc nặng ra khỏi main. Một coroutine có thể tiếp tục trên thread khác tùy dispatcher.

| Thành phần | Câu hỏi nó trả lời | Ví dụ |
|---|---|---|
| Scope | Ai sở hữu công việc? | viewModelScope |
| Job | Công việc còn chạy không? | job.cancel() |
| Dispatcher | Chạy trên đâu? | Main: UI; IO: blocking I/O; Default: CPU |
| launch | Bắt đầu việc không trả giá trị trực tiếp | Trả Job |
| async / await | Bắt đầu việc cần kết quả | Trả Deferred<T>, await lấy T |
| withContext | Chạy một đoạn với context khác | Chờ kết quả rồi tiếp tục |

## Ví dụ: tính báo cáo mà UI vẫn phản hồi
Cần `kotlinx-coroutines-android` và Lifecycle ViewModel KTX. Ví dụ trong ViewModel; `buildLargeReport()` là hàm CPU của ứng dụng.
```kotlin
private val _report = MutableStateFlow("Chưa tải")
val report: StateFlow<String> = _report.asStateFlow()

fun loadReport() = viewModelScope.launch {
    _report.value = "Đang tính…"
    try {
        _report.value = withContext(Dispatchers.Default) {
            buildLargeReport()
        }
    } catch (e: CancellationException) {
        throw e // giữ cancellation hoạt động
    } catch (e: Exception) {
        _report.value = "Không tạo được báo cáo"
    }
}
```

:::phone solo Mô phỏng Job và vòng đời
== Launch ==
appbar: Coroutine
h: viewModelScope.launch
text: Main: hiển thị Loading
button: Chuyển sang Default @2
?: Nhấn nút hoặc chọn bước. Đây là mô phỏng luồng, không thực thi Kotlin.
== Default ==
appbar: Coroutine
h: Worker xử lý CPU
progress: 50 | buildLargeReport()
button: Hoàn tất @3
obutton: ViewModel bị clear @4
?: Main vẫn rảnh để vẽ. withContext chờ bằng cách suspend coroutine gọi nó.
== Thành công ==
appbar: Coroutine
h: Quay về Main
result: _report.value = kết quả
?: Nếu scope còn sống, coroutine tiếp tục sau withContext và cập nhật state.
== Hủy ==
appbar: Coroutine
h: Job bị cancel
result: Không xuất bản kết quả mới
?: Cancellation có tính hợp tác. Vòng lặp CPU dài cần ensureActive() hoặc yield(); không nuốt CancellationException.
:::

## Structured concurrency: cha quản lý con
Trong `coroutineScope { ... }`, cha chờ các con hoàn tất. Có thể gọi hai `async` độc lập rồi `await()` từng kết quả. Lỗi của một con thường hủy scope và các con khác; `supervisorScope` cho phép con lỗi độc lập nhưng vẫn phải xử lý lỗi mỗi con. Đừng dùng `GlobalScope` cho tác vụ gắn màn hình.

:::tree Cây công việc
viewModelScope
  Job tải báo cáo
    async tải danh sách
    async tải cấu hình
  Job lưu bộ lọc
:::

`viewModelScope` sống qua việc tạo lại Activity do cấu hình, kết thúc khi ViewModel bị clear. `lifecycleScope` theo LifecycleOwner. Coroutine không phải nơi lưu dữ liệu bền vững khi hệ điều hành dừng process.

## Thực hành
Tạo thao tác tải, hủy và thử lại. Chèn `delay()` để nhìn trạng thái; hủy trước khi hoàn tất thì không hiện kết quả thành công. Thử lỗi ở một `async`, quan sát các job còn lại, sau đó so sánh với `supervisorScope`.

## Nguồn đọc
[Kotlin: Coroutines basics](https://kotlinlang.org/docs/coroutines-basics.html) trình bày structured concurrency. [Context and dispatchers](https://kotlinlang.org/docs/coroutine-context-and-dispatchers.html) giải thích nơi chạy. [Android Lifecycle + coroutines](https://developer.android.com/topic/libraries/architecture/coroutines) hướng dẫn scope theo vòng đời.
???
Q: Hàm suspend chạy mạng blocking trên Main có an toàn không?
A: Không. suspend không tự chọn dispatcher; blocking I/O cần được làm main-safe, ví dụ withContext(Dispatchers.IO).
Q: launch và async khác nhau ở giá trị trả về?
A: launch trả Job; async trả Deferred<T> có await() để lấy kết quả. Cả hai vẫn chịu quản lý của scope.
Q: Vì sao bắt CancellationException rồi bỏ qua là lỗi?
A: Coroutine có thể tiếp tục xử lý hoặc hiển thị kết quả sau khi người sở hữu đã hủy công việc.

@@ id: kotlin-flow
sec: async
title: Flow, StateFlow & SharedFlow
week: Mở rộng
short: Quan sát dữ liệu thay đổi theo thời gian, biến đổi stream và thu thập theo lifecycle; hiểu cold/hot, buffer, conflate và collectLatest.
tags: flow stateflow sharedflow cold hot map filter debounce buffer conflate collectlatest repeatonlifecycle statein
---
## Từ một kết quả tới dòng dữ liệu
Hàm `suspend` thường trả một kết quả; `Flow<T>` biểu diễn nhiều giá trị theo thời gian, ví dụ danh sách từ Room sau mỗi lần bảng thay đổi. Với `flow {}`, code chỉ bắt đầu khi được collect; mỗi collector mới thường chạy lại producer. Đó là **cold flow**.

:::pipe Biến đổi stream mẫu
emit | 1, 2, 3, 4
filter số chẵn | 2, 4
map nhân 10 | 20, 40
collect | render(20), render(40)
:::

| Loại | Đặc điểm | Khi dùng |
|---|---|---|
| Flow từ flow { } | Cold, chạy producer cho từng collector | Query, pipeline |
| StateFlow | Hot, luôn có value ban đầu, giữ giá trị mới nhất | UI state |
| SharedFlow | Hot, cấu hình replay và buffer | Phát cho nhiều người nghe |

StateFlow dùng equality để bỏ qua giá trị bằng nhau; hãy tạo list/state mới thay vì sửa âm thầm một mutable list. SharedFlow `replay = 0` không phát lại cho người đến sau; sự kiện có thể bị bỏ lỡ khi UI dừng. Với kết quả quan trọng như thanh toán, biểu diễn trạng thái có thể khôi phục và xác nhận xử lý.

## Thu thập an toàn trong Fragment
Cần Lifecycle Runtime KTX và coroutines; `viewModel.rows` là Flow danh sách của ứng dụng, `render()` là hàm cập nhật View.
```kotlin
// Gọi trong onViewCreated().
viewLifecycleOwner.lifecycleScope.launch {
    viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
        viewModel.rows.collectLatest { rows -> render(rows) }
    }
}
```
`repeatOnLifecycle` hủy block khi xuống dưới STARTED và chạy lại khi quay về. Nếu collect hai flow vô hạn, đặt mỗi lệnh collect trong một `launch` con. Với Compose, dùng `collectAsStateWithLifecycle()` từ Lifecycle Runtime Compose.

:::phone solo Cold flow và UI dừng
== Chưa collect ==
appbar: Flow
h: Producer chưa chạy
text: flow { emit(query()) }
button: UI STARTED @2
?: Khai báo cold flow chưa thực thi query.
== STARTED ==
appbar: Flow
h: Collector hoạt động
result: Danh sách: An, Bình
button: UI STOPPED @3
?: Mỗi lần producer emit, collector nhận dữ liệu theo pipeline.
== STOPPED ==
appbar: Flow
h: Dừng collect
text: repeatOnLifecycle hủy block
button: Quay lại màn hình @4
?: Producer cold bên trong block cũng bị hủy; hot producer có thể vẫn chạy tùy scope và chính sách chia sẻ.
== STARTED lại ==
appbar: Flow
h: Collect lại
result: Danh sách mới: An, Bình, Chi
?: Cold query chạy lại; StateFlow chuyển state hiện tại cho collector mới.
:::

## Khi producer nhanh hơn consumer
| Cách xử lý | Ý nghĩa | Ví dụ học |
|---|---|---|
| Mặc định | Emit chờ xử lý tuần tự | Từng phần tử đều quan trọng |
| buffer() | Producer và consumer chạy tách, có hàng đợi | Làm mượt pipeline |
| conflate() | Consumer chậm bỏ qua giá trị trung gian | Chỉ cần vị trí mới nhất |
| collectLatest() | Hủy xử lý giá trị cũ khi có giá trị mới | Render kết quả tìm kiếm mới |

`flowOn(Dispatchers.IO)` đổi context của phần upstream, không đổi collector phía sau. `catch` xử lý lỗi upstream; lỗi trong collector phải xử lý ở nơi collect. Không dùng `conflate` khi từng giao dịch đều cần được xử lý.

## Thực hành
Cho producer phát 1 → 2 → 3 mỗi 100 ms, consumer xử lý 300 ms. Ghi log để so sánh mặc định, buffer, conflate, collectLatest. Với UI state, thử `stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())`: khoảng chờ 5 giây giữ upstream khi mất subscriber ngắn hạn, không phải thời gian lưu dữ liệu vào đĩa.

## Nguồn đọc
[Kotlin Flow API](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/) mô tả pipeline và exception transparency. [Android: StateFlow/SharedFlow](https://developer.android.com/kotlin/flow/stateflow-and-sharedflow) và [Lifecycle collection](https://developer.android.com/topic/libraries/architecture/coroutines) hướng dẫn kết nối UI.
???
Q: Hai collector cho cùng flow { query() } có chắc chỉ query một lần?
A: Không. Cold flow thường chạy producer cho từng collector; dùng stateIn/shareIn nếu muốn chia sẻ theo một scope.
Q: collectLatest có xóa giá trị cũ trong database không?
A: Không. Nó hủy block xử lý giá trị trước; không tự hoàn tác side effect đã xảy ra.
Q: UI STOPPED thì StateFlow producer luôn dừng?
A: Không. Việc dừng collector khác với vòng đời producer; producer phụ thuộc scope và SharingStarted.

@@ id: livedata
sec: async
title: LiveData & Lifecycle observer
week: Mở rộng
short: Observable giữ state theo vòng đời Android: cập nhật khi UI hoạt động, tự gỡ observer khi owner bị hủy và nhận state mới nhất khi quay lại.
tags: livedata mutablelivedata observer lifecycle started resumed setvalue postvalue viewlifecycleowner
---
## LiveData giải quyết việc gì?
Sau khi học [MVVM](#/t/mvc-mvvm), hãy hình dung ViewModel giữ một bảng điểm và View đăng ký xem bảng điểm. `LiveData<T>` là hộp state quan sát được, nhận biết lifecycle của owner. UI nhận cập nhật ở STARTED/RESUMED; observer bị gỡ khi owner DESTROYED. LiveData không tự chạy công việc nặng ở nền.

## Đóng quyền ghi trong ViewModel
```kotlin
class ScoreViewModel : ViewModel() {
    private val _score = MutableLiveData(0)
    val score: LiveData<Int> = _score
    fun increment() { _score.value = (_score.value ?: 0) + 1 }
}
// Fragment.onViewCreated(): đã có viewModel và binding.
viewModel.score.observe(viewLifecycleOwner) { score ->
    binding.score.text = score.toString()
}
binding.add.setOnClickListener { viewModel.increment() }
```

:::phone solo Thử chu trình observer
== STARTED: 0 ==
appbar: LiveData
big: 0
button: +1 @2
?: Observer đang active, nhìn thấy giá trị hiện tại.
== STARTED: 1 ==
appbar: LiveData
big: 1
button: Đưa app về nền @3
?: setValue trên main đổi state và thông báo observer active.
== STOPPED ==
appbar: LiveData
h: UI không nhận cập nhật
text: ViewModel đổi 1 → 2 → 3
button: Quay về STARTED @4
?: LiveData giữ state mới nhất. Đây không phải hàng đợi phát lại mọi lần thay đổi.
== Quay lại: 3 ==
appbar: LiveData
big: 3
result: Nhận state mới nhất
?: UI nhận 3, không cần chạy lại toàn bộ 2 rồi 3 để khôi phục giao diện.
:::

## Những chỗ dễ nhầm
| Câu hỏi | Cách hiểu |
|---|---|
| value hay postValue? | value/setValue gọi trên main; postValue lên lịch cập nhật main từ worker |
| Nhiều postValue liên tiếp? | Có thể gộp trước khi main xử lý; không dùng để đếm đủ từng event |
| observeForever? | Không gắn owner; phải removeObserver thủ công |
| Fragment dùng owner nào? | viewLifecycleOwner khi observer cập nhật View của Fragment |
| Xoay màn hình có mất state? | ViewModel có thể sống qua cấu hình; process death cần lưu/khôi phục riêng |

## Chọn LiveData hay Flow?
LiveData phù hợp UI View đã dùng Architecture Components. Flow có bộ operator và mô hình coroutine cho data/domain layer; StateFlow phù hợp UI state dùng Kotlin. Rx hữu ích khi dự án đã có pipeline Rx. Đừng chuyển đổi qua lại nhiều tầng chỉ vì cú pháp ngắn hơn.

## Thực hành
Làm bộ đếm trên, đưa app ra nền và đổi state bằng tác vụ giả lập trong ViewModel. Khi quay lại phải hiện giá trị cuối. Ghi log callback để xác nhận observer của View cũ không còn cập nhật sau `onDestroyView()`.

## Nguồn đọc
[LiveData overview](https://developer.android.com/topic/libraries/architecture/livedata) là tài liệu cho cơ chế active observer, value/postValue và cách dùng trong ViewModel. Đối chiếu [StateFlow/SharedFlow](https://developer.android.com/kotlin/flow/stateflow-and-sharedflow) khi lựa chọn stream cho Kotlin.
???
Q: Vì sao Fragment thường observe bằng viewLifecycleOwner?
A: Vòng đời View ngắn hơn Fragment; observer cập nhật binding cần dừng khi View bị hủy.
Q: Có thể dùng LiveData như hàng đợi lưu đủ mọi event không?
A: Không. Nó giữ state mới nhất; observer inactive có thể bỏ qua các trạng thái trung gian, postValue còn có thể gộp cập nhật.
Q: LiveData có tự đưa truy vấn nặng sang worker không?
A: Không. Cần một cơ chế thực thi nền phù hợp như coroutine hoặc Executor.

@@ id: rxjava-rxkotlin
sec: async
title: RxJava / RxKotlin & Reactive pipeline
week: Mở rộng
short: Học nguồn → operator → subscriber; phân biệt Observable, Single, Flowable, chọn scheduler và dispose theo vòng đời.
tags: rxjava rxkotlin rxandroid observable single maybe completable flowable subscribeon observeon disposable switchmap debounce
---
## Tư duy Reactive
Thay vì hỏi “dữ liệu có mới chưa?”, ta đăng ký để được báo khi có giá trị, lỗi hoặc hoàn tất. **RxJava** cung cấp stream/operator trên JVM; **RxKotlin** bổ sung tiện ích và extension cho Kotlin; **RxAndroid** có scheduler Android như main thread. Ví dụ bài này dùng **API RxJava 3** (`io.reactivex.rxjava3`); không trộn imports RxJava 2/3/4 trong cùng pipeline.

| Kiểu | Số giá trị thành công | Tình huống |
|---|---|---|
| Observable<T> | 0..n, không có reactive backpressure | Sự kiện UI |
| Flowable<T> | 0..n, hỗ trợ backpressure | Dòng nhiều dữ liệu cần kiểm soát tốc độ |
| Single<T> | Đúng 1 | Một request trả kết quả |
| Maybe<T> | 0 hoặc 1 | Tìm cache có thể rỗng |
| Completable | Không có item, chỉ complete/error | Lưu hoặc xóa |

:::pipe Pipeline: thứ tự operator quan trọng
Nguồn | 1, 2, 3, 4
filter { it % 2 == 0 } | 2, 4
map { it * 10 } | 20, 40
Subscriber | UI nhận 20, UI nhận 40
:::

## Ví dụ request trong Fragment
Cần RxJava 3 và RxAndroid tương ứng. `readLocalReport()` là hàm blocking do app định nghĩa. CompositeDisposable gắn với View và được clear trong `onDestroyView()`.
```kotlin
private val disposables = CompositeDisposable()

fun loadReport() {
    disposables.add(
        Single.fromCallable { readLocalReport() }
            .subscribeOn(Schedulers.io())
            .observeOn(AndroidSchedulers.mainThread())
            .subscribe(
                { text -> binding.result.text = text },
                { error -> binding.result.text = "Không đọc được báo cáo" }
            )
    )
}
override fun onDestroyView() {
    disposables.clear()
    super.onDestroyView()
}
```
`subscribeOn` sắp lịch subscription và nguồn đồng bộ; `observeOn` chuyển các thông báo downstream sau vị trí nó xuất hiện. Một nguồn bất đồng bộ tự quản thread có thể có quy tắc riêng. Dùng `fromCallable` để trì hoãn công việc; `Single.just(readLocalReport())` đã đọc file trước khi scheduler có cơ hội can thiệp.

:::phone solo Tìm kiếm với switchMap
== Gõ a ==
appbar: Rx Search
input: Từ khóa | a
text: debounce chờ người dùng ngừng gõ
button: Gõ tiếp android @2
?: debounce giảm số lần gọi; distinctUntilChanged bỏ từ khóa liên tiếp giống nhau.
== Request A ==
appbar: Rx Search
input: Từ khóa | android
text: Request A đang chạy
button: Đổi thành kotlin @3
?: Sau thời gian debounce, switchMap đăng ký inner stream cho android.
== Request B ==
appbar: Rx Search
input: Từ khóa | kotlin
text: switchMap bỏ subscription A
button: B trả kết quả @4
?: Request A có thể vẫn chạy nếu nguồn không hỗ trợ hủy; subscription cũ không còn được dùng để phát kết quả vào pipeline này.
== Kết quả mới ==
appbar: Rx Search
h: Kết quả: kotlin
result: Không ghi đè bằng kết quả A cũ
?: flatMap có thể xen kẽ kết quả; switchMap phù hợp khi chỉ cần truy vấn mới nhất.
:::

## Thực hành
Tạo `Observable` số 1..4 rồi filter/map như hình. Dùng nguồn request giả lập hai độ trễ khác nhau để so sánh `flatMap` và `switchMap`. Thử lỗi mạng và xác nhận error handler có thông báo; rời màn hình thì dispose. Với Flowable, chọn buffer/drop/latest theo ý nghĩa dữ liệu; buffer vô hạn có thể tốn bộ nhớ.

## Nguồn đọc
[RxJava nhánh 3.x](https://github.com/ReactiveX/RxJava/tree/3.x) mô tả các kiểu stream và scheduler; [ReactiveX Operators](https://reactivex.io/documentation/operators.html) giải thích pipeline. [RxKotlin](https://github.com/ReactiveX/RxKotlin) cung cấp extension tương thích RxJava, không thay engine thực thi.
???
Q: RxKotlin có thay thế RxJava không?
A: Không. Nó bổ sung tiện ích Kotlin trên RxJava. Scheduler main thread thường đến từ RxAndroid.
Q: just(slowCall()) có được subscribeOn đưa slowCall ra nền không?
A: Không. Đối số được tính trước khi gọi just; dùng fromCallable để trì hoãn.
Q: Khi nào dùng switchMap thay flatMap cho tìm kiếm?
A: Khi chỉ cần kết quả từ truy vấn mới nhất; switchMap bỏ subscription inner cũ để kết quả cũ không ghi đè kết quả mới.
