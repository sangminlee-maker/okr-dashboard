import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { Search, Plus, ChevronUp, ChevronDown } from 'lucide-react'

const STATUS_COLORS = {
  '할일': 'bg-gray-100 text-gray-600',
  '진행중': 'bg-blue-100 text-blue-700',
  '완료': 'bg-green-100 text-green-700',
  '지연': 'bg-red-100 text-red-700',
}

export default function OKRTasks() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [sortField, setSortField] = useState('태스크id')
  const [sortDir, setSortDir] = useState('asc')

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['okr_tasks'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('okr_tasks')
        .select('*')
        .order(sortField, { ascending: sortDir === 'asc' })
      if (error) throw error
      return data
    },
  })

  const filtered = tasks.filter((t) => {
    const matchSearch =
      !search ||
      t.todo_항목?.includes(search) ||
      t.okr_id?.includes(search) ||
      t.담당자?.includes(search)
    const matchStatus = !filterStatus || t.상태 === filterStatus
    return matchSearch && matchStatus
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
          <h1 className="text-xl font-bold text-gray-800">OKR 태스크</h1>
          <p className="text-sm text-gray-500 mt-0.5">총 {filtered.length}개</p>
        </div>
        <button className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          태스크 추가
        </button>
      </div>

      {/* 필터 */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="태스크명, OKR ID, 담당자 검색"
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
          {['할일', '진행중', '완료', '지연'].map((s) => (
            <option key={s} value={s}>{s}</option>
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
                  { label: '태스크 ID', field: '태스크id' },
                  { label: 'OKR ID', field: 'okr_id' },
                  { label: 'OKR명', field: 'okr명' },
                  { label: 'TO-DO 항목', field: 'todo_항목' },
                  { label: '담당자', field: '담당자' },
                  { label: '상태', field: '상태' },
                  { label: '시작일', field: '시작일' },
                  { label: '목표완료일', field: '목표완료일' },
                  { label: '실제완료일', field: '실제완료일' },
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
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                    불러오는 중...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                    데이터가 없습니다
                  </td>
                </tr>
              ) : (
                filtered.map((task) => (
                  <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{task.태스크id}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{task.okr_id}</td>
                    <td className="px-4 py-3 text-gray-700 max-w-[180px]">
                      <div className="truncate">{task.okr명}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-800 font-medium max-w-xs">
                      <div className="truncate">{task.todo_항목}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{task.담당자}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[task.상태] ?? 'bg-gray-100 text-gray-600'}`}>
                        {task.상태}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{task.시작일}</td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{task.목표완료일}</td>
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{task.실제완료일}</td>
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
