import { MenuItem, TextField } from '@mui/material';

// Tank dropdown. `allLabel` adds an "all tanks" option with an empty value.
export default function TankSelect({ tanks, value, onChange, loading = false, allLabel, label = 'Tank', sx }) {
  return (
    <TextField
      select
      label={label}
      value={loading ? '' : value}
      onChange={(e) => onChange(e.target.value)}
      disabled={loading}
      SelectProps={{ displayEmpty: !!allLabel }}
      InputLabelProps={allLabel ? { shrink: true } : undefined}
      sx={sx}
    >
      {allLabel && <MenuItem value="">{allLabel}</MenuItem>}
      {tanks.map((t) => (
        <MenuItem key={t._id} value={t._id}>
          {t.tankName} — {t.location || t.deviceId}
        </MenuItem>
      ))}
    </TextField>
  );
}
