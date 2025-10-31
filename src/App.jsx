import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  CardHeader,
  CardContent,
  CardActions,
  TextField,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  FormHelperText,
  Divider,
  Chip,
  Avatar,
  IconButton,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useMediaQuery,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

// Simple helper validators
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\d{10}$/;

const DOCTORS = [
  { name: "Dr. Rao", dept: "Cardiology" },
  { name: "Dr. Meera", dept: "Dermatology" },
  { name: "Dr. Arjun", dept: "Pediatrics" },
];
const DEPARTMENTS = ["Cardiology", "Dermatology", "Pediatrics", "General Medicine"];

export default function App() {
  const isMdUp = useMediaQuery((theme) => theme.breakpoints.up("md"));

  const emptyForm = useMemo(
    () => ({
      patientName: "",
      phone: "",
      email: "",
      doctor: "",
      department: "",
      date: null,
      time: null,
      visitType: "New",
      notes: "",
      consent: false,
    }),
    []
  );

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [appointments, setAppointments] = useState([]);
  const [snack, setSnack] = useState({ open: false, msg: "" });
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [editingId, setEditingId] = useState(null);

  // Basic validation run on change
  useEffect(() => {
    validateForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  function handleChange(field, value) {
    setForm((s) => ({ ...s, [field]: value }));
  }

  function validateForm() {
    const e = {};
    if (!form.patientName.trim()) e.patientName = "Patient name is required";
    if (!phoneRegex.test(form.phone)) e.phone = "Enter a 10-digit phone number";
    if (form.email && !emailRegex.test(form.email)) e.email = "Enter a valid email";
    if (!form.doctor) e.doctor = "Select a doctor";
    if (!form.department) e.department = "Select a department";
    if (!form.date) e.date = "Select a date";
    else if (!dayjs(form.date).isAfter(dayjs().subtract(1, "day"), "day")) e.date = "Select a future date";
    if (!form.time) e.time = "Select a time";
    else {
      const t = dayjs(form.time);
      const start = dayjs().hour(9).minute(0);
      const end = dayjs().hour(17).minute(0);
      // compare just hours/minutes
      const tHM = t.hour() * 60 + t.minute();
      const sHM = 9 * 60;
      const eHM = 17 * 60;
      if (tHM < sHM || tHM > eHM) e.time = "Pick a time between 09:00 and 17:00";
    }
    if (form.notes && form.notes.length > 200) e.notes = "Max 200 characters";
    if (!form.consent) e.consent = "You must agree to clinic policies";
    setErrors(e);
    return e;
  }

  const isValid = Object.keys(errors).length === 0 && form.patientName && form.consent;

  function handleSubmit(e) {
    e?.preventDefault();
    const eObj = validateForm();
    if (Object.keys(eObj).length > 0) return;

    const payload = {
      id: editingId || Date.now(),
      patientName: form.patientName.trim(),
      phone: form.phone,
      email: form.email,
      doctor: form.doctor,
      department: form.department,
      datetime: dayjs(form.date)
        .hour(dayjs(form.time).hour())
        .minute(dayjs(form.time).minute())
        .second(0)
        .toISOString(),
      visitType: form.visitType,
      notes: form.notes,
      status: "Booked",
    };

    setAppointments((list) => {
      if (editingId) return list.map((a) => (a.id === editingId ? payload : a));
      return [payload, ...list];
    });

    setSnack({ open: true, msg: editingId ? "Appointment updated" : "Appointment booked" });
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleReset() {
    setForm(emptyForm);
    setErrors({});
    setEditingId(null);
  }

  function handleCancel(id) {
    setConfirm({ open: true, id });
  }

  function confirmCancel() {
    setAppointments((list) => list.filter((a) => a.id !== confirm.id));
    setConfirm({ open: false, id: null });
    setSnack({ open: true, msg: "Appointment cancelled" });
  }

  function handleEdit(a) {
    // populate form with appointment
    const dt = dayjs(a.datetime);
    setForm({
      patientName: a.patientName,
      phone: a.phone,
      email: a.email,
      doctor: a.doctor,
      department: a.department,
      date: dt,
      time: dt,
      visitType: a.visitType,
      notes: a.notes,
      consent: true,
    });
    setEditingId(a.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function doctorLabel(doctorName) {
    const d = DOCTORS.find((x) => doctorName.includes(x.name.split(" ")[1]) || doctorName.includes(x.name));
    return doctorName;
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box sx={{ maxWidth: 1100, mx: "auto", p: 2 }}>
        <Card sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Book Appointment
n          </Typography>

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Patient Name"
                  fullWidth
                  required
                  value={form.patientName}
                  onChange={(e) => handleChange("patientName", e.target.value)}
                  error={!!errors.patientName}
                  helperText={errors.patientName}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="Phone Number"
                  fullWidth
                  required
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value.replace(/[^0-9]/g, ""))}
                  error={!!errors.phone}
                  helperText={errors.phone || "10 digits"
                  }
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="Email (optional)"
                  fullWidth
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  error={!!errors.email}
                  helperText={errors.email}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth error={!!errors.doctor}>
                  <InputLabel id="doctor-label">Doctor</InputLabel>
                  <Select
                    labelId="doctor-label"
                    label="Doctor"
                    value={form.doctor}
                    onChange={(e) => handleChange("doctor", e.target.value)}
                  >
                    {DOCTORS.map((d) => (
                      <MenuItem key={d.name} value={`${d.name} – ${d.dept}`}>
                        {d.name} – {d.dept}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{errors.doctor}</FormHelperText>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth error={!!errors.department}>
                  <InputLabel id="dept-label">Department</InputLabel>
                  <Select
                    labelId="dept-label"
                    label="Department"
                    value={form.department}
                    onChange={(e) => handleChange("department", e.target.value)}
                  >
                    {DEPARTMENTS.map((d) => (
                      <MenuItem key={d} value={d}>
                        {d}
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>{errors.department}</FormHelperText>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={3}>
                <DatePicker
                  label="Appointment Date"
                  value={form.date}
                  onChange={(val) => handleChange("date", val)}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth error={!!errors.date} helperText={errors.date} />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={3}>
                <TimePicker
                  label="Appointment Time"
                  value={form.time}
                  onChange={(val) => handleChange("time", val)}
                  renderInput={(params) => (
                    <TextField {...params} fullWidth error={!!errors.time} helperText={errors.time} />
                  )}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl component="fieldset">
                  <RadioGroup
                    row={isMdUp}
                    value={form.visitType}
                    onChange={(e) => handleChange("visitType", e.target.value)}
                  >
                    <FormControlLabel value="New" control={<Radio />} label="New" />
                    <FormControlLabel value="Follow-up" control={<Radio />} label="Follow-up" />
                  </RadioGroup>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Symptoms / Notes"
                  fullWidth
                  multiline
                  minRows={3}
                  value={form.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  helperText={errors.notes || `${form.notes.length}/200`}
                  error={!!errors.notes}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl error={!!errors.consent} component="fieldset">
                  <FormControlLabel
                    control={<Checkbox checked={form.consent} onChange={(e) => handleChange("consent", e.target.checked)} />}
                    label="I agree to clinic policies"
                  />
                  <FormHelperText>{errors.consent}</FormHelperText>
                </FormControl>
              </Grid>

              <Grid item xs={12} sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                <Button variant="outlined" onClick={handleReset}>
                  Reset
                </Button>
                <Button variant="contained" type="submit" disabled={!isValid}>
                  {editingId ? "Update" : "Submit"}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Card>

        <Divider sx={{ my: 2 }} />

        <Grid container spacing={2}>
          {appointments.length === 0 ? (
            <Grid item xs={12}>
              <Typography align="center">No appointments yet</Typography>
            </Grid>
          ) : (
            appointments.map((a) => {
              const dt = dayjs(a.datetime);
              return (
                <Grid item xs={12} sm={6} md={4} key={a.id}>
                  <Card>
                    <CardHeader
                      avatar={<Avatar>{a.department?.slice(0, 1) ?? "D"}</Avatar>}
                      title={a.doctor}
                      subheader={a.department}
                    />
                    <CardContent>
                      <Typography variant="h6">{dt.format("DD MMM YYYY, HH:mm")}</Typography>
                      <Typography>{a.patientName} • {a.phone}</Typography>
                      <Box sx={{ mt: 1, display: "flex", gap: 1, flexWrap: "wrap" }}>
                        <Chip label={a.visitType} size="small" />
                        <Chip label={a.status} color="primary" size="small" />
                      </Box>
                    </CardContent>
                    <CardActions>
                      <IconButton size="small" onClick={() => handleEdit(a)} aria-label="edit">
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleCancel(a.id)} aria-label="cancel">
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              );
            })
          )}
        </Grid>

        <Snackbar
          open={snack.open}
          autoHideDuration={3000}
          onClose={() => setSnack((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert severity="success" onClose={() => setSnack((s) => ({ ...s, open: false }))}>
            {snack.msg}
          </Alert>
        </Snackbar>

        <Dialog open={confirm.open} onClose={() => setConfirm({ open: false, id: null })}>
          <DialogTitle>Cancel appointment?</DialogTitle>
          <DialogContent>Are you sure you want to cancel this appointment? This action cannot be undone.</DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirm({ open: false, id: null })}>No</Button>
            <Button color="error" onClick={confirmCancel}>
              Yes, cancel
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}
