import React, { useState } from "react";
import { 
  FileText, 
  Table, 
  BarChart3, 
  PieChart, 
  TrendingUp,
  Download,
  ChevronRight,
  ChevronDown
} from "lucide-react";
import { 
  AutoChart, 
  BarChartComponent, 
  PieChartComponent, 
  LineChartComponent, 
  AreaChartComponent,
  ComparisonChart,
  CategoryBreakdownChart,
  AccountingRatiosDisplay
} from "./Charts";
import { getExpectedReports } from "../config/documentTypes";

const ReportsViewer = ({ reports, documentType, baseResult = null }) => {
  const [expandedReports, setExpandedReports] = useState({});
  const [selectedReport, setSelectedReport] = useState(null);

  if (!reports || Object.keys(reports).length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">No reports available for this document type.</p>
      </div>
    );
  }

  const toggleReport = (reportName) => {
    setExpandedReports(prev => ({
      ...prev,
      [reportName]: !prev[reportName]
    }));
    setSelectedReport(prev => prev === reportName ? null : reportName);
  };

  // Recursively render nested objects - only show fields with meaningful data
  const renderNestedObject = (obj, depth = 0) => {
    if (depth > 3) return <span className="text-gray-500 text-sm">Too deeply nested</span>;
    
    // Handle non-objects
    if (obj === null || obj === undefined) {
      return <span className="text-gray-500 text-sm">No data available</span>;
    }
    
    // Handle strings - don't treat them as objects
    if (typeof obj === 'string') {
      return <span className="text-gray-900">{obj}</span>;
    }
    
    // Handle arrays
    if (Array.isArray(obj)) {
      if (obj.length === 0) {
        return <span className="text-gray-500 text-sm">No data available</span>;
      }
      // Check if array contains single characters (string split)
      if (obj.length > 0 && typeof obj[0] === 'string' && obj.every(item => typeof item === 'string' && item.length === 1)) {
        return <span className="text-gray-900">{obj.join('')}</span>;
      }
      // Otherwise render as table
      return renderTable(obj);
    }
    
    // Handle non-object primitives
    if (typeof obj !== 'object') {
      return <span className="text-gray-900">{String(obj)}</span>;
    }
    
    // Filter out null, undefined, empty arrays, and zero values
    const meaningfulEntries = Object.entries(obj).filter(([key, value]) => {
      if (value === null || value === undefined) return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'number' && value === 0) return false;
      if (typeof value === 'string' && value.trim() === '') return false;
      return true;
    });
    
    if (meaningfulEntries.length === 0) {
      return <span className="text-gray-500 text-sm">No data available</span>;
    }
    
    return (
      <div className={`space-y-2 ${depth > 0 ? 'ml-4 border-l-2 border-gray-200 pl-4' : ''}`}>
        {meaningfulEntries.map(([key, value]) => {
          // If value is an array, check if it's a string split into characters
          if (Array.isArray(value)) {
            // Check if it's an array of single characters (string split)
            if (value.length > 0 && typeof value[0] === 'string' && value.every(item => typeof item === 'string' && item.length === 1)) {
              return (
                <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                  <span className="font-medium text-gray-700 capitalize">{key.replace(/_/g, ' ')}:</span>
                  <span className="text-gray-900">{value.join('')}</span>
                </div>
              );
            }
            return (
              <div key={key} className="mb-4">
                <h5 className="font-semibold text-gray-700 mb-2 capitalize">{key.replace(/_/g, ' ')}</h5>
                {renderTable(value)}
              </div>
            );
          }
          
          // If value is an object, render recursively
          if (typeof value === 'object' && value !== null) {
            return (
              <div key={key} className="mb-3">
                <h5 className="font-semibold text-gray-700 mb-2 capitalize">{key.replace(/_/g, ' ')}</h5>
                {renderNestedObject(value, depth + 1)}
              </div>
            );
          }
          
          // Primitive value
          return (
            <div key={key} className="flex justify-between py-2 border-b border-gray-100">
              <span className="font-medium text-gray-700 capitalize">{key.replace(/_/g, ' ')}:</span>
              <span className="text-gray-900">
                {typeof value === 'number' 
                  ? `₹${value.toLocaleString('en-IN')}` 
                  : typeof value === 'boolean'
                    ? value ? 'Yes' : 'No'
                    : String(value)}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  const renderTable = (data, title) => {
    if (!data || (Array.isArray(data) && data.length === 0)) {
      return <p className="text-gray-500 text-sm">No data available</p>;
    }

    if (Array.isArray(data)) {
      if (data.length === 0) return <p className="text-gray-500 text-sm">No data available</p>;
      
      const headers = Object.keys(data[0] || {});
      if (headers.length === 0) return <p className="text-gray-500 text-sm">No data available</p>;
      
      return (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {headers.map(header => (
                  <th key={header} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {header.replace(/_/g, ' ')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  {headers.map(header => {
                    const cellValue = row[header];
                    let displayValue = '-';
                    
                    if (cellValue === null || cellValue === undefined) {
                      displayValue = '-';
                    } else if (typeof cellValue === 'number') {
                      displayValue = `₹${cellValue.toLocaleString('en-IN')}`;
                    } else if (typeof cellValue === 'boolean') {
                      displayValue = cellValue ? 'Yes' : 'No';
                    } else if (typeof cellValue === 'object') {
                      displayValue = JSON.stringify(cellValue);
                    } else {
                      displayValue = String(cellValue);
                    }
                    
                    return (
                      <td key={header} className="px-4 py-3 text-sm text-gray-900">
                        {displayValue}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // If it's an object, render as nested structure
    return renderNestedObject(data);
  };

  const renderChart = (chartData, type = 'bar') => {
    if (!chartData) return <p className="text-gray-500 text-sm">No chart data available</p>;
    
    // Simple visualization - in production, use Chart.js or Recharts
    if (Array.isArray(chartData)) {
      return (
        <div className="space-y-2">
          {chartData.map((item, idx) => (
            <div key={idx} className="flex items-center space-x-4">
              <div className="w-32 text-sm text-gray-700">{item.category || item.type || item.label || idx}</div>
              <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                <div 
                  className="bg-blue-500 h-6 rounded-full flex items-center justify-end pr-2"
                  style={{ width: `${Math.min((item.amount || item.value || 0) / 100000 * 100, 100)}%` }}
                >
                  <span className="text-xs text-white font-medium">
                    ₹{(item.amount || item.value || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    return <pre className="text-xs bg-gray-50 p-4 rounded overflow-auto">{JSON.stringify(chartData, null, 2)}</pre>;
  };

  // Extract chartable data from report
  const extractChartData = (reportData, reportName) => {
    const chartData = [];
    
    // Check for explicit chart data
    if (reportData.chart && Array.isArray(reportData.chart)) {
      chartData.push({ type: 'bar', data: reportData.chart, title: `${reportName.replace(/_/g, ' ')} Chart` });
    }
    
    if (reportData.comparison_chart) {
      chartData.push({ type: 'comparison', data: reportData.comparison_chart, title: 'Comparison Chart' });
    }
    
    // Check for category breakdown
    if (reportData.category_breakdown) {
      chartData.push({ type: 'category', data: reportData.category_breakdown, title: 'Category Breakdown' });
    }
    
    // Check for breakdown arrays (asset_breakdown, liability_breakdown, etc.)
    if (reportData.asset_breakdown && Array.isArray(reportData.asset_breakdown) && reportData.asset_breakdown.length > 0) {
      chartData.push({ 
        type: 'auto', 
        data: reportData.asset_breakdown, 
        title: 'Asset Breakdown'
      });
    }
    
    if (reportData.liability_breakdown && Array.isArray(reportData.liability_breakdown) && reportData.liability_breakdown.length > 0) {
      chartData.push({ 
        type: 'auto', 
        data: reportData.liability_breakdown, 
        title: 'Liability Breakdown'
      });
    }
    
    // Check nested structures (e.g., assets.asset_breakdown)
    if (reportData.assets && reportData.assets.asset_breakdown && Array.isArray(reportData.assets.asset_breakdown) && reportData.assets.asset_breakdown.length > 0) {
      chartData.push({ 
        type: 'auto', 
        data: reportData.assets.asset_breakdown, 
        title: 'Asset Breakdown'
      });
    }
    
    if (reportData.liabilities && reportData.liabilities.liability_breakdown && Array.isArray(reportData.liabilities.liability_breakdown) && reportData.liabilities.liability_breakdown.length > 0) {
      chartData.push({ 
        type: 'auto', 
        data: reportData.liabilities.liability_breakdown, 
        title: 'Liability Breakdown'
      });
    }
    
    // Check for arrays that can be charted
    Object.entries(reportData).forEach(([key, value]) => {
      if (key === 'error' || key === 'chart' || key === 'comparison_chart' || key === 'category_breakdown' || 
          key === 'asset_breakdown' || key === 'liability_breakdown' || key === 'assets' || key === 'liabilities') return;
      
      if (Array.isArray(value) && value.length > 0) {
        const firstItem = value[0];
        if (typeof firstItem === 'object' && firstItem !== null) {
          const hasNumeric = Object.values(firstItem).some(v => typeof v === 'number' && v !== 0);
          if (hasNumeric) {
            chartData.push({ 
              type: 'auto', 
              data: value, 
              title: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
            });
          }
        }
      }
    });
    
    return chartData;
  };

  // Format number for cash flow statement (negative in parentheses, right-aligned)
  const formatCashFlowValue = (value) => {
    if (value === null || value === undefined || value === '') return '-';
    const numValue = typeof value === 'string' ? parseFloat(value.replace(/[₹,]/g, '')) : value;
    if (isNaN(numValue)) return value;
    
    const absValue = Math.abs(numValue);
    const formatted = absValue.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    return numValue < 0 ? `(${formatted})` : formatted;
  };

  // Render cash flow statement in financial statement format
  const renderCashFlowStatement = (reportData) => {
    // Extract year information
    const currentYear = reportData.current_year || reportData.year_2024 || reportData.year || '31st March 2024';
    const previousYear = reportData.previous_year || reportData.year_2023 || reportData.previous_year_label || '31st March 2023';
    
    // If data is in array format with particulars, current_year, previous_year fields
    if (Array.isArray(reportData) && reportData.length > 0 && reportData[0].particulars) {
      return (
        <div className="bg-white rounded-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left font-bold text-gray-800">Particulars</th>
                  <th className="px-4 py-3 text-right font-bold text-gray-800">For the year ended {currentYear}</th>
                  <th className="px-4 py-3 text-right font-bold text-gray-800">For the year ended {previousYear}</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((row, index) => {
                  const isBold = row.is_bold || row.bold || false;
                  const isTotal = row.is_total || row.total || false;
                  const indent = row.indent || 0;
                  const fontWeight = isBold ? 'font-bold' : 'font-normal';
                  const indentClass = indent > 0 ? `pl-${indent * 4}` : '';
                  
                  return (
                    <React.Fragment key={index}>
                      {isTotal && (
                        <tr>
                          <td colSpan="3" className="border-t-2 border-gray-400"></td>
                        </tr>
                      )}
                      <tr className={isTotal ? 'border-b-2 border-gray-400' : ''}>
                        <td className={`px-4 py-2 text-left ${fontWeight} text-gray-700 ${indentClass}`}>
                          {row.particulars || row.label || row.name}
                        </td>
                        <td className="px-4 py-2 text-right font-medium text-gray-800">
                          {formatCashFlowValue(row.current_year || row.current_value || row.value)}
                        </td>
                        <td className="px-4 py-2 text-right font-medium text-gray-800">
                          {formatCashFlowValue(row.previous_year || row.previous_value || row.previous)}
                        </td>
                      </tr>
                      {isTotal && (
                        <tr>
                          <td colSpan="3" className="border-b-2 border-gray-400"></td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      );
    }
    
    // Build rows array from report data
    const rows = [];
    
    // Helper to add a row
    const addRow = (particulars, currentValue, previousValue, isBold = false, isTotal = false, indent = 0) => {
      rows.push({ particulars, currentValue, previousValue, isBold, isTotal, indent });
    };
    
    // A. CASH FLOW FROM OPERATING ACTIVITIES
    if (reportData.operating_activities || reportData.operating) {
      addRow('A CASH FLOW FROM OPERATING ACTIVITIES', '', '', true, false, 0);
      
      const op = reportData.operating_activities || reportData.operating;
      
      // Profit before tax
      if (op.profit_before_tax !== undefined) {
        addRow('Profit before tax', op.profit_before_tax, op.previous_profit_before_tax || op.profit_before_tax_prev, false, false, 1);
      }
      
      // Adjustments for:
      if (op.adjustments) {
        addRow('Adjustments for:', '', '', true, false, 1);
        if (op.adjustments.depreciation) {
          addRow('Depreciation', op.adjustments.depreciation, op.adjustments.previous_depreciation || op.adjustments.depreciation_prev, false, false, 2);
        }
        if (op.adjustments.interest) {
          addRow('Interest', op.adjustments.interest, op.adjustments.previous_interest || op.adjustments.interest_prev, false, false, 2);
        }
        if (op.adjustments.other) {
          addRow('Other', op.adjustments.other, op.adjustments.previous_other || op.adjustments.other_prev, false, false, 2);
        }
      }
      
      // Operating Profit before Working Capital changes
      if (op.operating_profit_before_wc !== undefined) {
        addRow('Operating Profit before Working Capital changes', op.operating_profit_before_wc, op.previous_operating_profit_before_wc || op.operating_profit_before_wc_prev, true, true, 1);
      }
      
      // Changes in Working Capital
      if (op.working_capital_changes) {
        addRow('Changes in Working Capital', '', '', true, false, 1);
        const wc = op.working_capital_changes;
        if (wc.trade_receivables !== undefined) {
          addRow('Trade Receivables', wc.trade_receivables, wc.previous_trade_receivables || wc.trade_receivables_prev, false, false, 2);
        }
        if (wc.inventory !== undefined) {
          addRow('Inventory', wc.inventory, wc.previous_inventory || wc.inventory_prev, false, false, 2);
        }
        if (wc.trade_payables !== undefined) {
          addRow('Trade Payables', wc.trade_payables, wc.previous_trade_payables || wc.trade_payables_prev, false, false, 2);
        }
        if (wc.other !== undefined) {
          addRow('Other', wc.other, wc.previous_other || wc.other_prev, false, false, 2);
        }
      }
      
      // Cash generated / (used) in Operating Activities
      if (op.net_operating !== undefined || op.cash_generated !== undefined) {
        const netOp = op.net_operating || op.cash_generated;
        const prevNetOp = op.previous_net_operating || op.previous_cash_generated || op.net_operating_prev;
        addRow('Cash generated / (used) in Operating Activities', netOp, prevNetOp, true, true, 1);
      }
    }
    
    // B. CASH FLOW FROM INVESTING ACTIVITIES
    if (reportData.investing_activities || reportData.investing) {
      addRow('B CASH FLOW FROM INVESTING ACTIVITIES', '', '', true, false, 0);
      
      const inv = reportData.investing_activities || reportData.investing;
      
      if (inv.purchase_of_assets !== undefined) {
        addRow('Purchase of Assets', inv.purchase_of_assets, inv.previous_purchase_of_assets || inv.purchase_of_assets_prev, false, false, 1);
      }
      if (inv.sale_of_assets !== undefined) {
        addRow('Sale of Assets', inv.sale_of_assets, inv.previous_sale_of_assets || inv.sale_of_assets_prev, false, false, 1);
      }
      if (inv.investments !== undefined) {
        addRow('Investments', inv.investments, inv.previous_investments || inv.investments_prev, false, false, 1);
      }
      
      if (inv.net_investing !== undefined || inv.cash_used !== undefined) {
        const netInv = inv.net_investing || inv.cash_used;
        const prevNetInv = inv.previous_net_investing || inv.previous_cash_used || inv.net_investing_prev;
        addRow('Net Cash generated / (used) from Investing Activities', netInv, prevNetInv, true, true, 1);
      }
    }
    
    // C. CASH FLOW FROM FINANCING ACTIVITIES
    if (reportData.financing_activities || reportData.financing) {
      addRow('C CASH FLOW FROM FINANCING ACTIVITIES', '', '', true, false, 0);
      
      const fin = reportData.financing_activities || reportData.financing;
      
      if (fin.borrowings !== undefined) {
        addRow('Borrowings', fin.borrowings, fin.previous_borrowings || fin.borrowings_prev, false, false, 1);
      }
      if (fin.repayment !== undefined) {
        addRow('Repayment', fin.repayment, fin.previous_repayment || fin.repayment_prev, false, false, 1);
      }
      if (fin.equity !== undefined) {
        addRow('Equity', fin.equity, fin.previous_equity || fin.equity_prev, false, false, 1);
      }
      if (fin.dividends !== undefined) {
        addRow('Dividends', fin.dividends, fin.previous_dividends || fin.dividends_prev, false, false, 1);
      }
      
      if (fin.net_financing !== undefined || fin.cash_generated !== undefined) {
        const netFin = fin.net_financing || fin.cash_generated;
        const prevNetFin = fin.previous_net_financing || fin.previous_cash_generated || fin.net_financing_prev;
        addRow('Net Cash generated / (used) from Financing Activities', netFin, prevNetFin, true, true, 1);
      }
    }
    
    // NET INCREASE / (DECREASE) IN CASH AND CASH EQUIVALENTS
    if (reportData.net_cash_flow !== undefined) {
      addRow('NET INCREASE / (DECREASE) IN CASH AND CASH EQUIVALENTS', 
        reportData.net_cash_flow, 
        reportData.previous_net_cash_flow || reportData.net_cash_flow_prev, 
        true, true, 0);
    }
    
    // Cash and cash equivalents at the beginning of the year
    if (reportData.opening_balance !== undefined) {
      addRow('Cash and cash equivalents at the beginning of the year', 
        reportData.opening_balance, 
        reportData.previous_opening_balance || reportData.opening_balance_prev, 
        false, false, 0);
    }
    
    // Cash and cash equivalents at the end of the year
    if (reportData.closing_balance !== undefined) {
      addRow('Cash and cash equivalents at the end of the year', 
        reportData.closing_balance, 
        reportData.previous_closing_balance || reportData.closing_balance_prev, 
        true, true, 0);
    }
    
    // If no structured data, try to render as table
    if (rows.length === 0) {
      return renderTable(reportData);
    }
    
    return (
      <div className="bg-white rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="px-4 py-3 text-left font-bold text-gray-800">Particulars</th>
                <th className="px-4 py-3 text-right font-bold text-gray-800">For the year ended {currentYear}</th>
                <th className="px-4 py-3 text-right font-bold text-gray-800">For the year ended {previousYear}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const isSectionHeader = row.particulars && row.particulars.match(/^[A-C] /);
                const isSubtotal = row.isTotal && !isSectionHeader;
                const indentClass = row.indent > 0 ? `pl-${row.indent * 4}` : '';
                const fontWeight = row.isBold ? 'font-bold' : 'font-normal';
                
                return (
                  <React.Fragment key={index}>
                    {isSubtotal && (
                      <tr>
                        <td colSpan="3" className="border-t-2 border-gray-400"></td>
                      </tr>
                    )}
                    <tr className={row.isTotal ? 'border-b-2 border-gray-400' : ''}>
                      <td className={`px-4 py-2 text-left ${fontWeight} text-gray-700 ${indentClass}`}>
                        {row.particulars}
                      </td>
                      <td className="px-4 py-2 text-right font-medium text-gray-800">
                        {formatCashFlowValue(row.currentValue)}
                      </td>
                      <td className="px-4 py-2 text-right font-medium text-gray-800">
                        {formatCashFlowValue(row.previousValue)}
                      </td>
                    </tr>
                    {isSubtotal && (
                      <tr>
                        <td colSpan="3" className="border-b-2 border-gray-400"></td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderReportContent = (reportName, reportData) => {
    if (reportData.error) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 text-sm font-medium">Error: {reportData.error}</p>
        </div>
      );
    }
    
    // Special handling for accounting_ratios - use AccountingRatiosDisplay component
    if (reportName === 'accounting_ratios') {
      return <AccountingRatiosDisplay ratios={reportData} />;
    }
    
    // Special handling for profit_loss - display only table (no charts)
    if (reportName === 'profit_loss') {
      return (
        <div className="space-y-4">
          {Object.entries(reportData).map(([key, value]) => {
            if (key === 'error' || key === 'chart' || key === 'comparison_chart' || key === 'category_breakdown') return null;
            if (value === null || value === undefined) return null;
            
            if (Array.isArray(value)) {
              if (value.length === 0) return null;
              return (
                <div key={key} className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-700 mb-3 capitalize">{key.replace(/_/g, ' ')}</h4>
                  {renderTable(value)}
                </div>
              );
            }
            if (typeof value === 'object') {
              return (
                <div key={key} className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-700 mb-3 capitalize">{key.replace(/_/g, ' ')}</h4>
                  {renderTable(value)}
                </div>
              );
            }
            return (
              <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
                <span className="font-medium text-gray-900">
                  {typeof value === 'number' 
                    ? `₹${value.toLocaleString('en-IN')}` 
                    : typeof value === 'boolean'
                      ? value ? 'Yes' : 'No'
                      : String(value || '-')}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    
    // Special handling for cash_flow - display in financial statement format
    if (reportName === 'cash_flow') {
      return renderCashFlowStatement(reportData);
    }
    
    // Extract chart data at the beginning
    const chartData = extractChartData(reportData, reportName);
    
    // Debug: Log chart data extraction
    if (chartData.length > 0) {
      console.log(`ReportsViewer - Found ${chartData.length} chart(s) for ${reportName}:`, chartData);
    }

    // Check if reportData has entries/items/breakdown arrays
    if (reportData.entries && Array.isArray(reportData.entries)) {
      return renderTable(reportData.entries);
    }
    if (reportData.items && Array.isArray(reportData.items)) {
      return renderTable(reportData.items);
    }
    if (reportData.anomalies && Array.isArray(reportData.anomalies)) {
      return (
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-yellow-800 mb-2">Summary</h4>
            {reportData.summary && renderTable(reportData.summary)}
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Anomalies</h4>
            {renderTable(reportData.anomalies)}
          </div>
          {reportData.recommendations && reportData.recommendations.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Recommendations</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                {reportData.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }

    // Special handling for management report (trial balance) - only show Financial Analysis
    if (reportName.includes('management_report')) {
      const analysis = reportData.analysis || reportData.output || '';
      
      return (
        <div className="space-y-6">
          {/* Analysis Text */}
          {analysis ? (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="font-semibold text-gray-800 mb-4 text-lg">Financial Analysis</h4>
              <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                {analysis}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
              <p className="text-gray-500 text-sm">No financial analysis available.</p>
            </div>
          )}
        </div>
      );
    }

    // Special handling for equity movement statement
    if (reportName.includes('equity_movement_statement')) {
      // Try to get equity data from report, baseResult, or reportData structure
      const equityData = reportData.equity || (baseResult && baseResult.equity) || {};
      const openingEquity = reportData.opening_equity || (baseResult && baseResult.opening_equity) || 0;
      const shareCapital = equityData.share_capital || reportData.share_capital || (baseResult && baseResult.equity && baseResult.equity.share_capital) || 0;
      const reserves = equityData.reserves || reportData.reserves || (baseResult && baseResult.equity && baseResult.equity.reserves) || 0;
      const retainedEarnings = equityData.retained_earnings !== null && equityData.retained_earnings !== undefined 
        ? equityData.retained_earnings 
        : (reportData.retained_earnings !== null && reportData.retained_earnings !== undefined 
          ? reportData.retained_earnings 
          : (baseResult && baseResult.equity && baseResult.equity.retained_earnings !== null && baseResult.equity.retained_earnings !== undefined
            ? baseResult.equity.retained_earnings
            : 0));
      const closingEquity = equityData.total_equity || reportData.closing_equity || reportData.total_equity || (baseResult && baseResult.equity && baseResult.equity.total_equity) || 0;
      const movement = closingEquity - openingEquity;
      
      const equityTableData = [
        { field: 'Opening Equity', value: openingEquity },
        { field: 'Share Capital', value: shareCapital },
        { field: 'Reserves', value: reserves },
        { field: 'Retained Earnings', value: retainedEarnings },
        { field: 'Closing Equity', value: closingEquity },
        { field: 'Movement', value: movement }
      ];
      
      return (
        <div className="space-y-6">
          {/* Render charts first if available */}
          {chartData && chartData.length > 0 && (
            <div className="space-y-4 mb-6">
              {chartData.map((chart, idx) => (
                <div key={idx}>
                  {chart.type === 'comparison' && <ComparisonChart data={chart.data} title={chart.title} />}
                  {chart.type === 'category' && <CategoryBreakdownChart data={chart.data} title={chart.title} />}
                  {chart.type === 'auto' && <AutoChart data={chart.data} title={chart.title} />}
                </div>
              ))}
            </div>
          )}
          
          {/* Equity Movement Table */}
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-800 mb-4 text-lg">Equity Movement Statement</h4>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Field</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {equityTableData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{row.field}</td>
                      <td className="px-4 py-3 text-sm text-gray-900 text-right">
                        {typeof row.value === 'number' ? `₹${row.value.toLocaleString('en-IN')}` : row.value || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Render other equity details - only if there's meaningful data */}
          {equityData && Object.keys(equityData).length > 0 && (() => {
            const hasData = Object.values(equityData).some(v => {
              if (v === null || v === undefined) return false;
              if (Array.isArray(v) && v.length === 0) return false;
              if (typeof v === 'number' && v === 0) return false;
              if (typeof v === 'string' && v.trim() === '') return false;
              return true;
            });
            return hasData ? (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-800 mb-4 text-lg">Equity Details</h4>
                {renderNestedObject(equityData)}
              </div>
            ) : null;
          })()}
        </div>
      );
    }

    // Special handling for asset liability schedules
    if (reportName.includes('asset_liability_schedules')) {
      // Also check baseResult for asset/liability breakdown
      const assetBreakdown = reportData.asset_breakdown || 
                            (baseResult && baseResult.assets && baseResult.assets.asset_breakdown) ||
                            (baseResult && baseResult.dashboard && baseResult.dashboard.tables && baseResult.dashboard.tables.asset_breakdown);
      const liabilityBreakdown = reportData.liability_breakdown || 
                                 (baseResult && baseResult.liabilities && baseResult.liabilities.liability_breakdown) ||
                                 (baseResult && baseResult.dashboard && baseResult.dashboard.tables && baseResult.dashboard.tables.liability_breakdown);
      
      // Add breakdown charts if available
      const allChartData = [...chartData];
      if (assetBreakdown && Array.isArray(assetBreakdown) && assetBreakdown.length > 0) {
        allChartData.push({ type: 'auto', data: assetBreakdown, title: 'Asset Breakdown' });
      }
      if (liabilityBreakdown && Array.isArray(liabilityBreakdown) && liabilityBreakdown.length > 0) {
        allChartData.push({ type: 'auto', data: liabilityBreakdown, title: 'Liability Breakdown' });
      }
      
      return (
        <div className="space-y-6">
          {/* Render charts first if available */}
          {allChartData && allChartData.length > 0 && (
            <div className="space-y-4 mb-6">
              {allChartData.map((chart, idx) => (
                <div key={idx}>
                  {chart.type === 'comparison' && <ComparisonChart data={chart.data} title={chart.title} />}
                  {chart.type === 'category' && <CategoryBreakdownChart data={chart.data} title={chart.title} />}
                  {chart.type === 'auto' && <AutoChart data={chart.data} title={chart.title} />}
                </div>
              ))}
            </div>
          )}
          
          {Object.entries(reportData).map(([key, value]) => {
            if (key === 'error' || key === 'chart' || key === 'comparison_chart' || key === 'category_breakdown' || 
                key === 'asset_breakdown' || key === 'liability_breakdown') return null;
            if (value === null || value === undefined) return null;
            
            // Skip zero values and empty arrays
            if (typeof value === 'number' && value === 0) return null;
            if (Array.isArray(value) && value.length === 0) return null;
            if (typeof value === 'string' && value.trim() === '') return null;
            
            // For objects, check if they have meaningful data
            if (typeof value === 'object' && !Array.isArray(value)) {
              const hasData = Object.values(value).some(v => {
                if (v === null || v === undefined) return false;
                if (Array.isArray(v) && v.length === 0) return false;
                if (typeof v === 'number' && v === 0) return false;
                if (typeof v === 'string' && v.trim() === '') return false;
                return true;
              });
              if (!hasData) return null;
            }
            
            return (
              <div key={key} className="bg-white border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-800 mb-4 text-lg capitalize">{key.replace(/_/g, ' ')}</h4>
                {renderTable(value)}
              </div>
            );
          })}
        </div>
      );
    }

    // Determine report type and render accordingly
    if (reportName.includes('statement') || reportName.includes('summary') || reportName.includes('report') || reportName.includes('schedule')) {
      // Text-based reports with charts
      return (
        <div className="space-y-4">
          {/* Render charts first if available */}
          {chartData && chartData.length > 0 && (
            <div className="space-y-4 mb-6">
              {chartData.map((chart, idx) => (
                <div key={idx}>
                  {chart.type === 'comparison' && <ComparisonChart data={chart.data} title={chart.title} />}
                  {chart.type === 'category' && <CategoryBreakdownChart data={chart.data} title={chart.title} />}
                  {chart.type === 'auto' && <AutoChart data={chart.data} title={chart.title} />}
                </div>
              ))}
            </div>
          )}
          
          {Object.entries(reportData).map(([key, value]) => {
            if (key === 'error' || key === 'chart' || key === 'comparison_chart' || key === 'category_breakdown') return null;
            if (value === null || value === undefined) return null;
            
            if (Array.isArray(value)) {
              if (value.length === 0) return null;
              
              // Check if array has chartable data
              const firstItem = value[0];
              const hasChartableData = typeof firstItem === 'object' && firstItem !== null && 
                                      Object.values(firstItem).some(v => typeof v === 'number' && v !== 0);
              
              return (
                <div key={key} className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-700 mb-3 capitalize">{key.replace(/_/g, ' ')}</h4>
                  {/* Try to render chart for this array if it has numeric data */}
                  {hasChartableData && (
                    <div className="mb-4">
                      <AutoChart data={value} title={`${key.replace(/_/g, ' ')} Visualization`} />
                    </div>
                  )}
                  {renderTable(value)}
                </div>
              );
            }
            if (typeof value === 'object') {
              return (
                <div key={key} className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-700 mb-3 capitalize">{key.replace(/_/g, ' ')}</h4>
                  {renderTable(value)}
                </div>
              );
            }
            return (
              <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-600 capitalize">{key.replace(/_/g, ' ')}:</span>
                <span className="font-medium text-gray-900">
                  {typeof value === 'number' 
                    ? `₹${value.toLocaleString('en-IN')}` 
                    : typeof value === 'boolean'
                      ? value ? 'Yes' : 'No'
                      : String(value || '-')}
                </span>
              </div>
            );
          })}
        </div>
      );
    }

    if (reportName.includes('chart') || reportName.includes('trend') || reportName.includes('breakdown')) {
      // Chart-based reports
      return (
        <div className="space-y-4">
          {chartData.length > 0 ? (
            chartData.map((chart, idx) => (
              <div key={idx}>
                {chart.type === 'comparison' && <ComparisonChart data={chart.data} title={chart.title} />}
                {chart.type === 'category' && <CategoryBreakdownChart data={chart.data} title={chart.title} />}
                {chart.type === 'auto' && <AutoChart data={chart.data} title={chart.title} />}
              </div>
            ))
          ) : (
            <AutoChart data={reportData} title={reportName.replace(/_/g, ' ')} />
          )}
          {renderTable(reportData)}
        </div>
      );
    }

    // Default: render with charts if available, then table
    return (
      <div className="space-y-4">
        {chartData.length > 0 && (
          <div className="space-y-4 mb-6">
            {chartData.map((chart, idx) => (
              <div key={idx}>
                {chart.type === 'comparison' && <ComparisonChart data={chart.data} title={chart.title} />}
                {chart.type === 'category' && <CategoryBreakdownChart data={chart.data} title={chart.title} />}
                {chart.type === 'auto' && <AutoChart data={chart.data} title={chart.title} />}
              </div>
            ))}
          </div>
        )}
        {renderTable(reportData)}
      </div>
    );
  };

  const getReportIcon = (reportName) => {
    if (reportName.includes('ledger') || reportName.includes('entries')) return <Table className="w-5 h-5" />;
    if (reportName.includes('chart') || reportName.includes('trend')) return <BarChart3 className="w-5 h-5" />;
    if (reportName.includes('breakdown') || reportName.includes('summary')) return <PieChart className="w-5 h-5" />;
    if (reportName.includes('analysis') || reportName.includes('report')) return <TrendingUp className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const reportNames = {
    // Bank Statement
    'cash_flow_statement': 'Cash Flow Statement',
    'ledger_entries': 'Ledger Entries',
    'payment_receipt_summary': 'Payment & Receipt Summary',
    'anomaly_suspicious_transaction_report': 'Anomaly & Suspicious Transaction Report',
    'bank_reconciliation': 'Bank Reconciliation Sheet',
    
    // GST Return
    'gst_reconciliation': 'GST Reconciliation Sheet',
    'itc_utilization_report': 'ITC Utilization Report',
    'output_vs_input_tax_summary': 'Output vs Input Tax Summary',
    'gst_liability_statement': 'GST Liability Statement',
    'gstr_vs_invoice_match_report': 'GSTR vs Invoice Match Report',
    
    // Invoice
    'sales_ledger': 'Sales Ledger',
    'customer_outstanding_summary': 'Customer Outstanding Summary',
    'gst_breakdown': 'GST Breakdown',
    'invoice_aging': 'Invoice Aging',
    'payment_due_summary': 'Payment Due Summary',
    
    // Purchase Order
    'vendor_ledger': 'Vendor Ledger',
    'purchase_summary': 'Purchase Summary',
    'category_spend_report': 'Category Spend Report',
    'po_vs_invoice_matching': 'PO vs Invoice Matching',
    'payables_summary': 'Payables Summary',
    
    // Salary Slip
    'salary_summary': 'Salary Summary',
    'allowances_deductions_report': 'Allowances & Deductions Report',
    'pf_esi_tds_summary': 'PF/ESI/TDS Summary',
    'employee_cost_report': 'Employee Cost Report',
    'payroll_journal_entries': 'Payroll Journal Entries',
    
    // Profit & Loss
    'profitability_summary': 'Profitability Summary',
    'revenue_vs_expense_analysis': 'Revenue vs Expense Analysis',
    'margin_kpis': 'Margin KPIs',
    'operating_vs_non_operating_split': 'Operating vs Non-Operating Split',
    'period_wise_profit_trend': 'Period-wise Profit Trend',
    
    // Trial Balance
    'profit_loss': 'Profit & Loss',
    'balance_sheet': 'Balance Sheet',
    'cash_flow': 'Cash Flow',
    'accounting_ratios': 'Accounting Ratios',
    'management_report': 'Management Report',
    
    // Balance Sheet
    'asset_liability_schedules': 'Asset & Liability Schedules',
    'net_worth_statement': 'Net Worth Statement',
    'solvency_liquidity_summary': 'Solvency & Liquidity Summary',
    'equity_movement_statement': 'Equity Movement Statement',
    'financial_position_report': 'Financial Position Report',
    
    // Audit Papers
    'audit_ready_summary': 'Audit-Ready Summary',
    'supporting_schedules': 'Supporting Schedules',
    'adjustment_notes': 'Adjustment Notes',
    'working_papers': 'Working Papers',
    'final_audit_pack': 'Final Audit Pack',
    
    // Agreement/Contract
    'contract_summary': 'Contract Summary',
    'key_clause_extraction': 'Key Clause Extraction',
    'risk_obligation_analysis': 'Risk & Obligation Analysis',
    'term_compliance_summary': 'Term Compliance Summary',
    'contract_analysis': 'Contract Analysis'
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Generated Reports</h2>
          <p className="text-sm text-gray-500 mt-1">Click on any report to view details</p>
        </div>
        
        <div className="divide-y divide-gray-200">
          {(() => {
            // Get expected reports for this document type - only show these
            const expectedReports = getExpectedReports(documentType);
            
            // Filter to only show expected reports
            const filteredReports = Object.entries(reports).filter(([reportName]) => 
              expectedReports.includes(reportName)
            );
            
            if (filteredReports.length === 0) {
              return (
                <div className="p-4 text-center text-gray-500">
                  No reports available for this document type.
                </div>
              );
            }
            
            return filteredReports.map(([reportName, reportData]) => {
              const isExpanded = expandedReports[reportName];
              const displayName = reportNames[reportName] || reportName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              
              return (
                <div key={reportName} className="transition-colors hover:bg-gray-50">
                  <button
                    onClick={() => toggleReport(reportName)}
                    className="w-full flex items-center justify-between p-4 text-left"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="text-blue-600">
                        {getReportIcon(reportName)}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{displayName}</h3>
                        <p className="text-sm text-gray-500">
                          {reportData.error ? 'Error generating report' : 'Click to view details'}
                        </p>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  
                  {isExpanded && (
                    <div className="px-4 pb-4 border-t bg-gray-50">
                      <div className="mt-4 bg-white rounded-lg p-4 shadow-sm">
                        {renderReportContent(reportName, reportData)}
                      </div>
                    </div>
                  )}
                </div>
              );
            });
          })()}
        </div>
      </div>
    </div>
  );
};

export default ReportsViewer;

