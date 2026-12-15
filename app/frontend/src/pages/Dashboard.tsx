import { useEffect, useState } from 'react';
import { client } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Building2, Target, CheckSquare, Calendar, TrendingUp } from 'lucide-react';

interface DashboardStats {
  customers: number;
  leads: number;
  tasks: number;
  meetings: number;
}

interface Activity {
  id: number;
  type: string;
  description: string;
  created_at: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({ customers: 0, leads: 0, tasks: 0, meetings: 0 });
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [customersRes, leadsRes, tasksRes, meetingsRes, activitiesRes] = await Promise.all([
        client.entities.customers.query({ limit: 1 }),
        client.entities.leads.query({ limit: 1 }),
        client.entities.tasks.query({ limit: 1 }),
        client.entities.meetings.query({ limit: 1 }),
        client.entities.activities.query({ sort: '-created_at', limit: 10 }),
      ]);

      setStats({
        customers: customersRes.data.total || 0,
        leads: leadsRes.data.total || 0,
        tasks: tasksRes.data.total || 0,
        meetings: meetingsRes.data.total || 0,
      });
      setActivities(activitiesRes.data.items || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'customer_added': return <Users className="h-4 w-4 text-blue-500" />;
      case 'lead_converted': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'meeting_scheduled': return <Calendar className="h-4 w-4 text-purple-500" />;
      case 'task_completed': return <CheckSquare className="h-4 w-4 text-emerald-500" />;
      case 'lead_added': return <Target className="h-4 w-4 text-orange-500" />;
      default: return <Users className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActivityBadge = (type: string) => {
    switch (type) {
      case 'customer_added': return <Badge variant="secondary" className="text-xs">Customer</Badge>;
      case 'lead_converted': return <Badge className="text-xs bg-green-100 text-green-700 hover:bg-green-100">Converted</Badge>;
      case 'meeting_scheduled': return <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">Meeting</Badge>;
      case 'task_completed': return <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">Task</Badge>;
      case 'lead_added': return <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-700">Lead</Badge>;
      default: return <Badge variant="secondary" className="text-xs">Activity</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1>Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6"><div className="h-16 bg-muted rounded" /></CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1>Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's your CRM overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Customers</p>
                <p className="text-3xl font-bold">{stats.customers}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Leads</p>
                <p className="text-3xl font-bold">{stats.leads}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100">
                <Target className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Tasks</p>
                <p className="text-3xl font-bold">{stats.tasks}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100">
                <CheckSquare className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Meetings</p>
                <p className="text-3xl font-bold">{stats.meetings}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <p className="text-muted-foreground text-sm">No recent activities.</p>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 rounded-lg border p-3">
                  {getActivityIcon(activity.type)}
                  <div className="flex-1">
                    <p className="text-sm">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.created_at ? new Date(activity.created_at).toLocaleDateString() : ''}
                    </p>
                  </div>
                  {getActivityBadge(activity.type)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}