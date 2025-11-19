import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { UserPlus, Edit, Trash2, Users, Eye, EyeOff } from "lucide-react";

const API_URL = "http://localhost/clinic/patients.php";

export function Patients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingPatient, setEditingPatient] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    date_of_birth: "",
    gender: "male",
    phone: "",
    address: "",
    medical_notes: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setPatients(data);
    } catch (err) {
      console.error("Error fetching patients:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Normalize and validate phone number before submitting
    try {
      let phone = (formData.phone || "").trim();
      if (!phone) {
        setPhoneError("Please enter a phone number");
        return;
      }

      // Add country code if user omitted it. Expect user to type local number like 9123456789 or 09123456789
      let normalized = phone;
      if (normalized.startsWith("+")) {
        // keep
      } else if (normalized.startsWith("0")) {
        normalized = "+63" + normalized.slice(1);
      } else if (normalized.startsWith("63")) {
        normalized = "+" + normalized;
      } else {
        normalized = "+63" + normalized;
      }

      // Remove any characters except + and digits
      normalized = normalized.replace(/[^+\d]/g, "");
      const digits = normalized.replace(/\D/g, "");
      // local part (without country code '63')
      const local = digits.replace(/^63/, "");

      if (local.length < 7) {
        setPhoneError("Phone number looks too short");
        return;
      }

      setPhoneError(null);

      const url = editingPatient ? API_URL : API_URL;
      const method = editingPatient ? "PUT" : "POST";
      const payload = editingPatient
        ? { ...formData, id: editingPatient.id, phone: normalized }
        : { ...formData, phone: normalized };

      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      fetchPatients();
      setShowDialog(false);
      resetForm();
    } catch (err) {
      console.error("Error saving patient:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Delete this patient?")) {
      try {
        await fetch(`${API_URL}?id=${id}`, { method: "DELETE" });
        fetchPatients();
      } catch (err) {
        console.error("Error deleting patient:", err);
      }
    }
  };

  const handleEdit = (patient: any) => {
    setEditingPatient(patient);
    setFormData({
      name: patient.name,
      username: patient.username,
      password: "",
      date_of_birth: patient.date_of_birth,
      gender: patient.gender,
      phone: patient.phone,
      address: patient.address,
      medical_notes: patient.medical_notes || "",
    });
    setShowDialog(true);
  };

  const resetForm = () => {
    setEditingPatient(null);
    setFormData({
      name: "",
      username: "",
      password: "",
      date_of_birth: "",
      gender: "male",
      phone: "",
      address: "",
      medical_notes: "",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="border-b border-slate-100 bg-gradient-to-r from-slate-50 to-transparent">
          <div className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Patient Management
              </CardTitle>
              <p className="text-sm text-slate-500 mt-1">
                Manage patient records and information
              </p>
            </div>
            <Button
              onClick={() => {
                resetForm();
                setShowDialog(true);
              }}
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg shadow-blue-500/30"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Add Patient
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-slate-100 hover:bg-slate-50/50">
                  <TableHead>Name</TableHead>
                  <TableHead>DOB</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient) => (
                  <TableRow
                    key={patient.id}
                    className="border-slate-100 hover:bg-slate-50/50"
                  >
                    <TableCell>{patient.name}</TableCell>
                    <TableCell className="text-slate-600">
                      {patient.date_of_birth}
                    </TableCell>
                    <TableCell>
                      <span className="capitalize text-slate-600">
                        {patient.gender}
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {patient.phone}
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {patient.address}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(patient)}
                          className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(patient.id)}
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto border-0 shadow-2xl">
          <DialogHeader className="border-b border-slate-100 pb-4">
            <DialogTitle className="text-xl">
              {editingPatient ? "Edit Patient" : "Add New Patient"}
            </DialogTitle>
            <p className="text-sm text-slate-500">
              {editingPatient
                ? "Update patient information"
                : "Enter patient details below"}
            </p>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              {!editingPatient && (
                <>
                  <div>
                    <Label>Username</Label>
                    <Input
                      value={formData.username}
                      onChange={(e) =>
                        setFormData({ ...formData, username: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label>Password</Label>
                    <div className="flex items-center">
                      <Input
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={(e) =>
                          setFormData({ ...formData, password: e.target.value })
                        }
                        required
                      />
                      <button
                        type="button"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((s) => !s)}
                        className="ml-2 p-2 rounded-md text-slate-600 hover:bg-slate-100"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}
              <div>
                <Label>Date of Birth</Label>
                <Input
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) =>
                    setFormData({ ...formData, date_of_birth: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label>Gender</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value: string) =>
                    setFormData({ ...formData, gender: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Phone</Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-slate-200 bg-slate-50 text-slate-700">
                    +63
                  </span>
                  <Input
                    className="rounded-l-none"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="9123456789"
                    required
                  />
                </div>
                {phoneError && (
                  <p className="text-xs text-red-600 mt-1">{phoneError}</p>
                )}
              </div>
              <div className="col-span-2">
                <Label>Address</Label>
                <Input
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  required
                />
              </div>
              <div className="col-span-2">
                <Label>Medical Notes</Label>
                <Textarea
                  value={formData.medical_notes}
                  onChange={(e) =>
                    setFormData({ ...formData, medical_notes: e.target.value })
                  }
                  rows={4}
                />
              </div>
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
                className="min-w-24 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg shadow-blue-500/30"
              >
                {editingPatient ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
