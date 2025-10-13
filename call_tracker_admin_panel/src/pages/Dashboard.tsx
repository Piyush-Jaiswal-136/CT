import React, { useEffect, useState } from 'react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { UsersIcon, GraduationCapIcon, PhoneCallIcon, UserPlusIcon, TrendingUpIcon, ArrowUpIcon, ArrowDownIcon, RefreshCwIcon } from 'lucide-react';
import { callStats } from '../utils/mockData';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
const Dashboard: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('today');
  const [stats, setStats] = useState([{
    title: 'Total Users',
    value: callStats.totalUsers,
    icon: <UsersIcon size={24} />,
    color: 'bg-blue-500',
    change: '+2%',
    trend: 'up'
  }, {
    title: 'Total Students',
    value: callStats.totalStudents,
    icon: <GraduationCapIcon size={24} />,
    color: 'bg-green-500',
    change: '+5%',
    trend: 'up'
  }, {
    title: 'Assigned Students',
    value: callStats.assignedStudents,
    icon: <UserPlusIcon size={24} />,
    color: 'bg-orange-500',
    change: '+8%',
    trend: 'up'
  }, {
    title: 'Calls Made Today',
    value: callStats.callsMadeToday,
    icon: <PhoneCallIcon size={24} />,
    color: 'bg-purple-500',
    change: '-3%',
    trend: 'down'
  }]);
  const [activities, setActivities] = useState([{
    id: '1',
    type: 'call' as const,
    title: 'Jane Smith called Alex Turner',
    description: 'Connected for 5:23 minutes',
    time: 'Today, 10:30 AM',
    status: 'success' as const
  }, {
    id: '2',
    type: 'call' as const,
    title: 'Robert Johnson called Emma Watson',
    description: 'Not answered',
    time: 'Today, 11:15 AM',
    status: 'failed' as const
  }, {
    id: '3',
    type: 'assignment' as const,
    title: 'New students assigned',
    description: '10 students assigned to Robert Johnson',
    time: 'Today, 09:45 AM',
    status: 'success' as const
  }, {
    id: '4',
    type: 'call' as const,
    title: 'Michael Wilson called James Cameron',
    description: 'Connected for 3:45 minutes',
    time: 'Today, 01:20 PM',
    status: 'success' as const
  }]);
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
  // Simulate data refresh
  const handleRefreshData = () => {
    setIsLoading(true);
    setTimeout(() => {
      // Update some random stats
      setStats(prevStats => prevStats.map(stat => ({
        ...stat,
        value: stat.value + Math.floor(Math.random() * 5),
        change: `${Math.random() > 0.5 ? '+' : '-'}${Math.floor(Math.random() * 10)}%`,
        trend: Math.random() > 0.5 ? 'up' : 'down'
      })));
      setIsLoading(false);
    }, 800);
  };
  // Simulate changing data based on time range
  const handleTimeRangeChange = (range: 'today' | 'week' | 'month') => {
    setTimeRange(range);
    setIsLoading(true);
    setTimeout(() => {
      // Update stats based on selected time range
      const multiplier = range === 'today' ? 1 : range === 'week' ? 7 : 30;
      setStats([{
        title: 'Total Users',
        value: callStats.totalUsers,
        icon: <UsersIcon size={24} />,
        color: 'bg-blue-500',
        change: '+2%',
        trend: 'up'
      }, {
        title: 'Total Students',
        value: callStats.totalStudents,
        icon: <GraduationCapIcon size={24} />,
        color: 'bg-green-500',
        change: '+5%',
        trend: 'up'
      }, {
        title: 'Assigned Students',
        value: callStats.assignedStudents,
        icon: <UserPlusIcon size={24} />,
        color: 'bg-orange-500',
        change: '+8%',
        trend: 'up'
      }, {
        title: 'Calls Made',
        value: callStats.callsMadeToday * multiplier,
        icon: <PhoneCallIcon size={24} />,
        color: 'bg-purple-500',
        change: range === 'month' ? '+12%' : range === 'week' ? '+5%' : '-3%',
        trend: range === 'today' ? 'down' : 'up'
      }]);
      setIsLoading(false);
    }, 600);
  };
  return <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your call management system
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="flex border rounded-md overflow-hidden">
            <button className={`px-3 py-1.5 text-sm font-medium ${timeRange === 'today' ? 'bg-blue-50 text-blue-600' : 'bg-white text-gray-600 hover:bg-gray-50'}`} onClick={() => handleTimeRangeChange('today')}>
              Today
            </button>
            <button className={`px-3 py-1.5 text-sm font-medium ${timeRange === 'week' ? 'bg-blue-50 text-blue-600' : 'bg-white text-gray-600 hover:bg-gray-50'}`} onClick={() => handleTimeRangeChange('week')}>
              Week
            </button>
            <button className={`px-3 py-1.5 text-sm font-medium ${timeRange === 'month' ? 'bg-blue-50 text-blue-600' : 'bg-white text-gray-600 hover:bg-gray-50'}`} onClick={() => handleTimeRangeChange('month')}>
              Month
            </button>
          </div>
          <Button variant="outline" size="sm" icon={<RefreshCwIcon size={16} className={isLoading ? 'animate-spin' : ''} />} onClick={handleRefreshData} disabled={isLoading}>
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => <Card key={index} className={`border-l-4 border-l-${stat.color.split('-')[1]}-500 hover:shadow-md transition-shadow duration-200`}>
            <div className="flex items-center">
              <div className={`p-3 rounded-full ${stat.color} text-white mr-4`}>
                {stat.icon}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600">
                  {stat.title}
                </p>
                <div className="flex items-center">
                  <p className="text-2xl font-semibold text-gray-900">
                    {stat.value}
                  </p>
                  <div className={`ml-2 flex items-center text-xs font-medium ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.trend === 'up' ? <ArrowUpIcon size={12} className="mr-0.5" /> : <ArrowDownIcon size={12} className="mr-0.5" />}
                    {stat.change}
                  </div>
                </div>
              </div>
            </div>
          </Card>)}
      </div>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart */}
        <Card title="Daily Call Trends" className="lg:col-span-2">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={callStats.dailyCallTrends} margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5
            }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="calls" stroke="#3B82F6" activeDot={{
                r: 8
              }} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between mt-4 pt-4 border-t border-gray-100">
            <div className="text-center px-4">
              <p className="text-sm text-gray-500">Avg. Calls</p>
              <p className="text-xl font-semibold text-gray-900">22.6</p>
            </div>
            <div className="text-center px-4 border-l border-r border-gray-100">
              <p className="text-sm text-gray-500">Highest Day</p>
              <p className="text-xl font-semibold text-gray-900">06/15</p>
            </div>
            <div className="text-center px-4">
              <p className="text-sm text-gray-500">Growth</p>
              <div className="flex items-center justify-center text-xl font-semibold text-green-600">
                <ArrowUpIcon size={16} className="mr-1" />
                <span>12.4%</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Call Distribution */}
        <Card title="Call Status Distribution">
          <div className="h-80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={callStats.callStatusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value" label={({
                name,
                percent
              }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                  {callStats.callStatusDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100">
            {callStats.callStatusDistribution.map((status, index) => <div key={index} className="text-center">
                <div className="flex items-center justify-center">
                  <div className={`w-3 h-3 rounded-full mr-1`} style={{
                backgroundColor: COLORS[index % COLORS.length]
              }}></div>
                  <p className="text-xs text-gray-500">{status.name}</p>
                </div>
                <p className="text-sm font-medium">{status.value}</p>
              </div>)}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card title="Recent Activity" className="lg:col-span-2">
          <ActivityFeed activities={activities} showLive={true} />
        </Card>

        {/* Top Performers */}
        <Card title="Top Performers">
          <div className="space-y-4">
            {callStats.callsPerUser.map((user, index) => <div key={index} className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                  <span className="font-medium text-gray-600">
                    {user.name.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {user.name}
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div className="bg-blue-600 h-2 rounded-full" style={{
                  width: `${user.calls / 15 * 100}%`
                }}></div>
                  </div>
                </div>
                <div className="ml-3 text-sm font-medium">{user.calls}</div>
              </div>)}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100">
            <button className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
              <TrendingUpIcon size={16} className="mr-1" />
              View detailed performance report
            </button>
          </div>
        </Card>
      </div>
    </div>;
};
export default Dashboard;