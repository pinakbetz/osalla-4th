import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { UserPlus, Edit, Trash2, Stethoscope } from 'lucide-react';

const API_URL = 'http://localhost/clinic/doctors.php';

export function Doctors() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    specialization: '',
    phone: '',
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setDoctors(data);
    } catch (err) {
      console.error('Error fetching doctors:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editingDoctor ? 'PUT' : 'POST';
      const payload = editingDoctor ? { ...formData, id: editingDoctor.id } : formData;

      await fetch(API_URL, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      fetchDoctors();
      setShowDialog(false);
      resetForm();
    } catch (err) {
      console.error('Error saving doctor:', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Delete this doctor?')) {
      try {
        await fetch(`${API_URL}?id=${id}`, { method: 'DELETE' });
        fetchDoctors();
      } catch (err) {
        console.error('Error deleting doctor:', err);
      }
    }
  };

  const handleEdit = (doctor: any) => {
    setEditingDoctor(doctor);
    setFormData({
      name: doctor.name,
      username: doctor.username,
      password: '',
      specialization: doctor.specialization,
      phone: doctor.phone,
    });
    setShowDialog(true);
  };

  const resetForm = () => {
    setEditingDoctor(null);
    setFormData({
      name: '',
      username: '',
      password: '',
      specialization: '',
      phone: '',
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-transparent">
          <div className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-emerald-600" />
                Doctor Management
              </CardTitle>
              <p className="text-sm text-slate-500 mt-1">Manage doctor profiles and information</p>
            </div>
            <Button 
              onClick={() => { resetForm(); setShowDialog(true); }}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-lg shadow-emerald-500/30"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Add Doctor
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 hover:bg-slate-50/50">
                  <TableHead>Name</TableHead>
                  <TableHead>Specialization</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {doctors.map((doctor) => (
                  <TableRow key={doctor.id} className="border-slate-100 hover:bg-slate-50/50">
                    <TableCell>{doctor.name}</TableCell>
                    <TableCell className="text-slate-600">{doctor.specialization}</TableCell>
                    <TableCell className="text-slate-600">{doctor.phone}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleEdit(doctor)}
                          className="hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDelete(doctor.id)}
                          className="hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="border-0 shadow-2xl">
          <DialogHeader className="border-b border-slate-100 pb-4">
            <DialogTitle className="text-xl">
              {editingDoctor ? 'Edit Doctor' : 'Add New Doctor'}
            </DialogTitle>
            <p className="text-sm text-slate-500">
              {editingDoctor ? 'Update doctor information' : 'Enter doctor details below'}
            </p>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 pt-4">
            <div>
              <Label>Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            {!editingDoctor && (
              <>
                <div>
                  <Label>Username</Label>
                  <Input
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Password</Label>
                  <Input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                  />
                </div>
              </>
            )}
            <div>
              <Label>Specialization</Label>
              <Input
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                required
              />
            </div>
            <div>
              <Label>Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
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
                {editingDoctor ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
