import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { FileText, Users, Calendar, Stethoscope, TrendingUp, Activity } from 'lucide-react';

const APPOINTMENTS_URL = 'http://localhost/clinic/appointments.php';
const PATIENTS_URL = 'http://localhost/clinic/patients.php';
const DOCTORS_URL = 'http://localhost/clinic/doctors.php';

export function Reports() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appointmentsRes, patientsRes, doctorsRes] = await Promise.all([
        fetch(APPOINTMENTS_URL),
        fetch(PATIENTS_URL),
        fetch(DOCTORS_URL),
      ]);

      setAppointments(await appointmentsRes.json());
      setPatients(await patientsRes.json());
      setDoctors(await doctorsRes.json());
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500 hover:bg-green-600';
      case 'cancelled': return 'bg-red-500 hover:bg-red-600';
      default: return 'bg-yellow-500 hover:bg-yellow-600';
    }
  };

  const todayAppointments = appointments.filter(
    (apt) => apt.appointment_date === new Date().toISOString().split('T')[0]
  );

  const pendingAppointments = appointments.filter((apt) => apt.status === 'pending');

  const statCards = [
    {
      title: 'Total Patients',
      value: patients.length,
      icon: Users,
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-blue-100',
      iconBg: 'bg-blue-500',
      trend: '+12%',
    },
    {
      title: 'Total Doctors',
      value: doctors.length,
      icon: Stethoscope,
      gradient: 'from-emerald-500 to-emerald-600',
      bgGradient: 'from-emerald-50 to-emerald-100',
      iconBg: 'bg-emerald-500',
      trend: '+3%',
    },
    {
      title: "Today's Appointments",
      value: todayAppointments.length,
      icon: Calendar,
      gradient: 'from-violet-500 to-violet-600',
      bgGradient: 'from-violet-50 to-violet-100',
      iconBg: 'bg-violet-500',
      trend: '+8%',
    },
    {
      title: 'Pending Requests',
      value: pendingAppointments.length,
      icon: Activity,
      gradient: 'from-amber-500 to-amber-600',
      bgGradient: 'from-amber-50 to-amber-100',
      iconBg: 'bg-amber-500',
      trend: '-5%',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all bg-white/80 backdrop-blur-sm overflow-hidden group">
            <CardContent className="p-6">
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.bgGradient} rounded-full -mr-16 -mt-16 opacity-20 group-hover:opacity-30 transition-opacity`}></div>
              <div className="flex items-start justify-between relative z-10">
                <div className="flex-1">
                  <p className="text-slate-600 text-sm mb-1">{stat.title}</p>
                  <p className="text-3xl mb-2">{stat.value}</p>
                  <div className="flex items-center gap-1 text-sm">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-green-600">{stat.trend}</span>
                    <span className="text-slate-500">vs last month</span>
                  </div>
                </div>
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${stat.gradient} shadow-lg ${stat.iconBg.replace('bg-', 'shadow-')}/30`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Appointments */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-transparent">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                Recent Appointments
              </CardTitle>
              <p className="text-sm text-slate-500 mt-1">Latest appointment bookings</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 hover:bg-slate-50/50">
                  <TableHead>Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.slice(0, 10).map((appointment) => (
                  <TableRow key={appointment.id} className="border-slate-100 hover:bg-slate-50/50">
                    <TableCell>{appointment.patient_name}</TableCell>
                    <TableCell className="text-slate-600">{appointment.doctor_name}</TableCell>
                    <TableCell className="text-slate-600">{appointment.appointment_date}</TableCell>
                    <TableCell className="text-slate-600">{appointment.appointment_time}</TableCell>
                    <TableCell>
                      <Badge className={`${getStatusColor(appointment.status)} text-white border-0`}>
                        {appointment.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Patient Summary */}
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-transparent">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Patient Summary
            </CardTitle>
            <p className="text-sm text-slate-500 mt-1">Overview of registered patients</p>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 hover:bg-slate-50/50">
                  <TableHead>Name</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Date of Birth</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient) => (
                  <TableRow key={patient.id} className="border-slate-100 hover:bg-slate-50/50">
                    <TableCell>{patient.name}</TableCell>
                    <TableCell className="text-slate-600">{patient.phone}</TableCell>
                    <TableCell>
                      <span className="capitalize text-slate-600">{patient.gender}</span>
                    </TableCell>
                    <TableCell className="text-slate-600">{patient.date_of_birth}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
