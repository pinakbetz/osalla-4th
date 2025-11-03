import { useState } from 'react';
import { Login } from './components/Login';
import { Patients } from './components/Patients';
import { Doctors } from './components/Doctors';
import { Appointments } from './components/Appointments';
import { Reports } from './components/Reports';
import { DoctorDashboard } from './components/DoctorDashboard';
import { PatientDashboard } from './components/PatientDashboard';
import { Button } from './components/ui/button';
import { Avatar, AvatarFallback } from './components/ui/avatar';
import { Users, Stethoscope, Calendar, FileText, LogOut, Heart, ChevronRight } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('reports');

  const handleLogout = () => {
    setUser(null);
    setActiveTab('reports');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadge = (role: string) => {
    const colors = {
      admin: 'bg-purple-100 text-purple-700 border-purple-200',
      doctor: 'bg-blue-100 text-blue-700 border-blue-200',
      patient: 'bg-green-100 text-green-700 border-green-200',
    };
    return colors[role as keyof typeof colors] || colors.patient;
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Role-based views
  if (user.role === 'doctor') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
        <nav className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-50 shadow-sm">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <Heart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                      Doctor Portal
                    </h1>
                    <p className="text-xs text-slate-500">HealthCare Management</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-sm">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <p className="text-sm text-slate-900">{user.name}</p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs border ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </nav>
        <div className="container mx-auto px-6 py-8">
          <DoctorDashboard user={user} />
        </div>
      </div>
    );
  }

  if (user.role === 'patient') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50">
        <nav className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-50 shadow-sm">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                    <Heart className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                      Patient Portal
                    </h1>
                    <p className="text-xs text-slate-500">Your Health Dashboard</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-sm">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <p className="text-sm text-slate-900">{user.name}</p>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs border ${getRoleBadge(user.role)}`}>
                      {user.role}
                    </span>
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </nav>
        <div className="container mx-auto px-6 py-8">
          <PatientDashboard user={user} />
        </div>
      </div>
    );
  }

  // Admin view (existing full-featured dashboard)
  const canManagePatients = user.role === 'admin' || user.role === 'doctor';
  const canManageDoctors = user.role === 'admin';
  const canManageAppointments = true;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      {/* Header */}
      <nav className="bg-white/80 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <Heart className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    HealthCare Portal
                  </h1>
                  <p className="text-xs text-slate-500">Clinic Management System</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-sm">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <p className="text-sm text-slate-900">{user.name}</p>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-xs border ${getRoleBadge(user.role)}`}>
                    {user.role}
                  </span>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-72 space-y-2">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 p-3 shadow-lg">
              <div className="space-y-1">
                <button
                  onClick={() => setActiveTab('reports')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                    activeTab === 'reports'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/30'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5" />
                    <span>Dashboard</span>
                  </div>
                  {activeTab === 'reports' && <ChevronRight className="h-4 w-4" />}
                </button>

                {canManageAppointments && (
                  <button
                    onClick={() => setActiveTab('appointments')}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                      activeTab === 'appointments'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/30'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5" />
                      <span>Appointments</span>
                    </div>
                    {activeTab === 'appointments' && <ChevronRight className="h-4 w-4" />}
                  </button>
                )}

                {canManagePatients && (
                  <button
                    onClick={() => setActiveTab('patients')}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                      activeTab === 'patients'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/30'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5" />
                      <span>Patients</span>
                    </div>
                    {activeTab === 'patients' && <ChevronRight className="h-4 w-4" />}
                  </button>
                )}

                {canManageDoctors && (
                  <button
                    onClick={() => setActiveTab('doctors')}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                      activeTab === 'doctors'
                        ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/30'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Stethoscope className="h-5 w-5" />
                      <span>Doctors</span>
                    </div>
                    {activeTab === 'doctors' && <ChevronRight className="h-4 w-4" />}
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {activeTab === 'reports' && <Reports />}
            {activeTab === 'appointments' && <Appointments />}
            {activeTab === 'patients' && canManagePatients && <Patients />}
            {activeTab === 'doctors' && canManageDoctors && <Doctors />}
          </main>
        </div>
      </div>
    </div>
  );
}
