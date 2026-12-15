import { useEffect, useState } from 'react';
import { client } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Target, CheckSquare, TrendingUp, BarChart3, PieChart } from 'lucide-react';

interface ReportData {
  totalCustomers: number;
  activeCustomers: number;
  totalLeads: number;
  convertedLeads: number;
  totalTasks: number;
  completedTasks: number;
  leadsByStatus: Record<string, number>;
  leadsBySource: Record<string, number>;
}

export default function Reports() {
  const [data, setData] = useState<ReportData>({
    totalCustomers: 0, activeCustomers: 0, totalLeads: 0, convertedLeads: 0,
    totalTasks: 0, completedTasks: 0, leadsByStatus: {}, leadsBySource: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadReportData(); }, []);

  const loadReportData = async () => {
    try {
      const [customersRes, leadsRes, tasksRes] = await Promise.all([
        client.entities.customers.query({ limit: 100 }),
        client.entities.leads.query({ limit: 100 }),
        client.entities.tasks.query({ limit: 100 }),
      ]);

      const customers = customersRes.data.items || [];
      const leads = leadsRes.data.items || [];
      const tasks = tasksRes.data.items || [];

      const leadsByStatus: Record<string, number> = {};
      const leadsBySource: Record<string, number> = {};
      leads.forEach((lead: any) => {
        leadsByStatus[lead.status] = (leadsByStatus[lead.status] || 0) + 1;
        if (lead.source) {
          leadsBySource[lead.source] = (leadsBySource[lead.source] || 0) + 1;
        }
      });

      setData({
        totalCustomers: customersRes.data.total || 0,
        activeCustomers: customers.filter((c: any) => c.status === 'active').length,
        totalLeads: leadsRes.data.total || 0,
        convertedLeads: leads.filter((l: any) => l.status === 'won').length,
        totalTasks: tasksRes.data.total || 0,
        completedTasks: tasks.filter((t: any) => t.status === 'completed').length,
        leadsByStatus,
        leadsBySource,
      });
    } catch (error) {
      console.error('Error loading report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const conversionRate = data.totalLeads > 0 ? Math.round((data.convertedLeads / data.totalLeads) * 100) : 0;
  const taskCompletionRate = data.totalTasks > 0 ? Math.round((data.completedTasks / data.totalTasks) * 100) : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <h1>Reports</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse"><CardContent className="p-6"><div className="h-16 bg-muted rounded" /></CardContent></Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1>Reports</h1>
        <p className="text-muted-foreground mt-1">Analytics and performance metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{data.activeCustomers}/{data.totalCustomers}</p>
                <p className="text-xs text-muted-foreground">Active Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{conversionRate}%</p>
                <p className="text-xs text-muted-foreground">Lead Conversion</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100">
                <CheckSquare className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{taskCompletionRate}%</p>
                <p className="text-xs text-muted-foreground">Tasks Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100">
                <Target className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{data.totalLeads}</p>
                <p className="text-xs text-muted-foreground">Total Leads</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Sales Pipeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Sales Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(data.leadsByStatus).map(([status, count]) => {
                const percentage = data.totalLeads > 0 ? Math.round((count / data.totalLeads) * 100) : 0;
                const colors: Record<string, string> = {
                  new: 'bg-blue-500', contacted: 'bg-yellow-500', qualified: 'bg-green-500',
                  lost: 'bg-red-500', won: 'bg-emerald-500',
                };
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="capitalize font-medium">{status}</span>
                      <span className="text-muted-foreground">{count} ({percentage}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full rounded-full ${colors[status] || 'bg-primary'}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Lead Sources */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChart className="h-5 w-5 text-primary" />
              Lead Sources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(data.leadsBySource).map(([source, count]) => {
                const percentage = data.totalLeads > 0 ? Math.round((count / data.totalLeads) * 100) : 0;
                return (
                  <div key={source} className="flex items-center justify-between rounded-lg border p-3">
                    <span className="font-medium text-sm">{source}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{count}</Badge>
                      <span className="text-xs text-muted-foreground w-10 text-right">{percentage}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Task Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Task Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Tasks</span>
                <span className="font-bold">{data.totalTasks}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Completed</span>
                <span className="font-bold text-green-600">{data.completedTasks}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Pending</span>
                <span className="font-bold text-orange-600">{data.totalTasks - data.completedTasks}</span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>Completion Rate</span>
                  <span className="font-medium">{taskCompletionRate}%</span>
                </div>
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${taskCompletionRate}%` }} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Growth */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Customer Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Total Customers</span>
                <span className="font-bold">{data.totalCustomers}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Active</span>
                <span className="font-bold text-green-600">{data.activeCustomers}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Inactive</span>
                <span className="font-bold text-gray-500">{data.totalCustomers - data.activeCustomers}</span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span>Active Rate</span>
                  <span className="font-medium">
                    {data.totalCustomers > 0 ? Math.round((data.activeCustomers / data.totalCustomers) * 100) : 0}%
                  </span>
                </div>
                <div className="h-3 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${data.totalCustomers > 0 ? Math.round((data.activeCustomers / data.totalCustomers) * 100) : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}