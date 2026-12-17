@@ id: menus-actionbar-tabs
sec: navigation
title: Menus, Action bar & Tab
week: Mở rộng
short: Phân biệt hành động và điều hướng; xây Toolbar, menu XML, MenuProvider theo lifecycle và TabLayout với ViewPager2.
tags: menu actionbar toolbar menuprovider popup context actionmode tab tablayout viewpager2 mediator
---
## Chọn thành phần theo ý định người dùng
| Thành phần | Ý nghĩa | Ví dụ |
|---|---|---|
| Action bar / Toolbar | Tiêu đề và hành động của màn hình | Tìm kiếm, lưu, overflow ⋮ |
| Options menu | Hành động cấp màn hình | Sắp xếp danh sách |
| Popup menu | Hành động gắn với một View | Đổi tên một hàng |
| Contextual action mode | Hành động trên phần tử đang chọn | Xóa 3 ảnh đã chọn |
| Tab | Chuyển giữa các màn hình ngang cấp | Tất cả / Yêu thích |
| Navigation component | Quản lý destination và back stack | Danh sách → Chi tiết |

Bài này theo **XML View + AppCompat + Material Components**, phù hợp các chương View của roadmap. Compose có TopAppBar, DropdownMenu và TabRow tương ứng; không trộn code View với Composable.

## Toolbar và menu theo vòng đời View
Dùng theme NoActionBar nếu tự đặt Toolbar để tránh hai thanh tiêu đề. Activity gọi `setSupportActionBar(binding.toolbar)` sau khi inflate layout.
```xml
<!-- res/menu/students.xml -->
<menu xmlns:android="http://schemas.android.com/apk/res/android"
      xmlns:app="http://schemas.android.com/apk/res-auto">
    <item android:id="@+id/action_sort"
          android:title="Sắp xếp A–Z"
          app:showAsAction="never" />
</menu>
```
```kotlin
// Fragment.onViewCreated(); Activity triển khai MenuHost qua AppCompat.
(requireActivity() as MenuHost).addMenuProvider(
    object : MenuProvider {
        override fun onCreateMenu(menu: Menu, inflater: MenuInflater) {
            inflater.inflate(R.menu.students, menu)
        }
        override fun onMenuItemSelected(item: MenuItem): Boolean {
            return when (item.itemId) {
                R.id.action_sort -> { viewModel.sortByName(); true }
                else -> false
            }
        }
    }, viewLifecycleOwner, Lifecycle.State.RESUMED
)
```
`true` nghĩa là đã xử lý item; `false` cho phép tầng khác xử lý. Không đăng ký menu lặp lại mỗi lần resume mà không gỡ. Dùng owner giúp provider chỉ hoạt động đúng vòng đời.

:::phone solo Menu là hành động, Tab là nhóm nội dung
== Danh sách ==
appbar: Sinh viên | ⋮ @2
tabs: *Tất cả | Yêu thích
item: 👤 | Bình | Chưa sắp xếp
item: 👤 | An | Chưa sắp xếp
?: Bấm thanh tiêu đề để mở overflow, hoặc chọn bước bên dưới.
== Overflow ==
appbar: Sinh viên | ⋮
dropdown: Sắp xếp A–Z @3
text: Menu tác động lên danh sách hiện tại
?: Item action_sort được gửi cho MenuProvider.
== Đã sắp xếp ==
appbar: Sinh viên | ⋮
tabs: *Tất cả | Yêu thích @4
item: 👤 | An | Đã sắp xếp
item: 👤 | Bình | Đã sắp xếp
?: Menu đã đổi thứ tự dữ liệu; không tạo màn hình mới trên back stack.
== Tab Yêu thích ==
appbar: Sinh viên | ⋮
tabs: Tất cả | *Yêu thích
item: ⭐ | An | Yêu thích
?: Tab đổi trang ngang cấp trong ViewPager2; bản thân TabLayout không tự quản lý back stack.
:::

## Ghép TabLayout và ViewPager2
Adapter `FragmentStateAdapter` của bạn trả hai Fragment cho hai trang. `TabLayoutMediator` đồng bộ nhãn tab và pager.
```kotlin
// Fragment có TabLayout và ViewPager2 trong binding.
private var mediator: TabLayoutMediator? = null

// Trong onViewCreated():
binding.pager.adapter = StudentTabsAdapter(this) // adapter tự triển khai
mediator = TabLayoutMediator(binding.tabs, binding.pager) { tab, pos ->
    tab.text = listOf("Tất cả", "Yêu thích")[pos]
}.also { it.attach() }

// Trong onDestroyView(), trước khi xóa binding:
// mediator?.detach(); mediator = null
// binding.pager.adapter = null
```

## Practical
Tạo danh sách có hai tab và menu sắp xếp. Kiểm tra vuốt pager đổi tab, bấm tab đổi trang, chọn menu chỉ sắp xếp danh sách. Xoay màn hình và chuyển Fragment nhiều lần: menu không bị nhân đôi. Kiểm tra label bằng TalkBack; icon hành động cần contentDescription phù hợp.

## Nguồn đọc
[Android menus](https://developer.android.com/develop/ui/views/components/menus) mô tả menu và action mode. [Tabs + ViewPager2](https://developer.android.com/guide/navigation/navigation-swipe-view-2) hướng dẫn adapter và mediator. [MenuHost API](https://developer.android.com/reference/androidx/core/view/MenuHost) mô tả provider gắn lifecycle.
???
Q: Vì sao Toolbar tự tạo thường đi với theme NoActionBar?
A: Để không hiện thêm action bar do theme cấp cùng lúc với Toolbar của layout.
Q: TabLayout có tự chuyển Fragment và quản back stack không?
A: Không. TabLayout hiển thị tab; mediator nối với pager, còn điều hướng destination cần cơ chế riêng.
Q: onMenuItemSelected trả false sau khi đã xử lý có hợp lý không?
A: Nên trả true cho item đã xử lý để báo đã tiêu thụ hành động.

@@ id: navigation-component
sec: navigation
title: Navigation component & Back stack
week: Mở rộng
short: Học NavHost, NavController, graph, arguments, Back/Up, popUpTo và deep link bằng luồng danh sách → chi tiết → đăng nhập.
tags: navigation component navhost navcontroller graph destination arguments safeargs back stack popupTo deeplink
---
## Ba thành phần chính
**Graph** mô tả các destination và liên kết; **NavHost** là vùng chứa hiển thị destination; **NavController** thực thi điều hướng và quản lý stack. Đây là bài theo Navigation cho Fragment/XML; Navigation Compose và Navigation 3 dùng cách khai báo khác, cần theo đúng bộ API của dự án.

:::stack Ai chịu trách nhiệm?
UI — nút mở chi tiết | Gửi ý định điều hướng và ID
NavController | Navigate, popBackStack, lưu trạng thái stack
NavHostFragment | Hiển thị destination hiện tại
Navigation graph | Destination, action, argument, deep link
:::

## Ví dụ graph và truyền ID
Cần Navigation Fragment/UI KTX. Đặt NavHostFragment trong layout Activity, khai báo graph và `app:defaultNavHost="true"`.
```xml
<!-- res/navigation/main_graph.xml -->
<navigation xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/main_graph" app:startDestination="@id/studentList">
    <fragment android:id="@+id/studentList"
        android:name="com.example.mad.StudentListFragment">
        <action android:id="@+id/openDetail"
            app:destination="@id/studentDetail" />
    </fragment>
    <fragment android:id="@+id/studentDetail"
        android:name="com.example.mad.StudentDetailFragment">
        <argument android:name="studentId" app:argType="long" />
    </fragment>
</navigation>
```
```kotlin
// ListFragment: bundleOf từ androidx.core.os.
findNavController().navigate(R.id.openDetail, bundleOf("studentId" to 42L))
// DetailFragment:
val id = requireArguments().getLong("studentId")
// Repository tải lại dữ liệu từ ID; không truyền cả bitmap/list lớn.
```
Với Safe Args plugin, dùng Directions/Args được sinh để kiểm tra kiểu ở compile time. Nếu chưa cấu hình plugin thì đoạn Bundle trên vẫn theo API Fragment Navigation.

:::phone solo Bấm xem stack thay đổi
== List ==
appbar: Sinh viên
item: 👤 | An | ID: 42 @2
muted: Stack: [List]
?: Bấm hàng An để navigate tới Detail(42).
== Detail ==
appbar: ← Chi tiết @3
h: An — ID 42
muted: Stack: [List, Detail(42)]
button: Sửa hồ sơ @4
?: ID đi qua argument; dữ liệu được tải từ repository.
== Back ==
appbar: Sinh viên
item: 👤 | An | ID: 42 @2
muted: Stack: [List]
?: popBackStack bỏ destination trên cùng; không navigate sang List lần nữa để tạo bản sao.
== Edit ==
appbar: ← Sửa hồ sơ
input: Tên | An
muted: Stack: [List, Detail(42), Edit(42)]
button: Lưu và quay về chi tiết @2
?: Mô phỏng quay lại Detail bằng popBackStack; dữ liệu cập nhật thông qua repository/state.
:::

## Back, Up và popUpTo
| Thao tác | Tư duy | Lỗi hay gặp |
|---|---|---|
| Back | Quay lại lịch sử tác vụ | Navigate tạo thêm màn hình thay vì pop |
| Up | Đi lên trong cấu trúc app | Mặc định luôn finish Activity, sai với deep link |
| popUpTo | Bỏ các entry tới một mốc | Dùng inclusive không đúng làm mất destination cần giữ |
| launchSingleTop | Tránh thêm bản sao nếu destination đã ở đỉnh | Không tự xóa mọi bản sao ở vị trí khác |
| Deep link | Đi thẳng vào destination từ URI | Tin ID/quyền truy cập từ URI |

Sau Login → Home, có thể dùng `popUpTo(R.id.login) { inclusive = true }` để Back không quay lại form đăng nhập, nếu login là destination trong graph hiện tại. Xác thực và phân quyền dữ liệu vẫn cần kiểm tra riêng, kể cả khi UI không còn nút quay lại.

## Practical
Tạo List → Detail → Edit. Bấm Back hai lần phải lần lượt về Detail và List; không có bản List trùng. Thử mở Detail qua deep link với ID không tồn tại và ID không có quyền: hiển thị lỗi phù hợp. Với Toolbar, kết nối `NavigationUI`/`AppBarConfiguration` để xử lý Up theo graph.

## Nguồn đọc
[Navigate to a destination](https://developer.android.com/guide/navigation/use-graph/navigate) giải thích NavController; [Back stack](https://developer.android.com/guide/navigation/backstack) giải thích pop, popUpTo và trạng thái. [Navigation principles](https://developer.android.com/guide/navigation/principles) phân biệt Back/Up.
???
Q: Vì sao Back không nên navigate(List) mỗi lần?
A: navigate có thể đẩy thêm List lên stack; Back cần bỏ entry hiện tại hoặc dùng cơ chế Up thích hợp.
Q: Nên truyền Student object lớn hay studentId?
A: Truyền ID nhỏ rồi tải dữ liệu từ nguồn tin cậy, giúp khôi phục và tránh giới hạn dữ liệu truyền giữa thành phần.
Q: Deep link mở được màn hình có chứng minh được quyền xem dữ liệu?
A: Không. Destination phải kiểm tra trạng thái đăng nhập và server phải kiểm tra quyền trên dữ liệu.
