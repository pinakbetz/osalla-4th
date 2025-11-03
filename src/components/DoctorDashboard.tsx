import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Calendar, Clock, User, CheckCircle, XCircle, AlertCircle, Search, Phone, Mail, FileText, CalendarDays, TrendingUp } from 'lucide-react';
import { format, isToday, isPast, isFuture, parseISO } from 'date-fns';
import { toast } from 'sonner@2.0.3';

const API_URL = 'http://localhost/clinic/appointments.php';

interface DoctorDashboardProps {
  user: any;
}

export function DoctorDashboard({ user }: DoctorDashboardProps) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [stats, setStats] = useState({
    today: 0,
    pending: 0,
    approved: 0,
    total: 0,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      
      // Filter appointments for this doctor
      const doctorAppointments = data.filter((apt: any) => 
        apt.doctor_name === user.name
      );
      
      setAppointments(doctorAppointments);
      
      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      setStats({
        today: doctorAppointments.filter((a: any) => a.appointment_date === today).length,
        pending: doctorAppointments.filter((a: any) => a.status === 'pending').length,
        approved: doctorAppointments.filter((a: any) => a.status === 'approved').length,
        total: doctorAppointments.length,
      });
    } catch (err) {
      console.error('Error fetching appointments:', err);
    }
  };

  const updateAppointmentStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      const requestData = { id, status };
      console.log('=== Update Appointment Request ===');
      console.log('URL:', API_URL);
      console.log('Method: PUT');
      console.log('Request data:', requestData);
      console.log('Request body:', JSON.stringify(requestData));
      
      const response = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData),
      });

      console.log('=== Response Received ===');
      console.log('Status:', response.status);
      console.log('Status Text:', response.statusText);
      console.log('Headers:', Object.fromEntries(response.headers.entries()));

      // Get response text first to debug
      const text = await response.text();
      console.log('Response body length:', text.length);
      console.log('Response body:', text);

      if (!text || text.trim() === '') {
        throw new Error('Empty response from server. Check if PHP file exists and XAMPP is running.');
      }

      // Try to parse as JSON
      let data;
      try {
        data = JSON.parse(text);
        console.log('Parsed JSON:', data);
      } catch (e) {
        console.error('JSON parse error:', e);
        console.error('Response was:', text);
        throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
      }

      // Check if response is ok and data is successful
      if (!response.ok || !data.success) {
        const errorMsg = data.error || `HTTP error! status: ${response.status}`;
        console.error('Server returned error:', errorMsg);
        throw new Error(errorMsg);
      }

      console.log('Update successful! Refreshing appointments...');
      await fetchAppointments();
      const statusText = status === 'approved' ? 'approved' : 'declined';
      toast.success(`Appointment ${statusText} successfully!`, {
        description: `The appointment has been ${statusText}.`,
      });
    } catch (err) {
      console.error('=== Error ===');
      console.error('Error updating appointment:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      toast.error('Failed to update appointment', {
        description: errorMessage,
      });
    } finally {
      setUpdatingId(null);
    }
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
    } else if (activeTab === 'today') {
      const today = new Date().toISOString().split('T')[0];
      filtered = filtered.filter(apt => apt.appointment_date === today && apt.status !== 'cancelled');
    } else if (activeTab === 'upcoming') {
      const today = new Date().toISOString().split('T')[0];
      filtered = filtered.filter(apt => apt.appointment_date >= today && apt.status !== 'cancelled');
    } else if (activeTab === 'past') {
      const today = new Date().toISOString().split('T')[0];
      filtered = filtered.filter(apt => apt.appointment_date < today);
    } else if (activeTab === 'all') {
      filtered = filtered.filter(apt => apt.status !== 'cancelled');
    }

    // Filter by search
    if (searchTerm) {
      filtered = filtered.filter(apt => 
        apt.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.notes?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by date and time
    return filtered.sort((a, b) => {
      const dateA = new Date(`${a.appointment_date} ${a.appointment_time}`);
      const dateB = new Date(`${b.appointment_date} ${b.appointment_time}`);
      return dateA.getTime() - dateB.getTime();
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

  const filteredAppointments = getFilteredAppointments();
  const groupedAppointments = groupAppointmentsByDate(filteredAppointments);

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Section */}
      <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-500 text-white overflow-hidden relative">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,rgba(255,255,255,0.6))]"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        <CardContent className="relative p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-4xl mb-2">Welcome back, Dr. {user.name.split(' ').pop()}!</h2>
              <p className="text-blue-100 text-lg">
                {format(new Date(), 'EEEE, MMMM dd, yyyy')}
              </p>
            </div>
            <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center shadow-xl">
              <CalendarDays className="w-12 h-12" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:shadow-xl transition-all hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Today</p>
                <p className="text-4xl mb-1">{stats.today}</p>
                <p className="text-xs text-blue-100">appointments</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <Calendar className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white hover:shadow-xl transition-all hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm mb-1">Pending</p>
                <p className="text-4xl mb-1">{stats.pending}</p>
                <p className="text-xs text-amber-100">requests</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <AlertCircle className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-green-500 text-white hover:shadow-xl transition-all hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm mb-1">Approved</p>
                <p className="text-4xl mb-1">{stats.approved}</p>
                <p className="text-xs text-emerald-100">confirmed</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <CheckCircle className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-500 to-purple-500 text-white hover:shadow-xl transition-all hover:scale-105">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-violet-100 text-sm mb-1">Total</p>
                <p className="text-4xl mb-1">{stats.total}</p>
                <p className="text-xs text-violet-100">all time</p>
              </div>
              <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-8 h-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments Management */}
      <Card className="border-0 shadow-xl bg-white/95 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-blue-50/50 to-transparent pb-6">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-6 w-6 text-blue-600" />
              Appointments Management
            </CardTitle>
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-slate-200 focus:border-blue-300 focus:ring-blue-300"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5 mb-6">
              <TabsTrigger value="all" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                All
              </TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-amber-500 data-[state=active]:text-white">
                Pending ({stats.pending})
              </TabsTrigger>
              <TabsTrigger value="today" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                Today ({stats.today})
              </TabsTrigger>
              <TabsTrigger value="upcoming" className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                Upcoming
              </TabsTrigger>
              <TabsTrigger value="past" className="data-[state=active]:bg-slate-500 data-[state=active]:text-white">
                Past
              </TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab} className="space-y-4">
              {filteredAppointments.length === 0 ? (
                <div className="text-center py-16 text-slate-500">
                  <Calendar className="h-16 w-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No appointments found</p>
                  <p className="text-sm mt-1">
                    {searchTerm ? 'Try a different search term' : 'All appointments will appear here'}
                  </p>
                </div>
              ) : (
                Object.entries(groupedAppointments).map(([date, dateAppointments]) => (
                  <div key={date} className="space-y-3">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-px bg-gradient-to-r from-blue-200 to-transparent flex-1"></div>
                      <span className="px-4 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full text-sm shadow-lg">
                        {formatDate(date)}
                      </span>
                      <div className="h-px bg-gradient-to-l from-blue-200 to-transparent flex-1"></div>
                    </div>
                    
                    {dateAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className="group relative rounded-2xl bg-gradient-to-r from-slate-50 via-white to-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-cyan-500/0 group-hover:from-blue-500/5 group-hover:to-cyan-500/5 transition-all duration-300"></div>
                        
                        <div className="relative p-5">
                          <div className="flex items-start gap-4">
                            {/* Avatar */}
                            <Avatar className="h-14 w-14 border-2 border-white shadow-lg ring-2 ring-blue-100">
                              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-lg">
                                {getInitials(apt.patient_name)}
                              </AvatarFallback>
                            </Avatar>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="text-lg text-slate-900 mb-1">{apt.patient_name}</h4>
                                  <div className="flex items-center gap-4 text-sm text-slate-600">
                                    <span className="flex items-center gap-1.5">
                                      <Clock className="h-4 w-4 text-blue-500" />
                                      {formatTime(apt.appointment_time)}
                                    </span>
                                    {apt.patient_phone && (
                                      <span className="flex items-center gap-1.5">
                                        <Phone className="h-4 w-4 text-slate-400" />
                                        {apt.patient_phone}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <Badge className={`${getStatusColor(apt.status)} text-white border-0 shadow-md`}>
                                  {apt.status}
                                </Badge>
                              </div>

                              {apt.notes && (
                                <div className="mt-3 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
                                  <p className="text-sm text-slate-600 flex items-start gap-2">
                                    <FileText className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                    <span>{apt.notes}</span>
                                  </p>
                                </div>
                              )}

                              {/* Actions */}
                              <div className="flex items-center gap-2 mt-4">
                                {apt.status === 'pending' && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => updateAppointmentStatus(apt.id, 'approved')}
                                      disabled={updatingId === apt.id}
                                      className="bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-600 hover:to-green-600 text-white shadow-lg shadow-emerald-500/30 disabled:opacity-50"
                                    >
                                      <CheckCircle className="h-4 w-4 mr-1.5" />
                                      {updatingId === apt.id ? 'Updating...' : 'Approve'}
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => updateAppointmentStatus(apt.id, 'cancelled')}
                                      disabled={updatingId === apt.id}
                                      className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 disabled:opacity-50"
                                    >
                                      <XCircle className="h-4 w-4 mr-1.5" />
                                      {updatingId === apt.id ? 'Updating...' : 'Decline'}
                                    </Button>
                                  </>
                                )}
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setSelectedAppointment(apt);
                                    setShowDetailsDialog(true);
                                  }}
                                  className="ml-auto text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                >
                                  View Details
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

      {/* Appointment Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <User className="w-6 h-6" />
              </div>
              Appointment Details
            </DialogTitle>
            <DialogDescription>
              View complete information about this appointment including patient details and notes.
            </DialogDescription>
          </DialogHeader>
          
          {selectedAppointment && (
            <div className="space-y-6">
              {/* Patient Info */}
              <div className="p-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                <h3 className="text-lg mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  Patient Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Name</p>
                    <p className="text-slate-900">{selectedAppointment.patient_name}</p>
                  </div>
                  {selectedAppointment.patient_phone && (
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Phone</p>
                      <p className="text-slate-900">{selectedAppointment.patient_phone}</p>
                    </div>
                  )}
                  {selectedAppointment.patient_email && (
                    <div>
                      <p className="text-sm text-slate-600 mb-1">Email</p>
                      <p className="text-slate-900">{selectedAppointment.patient_email}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Appointment Info */}
              <div className="p-6 bg-gradient-to-r from-slate-50 to-slate-50 rounded-xl border border-slate-200">
                <h3 className="text-lg mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  Appointment Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Date</p>
                    <p className="text-slate-900">{formatDate(selectedAppointment.appointment_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Time</p>
                    <p className="text-slate-900">{formatTime(selectedAppointment.appointment_time)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 mb-1">Status</p>
                    <Badge className={`${getStatusColor(selectedAppointment.status)} text-white border-0`}>
                      {selectedAppointment.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {selectedAppointment.notes && (
                <div className="p-6 bg-amber-50 rounded-xl border border-amber-100">
                  <h3 className="text-lg mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-amber-600" />
                    Notes / Reason for Visit
                  </h3>
                  <p className="text-slate-700">{selectedAppointment.notes}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
