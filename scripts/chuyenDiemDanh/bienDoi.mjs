// Đổi dữ liệu app điểm danh cũ (Supabase QLHT) → dòng cho các bảng dd_* và câu SQL chép. Hàm thuần, không gọi mạng.

/** cột lấy từ app cũ. KHÔNG lấy app_users (có mật khẩu), nhật ký, nhắc việc */
export const BANG_CU = {
  classes: 'id, name, subject, schedule, tuition, status, locked_at, deleted_at, created_at',
  students: 'id, name, phone, parent_phone, note, status, deleted_at, created_at',
  student_classes: 'id, student_id, class_id, is_primary, charge_fee, enrolled_at',
  attendance: 'id, student_id, class_id, date, status, note, updated_at',
  payments: 'id, student_id, class_id, month, amount, sessions, paid_date, status, note, updated_at',
  assistants: 'id, name, phone, note, created_at',
  assistant_classes: 'id, assistant_id, class_id, rate_per_session',
  assistant_sessions: 'id, assistant_id, class_id, date, sessions_count, status, note',
  assistant_payments: 'id, assistant_id, month, amount, note, paid_at',
}

/** bảng mới theo thứ tự chép (bảng được trỏ tới đi trước) và kiểu cột */
export const BANG_MOI = {
  dd_lop: 'id uuid, ten text, mon text, lich text, lich_thu int[], hoc_phi numeric, trang_thai text, khoa_luc timestamptz, xoa_luc timestamptz, tao_luc timestamptz',
  dd_hoc_sinh: 'id uuid, user_id uuid, ten text, dien_thoai text, dt_phu_huynh text, ghi_chu text, trang_thai text, xoa_luc timestamptz, tao_luc timestamptz',
  dd_hs_lop: 'id uuid, hoc_sinh_id uuid, lop_id uuid, la_chinh boolean, thu_phi boolean, vao_lop date, ngay_hoc int[]',
  dd_diem_danh: 'id uuid, hoc_sinh_id uuid, lop_id uuid, ngay date, trang_thai text, ghi_chu text, sua_luc timestamptz',
  dd_hoc_phi: 'id uuid, hoc_sinh_id uuid, lop_id uuid, thang text, so_tien numeric, so_buoi int, trang_thai text, ngay_dong date, ghi_chu text, sua_luc timestamptz',
  dd_tro_giang: 'id uuid, user_id uuid, ten text, dien_thoai text, ghi_chu text, tao_luc timestamptz',
  dd_tg_lop: 'id uuid, tro_giang_id uuid, lop_id uuid, don_gia numeric',
  dd_tg_buoi: 'id uuid, tro_giang_id uuid, lop_id uuid, ngay date, so_buoi int, trang_thai text, ghi_chu text',
  dd_tg_luong: 'id uuid, tro_giang_id uuid, thang text, so_tien numeric, ghi_chu text, tra_luc timestamptz',
}

const chu = v => String(v ?? '').trim() || null

/** chữ lịch học cũ → ngày trong tuần: '7-cn: 19h' → [6, 7] (1 = thứ Hai). '3-5' là thứ Ba VÀ thứ Năm, không phải từ Ba đến Năm */
export function thuTuLich(lich) {
  const dau = String(lich || '').toLowerCase().trim().match(/^(?:thứ\s*)?((?:[2-7]|cn)(?:\s*[-,]\s*(?:[2-7]|cn)(?!\d|h))*)(?!\d|h)/)?.[1]
  return dau ? [...new Set(dau.split(/[-,]/).map(t => t.trim() === 'cn' ? 7 : Number(t) - 1))].sort((a, b) => a - b) : []
}

/**
 * @param cu { classes: [...], students: [...], … } đúng các bảng BANG_CU
 * @param noi { hocSinh: { idCũ: idTàiKhoản }, troGiang: { idCũ: idTàiKhoản }, suaTen: { idCũ: 'họ tên đúng' }, ngayHoc: [{ hocSinh, lop, thu: [6] }] }
 * @returns { dd_lop: [...], … }
 */
export function bienDoi(cu, noi = {}) {
  const an = new Set([...cu.students, ...cu.classes].filter(x => x.deleted_at).map(x => x.id))
  return {
    dd_lop: cu.classes.map(l => ({ id: l.id, ten: l.name.trim(), mon: chu(l.subject) || '', lich: chu(l.schedule) || '', lich_thu: thuTuLich(l.schedule), hoc_phi: Number(l.tuition || 0),
      trang_thai: l.status === 'locked' ? 'locked' : 'active', khoa_luc: l.locked_at, xoa_luc: l.deleted_at, tao_luc: l.created_at })),
    dd_hoc_sinh: cu.students.map(s => ({ id: s.id, user_id: noi.hocSinh?.[s.id] || null, ten: noi.suaTen?.[s.id] || s.name.trim().replace(/\s+/g, ' '), dien_thoai: chu(s.phone), dt_phu_huynh: chu(s.parent_phone),
      ghi_chu: chu(s.note), trang_thai: s.status === 'on_leave' ? 'on_leave' : 'active', xoa_luc: s.deleted_at, tao_luc: s.created_at })),
    // em hoặc lớp đã xoá: bỏ dòng xếp lớp (app mới cũng làm vậy khi xoá), điểm danh và học phí vẫn chép đủ
    dd_hs_lop: cu.student_classes.filter(x => !an.has(x.student_id) && !an.has(x.class_id)).map(x => ({ id: x.id, hoc_sinh_id: x.student_id, lop_id: x.class_id, la_chinh: !!x.is_primary,
      thu_phi: x.charge_fee !== false, vao_lop: String(x.enrolled_at).slice(0, 10), ngay_hoc: noi.ngayHoc?.find(n => n.hocSinh === x.student_id && n.lop === x.class_id)?.thu || null })),
    dd_diem_danh: cu.attendance.map(a => ({ id: a.id, hoc_sinh_id: a.student_id, lop_id: a.class_id, ngay: a.date, trang_thai: a.status, ghi_chu: chu(a.note), sua_luc: a.updated_at })),
    dd_hoc_phi: cu.payments.map(p => ({ id: p.id, hoc_sinh_id: p.student_id, lop_id: p.class_id, thang: p.month, so_tien: Number(p.amount), so_buoi: p.sessions, trang_thai: p.status, ngay_dong: p.paid_date, ghi_chu: chu(p.note), sua_luc: p.updated_at })),
    dd_tro_giang: cu.assistants.map(t => ({ id: t.id, user_id: noi.troGiang?.[t.id] || null, ten: t.name.trim(), dien_thoai: chu(t.phone), ghi_chu: chu(t.note), tao_luc: t.created_at })),
    dd_tg_lop: cu.assistant_classes.map(g => ({ id: g.id, tro_giang_id: g.assistant_id, lop_id: g.class_id, don_gia: Number(g.rate_per_session ?? 100000) })),
    dd_tg_buoi: cu.assistant_sessions.map(b => ({ id: b.id, tro_giang_id: b.assistant_id, lop_id: b.class_id, ngay: b.date, so_buoi: b.sessions_count, trang_thai: b.status || (b.sessions_count > 0 ? 'present' : 'absent'), ghi_chu: chu(b.note) })),
    dd_tg_luong: cu.assistant_payments.map(l => ({ id: l.id, tro_giang_id: l.assistant_id, thang: l.month, so_tien: Number(l.amount), ghi_chu: chu(l.note), tra_luc: l.paid_at })),
  }
}

/** mã trong tệp nối không có ở app cũ, hoặc 1 tài khoản nối cho 2 em → phải sửa tệp trước khi chép */
export function loiTepNoi(cu, noi = {}) {
  const em = new Set(cu.students.map(s => s.id)), tg = new Set(cu.assistants.map(t => t.id))
  const loi = []
  for (const id of [...Object.keys(noi.hocSinh || {}), ...Object.keys(noi.suaTen || {})]) if (!em.has(id)) loi.push(`Không có học sinh ${id} ở app cũ`)
  for (const id of Object.keys(noi.troGiang || {})) if (!tg.has(id)) loi.push(`Không có trợ giảng ${id} ở app cũ`)
  for (const n of noi.ngayHoc || []) if (!cu.student_classes.some(x => x.student_id === n.hocSinh && x.class_id === n.lop)) loi.push(`Ngày học riêng: em ${n.hocSinh} không ở lớp ${n.lop}`)
  for (const nhom of [noi.hocSinh, noi.troGiang]) {
    const dem = {}
    for (const tk of Object.values(nhom || {})) dem[tk] = (dem[tk] || 0) + 1
    for (const [tk, n] of Object.entries(dem)) if (n > 1) loi.push(`Tài khoản ${tk} nối cho ${n} người`)
  }
  return loi
}

/**
 * Câu SQL chép tất cả trong MỘT giao dịch: sai chỗ nào là không ghi gì. Bảng đích đã có dữ liệu → dừng, trừ khi lamLai (xoá bản chép thử).
 */
export function sqlChep(moi, { lamLai = false } = {}) {
  const cau = ['begin;', "set local lock_timeout = '5s';"]
  if (lamLai) cau.push('-- LÀM LẠI: xoá mọi dữ liệu điểm danh, học phí đang có ở app nộp bài, kể cả lượt học bù', `truncate ${['dd_hoc_bu', ...Object.keys(BANG_MOI)].map(b => `public.${b}`).join(', ')};`)
  else cau.push("do $$ begin if exists (select 1 from public.dd_hoc_sinh) or exists (select 1 from public.dd_lop) then raise exception 'bang_dich_da_co_du_lieu'; end if; end $$;")
  for (const [bang, kieu] of Object.entries(BANG_MOI)) {
    const cot = kieu.split(/,\s*(?=\w+ )/).map(k => k.split(' ')[0]).join(', ')
    const json = JSON.stringify(moi[bang]).replace(/'/g, "''")
    cau.push(`insert into public.${bang} (${cot}) select ${cot} from jsonb_to_recordset('${json}'::jsonb) x(${kieu});`)
  }
  const dem = Object.keys(BANG_MOI).map(b => `(select count(*) from public.${b}) <> ${moi[b].length}`).join('\n    or ')
  cau.push(`do $$ begin if ${dem}\n  then raise exception 'so_dong_khong_khop'; end if; end $$;`, 'commit;')
  return cau.join('\n') + '\n'
}
