import { describe, it, expect } from 'vitest'
import { doiLopChinh, boLop, loiEm, emDeLuu, emCuaLop } from './lopThuPhi'
import { trangInDanhSachLop } from './inDanhSachLop'
import { gomNoTheoEm, lichSuHocPhi, doiOBuoiDay, thayDoiBuoiDay } from './hocPhi'
import { lopTrongNgay } from './diemDanhLop'

const A = { lop_id: 'a', la_chinh: true, thu_phi: true }, B = { lop_id: 'b', la_chinh: false, thu_phi: false }
describe('các lớp của 1 em', () => {
  it('đổi lớp chính: đúng 1 lớp chính, lớp chính luôn thu phí', () => {
    expect(doiLopChinh([A, B], 1)).toEqual([{ ...A, la_chinh: false }, { ...B, la_chinh: true, thu_phi: true }])
  })
  it('bỏ lớp chính → lớp còn lại thành lớp chính; bỏ hết → rỗng', () => {
    expect(boLop([A, B], 0)).toEqual([{ lop_id: 'b', la_chinh: true, thu_phi: true }])
    expect(boLop([A], 0)).toEqual([])
    expect(boLop([A, B], 1)).toEqual([A])
  })
  it('lỗi form', () => {
    expect(loiEm({ ten: ' ', lop: [] })).toContain('họ tên')
    expect(loiEm({ ten: 'An', lop: [{ lop_id: '' }] })).toContain('chưa chọn lớp')
    expect(loiEm({ ten: 'An', lop: [A, A] })).toContain('hai lần')
    expect(loiEm({ ten: 'An', lop: [A, B] })).toBe('')
  })
  it('dữ liệu gửi máy chủ: ô trống → null, ngày học rỗng → null', () => {
    const kq = emDeLuu(undefined, { ten: ' An ', user_id: '', dien_thoai: '', dt_phu_huynh: '', ghi_chu: '', lop: [{ ...A, vao_lop: '', ngay_hoc: [] }, { ...B, vao_lop: '2026-12-01', ngay_hoc: [6] }] })
    expect(kq).toMatchObject({ id: null, ten: 'An', user_id: null })
    expect(kq.lop).toEqual([{ ...A, vao_lop: null, ngay_hoc: null }, { ...B, vao_lop: '2026-12-01', ngay_hoc: [6] }])
  })
  it('danh sách của lớp: theo tên gọi, tạm nghỉ xuống cuối, lọc em chưa có lớp', () => {
    const em = [{ ten: 'Lê Bình', trang_thai: 'on_leave', lop: [A] }, { ten: 'Trần Yến', trang_thai: 'active', lop: [A] }, { ten: 'Vũ Chi', trang_thai: 'active', lop: [A] }, { ten: 'Mới', trang_thai: 'active', lop: [] }]
    expect(emCuaLop(em, 'a').map(e => e.ten)).toEqual(['Vũ Chi', 'Trần Yến', 'Lê Bình'])
    expect(emCuaLop(em, 'chua').map(e => e.ten)).toEqual(['Mới'])
    expect(emCuaLop(em, '')).toHaveLength(4)
  })
  it('trang in chặn mã HTML trong tên', () => expect(trangInDanhSachLop({ ten: 'A', mon: '', lich: '' }, ['<b>x</b>'])).toContain('&lt;b&gt;x'))
})

describe('khoản nợ, lịch sử, buổi dạy', () => {
  it('gom nợ theo em (theo id, không theo tên), nhiều tiền trước', () => {
    const no = [{ hoc_sinh_id: '1', ten: 'Khoa', soTien: 5 }, { hoc_sinh_id: '2', ten: 'Khoa', soTien: 9 }, { hoc_sinh_id: '1', ten: 'Khoa', soTien: 2 }]
    expect(gomNoTheoEm(no).map(e => [e.id, e.tong, e.khoan.length])).toEqual([['2', 9, 1], ['1', 7, 2]])
  })
  it('lịch sử học phí: khoản đã ghi (cả lớp cũ) + tháng chưa ghi từ khi vào lớp; lớp không thu phí thì không hiện', () => {
    const em = { id: '1', ten: 'An', trang_thai: 'active', lop: [{ ...A, vao_lop: '2026-11-15' }, B] }
    const lop = [{ id: 'a', ten: 'Lớp A', hoc_phi: 500 }, { id: 'b', ten: 'Lớp B', hoc_phi: 400 }]
    const ghi = [{ lop_id: 'cu', thang: '2026-10', trang_thai: 'paid', so_tien: '450', ngay_dong: '2026-10-05', lop: { ten: 'Cũ' } }, { lop_id: 'a', thang: '2026-11', trang_thai: 'unpaid', so_tien: '300', lop: { ten: 'Lớp A' } }]
    expect(lichSuHocPhi(em, lop, ghi, '2026-12').map(k => [k.lop, k.thang, k.soTien, k.daDong])).toEqual([['Lớp A', '2026-12', 500, false], ['Lớp A', '2026-11', 300, false], ['Cũ', '2026-10', 450, true]])
  })
  it('ô buổi dạy xoay vòng; chỉ ghi ô thật sự đổi', () => {
    expect([null, 'present', 'absent'].map(doiOBuoiDay)).toEqual(['present', 'absent', null])
    const cu = [{ id: 9, lop_id: 'a', ngay: '2026-12-01', trang_thai: 'present' }, { id: 8, lop_id: 'a', ngay: '2026-12-02', trang_thai: 'absent' }]
    expect(thayDoiBuoiDay('t', cu, { 'a|2026-12-01': 'present', 'a|2026-12-02': null, 'a|2026-12-03': 'present', 'a|2026-12-04': null })).toEqual({
      ghi: [{ tro_giang_id: 't', lop_id: 'a', ngay: '2026-12-03', trang_thai: 'present', so_buoi: 1 }], xoa: [8] })
  })
  it('tổng quan trong ngày: lớp có lịch mà chưa điểm danh', () => {
    const lop = [{ ten: 'A', lich_thu: [3], da_diem_danh: true, co_mat: 7 }, { ten: 'B', lich_thu: [3, 5], da_diem_danh: false, co_mat: 0 }, { ten: 'C', lich_thu: [6], da_diem_danh: true, co_mat: 2 }]
    expect(lopTrongNgay(lop, '2026-12-30')).toEqual({ soLop: 2, chuaDiemDanh: ['B'], attended: 9 })
  })
})
