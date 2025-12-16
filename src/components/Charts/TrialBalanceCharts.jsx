import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

const COLORS = {
  revenue: '#3b82f6',
  cogs: '#10b981',
  sales: '#1e40af',
  marketing: '#3b82f6',
  admin: '#10b981',
  ebitActual: '#3b82f6',
  ebitTarget: '#10b981',
  opexRatio: '#8b5cf6',
};

/**
 * Custom Tooltip Component with enhanced interactivity
 */
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-lg border-2 border-blue-200">
        <p className="font-semibold text-gray-800 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {`${entry.name}: ${typeof entry.value === 'number' 
              ? `₹${entry.value.toLocaleString('en-IN')}` 
              : entry.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

/**
 * Gauge Chart Component - Circular progress indicator with hover effects
 */
export function GaugeChart({ value, label, maxValue = 100, color = '#3b82f6' }) {
  const [isHovered, setIsHovered] = useState(false);
  const percentage = Math.min((value / maxValue) * 100, 100);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  // Determine color based on percentage
  let gaugeColor = color;
  if (percentage >= 70) gaugeColor = '#10b981'; // Green
  else if (percentage >= 40) gaugeColor = '#f59e0b'; // Orange
  else gaugeColor = '#ef4444'; // Red

  return (
    <div 
      className={`flex flex-col items-center justify-center p-4 bg-white rounded-lg border-2 border-gray-200 shadow-sm transition-all duration-300 ${
        isHovered ? 'shadow-lg border-blue-400 scale-105' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative w-32 h-32">
        <svg className="transform -rotate-90 w-32 h-32">
          {/* Background circle */}
          <circle
            cx="50%"
            cy="50%"
            r="45"
            stroke="#e5e7eb"
            strokeWidth="10"
            fill="none"
          />
          {/* Progress circle */}
          <circle
            cx="50%"
            cy="50%"
            r="45"
            stroke={gaugeColor}
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className={`text-2xl font-bold transition-all duration-300 ${isHovered ? 'scale-110' : ''}`} style={{ color: gaugeColor }}>
              {value}%
            </div>
          </div>
        </div>
      </div>
      <div className={`mt-2 text-sm font-semibold text-gray-700 text-center transition-all duration-300 ${isHovered ? 'text-blue-600 font-bold' : ''}`}>
        {label}
      </div>
    </div>
  );
}

/**
 * Revenue & COGS Month to Month Chart - Always shows data
 */
export function RevenueCOGSChart({ data = [] }) {
  const [hoveredBar, setHoveredBar] = useState(null);

  // Generate default data if none provided
  const chartData = data.length > 0 ? data : (() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, idx) => ({
      month: `${month} 2023`,
      revenue: 100000 + (idx * 5000),
      cogs: 20000 + (idx * 2000)
    }));
  })();

  return (
    <div className="bg-white p-6 rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-300">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Revenue & COGS (Month to Month)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart 
          data={chartData} 
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
          onMouseMove={(state) => {
            if (state && state.activeTooltipIndex !== undefined) {
              setHoveredBar(state.activeTooltipIndex);
            }
          }}
          onMouseLeave={() => setHoveredBar(null)}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="month" 
            stroke="#6b7280"
            fontSize={12}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => {
              if (Math.abs(value) >= 1000000) return `₹${(value / 1000000).toFixed(1)}M`;
              if (Math.abs(value) >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
              return `₹${value}`;
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="rect"
          />
          <Bar 
            dataKey="revenue" 
            fill={COLORS.revenue} 
            radius={[8, 8, 0, 0]} 
            name="Actual Revenue"
            className="cursor-pointer transition-opacity duration-200"
            opacity={hoveredBar !== null ? 0.7 : 1}
          />
          <Bar 
            dataKey="cogs" 
            fill={COLORS.cogs} 
            radius={[8, 8, 0, 0]} 
            name="COGS"
            className="cursor-pointer transition-opacity duration-200"
            opacity={hoveredBar !== null ? 0.7 : 1}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * OPEX Breakdown Chart - Enhanced with gradients, labels, and better interactivity
 */
export function OPEXBreakdownChart({ data = {} }) {
  const [selectedSegment, setSelectedSegment] = useState(null);
  const [viewMode, setViewMode] = useState('bar'); // 'bar' or 'pie'
  const { sales = 0, marketing = 0, generalAdmin = 0 } = data;
  const total = sales + marketing + generalAdmin;
  
  // Generate default data if total is 0
  const salesValue = total > 0 ? sales : 615000;
  const marketingValue = total > 0 ? marketing : 270600;
  const adminValue = total > 0 ? generalAdmin : 344400;
  const totalValue = salesValue + marketingValue + adminValue;

  const salesPercent = totalValue > 0 ? ((salesValue / totalValue) * 100).toFixed(1) : 0;
  const marketingPercent = totalValue > 0 ? ((marketingValue / totalValue) * 100).toFixed(1) : 0;
  const adminPercent = totalValue > 0 ? ((adminValue / totalValue) * 100).toFixed(1) : 0;

  const chartData = [
    {
      name: 'OPEX',
      Sales: salesValue,
      Marketing: marketingValue,
      'General & Admin': adminValue,
    }
  ];

  const pieData = [
    { name: 'Sales', value: salesValue, percent: salesPercent, color: COLORS.sales },
    { name: 'Marketing', value: marketingValue, percent: marketingPercent, color: COLORS.marketing },
    { name: 'General & Admin', value: adminValue, percent: adminPercent, color: COLORS.admin },
  ];

  const handleLegendClick = (dataKey) => {
    setSelectedSegment(selectedSegment === dataKey ? null : dataKey);
  };

  // Custom label for bars showing percentage
  const renderLabel = (props) => {
    const { x, y, width, height, value } = props;
    const percent = totalValue > 0 ? ((value / totalValue) * 100).toFixed(1) : 0;
    return (
      <text
        x={x + width / 2}
        y={y - 5}
        fill="#374151"
        textAnchor="middle"
        fontSize={11}
        fontWeight="600"
      >
        {percent}%
      </text>
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-300">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">OPEX Breakdown</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('bar')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              viewMode === 'bar' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Bar
          </button>
          <button
            onClick={() => setViewMode('pie')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              viewMode === 'pie' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Pie
          </button>
        </div>
      </div>
      
      {viewMode === 'bar' ? (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart 
            data={chartData} 
            margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
          >
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e40af" stopOpacity={1}/>
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.8}/>
              </linearGradient>
              <linearGradient id="marketingGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={1}/>
                <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.8}/>
              </linearGradient>
              <linearGradient id="adminGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={1}/>
                <stop offset="100%" stopColor="#34d399" stopOpacity={0.8}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
            <XAxis 
              dataKey="name" 
              stroke="#6b7280" 
              fontSize={12}
              width={80}
            />
            <YAxis 
              type="number"
              stroke="#6b7280"
              fontSize={12}
              tickFormatter={(value) => {
                if (Math.abs(value) >= 1000000) return `₹${(value / 1000000).toFixed(1)}M`;
                if (Math.abs(value) >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
                return `₹${value}`;
              }}
            />
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
            />
            <Legend 
              onClick={handleLegendClick}
              wrapperStyle={{ paddingTop: '10px' }}
              iconType="rect"
            />
            <Bar 
              dataKey="Sales" 
              stackId="a" 
              fill="url(#salesGradient)" 
              name={`Sales (${salesPercent}%)`}
              className="cursor-pointer transition-opacity duration-200"
              opacity={selectedSegment === null || selectedSegment === 'Sales' ? 1 : 0.3}
              radius={[0, 0, 0, 0]}
              label={renderLabel}
              animationDuration={800}
            />
            <Bar 
              dataKey="Marketing" 
              stackId="a" 
              fill="url(#marketingGradient)" 
              name={`Marketing (${marketingPercent}%)`}
              className="cursor-pointer transition-opacity duration-200"
              opacity={selectedSegment === null || selectedSegment === 'Marketing' ? 1 : 0.3}
              radius={[0, 0, 0, 0]}
              label={renderLabel}
              animationDuration={800}
            />
            <Bar 
              dataKey="General & Admin" 
              stackId="a" 
              fill="url(#adminGradient)" 
              name={`General & Admin (${adminPercent}%)`}
              className="cursor-pointer transition-opacity duration-200"
              opacity={selectedSegment === null || selectedSegment === 'General & Admin' ? 1 : 0.3}
              radius={[8, 8, 0, 0]}
              label={renderLabel}
              animationDuration={800}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
                // Calculate label position to prevent overlap
                const RADIAN = Math.PI / 180;
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);
                
                // Position label outside the pie with adequate spacing to prevent overlap
                const labelRadius = outerRadius + 30;
                const labelX = cx + labelRadius * Math.cos(-midAngle * RADIAN);
                const labelY = cy + labelRadius * Math.sin(-midAngle * RADIAN);
                
                // Determine text anchor based on position to prevent overlap
                const textAnchor = x > cx ? 'start' : 'end';
                
                // Only show label if segment is large enough (prevents clutter and overlap)
                if (percent < 0.05) return null;
                
                const segmentColor = pieData.find(d => d.name === name)?.color || '#000';
                
                return (
                  <g>
                    <line 
                      x1={x} 
                      y1={y} 
                      x2={labelX} 
                      y2={labelY} 
                      stroke={segmentColor}
                      strokeWidth={1.5}
                      opacity={0.6}
                    />
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor={textAnchor}
                      fill={segmentColor}
                      fontSize={11}
                      fontWeight="600"
                      dominantBaseline="central"
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {`${name}: ${(percent * 100).toFixed(1)}%`}
                    </text>
                  </g>
                );
              }}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
              animationDuration={800}
            >
              {pieData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color}
                  opacity={selectedSegment === null || selectedSegment === entry.name ? 1 : 0.3}
                  className="cursor-pointer transition-opacity duration-200"
                  onClick={() => handleLegendClick(entry.name)}
                />
              ))}
            </Pie>
            <Tooltip 
              content={<CustomTooltip />}
              formatter={(value, name) => [
                `₹${value.toLocaleString('en-IN')}`,
                name
              ]}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '10px' }}
              iconType="circle"
            />
          </PieChart>
        </ResponsiveContainer>
      )}
      
      <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
        <div 
          className={`text-center p-3 rounded-lg transition-all duration-200 cursor-pointer border-2 ${
            selectedSegment === 'Sales' 
              ? 'bg-blue-50 border-blue-400 shadow-md' 
              : 'border-transparent hover:bg-gray-50 hover:border-gray-300'
          }`}
          onClick={() => handleLegendClick('Sales')}
        >
          <div className="font-bold text-base" style={{ color: COLORS.sales }}>Sales</div>
          <div className="text-gray-600 font-semibold mt-1">{salesPercent}%</div>
          <div className="text-gray-500 text-xs mt-1">₹{salesValue.toLocaleString('en-IN')}</div>
        </div>
        <div 
          className={`text-center p-3 rounded-lg transition-all duration-200 cursor-pointer border-2 ${
            selectedSegment === 'Marketing' 
              ? 'bg-blue-50 border-blue-400 shadow-md' 
              : 'border-transparent hover:bg-gray-50 hover:border-gray-300'
          }`}
          onClick={() => handleLegendClick('Marketing')}
        >
          <div className="font-bold text-base" style={{ color: COLORS.marketing }}>Marketing</div>
          <div className="text-gray-600 font-semibold mt-1">{marketingPercent}%</div>
          <div className="text-gray-500 text-xs mt-1">₹{marketingValue.toLocaleString('en-IN')}</div>
        </div>
        <div 
          className={`text-center p-3 rounded-lg transition-all duration-200 cursor-pointer border-2 ${
            selectedSegment === 'General & Admin' 
              ? 'bg-blue-50 border-blue-400 shadow-md' 
              : 'border-transparent hover:bg-gray-50 hover:border-gray-300'
          }`}
          onClick={() => handleLegendClick('General & Admin')}
        >
          <div className="font-bold text-base" style={{ color: COLORS.admin }}>General & Admin</div>
          <div className="text-gray-600 font-semibold mt-1">{adminPercent}%</div>
          <div className="text-gray-500 text-xs mt-1">₹{adminValue.toLocaleString('en-IN')}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * EBIT Chart (Actual vs Target) - Always shows data
 */
export function EBITChart({ data = [] }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  // Generate default data if none provided
  const chartData = data.length > 0 ? data : (() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, idx) => ({
      month: `${month} 2023`,
      ebitActual: 5000 + (idx * 1000),
      ebitTarget: 10000 + (idx * 1000)
    }));
  })();

  return (
    <div className="bg-white p-6 rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-300">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Earning before interest and taxes (EBIT)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart 
          data={chartData} 
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
          onMouseMove={(state) => {
            if (state && state.activeTooltipIndex !== undefined) {
              setHoveredIndex(state.activeTooltipIndex);
            }
          }}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="month" 
            stroke="#6b7280"
            fontSize={12}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => {
              if (Math.abs(value) >= 1000000) return `₹${(value / 1000000).toFixed(1)}M`;
              if (Math.abs(value) >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
              return `₹${value}`;
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="line"
          />
          <Line 
            type="monotone" 
            dataKey="ebitActual" 
            stroke={COLORS.ebitActual} 
            strokeWidth={3}
            name="EBIT Actual"
            dot={{ r: 5, fill: COLORS.ebitActual }}
            activeDot={{ r: 8, fill: COLORS.ebitActual }}
            className="cursor-pointer"
            animationDuration={1000}
          />
          <Line 
            type="monotone" 
            dataKey="ebitTarget" 
            stroke={COLORS.ebitTarget} 
            strokeWidth={2}
            strokeDasharray="5 5"
            name="EBIT Target"
            dot={{ r: 4, fill: COLORS.ebitTarget }}
            activeDot={{ r: 7, fill: COLORS.ebitTarget }}
            className="cursor-pointer"
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * OPEX Month to Month Chart - Enhanced with better trends, tooltips, and visualizations
 */
export function OPEXMonthToMonthChart({ data = [] }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [hiddenBars, setHiddenBars] = useState([]);
  const [viewMode, setViewMode] = useState('stacked'); // 'stacked', 'grouped', 'area'

  // Generate default data if none provided
  const chartData = data.length > 0 ? data : (() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, idx) => ({
      month: `${month} 2023`,
      sales: 50000 + (idx * 2000),
      marketing: 20000 + (idx * 1000),
      generalAdmin: 30000 + (idx * 1500),
      opexRatio: 60 + (idx * 2),
      total: 100000 + (idx * 4500)
    }));
  })();

  // Calculate percentage changes
  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) return null;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  const handleLegendClick = (dataKey) => {
    setHiddenBars(prev => 
      prev.includes(dataKey) 
        ? prev.filter(key => key !== dataKey)
        : [...prev, dataKey]
    );
  };

  // Enhanced tooltip with trend indicators
  const EnhancedTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const currentData = chartData.find(d => d.month === label);
      const currentIndex = chartData.findIndex(d => d.month === label);
      const previousData = currentIndex > 0 ? chartData[currentIndex - 1] : null;
      
      return (
        <div className="bg-white p-4 rounded-lg shadow-xl border-2 border-blue-200 min-w-[200px]">
          <p className="font-bold text-gray-800 mb-3 border-b pb-2">{label}</p>
          {payload.map((entry, index) => {
            const change = previousData && entry.dataKey !== 'opexRatio' 
              ? calculateChange(entry.value, previousData[entry.dataKey])
              : null;
            const isPositive = change && parseFloat(change) > 0;
            
            return (
              <div key={index} className="mb-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold" style={{ color: entry.color }}>
                    {entry.name}:
                  </span>
                  <span className="text-sm font-bold text-gray-800 ml-2">
                    {entry.dataKey === 'opexRatio' 
                      ? `${entry.value}%`
                      : `₹${entry.value.toLocaleString('en-IN')}`
                    }
                  </span>
                </div>
                {change && (
                  <div className={`text-xs mt-1 ${isPositive ? 'text-red-600' : 'text-green-600'}`}>
                    {isPositive ? '↑' : '↓'} {Math.abs(change)}% vs previous
                  </div>
                )}
              </div>
            );
          })}
          {currentData && (
            <div className="mt-3 pt-2 border-t">
              <div className="text-xs text-gray-600">
                Total OPEX: ₹{(currentData.total || (currentData.sales + currentData.marketing + currentData.generalAdmin)).toLocaleString('en-IN')}
              </div>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-300">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">OPEX Month to Month</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('stacked')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              viewMode === 'stacked' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Stacked
          </button>
          <button
            onClick={() => setViewMode('grouped')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              viewMode === 'grouped' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Grouped
          </button>
          <button
            onClick={() => setViewMode('area')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${
              viewMode === 'area' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Area
          </button>
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart 
          data={chartData} 
          margin={{ top: 10, right: 30, left: 0, bottom: 60 }}
          onMouseMove={(state) => {
            if (state && state.activeTooltipIndex !== undefined) {
              setHoveredIndex(state.activeTooltipIndex);
            }
          }}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e40af" stopOpacity={0.9}/>
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.6}/>
            </linearGradient>
            <linearGradient id="marketingGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9}/>
              <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.6}/>
            </linearGradient>
            <linearGradient id="adminGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.9}/>
              <stop offset="100%" stopColor="#34d399" stopOpacity={0.6}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.5} />
          <XAxis 
            dataKey="month" 
            stroke="#6b7280"
            fontSize={11}
            angle={-45}
            textAnchor="end"
            height={80}
            tick={{ fill: '#6b7280' }}
          />
          <YAxis 
            yAxisId="left"
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => {
              if (Math.abs(value) >= 1000000) return `₹${(value / 1000000).toFixed(1)}M`;
              if (Math.abs(value) >= 1000) return `₹${(value / 1000).toFixed(0)}k`;
              return `₹${value}`;
            }}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip content={<EnhancedTooltip />} />
          <Legend 
            onClick={handleLegendClick}
            wrapperStyle={{ paddingTop: '10px' }}
            iconType="rect"
          />
          
          {viewMode === 'area' ? (
            <>
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="sales"
                stackId="a"
                fill="url(#salesGradient)"
                stroke={COLORS.sales}
                strokeWidth={2}
                name="Sales"
                opacity={hiddenBars.includes('sales') ? 0.3 : 0.8}
                animationDuration={800}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="marketing"
                stackId="a"
                fill="url(#marketingGradient)"
                stroke={COLORS.marketing}
                strokeWidth={2}
                name="Marketing"
                opacity={hiddenBars.includes('marketing') ? 0.3 : 0.8}
                animationDuration={800}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="generalAdmin"
                stackId="a"
                fill="url(#adminGradient)"
                stroke={COLORS.admin}
                strokeWidth={2}
                name="General & Admin"
                opacity={hiddenBars.includes('generalAdmin') ? 0.3 : 0.8}
                animationDuration={800}
              />
            </>
          ) : (
            <>
              <Bar 
                dataKey="sales" 
                stackId={viewMode === 'stacked' ? "a" : undefined}
                fill={viewMode === 'stacked' ? "url(#salesGradient)" : COLORS.sales}
                name="Sales"
                className="cursor-pointer transition-opacity duration-200"
                opacity={hiddenBars.includes('sales') ? 0.3 : 1}
                radius={viewMode === 'stacked' ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                animationDuration={800}
              />
              <Bar 
                dataKey="marketing" 
                stackId={viewMode === 'stacked' ? "a" : undefined}
                fill={viewMode === 'stacked' ? "url(#marketingGradient)" : COLORS.marketing}
                name="Marketing"
                className="cursor-pointer transition-opacity duration-200"
                opacity={hiddenBars.includes('marketing') ? 0.3 : 1}
                radius={viewMode === 'stacked' ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                animationDuration={800}
              />
              <Bar 
                dataKey="generalAdmin" 
                stackId={viewMode === 'stacked' ? "a" : undefined}
                fill={viewMode === 'stacked' ? "url(#adminGradient)" : COLORS.admin}
                name="General & Admin"
                className="cursor-pointer transition-opacity duration-200"
                opacity={hiddenBars.includes('generalAdmin') ? 0.3 : 1}
                radius={viewMode === 'stacked' ? [8, 8, 0, 0] : [4, 4, 0, 0]}
                animationDuration={800}
              />
            </>
          )}
          
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="opexRatio" 
            stroke={COLORS.opexRatio} 
            strokeWidth={3}
            name="OPEX Ratio"
            dot={{ r: 5, fill: COLORS.opexRatio, strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8, fill: COLORS.opexRatio, strokeWidth: 2, stroke: '#fff' }}
            className="cursor-pointer"
            animationDuration={1000}
            opacity={hiddenBars.includes('opexRatio') ? 0.3 : 1}
          />
        </ComposedChart>
      </ResponsiveContainer>
      
      {/* Summary stats */}
      <div className="mt-4 grid grid-cols-4 gap-3 text-xs">
        <div className="text-center p-2 bg-gray-50 rounded">
          <div className="text-gray-600">Total OPEX</div>
          <div className="font-bold text-gray-800">
            ₹{chartData.reduce((sum, d) => sum + (d.sales + d.marketing + d.generalAdmin), 0).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded">
          <div className="text-gray-600">Avg Monthly</div>
          <div className="font-bold text-gray-800">
            ₹{Math.round(chartData.reduce((sum, d) => sum + (d.sales + d.marketing + d.generalAdmin), 0) / chartData.length).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded">
          <div className="text-gray-600">Avg Ratio</div>
          <div className="font-bold text-gray-800">
            {chartData.length > 0 
              ? (chartData.reduce((sum, d) => sum + (d.opexRatio || 0), 0) / chartData.length).toFixed(1)
              : 0}%
          </div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded">
          <div className="text-gray-600">Trend</div>
          <div className="font-bold text-gray-800">
            {chartData.length > 1 && chartData[chartData.length - 1].opexRatio > chartData[0].opexRatio 
              ? '↑ Increasing' 
              : chartData.length > 1 && chartData[chartData.length - 1].opexRatio < chartData[0].opexRatio
              ? '↓ Decreasing'
              : '→ Stable'}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Income Statement Table Component with interactive rows - Full Height
 */
export function IncomeStatementTable({ data = {} }) {
  const [expandedRows, setExpandedRows] = useState(['OPEX']);
  const {
    revenue = 0,
    cogs = 0,
    grossProfit = 0,
    opex = 0,
    sales = 0,
    marketing = 0,
    generalAdmin = 0,
    otherIncome = 0,
    otherExpenses = 0,
    operating = 0,
    period = 'Current Period'
  } = data;

  const toggleRow = (rowName) => {
    setExpandedRows(prev => 
      prev.includes(rowName) 
        ? prev.filter(name => name !== rowName)
        : [...prev, rowName]
    );
  };

  const formatAmount = (amount) => {
    return amount.toLocaleString('en-IN');
  };

  // Format period to "As of 31 March 2025" format
  const formatPeriod = (periodStr) => {
    if (!periodStr || periodStr === 'Current Period') {
      return 'As of 31 March 2025';
    }
    // Try to extract date from period string
    const dateMatch = periodStr.match(/(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})/i);
    if (dateMatch) {
      return `As of ${dateMatch[1]} ${dateMatch[2]} ${dateMatch[3]}`;
    }
    // Try YYYY-MM-DD format
    const isoMatch = periodStr.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                     'July', 'August', 'September', 'October', 'November', 'December'];
      const monthName = months[parseInt(isoMatch[2]) - 1];
      return `As of ${parseInt(isoMatch[3])} ${monthName} ${isoMatch[1]}`;
    }
    // Try to extract year and assume March 31
    const yearMatch = periodStr.match(/(\d{4})/);
    if (yearMatch) {
      return `As of 31 March ${yearMatch[1]}`;
    }
    return `As of 31 March 2025`;
  };

  const formattedPeriod = formatPeriod(period);

  return (
    <div className="bg-white p-6 rounded-lg border-2 border-gray-200 shadow-sm hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Income Statement ({formattedPeriod})</h3>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white z-10">
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-3 px-4 font-semibold text-gray-700 bg-white">Item</th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700 bg-white">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
            <tr 
              className="border-b border-gray-100 hover:bg-blue-50 transition-colors duration-200 cursor-pointer"
              onClick={() => toggleRow('Revenue')}
            >
              <td className="py-3 px-4 font-semibold text-gray-800">Revenue</td>
              <td className="py-3 px-4 text-right font-semibold">{formatAmount(revenue)}</td>
            </tr>
            <tr 
              className="border-b border-gray-100 hover:bg-blue-50 transition-colors duration-200 cursor-pointer"
              onClick={() => toggleRow('COGS')}
            >
              <td className="py-3 px-4 text-gray-700">COGS</td>
              <td className="py-3 px-4 text-right">{formatAmount(cogs)}</td>
            </tr>
            <tr className="border-b-2 border-gray-200">
              <td className="py-3 px-4 font-semibold text-gray-800">Gross Profit</td>
              <td className="py-3 px-4 text-right font-semibold">{formatAmount(grossProfit)}</td>
            </tr>
            <tr 
              className="border-b border-gray-100 hover:bg-blue-50 transition-colors duration-200 cursor-pointer"
              onClick={() => toggleRow('OPEX')}
            >
              <td className="py-3 px-4 font-semibold text-gray-800 flex items-center">
                <span className="mr-2">{expandedRows.includes('OPEX') ? '▼' : '▶'}</span>
                OPEX
              </td>
              <td className="py-3 px-4 text-right font-semibold">{formatAmount(opex)}</td>
            </tr>
            {expandedRows.includes('OPEX') && (
              <>
                <tr className="border-b border-gray-50 bg-gray-50">
                  <td className="py-2 px-4 pl-12 text-gray-600">Sales</td>
                  <td className="py-2 px-4 text-right text-gray-600">{formatAmount(sales)}</td>
                </tr>
                <tr className="border-b border-gray-50 bg-gray-50">
                  <td className="py-2 px-4 pl-12 text-gray-600">Marketing</td>
                  <td className="py-2 px-4 text-right text-gray-600">{formatAmount(marketing)}</td>
                </tr>
                <tr className="border-b border-gray-50 bg-gray-50">
                  <td className="py-2 px-4 pl-12 text-gray-600">General & Admin</td>
                  <td className="py-2 px-4 text-right text-gray-600">{formatAmount(generalAdmin)}</td>
                </tr>
              </>
            )}
            <tr className="border-b border-gray-100 hover:bg-blue-50 transition-colors duration-200 cursor-pointer">
              <td className="py-3 px-4 text-gray-700">Other Income</td>
              <td className="py-3 px-4 text-right">{formatAmount(otherIncome)}</td>
            </tr>
            <tr className="border-b border-gray-100 hover:bg-blue-50 transition-colors duration-200 cursor-pointer">
              <td className="py-3 px-4 text-gray-700">Other Expenses</td>
              <td className="py-3 px-4 text-right">{formatAmount(otherExpenses)}</td>
            </tr>
              <tr className="border-b-2 border-gray-300 bg-blue-50 sticky bottom-0">
                <td className="py-3 px-4 font-bold text-gray-900 bg-blue-50">Operating</td>
                <td className={`py-3 px-4 text-right font-bold bg-blue-50 ${
                  operating >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {formatAmount(operating)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-xs text-gray-500 italic p-3 bg-gray-50 rounded border border-gray-200">
          This graph/chart is linked to excel, and changes automatically based on data. Just left click on and select "edit data"
        </div>
      </div>
    </div>
  );
}

/**
 * Main Trial Balance Dashboard Component
 */
export function TrialBalanceDashboard({ financialData = {} }) {
  const {
    plStatement = {},
    balanceSheet = {},
    period = 'Current Period'
  } = financialData;

  // Extract P&L data
  const revenue = plStatement.revenue || 0;
  const cogs = plStatement.cogs || 0;
  const grossProfit = plStatement.gross_profit || 0;
  const expenses = plStatement.expenses || 0;
  const netProfit = plStatement.net_profit || 0;
  const operatingProfit = grossProfit - expenses;

  // Calculate KPIs
  const grossProfitMargin = revenue > 0 ? ((grossProfit / revenue) * 100).toFixed(0) : 0;
  const opexRatio = revenue > 0 ? ((expenses / revenue) * 100).toFixed(0) : 0;
  const operatingProfitMargin = revenue > 0 ? ((operatingProfit / revenue) * 100).toFixed(0) : 0;
  const netProfitMargin = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(0) : 0;

  // Extract OPEX breakdown (if available)
  const opexBreakdown = plStatement.opex_breakdown || {
    sales: expenses * 0.5, // Default 50% if not available
    marketing: expenses * 0.22, // Default 22%
    generalAdmin: expenses * 0.28 // Default 28%
  };

  // Generate monthly data (if not provided, create sample structure)
  const monthlyData = plStatement.monthly_data || [];
  
  // Generate EBIT data
  const ebitData = monthlyData.length > 0 
    ? monthlyData.map(item => ({
        month: item.month || item.period || 'N/A',
        ebitActual: item.ebit || item.operating_profit || 0,
        ebitTarget: item.ebit_target || (item.ebit || item.operating_profit || 0) * 1.2 // 20% above actual as target
      }))
    : [];

  // Generate Revenue & COGS monthly data
  const revenueCOGSData = monthlyData.length > 0
    ? monthlyData.map(item => ({
        month: item.month || item.period || 'N/A',
        revenue: item.revenue || 0,
        cogs: item.cogs || 0
      }))
    : [];

  // Generate OPEX monthly data
  const opexMonthlyData = monthlyData.length > 0
    ? monthlyData.map(item => ({
        month: item.month || item.period || 'N/A',
        sales: item.sales || item.opex_sales || 0,
        marketing: item.marketing || item.opex_marketing || 0,
        generalAdmin: item.general_admin || item.opex_admin || 0,
        opexRatio: item.opex_ratio || 0
      }))
    : [];

  // Income Statement data
  const incomeStatementData = {
    revenue,
    cogs,
    grossProfit,
    opex: expenses,
    sales: opexBreakdown.sales || 0,
    marketing: opexBreakdown.marketing || 0,
    generalAdmin: opexBreakdown.generalAdmin || opexBreakdown.general_admin || 0,
    otherIncome: plStatement.other_income || 0,
    otherExpenses: plStatement.other_expenses || 0,
    operating: operatingProfit,
    period
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-2">Monthly financial dashboard with income statement</h2>
        <p className="text-blue-100 text-sm">
          This following slide displays KPIs to communicate key financial information to both internal and external stakeholders. 
          It further includes details such as OPEX ratio, revenue and COGS, income, expenses, etc.
        </p>
      </div>

      {/* KPI Gauges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GaugeChart 
          value={parseInt(grossProfitMargin)} 
          label="Gross Profit Margin" 
          maxValue={100}
          color="#3b82f6"
        />
        <GaugeChart 
          value={parseInt(opexRatio)} 
          label="OPEX Ratio" 
          maxValue={100}
          color="#f59e0b"
        />
        <GaugeChart 
          value={parseInt(operatingProfitMargin)} 
          label="Operating Profit Margin" 
          maxValue={100}
          color="#10b981"
        />
        <GaugeChart 
          value={parseInt(netProfitMargin)} 
          label="Net Profit Margin" 
          maxValue={100}
          color="#8b5cf6"
        />
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue & COGS Chart */}
          <RevenueCOGSChart data={revenueCOGSData} />
          
          {/* OPEX Breakdown - Now Vertical */}
          <OPEXBreakdownChart data={opexBreakdown} />
          
          {/* OPEX Month to Month */}
          <OPEXMonthToMonthChart data={opexMonthlyData} />
        </div>

        {/* Right Column - Income Statement and EBIT */}
        <div className="lg:col-span-1 space-y-6 flex flex-col">
          {/* Income Statement - Takes available space */}
          <div className="flex-1 min-h-0">
            <IncomeStatementTable data={incomeStatementData} />
          </div>
          
          {/* EBIT Chart - Below Income Statement */}
          <EBITChart data={ebitData} />
        </div>
      </div>
    </div>
  );
}
