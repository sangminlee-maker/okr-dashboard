import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Search, Filter, Plus, ChevronUp, ChevronDown } from 'lucide-react'

const STATUS_COLORS = {
  '진행중': 'bg-blue-100 text-blue-700',
  '완료': 'bg-green-100 text-green-700',
  '지연': 'bg-red-100 text-red-700',
  '취소': 'bg-gray-100 text-gray-500',
}

function ProgressBar({ value }) {
  const pct = value ?? 0
  const color = pct >= 100 ? 'bg-green-500' : pct >= 60 ? 'bg-blue-500' : pct >= 30 ? 'bg-yellow-500' : 'bg-red-500'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <span className="text-xs text-gray-600 w-8 text-right">{pct}%</span>
    </div>
  )
}

export default function OKRList() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterDept, setFilterDept] = useState('')
  const [sortField, setSortField] = useState('okr_id')
  const [sortDir, setSortDir] = useState('asc')

  const { data: okrs = [], isLoading } = useQuery({
    queryKey: ['okr_list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('okr_list')
        .select('*')
        .order(sortField, { ascending: sortDir === 'asc' })
      if (error) throw error
      return data
    },
  })

  const departments = [...new Set(okrs.map((o) => o.대분류).filter(Boolean))]

  const filtered = okrs.filter((o) => {
    const matchSearch =
      !search ||
      o.okr명?.includes(search) ||
      o.okr_id?.includes(search) ||
      o.담당자_r?.includes(search)
    const matchStatus = !filterStatus || o.상태 === filterStatus
    const matchDept = !filterDept || o.대분류 === filterDept
    return matchSearch && matchStatus && matchDept
  })

  function toggleSort(field) {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortField(field); setSortDir('asc') }
  }

  function SortIcon({ field }) {
    if (sortField !== field) return null
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
  }

  return (
    <div className="p-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">OKR 목록</h1>
          <p className="text-sm text-gray-500 mt-0.5">총 {filtered.length}개</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          OKR 추가
        </button>
      </div>

      {/* 필터 */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="OKR명, ID, 담당자 검색"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">전체 상태</option>
          {['진행중', '완료', '지연', '취소'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
        >
          <option value="">전체 대분류</option>
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* 테이블 */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {[
                  { label: 'OKR ID', field: 'okr_id' },
                  { label: '대분류', field: '대분류' },
                  { label: '중분류', field: '중분류' },
                  { label: 'OKR명', field: 'okr명' },
                  { label: '담당자', field: '담당자_r' },
                  { label: '상태', field: '상태' },
                  { label: '진척도', field: '진척도' },
                  { label: '목표완료일', field: '목표완료일' },
                ].map(({ label, field }) => (
                  <th
                    key={field}
                    className="px-4 py-3 text-left font-medium text-gray-600 cursor-pointer hover:text-gray-800 select-none whitespace-nowrap"
                    onClick={() => toggleSort(field)}
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      <SortIcon field={field} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                    불러오는 중...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                    데이터가 없습니다
                  </td>
                </tr>
              ) : (
                filtered.map((okr) => (
                  <tr key={okr.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{okr.okr_id}</td>
                    <td className="px-4 py-3 text-gray-700">{okr.대분류}</td>
                    <td className="px-4 py-3 text-gray-700">{okr.중분류}</td>
                    <td className="px-4 py-3 text-gray-800 font-medium max-w-xs">
                      <div className="truncate">{okr.okr명}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{okr.담당자_r}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[okr.상태] ?? 'bg-gray-100 text-gray-600'}`}>
                        {okr.상태}
                      </span>
                    </td>
                    <td className="px-4 py-3 min-w-[120px]">
                      <ProgressBar value={okr.진척도} />
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{okr.목표완료일}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
