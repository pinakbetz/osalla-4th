import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar as CalendarIcon, CalendarPlus, Edit, Trash2, Clock, User, Stethoscope, FileText, Search, Filter } from 'lucide-react';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { cn } from './ui/utils';
import { format, parseISO, isToday } from 'date-fns@3.6.0';
import { toast } from 'sonner@2.0.3';

const API_URL = 'http://localhost/clinic/appointments.php';
const PATIENTS_URL = 'http://localhost/clinic/patients.php';
const DOCTORS_URL = 'http://localhost/clinic/doctors.php';

export function Appointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    status: 'pending',
    notes: '',
  });

  useEffect(() => {
    fetchAppointments();
    fetchPatients();
    fetchDoctors();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setAppointments(data);
    } catch (err) {
      console.error('Error fetching appointments:', err);
      toast.error('Failed to fetch appointments');
    }
  };

  const fetchPatients = async () => {
    try {
      const response = await fetch(PATIENTS_URL);
      const data = await response.json();
      setPatients(data);
    } catch (err) {
      console.error('Error fetching patients:', err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await fetch(DOCTORS_URL);
      const data = await response.json();
      setDoctors(data);
    } catch (err) {
      console.error('Error fetching doctors:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editingAppointment ? 'PUT' : 'POST';
      const payload = editingAppointment ? { ...formData, id: editingAppointment.id } : formData;

      await fetch(API_URL, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      fetchAppointments();
      setShowDialog(false);
      resetForm();
      toast.success(editingAppointment ? 'Appointment updated!' : 'Appointment created!');
    } catch (err) {
      console.error('Error saving appointment:', err);
      toast.error('Failed to save appointment');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this appointment?')) {
      try {
        await fetch(`${API_URL}?id=${id}`, { method: 'DELETE' });
        fetchAppointments();
        toast.success('Appointment deleted');
      } catch (err) {
        console.error('Error deleting appointment:', err);
        toast.error('Failed to delete appointment');
      }
    }
  };

  const handleEdit = (appointment: any) => {
    setEditingAppointment(appointment);
    setFormData({
      patient_id: appointment.patient_id.toString(),
      doctor_id: appointment.doctor_id.toString(),
      appointment_date: appointment.appointment_date,
      appointment_time: appointment.appointment_time,
      status: appointment.status,
      notes: appointment.notes || '',
    });
    setShowDialog(true);
  };

  const resetForm = () => {
    setEditingAppointment(null);
    setFormData({
      patient_id: '',
      doctor_id: '',
      appointment_date: '',
      appointment_time: '',
      status: 'pending',
      notes: '',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-emerald-500 hover:bg-emerald-600';
      case 'cancelled': return 'bg-red-500 hover:bg-red-600';
      default: return 'bg-amber-500 hover:bg-amber-600';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const formatTime = (time: string) => {
    try {
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      return `${displayHour}:${minutes} ${ampm}`;
    } catch {
      return time;
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = parseISO(dateStr);
      if (isToday(date)) return 'Today';
      return format(date, 'MMM dd, yyyy');
    } catch {
      return dateStr;
    }
  };

  const getFilteredAppointments = () => {
    let filtered = appointments;

    // Filter by tab
    if (activeTab === 'pending') {
      filtered = filtered.filter(apt => apt.status === 'pending');
    } else if (activeTab === 'approved') {
      filtered = filtered.filter(apt => apt.status === 'approved');
    } else if (activeTab === 'today') {
      const today = new Date().toISOString().split('T')[0];
      filtered = filtered.filter(apt => apt.appointment_date === today);
    } else if (activeTab === 'upcoming') {
      const today = new Date().toISOString().split('T')[0];
      filtered = filtered.filter(apt => apt.appointment_date >= today && apt.status !== 'cancelled');
    }

    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(apt =>
        apt.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.doctor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.notes?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by date and time
    return filtered.sort((a, b) => {
      const dateA = new Date(`${a.appointment_date} ${a.appointment_time}`);
      const dateB = new Date(`${b.appointment_date} ${b.appointment_time}`);
      return dateB.getTime() - dateA.getTime();
    });
  };

  const groupAppointmentsByDate = (appointments: any[]) => {
    const groups: { [key: string]: any[] } = {};
    appointments.forEach(apt => {
      const date = apt.appointment_date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(apt);
    });
    return groups;
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    approved: appointments.filter(a => a.status === 'approved').length,
    today: appointments.filter(a => a.appointment_date === new Date().toISOString().split('T')[0]).length,
  };

  const filteredAppointments = getFilteredAppointments();
  const groupedAppointments = groupAppointmentsByDate(filteredAppointments);

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-500 to-purple-500 text-white hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-violet-100 text-sm mb-1">Total</p>
                <p className="text-4xl mb-1">{stats.total}</p>
                <p className="text-xs text-violet-100">appointments</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <CalendarIcon className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm mb-1">Pending</p>
                <p className="text-4xl mb-1">{stats.pending}</p>
                <p className="text-xs text-amber-100">awaiting review</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Clock className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-green-500 text-white hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm mb-1">Approved</p>
                <p className="text-4xl mb-1">{stats.approved}</p>
                <p className="text-xs text-emerald-100">confirmed</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Stethoscope className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white hover:shadow-xl transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Today</p>
                <p className="text-4xl mb-1">{stats.today}</p>
                <p className="text-xs text-blue-100">scheduled</p>
              </div>
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <CalendarIcon className="w-7 h-7" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Appointments Card */}
      <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-violet-50/50 to-transparent">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-violet-600" />
                  Appointment Management
                </CardTitle>
                <p className="text-sm text-slate-500 mt-1">Schedule and manage all appointments</p>
              </div>
              <Button 
                onClick={() => { resetForm(); setShowDialog(true); }}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg shadow-violet-500/30 self-start sm:self-auto"
              >
                <CalendarPlus className="mr-2 h-4 w-4" />
                New Appointment
              </Button>
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-slate-200 focus:border-violet-300 focus:ring-violet-300"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5 mb-6">
              <TabsTrigger value="all" className="data-[state=active]:bg-violet-500 data-[state=active]:text-white">
                All ({stats.total})
              </TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white">
                Pending ({stats.pending})
              </TabsTrigger>
              <TabsTrigger value="approved" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                Approved ({stats.approved})
              </TabsTrigger>
              <TabsTrigger value="today" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                Today ({stats.today})
              </TabsTrigger>
              <TabsTrigger value="upcoming" className="data-[state=active]:bg-violet-500 data-[state=active]:text-white">
                Upcoming
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {filteredAppointments.length === 0 ? (
                <div className="text-center py-16 text-slate-500">
                  <CalendarIcon className="h-16 w-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No appointments found</p>
                  <p className="text-sm mt-1">
                    {searchTerm ? 'Try a different search term' : 'Create your first appointment to get started'}
                  </p>
                </div>
              ) : (
                Object.entries(groupedAppointments).map(([date, dateAppointments]) => (
                  <div key={date} className="space-y-3">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-px bg-gradient-to-r from-violet-200 to-transparent flex-1"></div>
                      <span className="px-4 py-1 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-full text-sm shadow-lg">
                        {formatDate(date)}
                      </span>
                      <div className="h-px bg-gradient-to-l from-violet-200 to-transparent flex-1"></div>
                    </div>

                    {dateAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="group relative rounded-2xl bg-gradient-to-r from-slate-50 via-white to-slate-50 border border-slate-200 hover:border-violet-300 hover:shadow-lg transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/0 to-purple-500/0 group-hover:from-violet-500/5 group-hover:to-purple-500/5 transition-all duration-300"></div>

                        <div className="relative p-5">
                          <div className="flex items-start gap-4">
                            {/* Patient Avatar */}
                            <Avatar className="h-14 w-14 border-2 border-white shadow-lg ring-2 ring-violet-100">
                              <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-500 text-white text-lg">
                                {getInitials(apt.patient_name)}
                              </AvatarFallback>
                            </Avatar>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="text-lg text-slate-900 mb-1 flex items-center gap-2">
                                    <User className="h-4 w-4 text-violet-500" />
                                    {apt.patient_name}
                                  </h4>
                                  <div className="flex items-center gap-4 text-sm text-slate-600">
                                    <span className="flex items-center gap-1.5">
                                      <Stethoscope className="h-4 w-4 text-emerald-500" />
                                      Dr. {apt.doctor_name}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                      <Clock className="h-4 w-4 text-blue-500" />
                                      {formatTime(apt.appointment_time)}
                                    </span>
                                  </div>
                                </div>
                                <Badge className={`${getStatusColor(apt.status)} text-white border-0 shadow-md`}>
                                  {apt.status}
                                </Badge>
                              </div>

                              {apt.notes && (
                                <div className="mt-3 p-3 bg-violet-50/50 rounded-lg border border-violet-100">
                                  <p className="text-sm text-slate-600 flex items-start gap-2">
                                    <FileText className="h-4 w-4 text-violet-500 mt-0.5 flex-shrink-0" />
                                    <span>{apt.notes}</span>
                                  </p>
                                </div>
                              )}

                              {/* Actions */}
                              <div className="flex items-center gap-2 mt-4">
                                <Button
                                  size="sm"
                                  onClick={() => handleEdit(apt)}
                                  className="bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white shadow-lg shadow-violet-500/30"
                                >
                                  <Edit className="h-4 w-4 mr-1.5" />
                                  Edit
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleDelete(apt.id)}
                                  className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                                >
                                  <Trash2 className="h-4 w-4 mr-1.5" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl border-0 shadow-2xl">
          <DialogHeader className="border-b border-slate-100 pb-4">
            <DialogTitle className="text-2xl flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <CalendarPlus className="w-6 h-6" />
              </div>
              {editingAppointment ? 'Edit Appointment' : 'New Appointment'}
            </DialogTitle>
            <DialogDescription className="text-slate-500">
              {editingAppointment ? 'Update appointment details below' : 'Schedule a new appointment for a patient'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Patient</Label>
                <Select value={formData.patient_id} onValueChange={(value) => setFormData({ ...formData, patient_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id.toString()}>
                        {patient.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Doctor</Label>
                <Select value={formData.doctor_id} onValueChange={(value) => setFormData({ ...formData, doctor_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id.toString()}>
                        {doctor.name} - {doctor.specialization}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.appointment_date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.appointment_date ? (
                        format(new Date(formData.appointment_date), "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={formData.appointment_date ? new Date(formData.appointment_date) : undefined}
                      onSelect={(date) => {
                        if (date) {
                          setFormData({ ...formData, appointment_date: format(date, "yyyy-MM-dd") });
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  type="time"
                  value={formData.appointment_time}
                  onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Add any additional notes or patient concerns..."
                rows={4}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setShowDialog(false)}
                className="min-w-24"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="min-w-24 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg shadow-violet-500/30"
              >
                {editingAppointment ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
