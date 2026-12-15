import { useEffect, useState } from 'react';
import { client } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Calendar, Clock, MapPin, Users, Trash2 } from 'lucide-react';

interface Meeting {
  id: number;
  title: string;
  description?: string;
  meeting_date: string;
  duration_minutes: number;
  location?: string;
  attendees?: string;
  status: string;
}

export default function Meetings() {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', meeting_date: '', duration_minutes: 30,
    location: '', attendees: '', status: 'scheduled',
  });

  useEffect(() => { loadMeetings(); }, []);

  const loadMeetings = async () => {
    try {
      setLoading(true);
      const res = await client.entities.meetings.query({ sort: 'meeting_date', limit: 50 });
      setMeetings(res.data.items || []);
    } catch (error) {
      console.error('Error loading meetings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      await client.entities.meetings.create({ data: formData });
      toast.success('Meeting scheduled');
      setDialogOpen(false);
      setFormData({ title: '', description: '', meeting_date: '', duration_minutes: 30, location: '', attendees: '', status: 'scheduled' });
      loadMeetings();
    } catch (error) {
      toast.error('Failed to schedule meeting');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Cancel this meeting?')) return;
    try {
      await client.entities.meetings.delete({ id: String(id) });
      toast.success('Meeting cancelled');
      loadMeetings();
    } catch (error) {
      toast.error('Failed to cancel meeting');
    }
  };

  const upcomingMeetings = meetings.filter((m) => new Date(m.meeting_date) >= new Date() && m.status === 'scheduled');
  const pastMeetings = meetings.filter((m) => new Date(m.meeting_date) < new Date() || m.status === 'completed');

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const MeetingCard = ({ meeting }: { meeting: Meeting }) => (
    <div className="flex gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50">
      <div className="flex flex-col items-center justify-center rounded-lg bg-primary/10 px-3 py-2 text-center min-w-[70px]">
        <span className="text-xs font-medium text-primary">
          {new Date(meeting.meeting_date).toLocaleDateString('en-US', { month: 'short' })}
        </span>
        <span className="text-2xl font-bold text-primary">
          {new Date(meeting.meeting_date).getDate()}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium">{meeting.title}</p>
        {meeting.description && (
          <p className="text-sm text-muted-foreground mt-0.5 truncate">{meeting.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatTime(meeting.meeting_date)} • {meeting.duration_minutes}min
          </span>
          {meeting.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {meeting.location}
            </span>
          )}
          {meeting.attendees && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {meeting.attendees}
            </span>
          )}
        </div>
      </div>
      <Button variant="ghost" size="icon" onClick={() => handleDelete(meeting.id)} className="cursor-pointer text-destructive shrink-0">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Meetings</h1>
          <p className="text-muted-foreground mt-1">Schedule and manage your meetings</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="cursor-pointer"><Plus className="mr-2 h-4 w-4" /> Schedule Meeting</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Schedule Meeting</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-4">
              <div><Label>Title *</Label><Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
              <div><Label>Description</Label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Date & Time *</Label><Input type="datetime-local" value={formData.meeting_date} onChange={(e) => setFormData({ ...formData, meeting_date: e.target.value })} /></div>
                <div>
                  <Label>Duration (min)</Label>
                  <Select value={String(formData.duration_minutes)} onValueChange={(v) => setFormData({ ...formData, duration_minutes: parseInt(v) })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 min</SelectItem>
                      <SelectItem value="30">30 min</SelectItem>
                      <SelectItem value="45">45 min</SelectItem>
                      <SelectItem value="60">60 min</SelectItem>
                      <SelectItem value="90">90 min</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>Location</Label><Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="Zoom, Office, etc." /></div>
                <div><Label>Attendees</Label><Input value={formData.attendees} onChange={(e) => setFormData({ ...formData, attendees: e.target.value })} placeholder="Names, comma separated" /></div>
              </div>
              <Button onClick={handleSubmit} className="w-full cursor-pointer">Schedule Meeting</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Upcoming Meetings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Meetings ({upcomingMeetings.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <p className="text-center text-muted-foreground py-4">Loading...</p>
          ) : upcomingMeetings.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">No upcoming meetings</p>
          ) : (
            upcomingMeetings.map((meeting) => <MeetingCard key={meeting.id} meeting={meeting} />)
          )}
        </CardContent>
      </Card>

      {/* Past Meetings */}
      {pastMeetings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-muted-foreground">Past Meetings ({pastMeetings.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pastMeetings.map((meeting) => <MeetingCard key={meeting.id} meeting={meeting} />)}
          </CardContent>
        </Card>
      )}
    </div>
  );
}