// Tầng dữ liệu — lấy HẾT dòng của 1 truy vấn dài (máy chủ có thể cắt bớt ở 1000 dòng mà không báo lỗi → tiền cộng thiếu).

const CO_TRANG = 1000

/** chạy `taoTruyVan()` theo từng trang tới khi hết → { data, error }. taoTruyVan phải tạo truy vấn MỚI mỗi lần gọi; bảng phải có cột id */
export async function layHet(taoTruyVan) {
  const dong = []
  for (let tu = 0; ; tu += CO_TRANG) {
    const { data, error } = await taoTruyVan().order('id').range(tu, tu + CO_TRANG - 1)
    if (error) return { data: null, error }
    dong.push(...data)
    if (data.length < CO_TRANG) return { data: dong, error: null }
  }
}
