import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Calendar as CalendarIcon, Clock, User, Heart, CalendarPlus, Stethoscope, FileText } from 'lucide-react';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { cn } from './ui/utils';
import { format } from 'date-fns@3.6.0';

const APPOINTMENTS_URL = 'http://localhost/clinic/appointments.php';
const DOCTORS_URL = 'http://localhost/clinic/doctors.php';
const PATIENTS_URL = 'http://localhost/clinic/patients.php';

interface PatientDashboardProps {
  user: any;
}

export function PatientDashboard({ user }: PatientDashboardProps) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patientInfo, setPatientInfo] = useState<any>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    notes: '',
  });

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
    fetchPatientInfo();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(APPOINTMENTS_URL);
      const data = await response.json();
      
      // Filter appointments for this patient
      const patientAppointments = data.filter((apt: any) => 
        apt.patient_name === user.name
      );
      
      setAppointments(patientAppointments);
    } catch (err) {
      console.error('Error fetching appointments:', err);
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

  const fetchPatientInfo = async () => {
    try {
      const response = await fetch(PATIENTS_URL);
      const data = await response.json();
      const patient = data.find((p: any) => p.name === user.name);
      setPatientInfo(patient);
    } catch (err) {
      console.error('Error fetching patient info:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!patientInfo) return;
    
    try {
      await fetch(APPOINTMENTS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: patientInfo.id,
          doctor_id: formData.doctor_id,
          appointment_date: formData.appointment_date,
          appointment_time: formData.appointment_time,
          status: 'pending',
          notes: formData.notes,
        }),
      });

      fetchAppointments();
      setShowDialog(false);
      resetForm();
    } catch (err) {
      console.error('Error creating appointment:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      doctor_id: '',
      appointment_date: '',
      appointment_time: '',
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

  const upcomingAppointments = appointments
    .filter(apt => apt.status !== 'cancelled')
    .sort((a, b) => {
      const dateA = new Date(`${a.appointment_date} ${a.appointment_time}`);
      const dateB = new Date(`${b.appointment_date} ${b.appointment_time}`);
      return dateA.getTime() - dateB.getTime();
    });

  const stats = {
    upcoming: upcomingAppointments.length,
    pending: appointments.filter(a => a.status === 'pending').length,
    approved: appointments.filter(a => a.status === 'approved').length,
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,rgba(255,255,255,0.6))]"></div>
        <CardContent className="relative p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl mb-2">Hello, {user.name}!</h2>
              <p className="text-emerald-100 text-lg">Manage your appointments and health records</p>
            </div>
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Heart className="w-10 h-10" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats & Profile */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm mb-1">Upcoming</p>
                <p className="text-3xl text-slate-900">{stats.upcoming}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <CalendarIcon className="w-7 h-7 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm mb-1">Pending</p>
                <p className="text-3xl text-slate-900">{stats.pending}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30">
                <Clock className="w-7 h-7 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm mb-1">Confirmed</p>
                <p className="text-3xl text-slate-900">{stats.approved}</p>
              </div>
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Stethoscope className="w-7 h-7 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <Button 
            onClick={() => setShowDialog(true)}
            className="w-full h-14 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-500/30 text-lg"
          >
            <CalendarPlus className="mr-2 h-5 w-5" />
            Request New Appointment
          </Button>
        </CardContent>
      </Card>

      {/* Patient Info */}
      {patientInfo && (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-transparent">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-600" />
              My Health Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Date of Birth</p>
                <p className="text-slate-900">{patientInfo.date_of_birth}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Gender</p>
                <p className="text-slate-900 capitalize">{patientInfo.gender}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Phone</p>
                <p className="text-slate-900">{patientInfo.phone}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-600 mb-1">Address</p>
                <p className="text-slate-900">{patientInfo.address}</p>
              </div>
              {patientInfo.medical_notes && (
                <div className="p-4 bg-slate-50 rounded-lg md:col-span-2">
                  <p className="text-sm text-slate-600 mb-1">Medical Notes</p>
                  <p className="text-slate-900">{patientInfo.medical_notes}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Appointments List */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-transparent">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-emerald-600" />
            My Appointments
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="mb-2">No upcoming appointments</p>
                <Button 
                  variant="outline" 
                  onClick={() => setShowDialog(true)}
                  className="mt-2"
                >
                  <CalendarPlus className="mr-2 h-4 w-4" />
                  Book Your First Appointment
                </Button>
              </div>
            ) : (
              upcomingAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-slate-50 to-transparent border border-slate-100 hover:border-emerald-200 transition-all"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                      <Stethoscope className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-slate-900 mb-1">{apt.doctor_name}</h4>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          {apt.appointment_date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {apt.appointment_time}
                        </span>
                      </div>
                      {apt.notes && (
                        <p className="text-sm text-slate-500 mt-1">{apt.notes}</p>
                      )}
                    </div>
                    <Badge className={`${getStatusColor(apt.status)} text-white border-0`}>
                      {apt.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* New Appointment Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="border-0 shadow-2xl">
          <DialogHeader className="border-b border-slate-100 pb-4">
            <DialogTitle className="text-xl">Request New Appointment</DialogTitle>
            <DialogDescription className="text-sm text-slate-500">Book an appointment with a doctor</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>Select Doctor</Label>
              <Select value={formData.doctor_id} onValueChange={(value) => setFormData({ ...formData, doctor_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a doctor" />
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
            <div className="space-y-2">
              <Label>Preferred Date</Label>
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
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Preferred Time</Label>
              <Select 
                value={formData.appointment_time} 
                onValueChange={(value) => setFormData({ ...formData, appointment_time: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="08:00">8:00 AM</SelectItem>
                  <SelectItem value="08:30">8:30 AM</SelectItem>
                  <SelectItem value="09:00">9:00 AM</SelectItem>
                  <SelectItem value="09:30">9:30 AM</SelectItem>
                  <SelectItem value="10:00">10:00 AM</SelectItem>
                  <SelectItem value="10:30">10:30 AM</SelectItem>
                  <SelectItem value="11:00">11:00 AM</SelectItem>
                  <SelectItem value="11:30">11:30 AM</SelectItem>
                  <SelectItem value="12:00">12:00 PM</SelectItem>
                  <SelectItem value="12:30">12:30 PM</SelectItem>
                  <SelectItem value="13:00">1:00 PM</SelectItem>
                  <SelectItem value="13:30">1:30 PM</SelectItem>
                  <SelectItem value="14:00">2:00 PM</SelectItem>
                  <SelectItem value="14:30">2:30 PM</SelectItem>
                  <SelectItem value="15:00">3:00 PM</SelectItem>
                  <SelectItem value="15:30">3:30 PM</SelectItem>
                  <SelectItem value="16:00">4:00 PM</SelectItem>
                  <SelectItem value="16:30">4:30 PM</SelectItem>
                  <SelectItem value="17:00">5:00 PM</SelectItem>
                  <SelectItem value="17:30">5:30 PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Reason for Visit</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Describe your symptoms or reason for appointment..."
                rows={3}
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
                className="min-w-24 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-500/30"
              >
                Request
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
