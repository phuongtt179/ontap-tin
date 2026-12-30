// Bản thử (Vercel Preview) luôn đọc ghi cùng kho Neon với app chính, không phụ thuộc biến nào được tích cho Preview.
// Thiếu biến thì bản thử lặng lẽ chạy với kho Supabase cũ, không có bảng mới. Địa chỉ này công khai (có sẵn trong mã app), quyền do RLS giữ.
const NEON_APP_CHINH = 'https://ep-lively-hall-aow7xss7.apirest.c-2.ap-southeast-1.aws.neon.tech/neondb'

/** địa chỉ kho Neon theo môi trường: bản thử dùng kho của app chính, bản chính và máy riêng theo VITE_NEON_DATA_URL (không có → Supabase) */
export function diaChiNeon(env) {
  return env.VERCEL_ENV === 'preview' ? NEON_APP_CHINH : env.VITE_NEON_DATA_URL
}
