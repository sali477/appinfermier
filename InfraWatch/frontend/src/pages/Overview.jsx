// src/pages/Overview.jsx
import React from 'react';
import DashboardCard from '../components/DashboardCard';
import { Server, Monitor, AlertCircle } from 'lucide-react';
import { getOverviewData } from '../services/mockData';

export default function Overview() {
  const { totalServers, onlineServers, offlineServers, activeAlerts } = getOverviewData();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <DashboardCard
        title="Total Servers"
        value={totalServers}
        icon={<Server size={20} className="text-emerald-400" />}
      />
      <DashboardCard
        title="Online Servers"
        value={onlineServers}
        icon={<Monitor size={20} className="text-emerald-400" />}
      />
      <DashboardCard
        title="Offline Servers"
        value={offlineServers}
        icon={<Monitor size={20} className="text-red-500" />}
      />
      <DashboardCard
        title="Active Alerts"
        value={activeAlerts}
        icon={<AlertCircle size={20} className="text-amber-400" />}
      />
    </div>
  );
}
