
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts'

const COLORS = [
  '#6366f1',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#06b6d4',
  '#8b5cf6',
]

function AnalyticsCharts({ analytics }) {
  if (!analytics) return null

  const departmentData = analytics.department_stats || []
  const semesterData = analytics.semester_stats || []
  const monthlyData = analytics.monthly_stats || []

  return (
    <section className="mb-8">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">
          Analytics Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Student registration and distribution insights.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">

        {/* Department Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-5 font-semibold text-slate-800">
            Students by Department
          </h3>

          {departmentData.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="department" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="total"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-slate-400">
              No department data available.
            </p>
          )}
        </div>

        {/* Semester Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-5 font-semibold text-slate-800">
            Students by Semester
          </h3>

          {semesterData.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={semesterData}
                    dataKey="total"
                    nameKey="semester"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {semesterData.map((entry, index) => (
                      <Cell
                        key={`semester-${entry.semester}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-slate-400">
              No semester data available.
            </p>
          )}
        </div>

        {/* Monthly Registration Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h3 className="mb-5 font-semibold text-slate-800">
            Monthly Student Registrations
          </h3>

          {monthlyData.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Registrations"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-slate-400">
              No monthly registration data available.
            </p>
          )}
        </div>

      </div>
    </section>
  )
}

export default AnalyticsCharts
