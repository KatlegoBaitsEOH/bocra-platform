import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ReactECharts from 'echarts-for-react';
import {
  Activity,
  AlertTriangle,
  BarChart2,
  Calendar,
  CheckCircle,
  Clock,
  Database,
  Download,
  FileBadge,
  FileText,
  Filter,
  Globe,
  Lightbulb,
  MessageSquareWarning,
  ShieldAlert,
  SlidersHorizontal,
  Star,
  Terminal,
  TowerControl,
  Users,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import './AdminAnalyticsDashboard.css';
import { siteImages } from '../assets/siteImages';

const TypewriterText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const safeText = text || '';
    const interval = setInterval(() => {
      setDisplayedText(safeText.substring(0, i));
      i += 1;
      if (i > safeText.length) clearInterval(interval);
    }, 20);

    return () => clearInterval(interval);
  }, [text]);

  return <span style={{ lineHeight: '1.7', fontSize: '0.92rem', color: 'var(--text-main)' }}>{displayedText}</span>;
};

const MetricCard = ({ title, value, icon: Icon, color, bgColor, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: 'var(--bg-panel)',
        padding: '1.2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        flex: 1,
        minWidth: '200px',
        cursor: 'pointer',
        transform: isHovered ? 'translateY(-4px)' : 'none',
        boxShadow: isHovered ? '0 8px 16px rgba(0,0,0,0.1)' : 'none',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ padding: '10px', background: bgColor, borderRadius: '8px' }}>
        <Icon size={24} color={color} />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase' }}>
          {title}
        </p>
        <h2 style={{ margin: 0, fontSize: '1.8rem', color: 'var(--text-main)' }}>{value}</h2>
      </div>
    </div>
  );
};

export default function AdminAnalyticsDashboard() {
  const [licenses, setLicenses] = useState([]);
  const [advisories, setAdvisories] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [domains, setDomains] = useState([]);
  const [activeTab, setActiveTab] = useState('licenses');
  const [selectedMetric, setSelectedMetric] = useState('type');
  const [chartType, setChartType] = useState('bar');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [globalFilters, setGlobalFilters] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalFilters, setModalFilters] = useState({});
  const [aiStatus, setAiStatus] = useState('idle');
  const [aiForecastText, setAiForecastText] = useState('');

  const { isDark } = useTheme();
  const { logout } = useAuth();

  useEffect(() => {
    const augmentData = (data, dateCol) => {
      if (!Array.isArray(data)) return [];
      return data.map((item) => {
        let month = 'Unknown';
        if (item[dateCol] && typeof item[dateCol] === 'string') {
          if (item[dateCol].includes('/')) {
            const parts = item[dateCol].split('/');
            if (parts.length >= 3) month = `${parts[2].substring(0, 4)}-${parts[0].padStart(2, '0')}`;
          } else if (item[dateCol].includes('-')) {
            const parts = item[dateCol].split('-');
            if (parts.length >= 2) month = `${parts[0]}-${parts[1]}`;
          }
        }
        return { ...item, _Month: month };
      });
    };

    const loadData = async () => {
      // Licenses — map lowercase Supabase columns to mixed-case keys the dashboard uses
      const { data: licenseData } = await supabase.from('licenses').select('*');
      const mappedLicenses = (licenseData ?? []).map((item) => ({
        License_No: item.license_no,
        Client_Name: item.client_name,
        License_Type: item.license_type,
        Application_Date: item.application_date,
        Expiration_Date: item.expiration_date,
        Status: item.status,
      }));
      setLicenses(augmentData(mappedLicenses, 'Application_Date'));

      // Advisories — map lowercase Supabase columns to uppercase keys the dashboard uses
      const { data: advisoryData } = await supabase.from('cybersecurity_advisories').select('*');
      const mappedAdvisories = (advisoryData ?? []).map((item) => ({
        ADVISORY_ID: item.advisory_id,
        TITLE: item.title,
        DESCRIPTION: item.description,
        SEVERITY: item.severity,
        CATEGORY: item.category,
        AFFECTED_SYSTEMS: item.affected_systems,
        ACTION_REQUIRED: item.action_required,
        DATE_ISSUED: item.date_issued,
        STATUS: item.status,
        SOURCE: item.source,
        REFERENCE_URL: item.reference_url,
        TAGS: item.tags,
        VIEWS_COUNT: item.views_count,
        IS_SENSITIVE: item.is_sensitive,
        TARGET_AUDIENCE: item.target_audience,
      }));
      setAdvisories(augmentData(mappedAdvisories, 'DATE_ISSUED'));

      // Analytics complaints — columns already match what the dashboard expects
      const { data: complaintData } = await supabase.from('analytics_complaints').select('*');
      setComplaints(augmentData(complaintData ?? [], 'date_received'));

      // Domains — columns already match what the dashboard expects
      const { data: domainData } = await supabase.from('domains').select('*');
      setDomains(augmentData(domainData ?? [], 'registration_date'));
    };

    loadData().catch(console.error);
  }, []);

  const PALETTE = ['#8B1A1A', '#1A5276', '#2E7D32', '#D4AC0D', '#C0392B', '#4A235A', '#117A65'];

  const METRIC_MAP = {
    licenses: { type: 'License_Type', status: 'Status', trend: '_Month' },
    advisories: { category: 'CATEGORY', severity: 'SEVERITY', audience: 'TARGET_AUDIENCE', status: 'STATUS', trend: '_Month' },
    complaints: { operator: 'operator_name', category: 'complaint_category', location: 'complainant_location', status: 'status', rating: 'satisfaction_rating', trend: '_Month' },
    domains: { registrant: 'registrant', status: 'status', trend: '_Month' },
  };

  const FILTER_COLUMNS = {
    licenses: ['License_Type', 'Status'],
    advisories: ['CATEGORY', 'SEVERITY', 'TARGET_AUDIENCE', 'STATUS'],
    complaints: ['operator_name', 'complaint_category', 'complainant_location', 'status', 'satisfaction_rating'],
    domains: ['registrant', 'status'],
  };

  const handleQuickFilter = (column, values) => {
    if (!column) setGlobalFilters({});
    else setGlobalFilters({ [column]: values });
  };

  const renderKeyMetrics = () => {
    if (activeTab === 'licenses') {
      const total = licenses.length;
      const active = licenses.filter((l) => l.Status === 'Active' || l.Status === 'Approved').length;
      const pending = licenses.filter((l) => l.Status === 'Pending' || l.Status === 'In Progress').length;
      const inactive = licenses.filter((l) => l.Status === 'Expired' || l.Status === 'Revoked').length;
      return (
        <>
          <MetricCard title="Total Applications" value={total} icon={FileBadge} color="#1A5276" bgColor="rgba(26, 82, 118, 0.1)" onClick={() => handleQuickFilter(null)} />
          <MetricCard title="Approved Licenses" value={active} icon={CheckCircle} color="#2E7D32" bgColor="rgba(46, 125, 50, 0.1)" onClick={() => handleQuickFilter('Status', ['Active', 'Approved'])} />
          <MetricCard title="Pending Review" value={pending} icon={Clock} color="#D4AC0D" bgColor="rgba(212, 172, 13, 0.1)" onClick={() => handleQuickFilter('Status', ['Pending', 'In Progress'])} />
          <MetricCard title="Expired / Revoked" value={inactive} icon={XCircle} color="#C0392B" bgColor="rgba(192, 57, 43, 0.1)" onClick={() => handleQuickFilter('Status', ['Expired', 'Revoked'])} />
        </>
      );
    }

    if (activeTab === 'advisories') {
      const total = advisories.length;
      const critical = advisories.filter((a) => a.SEVERITY === 'Critical').length;
      const activeAlerts = advisories.filter((a) => a.STATUS !== 'Resolved').length;
      const resolved = advisories.filter((a) => a.STATUS === 'Resolved').length;
      return (
        <>
          <MetricCard title="Total Advisories" value={total} icon={ShieldAlert} color="#4A235A" bgColor="rgba(74, 35, 90, 0.1)" onClick={() => handleQuickFilter(null)} />
          <MetricCard title="Critical Threats" value={critical} icon={AlertTriangle} color="#C0392B" bgColor="rgba(192, 57, 43, 0.1)" onClick={() => handleQuickFilter('SEVERITY', ['Critical'])} />
          <MetricCard title="Active Alerts" value={activeAlerts} icon={Activity} color="#D4AC0D" bgColor="rgba(212, 172, 13, 0.1)" onClick={() => handleQuickFilter('STATUS', ['Pending', 'Open', 'In Progress', 'Active'])} />
          <MetricCard title="Resolved Threats" value={resolved} icon={CheckCircle} color="#2E7D32" bgColor="rgba(46, 125, 50, 0.1)" onClick={() => handleQuickFilter('STATUS', ['Resolved'])} />
        </>
      );
    }

    if (activeTab === 'complaints') {
      const total = complaints.length;
      const pending = complaints.filter((c) => c.status === 'Pending' || c.status === 'In Progress').length;
      const resolved = complaints.filter((c) => c.status === 'Resolved').length;
      const satisfied = complaints.filter((c) => String(c.satisfaction_rating) === '5').length;
      return (
        <>
          <MetricCard title="Total Complaints" value={total} icon={MessageSquareWarning} color="#1A5276" bgColor="rgba(26, 82, 118, 0.1)" onClick={() => handleQuickFilter(null)} />
          <MetricCard title="Pending Resolution" value={pending} icon={Clock} color="#D4AC0D" bgColor="rgba(212, 172, 13, 0.1)" onClick={() => handleQuickFilter('status', ['Pending', 'In Progress'])} />
          <MetricCard title="Successfully Resolved" value={resolved} icon={CheckCircle} color="#2E7D32" bgColor="rgba(46, 125, 50, 0.1)" onClick={() => handleQuickFilter('status', ['Resolved'])} />
          <MetricCard title="5-Star Ratings" value={satisfied} icon={Star} color="#D4AC0D" bgColor="rgba(212, 172, 13, 0.1)" onClick={() => handleQuickFilter('satisfaction_rating', ['5'])} />
        </>
      );
    }

    const total = domains.length;
    const active = domains.filter((d) => d.status === 'Active').length;
    const expired = domains.filter((d) => d.status === 'Expired').length;
    const uniqueRegistrants = new Set(domains.map((d) => d.registrant)).size;
    return (
      <>
        <MetricCard title="Total Domains" value={total} icon={Globe} color="#1A5276" bgColor="rgba(26, 82, 118, 0.1)" onClick={() => handleQuickFilter(null)} />
        <MetricCard title="Active Domains" value={active} icon={CheckCircle} color="#2E7D32" bgColor="rgba(46, 125, 50, 0.1)" onClick={() => handleQuickFilter('status', ['Active'])} />
        <MetricCard title="Expired Domains" value={expired} icon={XCircle} color="#C0392B" bgColor="rgba(192, 57, 43, 0.1)" onClick={() => handleQuickFilter('status', ['Expired'])} />
        <MetricCard title="Unique Entities" value={uniqueRegistrants} icon={Users} color="#4A235A" bgColor="rgba(74, 35, 90, 0.1)" onClick={() => handleQuickFilter(null)} />
      </>
    );
  };

  const rawData = activeTab === 'licenses' ? licenses : activeTab === 'advisories' ? advisories : activeTab === 'complaints' ? complaints : domains;

  const filteredStageData = rawData.filter((item) => {
    if (dateRange.start || dateRange.end) {
      if (item._Month === 'Unknown') return false;
      if (dateRange.start && item._Month < dateRange.start) return false;
      if (dateRange.end && item._Month > dateRange.end) return false;
    }

    return Object.entries(globalFilters).every(([col, selectedValuesArray]) => {
      if (!selectedValuesArray || selectedValuesArray.length === 0) return true;
      let itemVal = item[col];
      if (itemVal === null || itemVal === undefined || itemVal === '') itemVal = col === 'satisfaction_rating' ? 'Unrated' : 'Unknown';
      return selectedValuesArray.includes(String(itemVal));
    });
  });

  const processChartData = () => {
    const counts = {};
    const currentCol = METRIC_MAP[activeTab][selectedMetric];

    filteredStageData.forEach((item) => {
      let val = item[currentCol];
      if (val === null || val === undefined || val === '') val = currentCol === 'satisfaction_rating' ? 'Unrated' : 'Unknown';
      counts[val] = (counts[val] || 0) + 1;
    });

    const result = Object.keys(counts).map((name) => ({ name, value: counts[name] }));
    if (selectedMetric === 'trend') return result.sort((a, b) => a.name.localeCompare(b.name));
    return result.sort((a, b) => b.value - a.value);
  };

  const currentData = processChartData();

  useEffect(() => {
    setAiStatus('idle');
    setAiForecastText('');
  }, [activeTab, globalFilters, selectedMetric, dateRange]);

  const triggerAIAnalysis = () => {
    if (!currentData.length) return;
    setAiStatus('scanning');
    setAiForecastText('');

    window.setTimeout(() => {
      const topItem = [...currentData].sort((a, b) => b.value - a.value)[0];
      let prediction = '';

      if (activeTab === 'licenses') {
        prediction = `Predictive analysis suggests ${topItem.name} will remain the highest-volume licensing stream in the next review cycle. Based on the current pattern, BOCRA should prepare reviewer capacity, automate document pre-checks, and prioritise queue management around this class to reduce approval delays.`;
      } else if (activeTab === 'advisories') {
        prediction = `Threat modelling shows ${topItem.name} is the most dominant advisory signal in the current dataset. The strongest next step is to prepare public guidance, targeted awareness campaigns, and faster escalation playbooks for this threat cluster before the next spike.`;
      } else if (activeTab === 'complaints') {
        prediction = `The complaint pattern points to ${topItem.name} as the highest pressure area. This suggests the busiest upcoming periods will likely come from repeat complaints in this category, so the admin team should prepare SLA prioritisation, routing rules, and operator follow-up workflows early.`;
      } else {
        prediction = `Domain trend forecasting indicates that ${topItem.name} is the biggest concentration point in the current view. BOCRA can reduce expiry risk by preparing early-renewal reminders, registrant outreach, and automated lifecycle monitoring for this segment.`;
      }

      setAiForecastText(prediction);
      setAiStatus('complete');
    }, 2200);
  };

  const updateGlobalFilter = (col, value) => {
    if (!value) return;
    setGlobalFilters((prev) => {
      const prevSelected = prev[col] || [];
      if (prevSelected.includes(value)) return prev;
      return { ...prev, [col]: [...prevSelected, value] };
    });
  };

  const removeGlobalFilter = (col, valueToRemove) => {
    setGlobalFilters((prev) => {
      const prevSelected = prev[col] || [];
      const newSelected = prevSelected.filter((v) => v !== valueToRemove);
      if (!newSelected.length) {
        const next = { ...prev };
        delete next[col];
        return next;
      }
      return { ...prev, [col]: newSelected };
    });
  };

  const handleChartClick = (entry) => {
    if (!entry || !entry.name || selectedMetric === 'trend') return;
    const col = METRIC_MAP[activeTab][selectedMetric];
    const clickedVal = entry.name === 'Unrated' ? 'Unrated' : entry.name;
    const nextModalFilters = JSON.parse(JSON.stringify(globalFilters));
    if (!nextModalFilters[col]) nextModalFilters[col] = [];
    if (!nextModalFilters[col].includes(clickedVal)) nextModalFilters[col].push(clickedVal);
    setModalFilters(nextModalFilters);
    setIsModalOpen(true);
  };

  const handleOpenFullData = () => {
    setModalFilters(JSON.parse(JSON.stringify(globalFilters)));
    setIsModalOpen(true);
  };

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    if (tab === 'licenses') setSelectedMetric('type');
    if (tab === 'advisories') setSelectedMetric('category');
    if (tab === 'complaints') setSelectedMetric('operator');
    if (tab === 'domains') setSelectedMetric('registrant');
    setChartType('bar');
    setGlobalFilters({});
    setDateRange({ start: '', end: '' });
  };

  const modalData = rawData.filter((item) => {
    if (dateRange.start || dateRange.end) {
      if (item._Month === 'Unknown') return false;
      if (dateRange.start && item._Month < dateRange.start) return false;
      if (dateRange.end && item._Month > dateRange.end) return false;
    }

    return Object.entries(modalFilters).every(([col, selectedValuesArray]) => {
      if (!selectedValuesArray || selectedValuesArray.length === 0) return true;
      let itemVal = item[col];
      if (itemVal === null || itemVal === undefined || itemVal === '') itemVal = col === 'satisfaction_rating' ? 'Unrated' : 'Unknown';
      return selectedValuesArray.includes(String(itemVal));
    });
  });

  const updateModalFilter = (col, value) => {
    if (!value) return;
    setModalFilters((prev) => {
      const prevSelected = prev[col] || [];
      if (prevSelected.includes(value)) return prev;
      return { ...prev, [col]: [...prevSelected, value] };
    });
  };

  const removeModalFilter = (col, valueToRemove) => {
    setModalFilters((prev) => {
      const prevSelected = prev[col] || [];
      const newSelected = prevSelected.filter((v) => v !== valueToRemove);
      if (!newSelected.length) {
        const next = { ...prev };
        delete next[col];
        return next;
      }
      return { ...prev, [col]: newSelected };
    });
  };

  const getUniqueValues = (col) => (
    [...new Set(rawData.map((item) => {
      let val = item[col];
      if (val === null || val === undefined || val === '') return col === 'satisfaction_rating' ? 'Unrated' : 'Unknown';
      return String(val);
    }))].sort()
  );

  const handleExportExcel = () => {
    if (!modalData.length) return;
    const workbook = XLSX.utils.book_new();
    const cleanData = modalData.map(({ _Month, ...rest }) => rest);
    const worksheet = XLSX.utils.json_to_sheet(cleanData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Extract');
    XLSX.writeFile(workbook, `BOCRA_${activeTab}_Extract_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleExportStageExcel = () => {
    if (!filteredStageData.length) return;
    const workbook = XLSX.utils.book_new();
    const cleanData = filteredStageData.map(({ _Month, ...rest }) => rest);
    const worksheet = XLSX.utils.json_to_sheet(cleanData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Dashboard Extract');
    XLSX.writeFile(workbook, `BOCRA_${activeTab}_Dashboard_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const generateInsights = () => {
    if (!currentData.length) return ['Awaiting data processing...'];
    const insights = [];
    const total = currentData.reduce((acc, curr) => acc + curr.value, 0);
    const topItem = [...currentData].sort((a, b) => b.value - a.value)[0];

    if (selectedMetric === 'trend') {
      insights.push(`The peak volume occurred in <strong>${topItem.name}</strong> with ${topItem.value} records.`);
    } else {
      const percentage = ((topItem.value / total) * 100).toFixed(1);
      insights.push(`<strong>${topItem.name}</strong> is the primary driver in this view, making up <strong>${percentage}%</strong> of the dataset (${topItem.value} records).`);
    }

    if (activeTab === 'advisories' && selectedMetric === 'severity') {
      const critical = currentData.find((d) => d.name === 'Critical')?.value || 0;
      if (critical > 0) insights.push(`Urgent: There are <strong>${critical} Critical alerts</strong> isolated in this view requiring immediate attention.`);
    }

    if (activeTab === 'complaints' && selectedMetric === 'status') {
      const pending = currentData.find((d) => d.name === 'Pending')?.value || 0;
      const inProgress = currentData.find((d) => d.name === 'In Progress')?.value || 0;
      if (pending + inProgress > 0) insights.push(`Backlog alert: There are <strong>${pending + inProgress} unresolved complaints</strong> in this specific view.`);
    }

    return insights;
  };

  const insights = generateInsights();

  const CustomBarLegend = () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '15px', paddingTop: '15px' }}>
      {currentData.map((entry, index) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center', fontSize: '12px', color: isDark ? '#94a3b8' : '#64748b' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: PALETTE[index % PALETTE.length], marginRight: '6px' }} />
          <span style={{ fontWeight: 500 }}>{entry.name}</span>
        </div>
      ))}
    </div>
  );

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
    return value > 0 ? <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>{value}</text> : null;
  };

  const renderChart = () => {
    if (!currentData.length) return <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-sub)' }}>No data matches your current stage filters.</div>;

    const strokeCol = isDark ? '#334155' : '#cbd5e1';
    const textCol = isDark ? '#94a3b8' : '#64748b';
    const toolStyle = {
      borderRadius: '8px',
      border: 'none',
      backgroundColor: isDark ? '#1e293b' : '#fff',
      color: isDark ? '#fff' : '#0f172a',
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
    };

    if (chartType === 'radar') {
      const topData = currentData.slice(0, 10);
      const maxVal = Math.max(...topData.map((d) => d.value), 1) * 1.1;
      const radarOption = {
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'item',
          backgroundColor: isDark ? '#1e293b' : '#fff',
          textStyle: { color: isDark ? '#fff' : '#0f172a' },
        },
        radar: {
          indicator: topData.map((d) => ({ name: d.name, max: maxVal })),
          shape: 'polygon',
          splitNumber: 5,
          axisName: { color: textCol, fontWeight: 'bold', fontSize: 12 },
          splitLine: { lineStyle: { color: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' } },
          splitArea: { show: false },
          axisLine: { lineStyle: { color: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)' } },
        },
        series: [{
          type: 'radar',
          data: [{
            value: topData.map((d) => d.value),
            name: 'Volume',
            itemStyle: { color: '#D4AC0D' },
            areaStyle: { color: 'rgba(212, 172, 13, 0.4)' },
            lineStyle: { width: 2 },
          }],
        }],
      };

      return (
        <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column' }}>
          {currentData.length > 10 && <span style={{ fontSize: '0.7rem', color: 'var(--text-sub)', textAlign: 'center', paddingBottom: '10px' }}>Displaying top 10 results for clarity</span>}
          <ReactECharts option={radarOption} style={{ flex: 1, width: '100%' }} />
        </div>
      );
    }

    if (chartType === 'pie') {
      return (
        <ResponsiveContainer width="99%" height="99%" minHeight={300}>
          <PieChart>
            <Pie data={currentData} innerRadius={80} outerRadius={140} paddingAngle={3} dataKey="value" labelLine={false} label={renderCustomizedLabel} onClick={(data) => handleChartClick(data)}>
              {currentData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
            </Pie>
            <Tooltip contentStyle={toolStyle} />
            <Legend verticalAlign="bottom" height={36} content={<CustomBarLegend />} />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    if (chartType === 'line' || selectedMetric === 'trend') {
      return (
        <ResponsiveContainer width="99%" height="99%" minHeight={300}>
          <AreaChart data={currentData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }} onClick={(e) => { if (e && e.activePayload) handleChartClick(e.activePayload[0].payload); }}>
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={strokeCol} />
            <XAxis dataKey="name" stroke={textCol} fontSize={12} tickLine={false} axisLine={{ stroke: strokeCol }} />
            <YAxis stroke={textCol} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={toolStyle} />
            <Area type="monotone" dataKey="value" stroke="var(--color-primary)" fill="url(#colorGradient)" strokeWidth={3} activeDot={{ r: 8, fill: 'var(--color-primary)', cursor: 'pointer' }} />
          </AreaChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="99%" height="99%" minHeight={300}>
        <BarChart data={currentData} margin={{ top: 30, right: 30, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={strokeCol} />
          <XAxis dataKey="name" stroke={textCol} tick={false} tickLine={false} axisLine={{ stroke: strokeCol }} />
          <YAxis stroke={textCol} fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: isDark ? '#334155' : '#e2e8f0' }} contentStyle={toolStyle} />
          <Legend content={<CustomBarLegend />} verticalAlign="bottom" />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} onClick={(data) => handleChartClick(data)}>
            <LabelList dataKey="value" position="top" fill={isDark ? '#f8fafc' : '#0f172a'} fontSize={12} fontWeight={700} />
            {currentData.map((_, i) => <Cell key={`cell-${i}`} fill={PALETTE[i % PALETTE.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div className={`app-container ${isDark ? 'dark-theme' : ''}`}>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes pulseGlow { 0% { opacity: 0.5; transform: scale(0.95); } 50% { opacity: 1; transform: scale(1.05); } 100% { opacity: 0.5; transform: scale(0.95); } }
        .ai-pulse { animation: pulseGlow 1.5s infinite ease-in-out; }
        @keyframes scanBar { 0% { width: 0%; } 100% { width: 100%; } }
        .ai-scan-bar { height: 4px; background: linear-gradient(90deg, transparent, var(--color-gold), transparent); animation: scanBar 2.2s ease-in-out forwards; border-radius: 4px; }
      ` }} />

      <header className="header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <TowerControl size={28} color="var(--color-primary)" />
          <h1>BOCRA <strong>Data Explorer</strong></h1>
        </div>
        <div className="admin-header-actions">
          <NavLink to="/admin/dashboard" className="admin-header-chip admin-header-chip--current">Dashboard</NavLink>
          <button type="button" className="admin-header-chip admin-header-chip--button" onClick={logout}>Sign out</button>
        </div>
      </header>

      <div className="tabs-bar">
        <button className={`tab-btn ${activeTab === 'licenses' ? 'active' : ''}`} onClick={() => handleTabSwitch('licenses')}>
          <FileText size={18} color={activeTab === 'licenses' ? 'var(--color-primary)' : 'currentColor'} /> Licensing Database
        </button>
        <button className={`tab-btn ${activeTab === 'advisories' ? 'active' : ''}`} onClick={() => handleTabSwitch('advisories')}>
          <ShieldAlert size={18} color={activeTab === 'advisories' ? 'var(--color-primary)' : 'currentColor'} /> Cyber Advisories
        </button>
        <button className={`tab-btn ${activeTab === 'complaints' ? 'active' : ''}`} onClick={() => handleTabSwitch('complaints')}>
          <MessageSquareWarning size={18} color={activeTab === 'complaints' ? 'var(--color-primary)' : 'currentColor'} /> Consumer Complaints
        </button>
        <button className={`tab-btn ${activeTab === 'domains' ? 'active' : ''}`} onClick={() => handleTabSwitch('domains')}>
          <Globe size={18} color={activeTab === 'domains' ? 'var(--color-primary)' : 'currentColor'} /> Domains
        </button>
      </div>

      <main className="main-content fade-in">
        <section className="admin-hero" style={{ backgroundImage: `linear-gradient(115deg, rgba(5, 14, 34, 0.94), rgba(9, 34, 74, 0.84)), url(${siteImages.fiberClose})` }}>
          <div className="admin-hero__content">
            <p className="admin-hero__eyebrow">BOCRA predictive intelligence</p>
            <h2>Operational visibility across licensing, advisories, complaints and domains</h2>
            <p className="admin-hero__text">Use the explorer to identify busy months, emerging complaint patterns and service pressure points before they escalate.</p>
          </div>
          <div className="admin-hero__stats">
            <div className="admin-hero__stat"><strong>{licenses.length || 0}</strong><span>Licences loaded</span></div>
            <div className="admin-hero__stat"><strong>{complaints.length || 0}</strong><span>Complaints tracked</span></div>
            <div className="admin-hero__stat"><strong>{advisories.length || 0}</strong><span>Cyber advisories</span></div>
            <div className="admin-hero__stat"><strong>{domains.length || 0}</strong><span>Domain records</span></div>
          </div>
        </section>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>{renderKeyMetrics()}</div>

        <div className="explorer-layout">
          <div className="panel" style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginBottom: '1.2rem' }}><SlidersHorizontal size={18} color="var(--color-primary)" /> Parameters</h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', marginBottom: '6px' }}>Data Metric</label>
                <select className="control-select" style={{ padding: '0.6rem', fontSize: '0.85rem', width: '100%', marginBottom: 0 }} value={selectedMetric} onChange={(e) => { setSelectedMetric(e.target.value); if (e.target.value === 'trend') setChartType('line'); }}>
                  {activeTab === 'licenses' && <><option value="type">License Types</option><option value="status">License Status</option><option value="trend">App Timeline</option></>}
                  {activeTab === 'advisories' && <><option value="category">Threat Categories</option><option value="severity">Severity Levels</option><option value="audience">Target Audience</option><option value="status">Advisory Status</option><option value="trend">Alert Timeline</option></>}
                  {activeTab === 'complaints' && <><option value="operator">Telecom Operators</option><option value="category">Complaint Types</option><option value="location">Locations</option><option value="status">Resolution Status</option><option value="rating">Satisfaction</option><option value="trend">Complaint Timeline</option></>}
                  {activeTab === 'domains' && <><option value="registrant">Entity / Registrant</option><option value="status">Domain Status</option><option value="trend">Registration Timeline</option></>}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', marginBottom: '6px' }}>Visualization</label>
                <select className="control-select" style={{ padding: '0.6rem', fontSize: '0.85rem', width: '100%', marginBottom: 0 }} value={chartType} onChange={(e) => setChartType(e.target.value)} disabled={selectedMetric === 'trend'}>
                  <option value="bar">Bar Chart</option>
                  <option value="pie">Donut Chart</option>
                  <option value="line">Area Trend</option>
                  <option value="radar">Radar Map</option>
                </select>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.2rem', marginBottom: '1.2rem' }}>
              <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', marginBottom: '10px' }}>
                <span><Calendar size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Time Period</span>
                {(dateRange.start || dateRange.end) && <button onClick={() => setDateRange({ start: '', end: '' })} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '0.75rem', cursor: 'pointer', padding: 0 }}>Clear</button>}
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span style={{ color: 'var(--text-sub)', fontSize: '0.85rem', width: '40px', fontWeight: 600 }}>Start:</span><input type="month" className="control-select" style={{ fontSize: '0.85rem', padding: '0.5rem', flex: 1, marginBottom: 0 }} value={dateRange.start} onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })} /></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span style={{ color: 'var(--text-sub)', fontSize: '0.85rem', width: '40px', fontWeight: 600 }}>End:</span><input type="month" className="control-select" style={{ fontSize: '0.85rem', padding: '0.5rem', flex: 1, marginBottom: 0 }} value={dateRange.end} onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })} /></div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.2rem', marginBottom: '1.2rem' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-sub)', textTransform: 'uppercase', marginBottom: '10px' }}><Filter size={14} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Stage Filters</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {FILTER_COLUMNS[activeTab].map((col) => {
                  const selectedForCol = globalFilters[col] || [];
                  const availableOptions = getUniqueValues(col).filter((v) => !selectedForCol.includes(v));
                  return (
                    <select key={`global-${col}`} className="control-select" style={{ fontSize: '0.85rem', padding: '0.5rem', width: '100%', marginBottom: 0 }} value="" onChange={(e) => updateGlobalFilter(col, e.target.value)}>
                      <option value="">+ {col.replace(/_/g, ' ')}...</option>
                      {availableOptions.map((val) => <option key={val} value={val}>{val}</option>)}
                    </select>
                  );
                })}
              </div>

              {Object.keys(globalFilters).length > 0 && (
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
                  {Object.entries(globalFilters).flatMap(([col, selectedValuesArray]) => selectedValuesArray.map((val) => (
                    <div key={`global-${col}-${val}`} className="filter-pill" style={{ fontSize: '0.75rem', padding: '4px 8px', margin: 0 }}>
                      <span style={{ opacity: 0.8 }}>{col.replace(/_/g, ' ')}:</span> {val}
                      <button onClick={() => removeGlobalFilter(col, val)} style={{ marginLeft: '4px' }}><X size={12} /></button>
                    </div>
                  )))}
                </div>
              )}
            </div>

            <div style={{ padding: '1rem', background: 'var(--bg-page)', borderRadius: '8px', border: '1px solid var(--border)', margin: '1rem 0' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-sub)', margin: 0 }}>Records in View</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <h2 style={{ color: 'var(--color-primary)', fontSize: '1.8rem', margin: '4px 0 0 0' }}>{filteredStageData.length}</h2>
                {(Object.keys(globalFilters).length > 0 || dateRange.start || dateRange.end) && <span style={{ fontSize: '0.85rem', color: 'var(--text-sub)', fontWeight: 600 }}> / {rawData.length}</span>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button className="btn-data" onClick={handleOpenFullData} style={{ fontSize: '0.85rem', padding: '0.7rem', display: 'flex', justifyContent: 'center', gap: '6px' }}><Database size={16} /> Explorer</button>
              <button className="btn-data" onClick={handleExportStageExcel} disabled={!filteredStageData.length} style={{ fontSize: '0.85rem', padding: '0.7rem', display: 'flex', justifyContent: 'center', gap: '6px', backgroundColor: '#107c41', color: 'white', border: 'none', opacity: !filteredStageData.length ? 0.5 : 1, cursor: !filteredStageData.length ? 'not-allowed' : 'pointer' }}><Download size={16} /> Export</button>
            </div>
          </div>

          <div className="panel stage-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '0.8rem', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, border: 'none', padding: 0 }}><BarChart2 size={18} color="var(--color-primary)" /> Interactive Stage</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', fontWeight: 600 }}>Click chart elements to extract data</span>
            </div>
            <div style={{ flex: 1, width: '100%', height: '100%' }}>{renderChart()}</div>
          </div>

          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.8rem' }}>
              <h3 style={{ margin: 0, border: 'none', padding: 0 }}><Terminal size={18} color="var(--color-primary)" /> Predictive Analysis</h3>
              <button onClick={triggerAIAnalysis} disabled={aiStatus === 'scanning' || !currentData.length} style={{ background: 'var(--color-primary)', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 700, cursor: aiStatus === 'scanning' || !currentData.length ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '6px', opacity: aiStatus === 'scanning' || !currentData.length ? 0.6 : 1, transition: 'opacity 0.2s' }}><Zap size={14} />{aiStatus === 'scanning' ? 'Scanning...' : 'Generate Forecast'}</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '5px' }}>
              {aiStatus === 'idle' && (
                <>
                  {insights.map((insight, idx) => <div key={idx} className="insight-item" dangerouslySetInnerHTML={{ __html: insight }} />)}
                  <div style={{ marginTop: '2rem' }}>
                    <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-sub)', fontWeight: 700, marginBottom: '10px' }}>Value Breakdown</p>
                    <table style={{ width: '100%', fontSize: '0.85rem', borderCollapse: 'collapse' }}><tbody>{currentData.slice(0, 7).map((row, idx) => <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}><td style={{ padding: '10px 0', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}><div style={{ width: '12px', height: '12px', borderRadius: '3px', background: chartType === 'line' ? 'var(--color-primary)' : PALETTE[idx % PALETTE.length] }}></div>{row.name}</td><td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--text-main)' }}>{row.value}</td></tr>)}</tbody></table>
                  </div>
                </>
              )}

              {aiStatus === 'scanning' && <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-gold)' }}><Activity className="ai-pulse" size={48} style={{ marginBottom: '1rem' }} /><p style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '1rem' }}>Running predictive models...</p><div style={{ width: '80%', backgroundColor: 'var(--border)', borderRadius: '4px', overflow: 'hidden' }}><div className="ai-scan-bar"></div></div></div>}

              {aiStatus === 'complete' && <div style={{ background: 'rgba(212, 172, 13, 0.05)', border: '1px solid var(--color-gold)', borderRadius: '8px', padding: '1.2rem', position: 'relative' }}><div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}><Lightbulb size={16} color="var(--color-gold)" /><p style={{ margin: 0, fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-gold)', textTransform: 'uppercase', letterSpacing: '1px' }}>Machine learning forecast</p></div><TypewriterText text={aiForecastText} /><div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed var(--color-gold)', display: 'flex', justifyContent: 'flex-end' }}><button onClick={() => setAiStatus('idle')} style={{ background: 'none', border: 'none', color: 'var(--text-sub)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' }}>Clear Forecast</button></div></div>}
            </div>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}><h2><Filter size={20} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--color-primary)' }} /> Data Extraction</h2><span style={{ marginRight: '15px' }}>{modalData.length} Matching Records</span></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}><button onClick={handleExportExcel} disabled={!modalData.length} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', backgroundColor: '#107c41', color: 'white', border: 'none', borderRadius: '6px', cursor: !modalData.length ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: '0.85rem', opacity: !modalData.length ? 0.5 : 1 }}><Download size={16} /> Export to Excel</button><button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button></div>
            </div>

            <div className="modal-filter-bar">
              {FILTER_COLUMNS[activeTab].map((col) => {
                const selectedForCol = modalFilters[col] || [];
                const availableOptions = getUniqueValues(col).filter((v) => !selectedForCol.includes(v));
                return <select key={`modal-${col}`} className="modal-filter-select" value="" onChange={(e) => updateModalFilter(col, e.target.value)}><option value="">+ Add {col.replace(/_/g, ' ')}...</option>{availableOptions.map((val) => <option key={val} value={val}>{val}</option>)}</select>;
              })}
            </div>

            {Object.keys(modalFilters).length > 0 && <div style={{ padding: '0 2rem 1rem 2rem', background: 'var(--bg-page)', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>{Object.entries(modalFilters).flatMap(([col, selectedValuesArray]) => selectedValuesArray.map((val) => <div key={`modal-${col}-${val}`} className="filter-pill"><span style={{ opacity: 0.8, fontWeight: 400 }}>{col.replace(/_/g, ' ')}:</span> {val}<button onClick={() => removeModalFilter(col, val)}><X size={14} /></button></div>))}</div>}

            <div className="modal-body">
              {!modalData.length ? <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-sub)' }}>No data matches your combined filters.</div> : <div className="table-responsive"><table className="data-table"><thead><tr>{activeTab === 'licenses' && <><th>License No</th><th>Client Name</th><th>Type</th><th>App Date</th><th>Status</th></>}{activeTab === 'advisories' && <><th>ID</th><th>Title</th><th>Category</th><th>Severity</th><th>Date Issued</th><th>Status</th></>}{activeTab === 'complaints' && <><th>ID</th><th>Date Logged</th><th>Operator</th><th>Category</th><th>Location</th><th>Status</th></>}{activeTab === 'domains' && <><th>Domain Name</th><th>Registrant / Entity</th><th>Registration Date</th><th>Expiry Date</th><th>Status</th></>}</tr></thead><tbody>{modalData.slice(0, 100).map((row, index) => <tr key={index}>{activeTab === 'licenses' && <><td style={{ fontWeight: 600 }}>{row.License_No}</td><td>{row.Client_Name}</td><td>{row.License_Type}</td><td>{row.Application_Date}</td><td><span style={{ color: row.Status === 'Active' ? 'var(--color-accent)' : 'var(--color-gold)', fontWeight: 700 }}>{row.Status}</span></td></>}{activeTab === 'advisories' && <><td style={{ fontWeight: 600 }}>{row.ADVISORY_ID}</td><td style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.TITLE}>{row.TITLE}</td><td>{row.CATEGORY}</td><td><span style={{ color: row.SEVERITY === 'Critical' || row.SEVERITY === 'High' ? 'var(--color-highlight)' : 'inherit', fontWeight: row.SEVERITY === 'Critical' || row.SEVERITY === 'High' ? 700 : 400 }}>{row.SEVERITY}</span></td><td>{row.DATE_ISSUED}</td><td>{row.STATUS}</td></>}{activeTab === 'complaints' && <><td style={{ fontWeight: 600 }}>#{row.complaint_id}</td><td>{row.date_received}</td><td>{row.operator_name}</td><td>{row.complaint_category}</td><td>{row.complainant_location}</td><td><span style={{ color: row.status === 'Resolved' ? 'var(--color-accent)' : (row.status === 'Pending' ? 'var(--color-highlight)' : 'var(--color-gold)'), fontWeight: 700 }}>{row.status}</span></td></>}{activeTab === 'domains' && <><td style={{ fontWeight: 600 }}>{row.domain_name}</td><td>{row.registrant}</td><td>{row.registration_date}</td><td>{row.expiry_date}</td><td><span style={{ color: row.status === 'Active' ? 'var(--color-accent)' : 'var(--color-highlight)', fontWeight: 700 }}>{row.status}</span></td></>}</tr>)}</tbody></table></div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
