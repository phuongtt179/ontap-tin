import { describe, it, expect } from 'vitest'
import { diaChiNeon } from './khoDuLieu'

describe('diaChiNeon', () => {
  it('bản thử luôn dùng Neon, kể cả khi thiếu hoặc sai biến', () => {
    expect(diaChiNeon({ VERCEL_ENV: 'preview' })).toMatch(/neon\.tech\/neondb$/)
    expect(diaChiNeon({ VERCEL_ENV: 'preview', VITE_NEON_DATA_URL: 'https://cu.test' })).toMatch(/neon\.tech\/neondb$/)
  })
  it('bản chính và máy riêng theo đúng công tắc', () => {
    expect(diaChiNeon({ VERCEL_ENV: 'production', VITE_NEON_DATA_URL: 'https://a.test' })).toBe('https://a.test')
    expect(diaChiNeon({ VERCEL_ENV: 'production' })).toBeUndefined()
    expect(diaChiNeon({})).toBeUndefined()
  })
})
