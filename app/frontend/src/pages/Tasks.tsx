import { useEffect, useState } from 'react';
import { client } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Plus, Clock, CheckCircle2 } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  deadline?: string;
  assigned_to?: string;
  related_customer_id?: number;
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', status: 'todo', priority: 'medium', deadline: '', assigned_to: '',
  });

  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const res = await client.entities.tasks.query({ sort: '-created_at', limit: 50 });
      setTasks(res.data.items || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      await client.entities.tasks.create({ data: formData });
      toast.success('Task created');
      setDialogOpen(false);
      setFormData({ title: '', description: '', status: 'todo', priority: 'medium', deadline: '', assigned_to: '' });
      loadTasks();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    try {
      await client.entities.tasks.update({ id: String(task.id), data: { status: newStatus } });
      loadTasks();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await client.entities.tasks.delete({ id: String(id) });
      toast.success('Task deleted');
      loadTasks();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const todoTasks = tasks.filter((t) => t.status === 'todo');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-gray-100 text-gray-700';
      default: return '';
    }
  };

  const isOverdue = (deadline?: string) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date();
  };

  const TaskCard = ({ task }: { task: Task }) => (
    <div className="flex items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/50">
      <Checkbox
        checked={task.status === 'completed'}
        onCheckedChange={() => toggleTaskStatus(task)}
        className="mt-0.5 cursor-pointer"
      />
      <div className="flex-1 min-w-0">
        <p className={`font-medium ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
          {task.title}
        </p>
        {task.description && (
          <p className="text-sm text-muted-foreground mt-1 truncate">{task.description}</p>
        )}
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <Badge className={`${getPriorityColor(task.priority)} text-xs hover:opacity-80`}>{task.priority}</Badge>
          {task.deadline && (
            <span className={`text-xs flex items-center gap-1 ${isOverdue(task.deadline) && task.status !== 'completed' ? 'text-red-500' : 'text-muted-foreground'}`}>
              <Clock className="h-3 w-3" />
              {new Date(task.deadline).toLocaleDateString()}
            </span>
          )}
          {task.assigned_to && (
            <span className="text-xs text-muted-foreground">• {task.assigned_to}</span>
          )}
        </div>
      </div>
      <Button variant="ghost" size="sm" onClick={() => handleDelete(task.id)} className="cursor-pointer text-destructive text-xs">
        Delete
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage your to-do list and deadlines</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="cursor-pointer"><Plus className="mr-2 h-4 w-4" /> Add Task</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Task</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-4">
              <div><Label>Title *</Label><Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} /></div>
              <div><Label>Description</Label><Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} /></div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Priority</Label>
                  <Select value={formData.priority} onValueChange={(v) => setFormData({ ...formData, priority: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Deadline</Label><Input type="date" value={formData.deadline} onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} /></div>
              </div>
              <div><Label>Assigned To</Label><Input value={formData.assigned_to} onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })} /></div>
              <Button onClick={handleSubmit} className="w-full cursor-pointer">Create Task</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="todo">
        <TabsList>
          <TabsTrigger value="todo" className="cursor-pointer">
            To Do ({todoTasks.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="cursor-pointer">
            Completed ({completedTasks.length})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="todo" className="mt-4">
          <Card>
            <CardContent className="p-4 space-y-3">
              {loading ? (
                <p className="text-center text-muted-foreground py-4">Loading...</p>
              ) : todoTasks.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-muted-foreground/50" />
                  <p className="mt-2 text-muted-foreground">All tasks completed!</p>
                </div>
              ) : (
                todoTasks.map((task) => <TaskCard key={task.id} task={task} />)
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="completed" className="mt-4">
          <Card>
            <CardContent className="p-4 space-y-3">
              {completedTasks.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No completed tasks yet</p>
              ) : (
                completedTasks.map((task) => <TaskCard key={task.id} task={task} />)
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}