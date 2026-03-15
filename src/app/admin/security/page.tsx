// app/admin/security/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { Trash2, Shield, AlertTriangle, Clock, Activity, Ban } from 'lucide-react';

interface BlockedIP {
  ip: string;
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  blockType: 'auto' | 'manual';
  blockedAt: string;
  expiresAt: string;
  hoursLeft: number | 'Permanent';
  requestCount: number;
  attemptsSinceBlock: number;
  permanent: boolean;
  paths: string[];
}

export default function SecurityDashboard() {
  const [blockedIPs, setBlockedIPs] = useState<BlockedIP[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Manual block form
  const [manualIP, setManualIP] = useState('');
  const [manualReason, setManualReason] = useState('');
  const [manualPermanent, setManualPermanent] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  
  // Admin password (user enters)
  const [password, setPassword] = useState('');
  
  // Messages
  const [successMessage, setSuccessMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch blocked IPs
  const fetchBlockedIPs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/blocked-ips');
      const data = await res.json();
      
      if (data.success) {
        setBlockedIPs(data.blockedIPs);
        setError('');
      } else {
        setError(data.error || 'Failed to fetch');
      }
    } catch (err) {
      setError('Network error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlockedIPs();
    const interval = setInterval(fetchBlockedIPs, 30000);
    return () => clearInterval(interval);
  }, []);

  // Unblock IP
  const handleUnblock = async (ip: string) => {
    if (!password) {
      alert('Please enter admin password first');
      return;
    }

    if (!confirm(`Are you sure you want to unblock ${ip}?`)) {
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch('/api/admin/blocked-ips', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ip, 
          password  // Skickar lösenordet som användaren skrev in
        })
      });

      const data = await res.json();

      if (data.success) {
        setSuccessMessage(`✅ Successfully unblocked ${ip}`);
        setTimeout(() => setSuccessMessage(''), 3000);
        fetchBlockedIPs();
      } else {
        alert(data.error || 'Failed to unblock');
      }
    } catch (err) {
      alert('Network error');
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Manual block IP
  const handleManualBlock = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password) {
      alert('Please enter admin password first');
      return;
    }

    if (!manualIP) {
      alert('IP required');
      return;
    }

    const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (!ipRegex.test(manualIP)) {
      alert('Invalid IP format');
      return;
    }

    try {
      setActionLoading(true);
      const res = await fetch('/api/admin/blocked-ips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ip: manualIP,
          reason: manualReason || 'Manual block by admin',
          permanent: manualPermanent,
          password  // Skickar lösenordet som användaren skrev in
        })
      });

      const data = await res.json();

      if (data.success) {
        setSuccessMessage(`✅ Successfully blocked ${manualIP}`);
        setTimeout(() => setSuccessMessage(''), 3000);
        
        setManualIP('');
        setManualReason('');
        setManualPermanent(false);
        setShowManualForm(false);
        
        fetchBlockedIPs();
      } else {
        alert(data.error || 'Failed to block');
      }
    } catch (err) {
      alert('Network error');
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-red-600" />
            <h1 className="text-3xl font-bold text-gray-900">Security Dashboard</h1>
          </div>
          <p className="text-gray-600">Manage blocked IPs and security threats</p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            {successMessage}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Blocked</p>
                <p className="text-2xl font-bold text-gray-900">{blockedIPs.length}</p>
              </div>
              <Ban className="w-8 h-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Auto-Blocked</p>
                <p className="text-2xl font-bold text-gray-900">
                  {blockedIPs.filter(ip => ip.blockType === 'auto').length}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Manual Blocks</p>
                <p className="text-2xl font-bold text-gray-900">
                  {blockedIPs.filter(ip => ip.blockType === 'manual').length}
                </p>
              </div>
              <Shield className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Permanent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {blockedIPs.filter(ip => ip.permanent).length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </div>
        </div>

        {/* Admin Password Input */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            🔒 Admin Password (required for all actions)
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter admin password"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-2">
            This password is stored in your .env.local file (ADMIN_CLEANUP_PASSWORD)
          </p>
        </div>

        {/* Manual Block Form */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200 mb-6">
          <button
            onClick={() => setShowManualForm(!showManualForm)}
            className="flex items-center gap-2 text-lg font-semibold text-gray-900 mb-4"
          >
            <Ban className="w-5 h-5" />
            Manual Block IP
            <span className="text-sm text-gray-500">
              {showManualForm ? '▼' : '▶'}
            </span>
          </button>

          {showManualForm && (
            <form onSubmit={handleManualBlock} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  IP Address *
                </label>
                <input
                  type="text"
                  value={manualIP}
                  onChange={(e) => setManualIP(e.target.value)}
                  placeholder="e.g. 192.168.1.1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason (optional)
                </label>
                <input
                  type="text"
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  placeholder="e.g. Spammer, Manual review"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="permanent"
                  checked={manualPermanent}
                  onChange={(e) => setManualPermanent(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="permanent" className="text-sm text-gray-700">
                  Permanent block (otherwise 7 days)
                </label>
              </div>

              <button
                type="submit"
                disabled={actionLoading || !password}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Ban className="w-4 h-4" />
                {actionLoading ? 'Blocking...' : 'Block IP'}
              </button>
            </form>
          )}
        </div>

        {/* Blocked IPs Table */}
        <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Blocked IPs</h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : error ? (
            <div className="p-8 text-center text-red-600">Error: {error}</div>
          ) : blockedIPs.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No blocked IPs</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP Address</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Blocked</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expires</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attempts</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {blockedIPs.map((ip) => (
                    <tr key={ip.ip} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm font-medium text-gray-900">{ip.ip}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getSeverityColor(ip.severity)}`}>
                          {ip.severity.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          ip.blockType === 'auto' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {ip.blockType === 'auto' ? '🤖 Auto' : '👤 Manual'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate" title={ip.reason}>
                          {ip.reason}
                        </div>
                        {ip.paths.length > 0 && (
                          <div className="text-xs text-gray-500 mt-1">
                            Paths: {ip.paths.join(', ')}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(ip.blockedAt).toLocaleString('sv-SE')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {ip.permanent ? (
                            <span className="text-red-600 font-medium">Permanent</span>
                          ) : (
                            <span>{ip.hoursLeft}h left</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(ip.expiresAt).toLocaleDateString('sv-SE')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{ip.requestCount} req</div>
                        <div className="text-xs text-gray-500">{ip.attemptsSinceBlock} since block</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleUnblock(ip.ip)}
                          disabled={actionLoading || !password}
                          className="inline-flex items-center gap-1 px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-4 h-4" />
                          Unblock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}